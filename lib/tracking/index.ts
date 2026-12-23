import { mockAdapters } from "./mock-adapters";
import { TrackingError, type CarrierAdapter, type Shipment } from "./types";

/** Para usar APIs reais, troque os adaptadores simulados desta lista. */
const adapters: CarrierAdapter[] = mockAdapters;

export function normalizeCode(input: string) {
  return input.toUpperCase().replace(/[\s-]/g, "");
}

export function findAdapter(code: string) {
  return adapters.find((adapter) => adapter.matches(code));
}

export async function trackShipment(input: string, signal?: AbortSignal): Promise<Shipment> {
  const code = normalizeCode(input);
  const adapter = findAdapter(code);
  if (!adapter) throw new TrackingError("invalid_format");
  return adapter.track(code, signal);
}

export * from "./types";
