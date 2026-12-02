import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SucursalDetalle } from "@contable/shared";
import { LayoutPrincipal } from "./layout-principal";
import { useSucursalActiva } from "./contexto-sucursal";
import { renderizar } from "@/test/render";
import { simularApi } from "@/test/api-simulada";

const CLAVE_ULTIMA_SELECCION = "contable:ultima-seleccion";

const EMPRESAS = "GET /empresas/disponibles";
const sucursal = (id: string, empresaId: string, nombre: string, esMatriz = false): SucursalDetalle => ({
  id,
  empresaId,
  nombre,
  codigoEstablecimiento: esMatriz ? "M001" : "S001",
  codigoPuntoVenta: "P001",
  direccion: null,
  esMatriz,
  activa: true,
  creadoEn: "2026-11-13T00:00:00.000Z",
  actualizadoEn: "2026-11-13T00:00:00.000Z",
});

function SucursalEnContexto() {
  const activa = useSucursalActiva();
  return (
    <output role="status" aria-label="Sucursal activa">
      {activa?.sucursalId ?? "sin sucursal"}
    </output>
  );
}

function abrir(ruta: string) {
  return renderizar(
    <LayoutPrincipal ruta={ruta} empresaId="e1">
      <SucursalEnContexto />
    </LayoutPrincipal>,
    { permisos: ["empresa.ver"] },
  );
}

afterEach(() => localStorage.removeItem(CLAVE_ULTIMA_SELECCION));

describe("selector de empresa y sucursal (S1-T51)", () => {
  it("marca la empresa de demostración en el selector", async () => {
    simularApi({
      [EMPRESAS]: {
        cuerpo: [
          { id: "e1", nombre: "CHERO PHONEX", esDemostracion: true },
          { id: "e2", nombre: "Empresa dos", esDemostracion: false },
        ],
      },
      "GET /empresas/e1/sucursales": { cuerpo: [sucursal("s1", "e1", "Matriz", true)] },
    });
    abrir("/empresas/e1");
    const selector = await screen.findByRole("combobox", { name: "Empresa" });
    await waitFor(() =>
      expect(selector.querySelector('option[value="e1"]')?.textContent).toBe("CHERO PHONEX (demostración)"),
    );
    expect(selector.querySelector('option[value="e2"]')?.textContent).toBe("Empresa dos");
  });

  it("cambiar de empresa conserva la subruta", async () => {
    simularApi({
      [EMPRESAS]: {
        cuerpo: [
          { id: "e1", nombre: "Empresa uno" },
          { id: "e2", nombre: "Empresa dos" },
        ],
      },
      "GET /empresas/e1/sucursales": { cuerpo: [sucursal("s1", "e1", "Matriz", true)] },
    });
    const { usuario } = abrir("/empresas/e1/partidas/nueva");
    const selector = await screen.findByRole("combobox", { name: "Empresa" });
    await waitFor(() => expect(selector.querySelector('option[value="e2"]')).not.toBeNull());
    await usuario.selectOptions(selector, "e2");
    expect(window.location.pathname).toBe("/empresas/e2/partidas/nueva");
  });

  it("deshabilita el selector cuando no hay sucursales activas", async () => {
    simularApi({
      [EMPRESAS]: { cuerpo: [{ id: "e1", nombre: "Empresa uno" }] },
      "GET /empresas/e1/sucursales": { cuerpo: [{ ...sucursal("s0", "e1", "Inactiva"), activa: false }] },
    });
    abrir("/empresas/e1");
    expect(await screen.findByRole("combobox", { name: "Sucursal" })).toBeDisabled();
  });

  it("publica en el contexto la sucursal matriz por defecto", async () => {
    simularApi({
      [EMPRESAS]: { cuerpo: [{ id: "e1", nombre: "Empresa uno" }] },
      "GET /empresas/e1/sucursales": {
        cuerpo: [sucursal("s2", "e1", "Sucursal secundaria"), sucursal("s1", "e1", "Casa matriz", true)],
      },
    });
    abrir("/empresas/e1");
    await waitFor(() =>
      expect(screen.getByRole("status", { name: "Sucursal activa" })).toHaveTextContent("s1"),
    );
    expect(screen.getByRole("combobox", { name: "Sucursal" })).toHaveValue("s1");
  });

  it("restaura la sucursal guardada si sigue activa", async () => {
    localStorage.setItem(CLAVE_ULTIMA_SELECCION, JSON.stringify({ empresaId: "e1", sucursalId: "s2" }));
    simularApi({
      [EMPRESAS]: { cuerpo: [{ id: "e1", nombre: "Empresa uno" }] },
      "GET /empresas/e1/sucursales": {
        cuerpo: [sucursal("s1", "e1", "Casa matriz", true), sucursal("s2", "e1", "Sucursal dos")],
      },
    });
    abrir("/empresas/e1");
    await waitFor(() =>
      expect(screen.getByRole("status", { name: "Sucursal activa" })).toHaveTextContent("s2"),
    );
    expect(screen.getByRole("combobox", { name: "Sucursal" })).toHaveValue("s2");
  });

  it("usa la matriz y publica esa selección si la sucursal guardada ya está inactiva", async () => {
    localStorage.setItem(CLAVE_ULTIMA_SELECCION, JSON.stringify({ empresaId: "e1", sucursalId: "s2" }));
    simularApi({
      [EMPRESAS]: { cuerpo: [{ id: "e1", nombre: "Empresa uno" }] },
      "GET /empresas/e1/sucursales": {
        cuerpo: [
          sucursal("s1", "e1", "Casa matriz", true),
          { ...sucursal("s2", "e1", "Sucursal inactiva"), activa: false },
        ],
      },
    });
    abrir("/empresas/e1");
    await waitFor(() =>
      expect(screen.getByRole("status", { name: "Sucursal activa" })).toHaveTextContent("s1"),
    );
    expect(screen.getByRole("combobox", { name: "Sucursal" })).toHaveValue("s1");
    expect(JSON.parse(localStorage.getItem(CLAVE_ULTIMA_SELECCION) ?? "null")).toEqual({
      empresaId: "e1",
      sucursalId: "s1",
    });
  });
});

describe("encabezado como en el prototipo", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-15T18:00:00.000Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("resume empresa y sucursal en un chip y muestra el período en curso con su estado", async () => {
    simularApi({
      [EMPRESAS]: { cuerpo: [{ id: "e1", nombre: "Comercial Oriente" }] },
      "GET /empresas/e1/sucursales": { cuerpo: [sucursal("s1", "e1", "San Miguel Centro", true)] },
      "GET /empresas/e1/ejercicios": {
        cuerpo: [
          {
            id: "x1",
            anio: 2026,
            fechaInicio: "2026-01-01",
            fechaFin: "2026-12-31",
            estado: "abierto",
            periodos: [
              {
                id: "p11",
                mes: 11,
                fechaInicio: "2026-11-01",
                fechaFin: "2026-11-30",
                estado: "abierto",
                cerradoEn: null,
                motivoReapertura: null,
              },
            ],
          },
        ],
      },
    });
    abrir("/empresas/e1");

    const chip = await screen.findByRole("button", { name: "Empresa y sucursal activas" });
    await waitFor(() => expect(chip).toHaveTextContent("Comercial Oriente · San Miguel Centro"));
    expect(await screen.findByText("Noviembre 2026 · abierto")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent("EQUUS · Tu mejor movimiento contable · UNIVO");
  });
});
