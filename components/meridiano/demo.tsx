"use client";

import { useState } from "react";
import { normalizeCode, trackShipment } from "@/lib/tracking";
import { exampleCodes } from "@/lib/tracking/mock-adapters";
import type { Shipment } from "@/lib/tracking/types";

export default function Demo() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<{ code: string; shipment?: Shipment }[]>([]);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const shown = results.filter(({ code, shipment }) => code.includes(search.trim().toUpperCase()) &&
    (!filter || (filter === "delivered" ? shipment?.status === "delivered" : shipment && shipment.status !== "delivered")));
  return <>
    <form onSubmit={async event => {
      event.preventDefault();
      const codes = [...new Set(input.split(/[\s,;]+/).filter(Boolean).map(normalizeCode))].slice(0, 12);
      if (!codes.length) return;
      setLoading(true);
      setResults(await Promise.all(codes.map(async code => {
        try { return { code, shipment: await trackShipment(code) }; }
        catch { return { code }; }
      })));
      setLoading(false);
    }}>
      <label>Códigos de rastreio <textarea value={input} onChange={event => setInput(event.target.value)} required maxLength={400} placeholder="Até 12 códigos, separados por vírgula ou espaço" /></label>
      <div className="demo-row"><button disabled={loading}>{loading ? "Consultando…" : "Consultar remessas"}</button><button type="button" onClick={() => setInput(exampleCodes.slice(0, 3).map(item => item.code).join(", "))}>Usar exemplos</button></div>
    </form>
    <div className="demo-row"><label>Buscar código <input value={search} onChange={event => setSearch(event.target.value)} /></label>
      <label>Situação <select value={filter} onChange={event => setFilter(event.target.value)}><option value="">Todas</option><option value="open">Em aberto</option><option value="delivered">Entregues</option></select></label></div>
    <p role="status">{loading ? "Consultando remessas simuladas." : shown.length ? `${shown.length} remessa(s) exibida(s)` : "Nenhuma remessa para exibir."}</p>
    {shown.map(({ code, shipment }) => <details key={code}><summary>{code} · {shipment?.carrier.name ?? "Consulta indisponível"}</summary>
      {shipment ? <><p>{shipment.summary}</p><ol>{shipment.events.map(event => <li key={event.id}>{event.title} · {event.place}</li>)}</ol></> : <p>Confira o código e tente novamente.</p>}
    </details>)}
  </>;
}
