import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { fechaDeReferencia } from "@/lib/formato";
import { ejerciciosQuery } from "@/modules/contabilidad/periodos/periodos-api";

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

/** Período contable en curso y su estado, a la derecha del encabezado (como en el prototipo). */
export function ChipPeriodo({ empresaId }: { empresaId: string }) {
  const { t } = useTranslation("layout");
  const ejercicios = useQuery({ ...ejerciciosQuery(empresaId), retry: false });
  const [anio, mes] = fechaDeReferencia().split("-").map(Number) as [number, number];
  const periodo = ejercicios.data?.find((e) => e.anio === anio)?.periodos.find((p) => p.mes === mes);
  if (!ejercicios.isSuccess) return null;

  const abierto = periodo?.estado === "abierto";
  return (
    <span className="hidden h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm md:inline-flex">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${periodo ? (abierto ? "bg-foreground" : "bg-muted-foreground") : "bg-border"}`}
      />
      {MESES[mes - 1]} {anio} ·{" "}
      {periodo ? (abierto ? t("periodo.abierto") : t("periodo.cerrado")) : t("periodo.sinPeriodo")}
    </span>
  );
}
