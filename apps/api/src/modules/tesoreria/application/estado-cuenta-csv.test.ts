import { describe, expect, it } from "vitest";
import { parsearEstadoCuentaCsv } from "./estado-cuenta-csv.js";

const ENCABEZADO = "fecha;referencia;descripcion;monto\n";

describe("parsearEstadoCuentaCsv: tope de filas", () => {
  it("acepta 5,000 filas de datos", () => {
    const cuerpo = Array.from({ length: 5000 }, (_, i) => `2026-10-01;R${i};Fila ${i};1.00`).join("\n");
    expect(() => parsearEstadoCuentaCsv(Buffer.from(ENCABEZADO + cuerpo))).not.toThrow();
  });

  it("rechaza 5,001 filas", () => {
    const cuerpo = Array.from({ length: 5001 }, (_, i) => `2026-10-01;R${i};Fila ${i};1.00`).join("\n");
    expect(() => parsearEstadoCuentaCsv(Buffer.from(ENCABEZADO + cuerpo))).toThrow(/5,000 filas/);
  });

  it("un archivo de saltos de línea se corta al pasar el tope, sin recorrerlo entero", () => {
    const inicio = performance.now();
    expect(() => parsearEstadoCuentaCsv(Buffer.from(ENCABEZADO + "\n".repeat(4_000_000)))).toThrow(
      /5,000 filas/,
    );
    expect(performance.now() - inicio).toBeLessThan(500);
  });
});
