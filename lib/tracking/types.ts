/** Contrato único dos sistemas de rastreamento. As telas só conhecem estes tipos. */
export type ShipmentStatus =
  | "posted"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "exception";

export type TrackingEvent = {
  id: string;
  at: string; // ISO 8601
  status: ShipmentStatus;
  title: string;
  detail: string;
  place: string;
};

export type Carrier = {
  id: string;
  name: string;
  service: string;
  phone: string;
  hours: string;
};

export type Shipment = {
  code: string;
  carrier: Carrier;
  status: ShipmentStatus;
  /** Etapa alcançada (0 a 3), mantida mesmo quando há ocorrência. */
  step: 0 | 1 | 2 | 3;
  summary: string;
  sender: string;
  origin: string;
  destination: string;
  weightKg: number;
  estimate: { from: string; to: string } | null;
  /** Do mais recente para o mais antigo. */
  events: TrackingEvent[];
  simulated: boolean;
};

/** Implemente esta interface para conectar uma transportadora real. */
export interface CarrierAdapter {
  carrier: Carrier;
  matches(code: string): boolean;
  /** Lança TrackingError quando não encontra o código ou a API não responde. */
  track(code: string, signal?: AbortSignal): Promise<Shipment>;
}

export type TrackingErrorKind = "invalid_format" | "not_found" | "unavailable";

export class TrackingError extends Error {
  constructor(public readonly kind: TrackingErrorKind) {
    super(kind);
    this.name = "TrackingError";
  }
}
