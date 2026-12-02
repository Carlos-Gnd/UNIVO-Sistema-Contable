import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import type { PartidaVista, SucursalDetalle } from "@contable/shared";
import { simularApi } from "@/test/api-simulada";
import { renderizar } from "@/test/render";
import { PantallaListaPartidas } from "./pantalla-lista-partidas";

const E = "e1";
const MATRIZ = "20000000-0000-4000-8000-000000000001";

const sucursal: SucursalDetalle = {
  id: MATRIZ,
  empresaId: E,
  nombre: "Casa matriz",
  codigoEstablecimiento: "M001",
  codigoPuntoVenta: "P001",
  direccion: null,
  esMatriz: true,
  activa: true,
  creadoEn: "2026-11-10T00:00:00.000Z",
  actualizadoEn: "2026-11-10T00:00:00.000Z",
};

const partida = (id: string, concepto: string, extra: Partial<PartidaVista> = {}): PartidaVista => ({
  id,
  sucursalId: MATRIZ,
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

const PARTIDAS = [
  partida("p1", "Compra de mercadería", {
    estado: "borrador",
    numero: null,
    totalDebe: "1130.00",
    totalHaber: "1105.00",
    diferencia: "25.00",
    cuadra: false,
    documentoTipo: "CCF",
    documentoNumero: "245",
  }),
  partida("p2", "Pago de luz", { estado: "borrador", numero: null, totalDebe: "85.40", totalHaber: "85.40" }),
  partida("p3", "Venta al contado", { numero: 7, totalDebe: "565.00", totalHaber: "565.00" }),
  partida("p4", "Compra de papelería", {
    estado: "anulada",
    numero: 4,
    totalDebe: "42.30",
    totalHaber: "42.30",
  }),
];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-15T18:00:00.000Z"));
});
afterEach(() => vi.useRealTimers());

const abrir = () => {
  const peticiones = simularApi({
    [`GET /empresas/${E}/partidas`]: { cuerpo: PARTIDAS },
    [`GET /empresas/${E}/sucursales`]: { cuerpo: [sucursal] },
  });
  renderizar(<PantallaListaPartidas parametros={{ empresaId: E }} />, { permisos: ["partidas.ver"] });
  return peticiones;
};

describe("PantallaListaPartidas", () => {
  it("pide el mes en curso, muestra las pestañas con su cuenta y los estados de cada partida", async () => {
    const peticiones = abrir();

    const tabla = await screen.findByRole("table", { name: "Partidas" });
    expect(within(tabla).getByText("Descuadrada")).toBeInTheDocument();
    expect(within(tabla).getByText("Borrador")).toBeInTheDocument();
    expect(within(tabla).getByText("Contabilizada")).toBeInTheDocument();
    expect(within(tabla).getByText("Anulada")).toBeInTheDocument();
    expect(within(tabla).getByText("CCF n.º 245")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Todas/ })).toHaveTextContent("4");
    expect(screen.getByRole("tab", { name: /Borradores/ })).toHaveTextContent("2");
    expect(screen.getByRole("tab", { name: /Contabilizadas/ })).toHaveTextContent("1");
    expect(screen.getByRole("tab", { name: /Anuladas/ })).toHaveTextContent("1");
    expect(screen.getByText("4 partidas")).toBeInTheDocument();

    const lista = peticiones.find((p) => p.ruta === `/empresas/${E}/partidas`);
    expect(lista?.consulta.get("desde")).toBe("2026-11-01");
    expect(lista?.consulta.get("hasta")).toBe("2026-11-30");
  });

  it("la pestaña filtra por estado sin volver a consultar", async () => {
    const peticiones = abrir();
    const { default: userEvent } = await import("@testing-library/user-event");
    const usuario = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await screen.findByRole("table", { name: "Partidas" });
    const antes = peticiones.length;

    await usuario.click(screen.getByRole("tab", { name: /Borradores/ }));

    const tabla = screen.getByRole("table", { name: "Partidas" });
    expect(within(tabla).getAllByRole("row")).toHaveLength(3); // encabezado + 2 borradores
    expect(within(tabla).queryByText("Venta al contado")).not.toBeInTheDocument();
    expect(peticiones).toHaveLength(antes);
  });

  it("enlaza cada concepto con su partida", async () => {
    abrir();
    const enlace = await screen.findByRole("link", { name: "Abrir la partida Venta al contado" });
    await waitFor(() => expect(enlace).toHaveAttribute("href", `/empresas/${E}/partidas/p3`));
  });
});
