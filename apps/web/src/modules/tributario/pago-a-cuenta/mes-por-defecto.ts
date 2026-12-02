import { enDemostracion, fechaDeReferencia } from "@/lib/formato";

/**
 * Mes anterior al de hoy, el que normalmente se declara, como AAAA-MM. En la demostración, el mes del caso (octubre):
 * es el que tiene las compras y ventas que se declaran.
 */
export function mesPorDefecto(): string {
  const hoy = fechaDeReferencia();
  if (enDemostracion()) return hoy.slice(0, 7);
  const anio = Number(hoy.slice(0, 4));
  const mes = Number(hoy.slice(5, 7));
  return mes === 1 ? `${anio - 1}-12` : `${anio}-${String(mes - 1).padStart(2, "0")}`;
}
