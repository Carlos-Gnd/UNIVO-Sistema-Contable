import { useQuery } from "@tanstack/react-query";
import { FileText, Inbox, ListTree, Plus, Upload, ArrowRight, type LucideIcon } from "lucide-react";
import type { PartidaVista } from "@contable/shared";
import type { Parametros } from "@/app/rutas";
import { Enlace } from "@/components/enlace";
import { useSucursalActiva } from "@/components/layout/contexto-sucursal";
import { EncabezadoPagina, Pagina } from "@/components/pagina";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mensajeDeError } from "@/lib/api";
import { formatearDinero, formatearFecha } from "@/lib/formato";
import { Dinero } from "@contable/shared";
import { empresasDisponiblesQuery } from "@/modules/organizacion/empresa/empresas-disponibles-api";
import { useSesionOpcional } from "@/modules/sesion";
import { mesDe } from "@/modules/reportes/comun/periodo";
import { cuentasQuery, sucursalesQuery } from "../partidas/partidas-api";
import { ETIQUETA_TIPO_PARTIDA } from "../partidas/tipos";
import { listaPartidasQuery } from "../lista-partidas/lista-partidas-api";
import { TEXTOS_INICIO as T } from "./textos";

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const mesAnio = (desde: string) => {
  const [anio, mes] = desde.split("-").map(Number) as [number, number];
  return `${MESES[mes - 1]} ${anio}`;
};

function Indicador({
  etiqueta,
  valor,
  detalle,
  alerta,
}: {
  etiqueta: string;
  valor: string;
  detalle: string;
  alerta?: boolean;
}) {
  return (
    <Card className="grid gap-2 p-5">
      <span className="text-sm text-muted-foreground">{etiqueta}</span>
      <b className="text-[34px] leading-none font-light tabular-nums">{valor}</b>
      <span className={`text-xs ${alerta ? "text-destructive" : "text-muted-foreground"}`}>{detalle}</span>
    </Card>
  );
}

function Acceso({
  href,
  icono: Icono,
  titulo,
  detalle,
}: {
  href: string;
  icono: LucideIcon;
  titulo: string;
  detalle: string;
}) {
  return (
    <Enlace
      href={href}
      className="grid content-between gap-6 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-secondary"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-secondary">
        <Icono aria-hidden="true" className="size-4" />
      </span>
      <span>
        <b className="block font-semibold">{titulo}</b>
        <span className="text-sm text-muted-foreground">{detalle}</span>
      </span>
    </Enlace>
  );
}

/** Inicio de la empresa (mockup «Tablero»): resumen del período, pendientes y accesos a lo más usado. */
export function PantallaInicio({ parametros }: { parametros: Parametros }) {
  const empresaId = parametros.empresaId ?? "";
  const sesion = useSesionOpcional();
  const sucursalActiva = useSucursalActiva();
  const mes = mesDe();
  const empresas = useQuery(empresasDisponiblesQuery());
  const sucursales = useQuery(sucursalesQuery(empresaId));
  const cuentas = useQuery(cuentasQuery(empresaId));
  const partidas = useQuery(
    listaPartidasQuery(empresaId, { desde: mes.desde, hasta: mes.hasta, tipo: "", busqueda: "" }),
  );

  const empresa = empresas.data?.find((e) => e.id === empresaId)?.nombre ?? "";
  const sucursal = sucursales.data?.find((s) => s.id === sucursalActiva?.sucursalId)?.nombre ?? "";
  const nombre = sesion?.usuario?.nombre ?? "";
  const periodo = mesAnio(mes.desde);
  const base = `/empresas/${encodeURIComponent(empresaId)}`;

  const todas = partidas.data ?? [];
  const contabilizadas = todas.filter((p) => p.estado === "contabilizada");
  const borradores = todas
    .filter((p) => p.estado === "borrador")
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const descuadrados = borradores.filter((p) => !p.cuadra).length;
  const movimiento = Dinero.sumar(contabilizadas.map((p) => p.totalDebe)).aTexto();
  const ultimas = todas
    .filter((p) => p.estado !== "borrador")
    .sort((a, b) => (b.numero ?? 0) - (a.numero ?? 0))
    .slice(0, 5);
  const imputables = (cuentas.data ?? []).filter(
    (c) => c.imputable ?? !(cuentas.data ?? []).some((o) => o.cuentaPadreId === c.id),
  );
  const inactivas = imputables.filter((c) => !c.activa).length;
  const concepto = (p: PartidaVista) => p.concepto ?? T.pendientes.sinConcepto;

  return (
    <Pagina>
      <EncabezadoPagina
        titulo={nombre ? T.bienvenida(nombre) : T.bienvenidaSinNombre}
        descripcion={[empresa, sucursal, periodo.charAt(0).toUpperCase() + periodo.slice(1)]
          .filter(Boolean)
          .join(" · ")}
      >
        <Button asChild className="h-11 rounded-full px-5">
          <Enlace href={`${base}/partidas/nueva`}>
            <Plus aria-hidden="true" />
            {T.nueva}
          </Enlace>
        </Button>
      </EncabezadoPagina>

      {partidas.isError && (
        <Alert variant="error">
          <p>
            {T.errorCarga} {mensajeDeError(partidas.error)}
          </p>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => void partidas.refetch()}>
            {T.reintentar}
          </Button>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Indicador
          etiqueta={T.indicadores.contabilizadas}
          valor={String(contabilizadas.length)}
          detalle={T.indicadores.enMes(periodo.split(" ")[0] ?? "")}
        />
        <Indicador
          etiqueta={T.indicadores.borradores}
          valor={String(borradores.length)}
          detalle={descuadrados > 0 ? T.indicadores.descuadrados(descuadrados) : T.indicadores.todosCuadran}
          alerta={descuadrados > 0}
        />
        <Indicador
          etiqueta={T.indicadores.movimiento}
          valor={formatearDinero(movimiento)}
          detalle={T.indicadores.debeIgualHaber}
        />
        <Indicador
          etiqueta={T.indicadores.cuentas}
          valor={String(imputables.length)}
          detalle={inactivas > 0 ? T.indicadores.inactivas(inactivas) : T.indicadores.sinInactivas}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-start justify-between gap-3 border-b border-border p-5">
            <div>
              <h2 className="text-base font-semibold">{T.pendientes.titulo}</h2>
              <p className="text-sm text-muted-foreground">{T.pendientes.descripcion}</p>
            </div>
            <Enlace
              href={`${base}/pendientes`}
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              {T.pendientes.verBandeja}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Enlace>
          </div>
          {borradores.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">{T.pendientes.vacio}</p>
          ) : (
            <ul>
              {borradores.slice(0, 6).map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-4 border-b border-border px-5 py-3 last:border-b-0"
                >
                  <span className="w-20 shrink-0 text-xs text-muted-foreground tabular-nums">
                    {formatearFecha(p.fecha)}
                  </span>
                  <Enlace href={`${base}/partidas/${encodeURIComponent(p.id)}`} className="min-w-0 flex-1">
                    <b className="block truncate font-medium">{concepto(p)}</b>
                    <span className="text-xs text-muted-foreground">{ETIQUETA_TIPO_PARTIDA[p.tipo]}</span>
                  </Enlace>
                  {p.cuadra ? (
                    <Badge variant="discontinua">{T.pendientes.cuadrada}</Badge>
                  ) : (
                    <Badge variant="alerta">
                      {T.pendientes.diferencia(formatearDinero(p.diferencia, { simbolo: false }))}
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Acceso
              href={`${base}/partidas/nueva`}
              icono={Plus}
              titulo={T.accesos.nueva.titulo}
              detalle={T.accesos.nueva.detalle}
            />
            <Acceso
              href={`${base}/pendientes`}
              icono={Inbox}
              titulo={T.accesos.pendientes.titulo}
              detalle={T.accesos.pendientes.detalle}
            />
            <Acceso
              href={`${base}/catalogo/listado`}
              icono={ListTree}
              titulo={T.accesos.catalogo.titulo}
              detalle={T.accesos.catalogo.detalle}
            />
            <Acceso
              href={`${base}/importar`}
              icono={Upload}
              titulo={T.accesos.importar.titulo}
              detalle={T.accesos.importar.detalle}
            />
          </div>

          <Card className="overflow-hidden">
            <h2 className="border-b border-border p-5 text-base font-semibold">{T.ultimas.titulo}</h2>
            {ultimas.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">{T.ultimas.vacio}</p>
            ) : (
              <ul>
                {ultimas.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center gap-3 border-b border-border px-5 py-3 text-sm last:border-b-0"
                  >
                    <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                    <Enlace
                      href={`${base}/partidas/${encodeURIComponent(p.id)}`}
                      className="min-w-0 flex-1 truncate"
                    >
                      {T.ultimas.item(p.numero, concepto(p))}
                    </Enlace>
                    <span
                      className={`tabular-nums ${p.estado === "anulada" ? "text-muted-foreground line-through" : ""}`}
                    >
                      {formatearDinero(p.totalDebe, { simbolo: false })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </Pagina>
  );
}
