export const TEXTOS_ESTADOS_FINANCIEROS = {
  titulo: "Estados financieros",
  descripcion: "Formato de clase · se cambia en Parámetros",
  coincideHoja: (utilidad: string) => `Coincide al centavo con la hoja de trabajo · ${utilidad}`,
  noCoincideHoja: (diferencia: string) => `No coincide con la hoja de trabajo: diferencia de ${diferencia}`,
  pestanas: { resultados: "Estado de resultados", balance: "Balance general" },
} as const;
