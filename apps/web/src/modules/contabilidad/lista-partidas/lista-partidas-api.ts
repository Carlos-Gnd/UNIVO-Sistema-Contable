import { queryOptions } from "@tanstack/react-query";
import type { PartidaVista, TipoPartida } from "@contable/shared";
import { api } from "@/lib/api";
import { clavesPartidas } from "../partidas/partidas-api";

export interface FiltrosListaPartidas {
  desde: string;
  hasta: string;
  tipo: TipoPartida | "";
  busqueda: string;
}

/** Partidas de la empresa en el período, de todos los estados; los filtros de estado se aplican en la pantalla. */
export const listaPartidasQuery = (empresaId: string, f: FiltrosListaPartidas) => {
  const q = new URLSearchParams();
  if (f.desde) q.set("desde", f.desde);
  if (f.hasta) q.set("hasta", f.hasta);
  if (f.tipo) q.set("tipo", f.tipo);
  if (f.busqueda.trim()) q.set("busqueda", f.busqueda.trim());
  const consulta = q.toString();
  return queryOptions({
    queryKey: [...clavesPartidas.todas(empresaId), "lista", consulta] as const,
    queryFn: ({ signal }) =>
      api<PartidaVista[]>(
        `/empresas/${encodeURIComponent(empresaId)}/partidas${consulta ? `?${consulta}` : ""}`,
        { senal: signal },
      ),
    refetchOnMount: "always",
  });
};
