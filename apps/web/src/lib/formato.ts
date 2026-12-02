import { Dinero, type Monto } from "@contable/shared";

/** Monto con formato del sistema: US$ 1,234.50 y negativos entre paréntesis. */
export function formatearDinero(monto: Monto, { simbolo = true }: { simbolo?: boolean } = {}): string {
  return Dinero.de(monto).formatear({ simbolo });
}

/** Fecha AAAA-MM-DD (como la guarda la API) en el formato de la interfaz dd/mm/aaaa. */
export function formatearFecha(iso: string): string {
  const [anio, mes, dia] = iso.slice(0, 10).split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : iso;
}

let fechaDemostracion: string | null = null;

/** Durante la demostración las pantallas proponen un período con datos (el del caso) en vez del mes en curso. */
export function configurarFechaDemostracion(fecha: string | null): void {
  fechaDemostracion = fecha;
}

/** true mientras la demostración está activa (el usuario entró con una cuenta demo). */
export const enDemostracion = (): boolean => fechaDemostracion !== null;

/** Fecha con la que las pantallas proponen su período: la de la demostración si está activa, o la de hoy. */
export function fechaDeReferencia(ahora: Date = new Date()): string {
  return fechaDemostracion ?? hoyIso(ahora);
}

/** Fecha de hoy en AAAA-MM-DD según la hora local (no UTC), para los campos de tipo date. */
export function hoyIso(ahora: Date = new Date()): string {
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}
