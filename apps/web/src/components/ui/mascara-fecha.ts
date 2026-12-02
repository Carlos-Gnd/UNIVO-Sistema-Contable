export type Modo = "fecha" | "mes";

/** Solo los dígitos, hasta los que admite el formato (8 para dd/mm/aaaa, 6 para mm/aaaa). */
const soloDigitos = (texto: string, modo: Modo) =>
  texto.replace(/\D/g, "").slice(0, modo === "fecha" ? 8 : 6);

/**
 * Da formato dd/mm/aaaa (o mm/aaaa) a los dígitos tecleados. Al escribir agrega la barra apenas se completa el día o el
 * mes; al borrar no la vuelve a poner, para poder retroceder sobre ella.
 */
export function enmascarar(texto: string, modo: Modo, borrando = false): string {
  const d = soloDigitos(texto, modo);
  const cortes = modo === "fecha" ? [2, 4] : [2];
  let salida = "";
  for (let i = 0; i < d.length; i++) {
    if (cortes.includes(i)) salida += "/";
    salida += d[i];
  }
  if (!borrando && cortes.includes(d.length)) salida += "/";
  return salida;
}

/** AAAA-MM-DD (o AAAA-MM) a dd/mm/aaaa (o mm/aaaa); vacío si no es un valor válido. */
export function isoATexto(iso: string, modo: Modo): string {
  const f = modo === "fecha" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : /^(\d{4})-(\d{2})$/.exec(iso);
  if (!f) return "";
  return modo === "fecha" ? `${f[3]}/${f[2]}/${f[1]}` : `${f[2]}/${f[1]}`;
}

/** dd/mm/aaaa (o mm/aaaa) a AAAA-MM-DD (o AAAA-MM) si es una fecha real; vacío si falta algo o no existe. */
export function textoAIso(texto: string, modo: Modo): string {
  const f = modo === "fecha" ? /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto) : /^(\d{2})\/(\d{4})$/.exec(texto);
  if (!f) return "";
  const dia = modo === "fecha" ? Number(f[1]) : 1;
  const mes = Number(modo === "fecha" ? f[2] : f[1]);
  const anio = Number(modo === "fecha" ? f[3] : f[2]);
  if (anio < 1900 || anio > 2999 || mes < 1 || mes > 12) return "";
  if (dia < 1 || dia > new Date(Date.UTC(anio, mes, 0)).getUTCDate()) return "";
  const mm = String(mes).padStart(2, "0");
  return modo === "fecha" ? `${anio}-${mm}-${String(dia).padStart(2, "0")}` : `${anio}-${mm}`;
}
