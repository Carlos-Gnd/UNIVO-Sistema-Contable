import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import type { PartidaVista, TipoPartida } from "@contable/shared";
import type { Parametros } from "@/app/rutas";
import { Enlace } from "@/components/enlace";
import { EncabezadoPagina, Pagina } from "@/components/pagina";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mensajeDeError } from "@/lib/api";
import { formatearDinero, formatearFecha } from "@/lib/formato";
import { mesDe } from "@/modules/reportes/comun/periodo";
import { sucursalesQuery } from "../partidas/partidas-api";
import { ETIQUETA_TIPO_PARTIDA } from "../partidas/tipos";
import { listaPartidasQuery } from "./lista-partidas-api";
import { TEXTOS_LISTA_PARTIDAS as T } from "./textos";

type Pestana = "todas" | "borrador" | "contabilizada" | "anulada";
const PESTANAS: Pestana[] = ["todas", "borrador", "contabilizada", "anulada"];

function EstadoPartida({ p }: { p: PartidaVista }) {
  if (p.estado === "borrador" && !p.cuadra) return <Badge variant="alerta">{T.estados.descuadrada}</Badge>;
  if (p.estado === "borrador") return <Badge variant="discontinua">{T.estados.borrador}</Badge>;
  if (p.estado === "anulada") return <Badge variant="tachada">{T.estados.anulada}</Badge>;
  return <Badge variant="solida">{T.estados.contabilizada}</Badge>;
}

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];
const mesAnio = (desde: string) => {
  const [anio, mes] = desde.split("-").map(Number) as [number, number];
  return `${MESES[mes - 1]} ${anio}`;
};

/** Lista de partidas del período, con pestañas por estado, búsqueda, tipo y fechas (HU-21). */
export function PantallaListaPartidas({ parametros }: { parametros: Parametros }) {
  const empresaId = parametros.empresaId ?? "";
  const mes = mesDe();
  const [pestana, setPestana] = useState<Pestana>("todas");
  const [tipo, setTipo] = useState<TipoPartida | "">("");
  const [busqueda, setBusqueda] = useState("");
  const [desde, setDesde] = useState(mes.desde);
  const [hasta, setHasta] = useState(mes.hasta);

  const rangoValido = !desde || !hasta || desde <= hasta;
  const consulta = useQuery({
    ...listaPartidasQuery(empresaId, { desde, hasta, tipo, busqueda }),
    enabled: rangoValido,
  });
  const sucursales = useQuery(sucursalesQuery(empresaId));
  const nombresSucursal = new Map((sucursales.data ?? []).map((s) => [s.id, s.nombre]));

  const todas = consulta.data ?? [];
  const cuenta = (estado: Pestana) =>
    estado === "todas" ? todas.length : todas.filter((p) => p.estado === estado).length;
  const visibles = pestana === "todas" ? todas : todas.filter((p) => p.estado === pestana);
  const urlPartida = (p: PartidaVista) =>
    `/empresas/${encodeURIComponent(empresaId)}/partidas/${encodeURIComponent(p.id)}`;
  const referencia = (p: PartidaVista) =>
    p.documentoTipo || p.documentoNumero
      ? [p.documentoTipo, p.documentoNumero ? `n.º ${p.documentoNumero}` : ""].filter(Boolean).join(" ")
      : null;

  return (
    <Pagina>
      <EncabezadoPagina titulo={T.titulo} descripcion={T.descripcion(mesAnio(mes.desde))}>
        <Button asChild className="h-11 rounded-full px-5">
          <Enlace href={`/empresas/${encodeURIComponent(empresaId)}/partidas/nueva`}>
            <Plus aria-hidden="true" />
            {T.nueva}
          </Enlace>
        </Button>
      </EncabezadoPagina>

      <Card className="overflow-hidden">
        <div role="tablist" aria-label={T.titulo} className="flex gap-1 border-b border-border px-4 pt-2">
          {PESTANAS.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={pestana === p}
              onClick={() => setPestana(p)}
              className={`-mb-px inline-flex h-10 items-center gap-2 border-b-2 px-3 text-sm font-medium ${
                pestana === p
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {T.pestanas[p]}
              <span className="text-xs text-muted-foreground tabular-nums">{cuenta(p)}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-border p-4 lg:flex-nowrap">
          <div className="relative min-w-[220px] flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label={T.buscar}
              placeholder={T.buscar}
              className="h-10 pl-9"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="w-44 shrink-0">
            <NativeSelect
              aria-label={T.tipo}
              className="h-10"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoPartida | "")}
            >
              <option value="">{T.todosLosTipos}</option>
              {(Object.keys(ETIQUETA_TIPO_PARTIDA) as TipoPartida[]).map((t) => (
                <option key={t} value={t}>
                  {ETIQUETA_TIPO_PARTIDA[t]}
                </option>
              ))}
            </NativeSelect>
          </div>
          <Input
            aria-label={T.desde}
            type="date"
            className="h-10 w-auto"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
          />
          <Input
            aria-label={T.hasta}
            type="date"
            className="h-10 w-auto"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
          />
        </div>

        {!rangoValido && <p className="p-4 text-sm text-destructive">{T.rangoInvalido}</p>}
        {consulta.isPending && rangoValido && (
          <p role="status" className="p-6 text-muted-foreground">
            {T.cargando}
          </p>
        )}
        {consulta.isError && (
          <Alert variant="error" className="m-4">
            <p>
              {T.errorCarga} {mensajeDeError(consulta.error)}
            </p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => void consulta.refetch()}>
              {T.reintentar}
            </Button>
          </Alert>
        )}

        {consulta.isSuccess &&
          (visibles.length === 0 ? (
            <p className="p-10 text-center text-muted-foreground">{T.vacio}</p>
          ) : (
            <Table className="min-w-[860px]" aria-label={T.titulo}>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14">{T.columnas.numero}</TableHead>
                  <TableHead>{T.columnas.fecha}</TableHead>
                  <TableHead>{T.columnas.tipo}</TableHead>
                  <TableHead>{T.columnas.concepto}</TableHead>
                  <TableHead>{T.columnas.sucursal}</TableHead>
                  <TableHead className="text-right">{T.columnas.total}</TableHead>
                  <TableHead>{T.columnas.estado}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibles.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{p.numero ?? "—"}</TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">
                      {formatearFecha(p.fecha)}
                    </TableCell>
                    <TableCell>{ETIQUETA_TIPO_PARTIDA[p.tipo]}</TableCell>
                    <TableCell className="max-w-[340px]">
                      <Enlace
                        href={urlPartida(p)}
                        aria-label={T.abrir(p.concepto ?? T.sinConcepto)}
                        className="block truncate text-foreground underline-offset-4 hover:underline"
                      >
                        {p.concepto ?? T.sinConcepto}
                      </Enlace>
                      {referencia(p) && (
                        <span className="block truncate text-xs text-muted-foreground">{referencia(p)}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {nombresSucursal.get(p.sucursalId) ?? ""}
                    </TableCell>
                    <TableCell
                      className={`text-right tabular-nums ${p.estado === "anulada" ? "text-muted-foreground line-through" : ""}`}
                    >
                      {formatearDinero(p.totalDebe, { simbolo: false })}
                    </TableCell>
                    <TableCell>
                      <EstadoPartida p={p} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ))}

        {consulta.isSuccess && (
          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
            {T.pie(visibles.length)}
          </p>
        )}
      </Card>
    </Pagina>
  );
}
