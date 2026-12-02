import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import type { PartidaVista } from "@contable/shared";
import { simularApi } from "@/test/api-simulada";
import { renderizar } from "@/test/render";
import { PantallaInicio } from "./pantalla-inicio";

const E = "e1";
const partida = (id: string, concepto: string, extra: Partial<PartidaVista> = {}): PartidaVista => ({
  id,
  sucursalId: "s1",
  fecha: "2026-11-09",
  tipo: "operacion",
  estado: "contabilizada",
  numero: 1,
  concepto,
  documentoTipo: null,
  documentoNumero: null,
  origen: "manual",
  lineas: [],
  explicacionDidactica: null,
  totalDebe: "100.00",
  totalHaber: "100.00",
  diferencia: "0.00",
  cuadra: true,
  creadoEn: "2026-11-09T10:00:00.000Z",
  actualizadoEn: "2026-11-09T10:00:00.000Z",
  ...extra,
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-15T18:00:00.000Z"));
});
afterEach(() => vi.useRealTimers());

describe("PantallaInicio", () => {
  it("resume el período: contabilizadas, borradores descuadrados, movimiento y últimas partidas", async () => {
    simularApi({
      [`GET /empresas/${E}/partidas`]: {
        cuerpo: [
          partida("p1", "Compra al crédito", {
            estado: "borrador",
            numero: null,
            totalDebe: "1130.00",
            totalHaber: "1105.00",
            diferencia: "25.00",
            cuadra: false,
          }),
          partida("p2", "Venta al contado", { numero: 7, totalDebe: "565.00", totalHaber: "565.00" }),
          partida("p3", "Compra de papelería", { numero: 4, estado: "anulada", totalDebe: "42.30" }),
        ],
      },
      [`GET /empresas/${E}/sucursales`]: { cuerpo: [] },
      [`GET /empresas/${E}/cuentas`]: {
        cuerpo: [
          {
            id: "c1",
            codigo: "1101",
            nombre: "Caja",
            nivel: 2,
            naturaleza: "deudora",
            tipo: "activo",
            cuentaPadreId: null,
            activa: true,
            imputable: true,
          },
          {
            id: "c2",
            codigo: "1102",
            nombre: "Otra",
            nivel: 2,
            naturaleza: "deudora",
            tipo: "activo",
            cuentaPadreId: null,
            activa: false,
            imputable: true,
          },
        ],
      },
      "GET /empresas/disponibles": { cuerpo: [{ id: E, nombre: "CHERO PHONEX", esDemostracion: true }] },
    });
    renderizar(<PantallaInicio parametros={{ empresaId: E }} />, { permisos: ["partidas.ver"] });

    expect(await screen.findByText("Partidas contabilizadas")).toBeInTheDocument();
    expect(await screen.findByText("1 descuadrado")).toBeInTheDocument();
    expect(screen.getByText("1 inactiva")).toBeInTheDocument();
    expect(screen.getByText("US$ 565.00")).toBeInTheDocument();
    const pendientes = screen
      .getByRole("heading", { name: "Pendientes de contabilizar" })
      .closest("section")!;
    expect(within(pendientes).getByText("Compra al crédito")).toBeInTheDocument();
    expect(within(pendientes).getByText("Dif. 25.00")).toBeInTheDocument();
    expect(screen.getByText("N.º 7 · Venta al contado")).toBeInTheDocument();
    expect(screen.getByText("N.º 4 · Compra de papelería")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Nueva partida/ })).toHaveLength(2);
  });
});
