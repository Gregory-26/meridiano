import {
  TrackingError,
  type Carrier,
  type CarrierAdapter,
  type Shipment,
  type ShipmentStatus,
  type TrackingEvent,
} from "./types";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Data de N dias atrás (ou à frente, se negativo) no horário de Brasília. */
function dayAt(daysAgo: number, time: string) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(
    new Date(Date.now() - daysAgo * DAY),
  );
  return new Date(`${day}T${time}:00-03:00`).toISOString();
}

function hoursFromNow(hours: number) {
  const tenMinutes = 10 * 60_000;
  return new Date(Math.round((Date.now() + hours * HOUR) / tenMinutes) * tenMinutes).toISOString();
}

type EventRow = [at: string, status: ShipmentStatus, title: string, detail: string, place: string];

function toEvents(rows: EventRow[]): TrackingEvent[] {
  return rows.map(([at, status, title, detail, place], index) => ({
    id: `${rows.length - index}`,
    at,
    status,
    title,
    detail,
    place,
  }));
}

type ShipmentData = Omit<Shipment, "code" | "carrier" | "simulated">;

const rotaSul: Carrier = {
  id: "rota-sul",
  name: "Rota Sul Encomendas",
  service: "Econômico rodoviário",
  phone: "0800 000 0148",
  hours: "Segunda a sábado, das 8h às 20h",
};
const veloz: Carrier = {
  id: "veloz",
  name: "Veloz Cargas",
  service: "Expresso urbano",
  phone: "0800 000 0662",
  hours: "Todos os dias, das 7h às 22h",
};
const araucaria: Carrier = {
  id: "araucaria",
  name: "Expresso Araucária",
  service: "Padrão com assinatura",
  phone: "0800 000 0315",
  hours: "Segunda a sexta, das 8h às 18h",
};

const rotaSulData: Record<string, () => ShipmentData> = {
  RS48210937BR: () => ({
    status: "in_transit",
    step: 1,
    summary: "Seu pacote está na estrada, a caminho de São Paulo.",
    sender: "Livraria Tamarindo",
    origin: "Curitiba, PR",
    destination: "São Paulo, SP",
    weightKg: 1.34,
    estimate: { from: dayAt(-1, "09:00"), to: dayAt(-1, "18:00") },
    events: toEvents([
      [hoursFromNow(-3), "in_transit", "Passou por Registro", "Caminhão seguiu para o centro de triagem de São Paulo.", "Registro, SP"],
      [dayAt(1, "19:42"), "in_transit", "Saiu do centro de distribuição", "Carregado na rota Curitiba–São Paulo.", "Curitiba, PR"],
      [dayAt(1, "11:08"), "in_transit", "Triagem concluída", "Pacote pesado e conferido.", "Curitiba, PR"],
      [dayAt(2, "16:25"), "posted", "Postado na agência", "Recebido no balcão pela equipe da Rota Sul.", "Curitiba, PR"],
    ]),
  }),
  RS90114526BR: () => ({
    status: "exception",
    step: 2,
    summary: "O entregador passou, mas não havia ninguém para receber.",
    sender: "Ateliê Mandacaru",
    origin: "Joinville, SC",
    destination: "Campinas, SP",
    weightKg: 3.72,
    estimate: { from: dayAt(-1, "08:00"), to: dayAt(-1, "14:00") },
    events: toEvents([
      [dayAt(1, "15:17"), "exception", "Tentativa de entrega sem sucesso", "Ninguém atendeu. Uma nova tentativa já está agendada.", "Campinas, SP"],
      [dayAt(1, "08:36"), "out_for_delivery", "Saiu para entrega", "Com o entregador da região do Cambuí.", "Campinas, SP"],
      [dayAt(2, "21:03"), "in_transit", "Chegou à unidade de entrega", "Aguardando a rota da manhã.", "Campinas, SP"],
      [dayAt(3, "18:50"), "in_transit", "Saiu do centro de distribuição", "Carregado na rota Joinville–Campinas.", "Joinville, SC"],
      [dayAt(4, "10:14"), "posted", "Postado na agência", "Recebido no balcão pela equipe da Rota Sul.", "Joinville, SC"],
    ]),
  }),
};

const velozData: Record<string, () => ShipmentData> = {
  VLZ660418: () => ({
    status: "out_for_delivery",
    step: 2,
    summary: "Seu pacote está com o entregador e chega em breve.",
    sender: "Casa Jabuticaba",
    origin: "Contagem, MG",
    destination: "Belo Horizonte, MG",
    weightKg: 0.86,
    estimate: { from: hoursFromNow(1), to: hoursFromNow(3) },
    events: toEvents([
      [hoursFromNow(-1), "out_for_delivery", "Saiu para entrega", "Faltam 7 paradas até o seu endereço.", "Belo Horizonte, MG"],
      [hoursFromNow(-4), "in_transit", "Chegou à base Savassi", "Pacote separado para a rota do dia.", "Belo Horizonte, MG"],
      [dayAt(1, "17:29"), "posted", "Coletado na loja", "Retirado pela equipe da Veloz.", "Contagem, MG"],
    ]),
  }),
};

const araucariaData: Record<string, () => ShipmentData> = {
  ARA20517733: () => ({
    status: "delivered",
    step: 3,
    summary: "Entregue. Quem recebeu foi a portaria do prédio.",
    sender: "Oficina Pedra-Sabão",
    origin: "Ouro Preto, MG",
    destination: "Vitória, ES",
    weightKg: 5.18,
    estimate: null,
    events: toEvents([
      [dayAt(1, "14:52"), "delivered", "Entregue", "Recebido e assinado na portaria.", "Vitória, ES"],
      [dayAt(1, "09:11"), "out_for_delivery", "Saiu para entrega", "Com o entregador da região da Praia do Canto.", "Vitória, ES"],
      [dayAt(2, "20:37"), "in_transit", "Chegou à unidade de entrega", "Aguardando a rota da manhã.", "Vitória, ES"],
      [dayAt(3, "19:05"), "in_transit", "Saiu do centro de distribuição", "Carregado na rota Belo Horizonte–Vitória.", "Belo Horizonte, MG"],
      [dayAt(4, "13:48"), "posted", "Postado na agência", "Recebido com etiqueta de frágil.", "Ouro Preto, MG"],
    ]),
  }),
};

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

type MockOptions = {
  carrier: Carrier;
  pattern: RegExp;
  data: Record<string, () => ShipmentData>;
  /** Códigos cuja primeira consulta falha, para demonstrar a nova tentativa. */
  flaky?: Record<string, string>;
};

function createMockAdapter({ carrier, pattern, data, flaky = {} }: MockOptions): CarrierAdapter {
  const alreadyFailed = new Set<string>();
  return {
    carrier,
    matches: (code) => pattern.test(code),
    async track(code, signal) {
      await wait(1100, signal);
      const flakySource = flaky[code];
      if (flakySource && !alreadyFailed.has(code)) {
        alreadyFailed.add(code);
        throw new TrackingError("unavailable");
      }
      const build = data[flakySource ?? code];
      if (!build) throw new TrackingError("not_found");
      return { ...build(), code, carrier, simulated: true };
    },
  };
}

export const mockAdapters: CarrierAdapter[] = [
  createMockAdapter({ carrier: rotaSul, pattern: /^RS\d{8}BR$/, data: rotaSulData }),
  createMockAdapter({
    carrier: veloz,
    pattern: /^VLZ\d{6}$/,
    data: velozData,
    flaky: { VLZ503503: "VLZ660418" },
  }),
  createMockAdapter({ carrier: araucaria, pattern: /^ARA\d{8}$/, data: araucariaData }),
];

export const exampleCodes = [
  { code: "RS48210937BR", label: "Em trânsito" },
  { code: "VLZ660418", label: "Saiu para entrega" },
  { code: "ARA20517733", label: "Entregue" },
  { code: "RS90114526BR", label: "Com ocorrência" },
  { code: "VLZ503503", label: "Falha de conexão" },
  { code: "ARA00000000", label: "Não encontrado" },
] as const;
