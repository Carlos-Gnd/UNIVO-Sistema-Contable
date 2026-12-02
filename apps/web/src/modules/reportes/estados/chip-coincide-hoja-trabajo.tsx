import { useQuery } from "@tanstack/react-query";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Dinero, type EstadoResultados } from "@contable/shared";
import { formatearDinero } from "@/lib/formato";
import { usePermiso } from "@/modules/organizacion/permisos";
import { hojaTrabajoQuery } from "../hoja-trabajo/hoja-trabajo-api";
import { TEXTOS_ESTADOS_FINANCIEROS as T } from "../comun/textos-estados-financieros";

/**
 * Compara la utilidad neta del estado de resultados con la de la hoja de trabajo del mismo período y alcance:
 * confirma que coinciden al centavo o avisa la diferencia (prototipo de Estados financieros).
 */
export function ChipCoincideHojaTrabajo({
  empresaId,
  estado,
  sucursalId,
}: {
  empresaId: string;
  estado: EstadoResultados;
  sucursalId: string;
}) {
  const puedeVerHoja = usePermiso("reportes.ver");
  const hoja = useQuery({
    ...hojaTrabajoQuery(empresaId, { desde: estado.desde, hasta: estado.hasta, sucursalId }),
    enabled: puedeVerHoja,
    retry: false,
  });
  if (!hoja.isSuccess) return null;

  const monto = Dinero.de(hoja.data.resultado.monto);
  const deHoja = hoja.data.resultado.tipo === "perdida" ? monto.por(-1) : monto;
  const diferencia = Dinero.de(estado.utilidadNeta).menos(deHoja).abs();
  if (diferencia.esCero()) {
    return (
      <p
        role="status"
        className="inline-flex h-9 w-fit items-center gap-2 rounded-full bg-secondary px-3.5 text-sm font-semibold"
      >
        <CircleCheck aria-hidden="true" className="size-4" />
        {T.coincideHoja(formatearDinero(estado.utilidadNeta))}
      </p>
    );
  }
  return (
    <p
      role="alert"
      className="inline-flex h-9 w-fit items-center gap-2 rounded-full bg-[var(--destructive-background)] px-3.5 text-sm font-semibold text-destructive"
    >
      <CircleAlert aria-hidden="true" className="size-4" />
      {T.noCoincideHoja(formatearDinero(diferencia.aTexto()))}
    </p>
  );
}
