// Abonos simultáneos sobre un mismo documento: el saldo nunca queda negativo.
// Usa una base propia (contable_api_abonos_concurrentes) para correr en paralelo con las demás pruebas.
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import type { DocumentoComercialVista } from "@contable/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { basePropia, reiniciarBase } from "../../../packages/db/test/helpers";
import { AppModule } from "../src/app.module.js";
import { SupabaseAuthService } from "../src/auth/supabase-auth.service.js";
import { crearEmpresaComercial, crearUsuario, type EmpresaComercial } from "./ayudas-comercial";

const CONTADOR = "11111111-1111-4111-8111-111111111111";
const AUXILIAR = "22222222-2222-4222-8222-222222222222";
const CONSULTA = "33333333-3333-4333-8333-333333333333";

let c: Awaited<ReturnType<typeof reiniciarBase>>;
let app: INestApplication;
let url: string;
let emp: EmpresaComercial;
let proveedorId: string;
let clienteId: string;
let cajaId: string;
let serie = 0;

async function pedir(metodo: string, ruta: string, usuario: string | null, cuerpo?: unknown) {
  const r = await fetch(`${url}/empresas/${emp.empresaId}${ruta}`, {
    method: metodo,
    headers: {
      "content-type": "application/json",
      ...(usuario ? { authorization: `Bearer ${usuario}` } : {}),
    },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  return { status: r.status, cuerpo: (await r.json()) as Record<string, unknown> };
}

const crear = async (ruta: string, cuerpo: Record<string, unknown>) => {
  const r = await pedir("POST", ruta, CONTADOR, cuerpo);
  expect(r.status, JSON.stringify(r.cuerpo)).toBe(201);
  return r.cuerpo as unknown as DocumentoComercialVista;
};

/** Compra al crédito de 1,000.00 más IVA (1,130.00) salvo que se indique otro valor. */
const compra = (precio = 1000, extra: Record<string, unknown> = {}) =>
  crear("/compras", {
    sucursalId: emp.sucursalId,
    tipoDocumento: "ccf",
    numeroDocumento: `P-${++serie}`,
    fecha: "2026-10-04",
    terceroId: proveedorId,
    condicionPago: "credito",
    lineas: [{ cuentaId: cuentaGasto, cantidad: 1, precioUnitario: precio }],
    ...extra,
  });
let cuentaGasto: string;

const venta = (precio = 1000, extra: Record<string, unknown> = {}) =>
  crear("/ventas", {
    sucursalId: emp.sucursalId,
    tipoDocumento: "ccf",
    numeroDocumento: `V-${++serie}`,
    fecha: "2026-10-04",
    terceroId: clienteId,
    condicionPago: "credito",
    lineas: [{ cuentaId: cuentaIngreso, cantidad: 1, precioUnitario: precio }],
    ...extra,
  });
let cuentaIngreso: string;

const abono = (
  operacion: "compra" | "venta",
  aplicaciones: { documentoId: string; monto: string }[],
  extra = {},
) =>
  pedir("POST", "/abonos", CONTADOR, {
    operacion,
    sucursalId: emp.sucursalId,
    terceroId: operacion === "compra" ? proveedorId : clienteId,
    fecha: "2026-10-10",
    cuentaPagoId: cajaId,
    aplicaciones,
    ...extra,
  });

beforeAll(async () => {
  const urlBase = await basePropia("contable_api_abonos_concurrentes");
  c = await reiniciarBase(urlBase);
  emp = await crearEmpresaComercial(c, "0614-010190-101-5");
  await crearUsuario(c, CONTADOR, 2, emp);
  await crearUsuario(c, AUXILIAR, 3, emp, [emp.sucursalId]);
  await crearUsuario(c, CONSULTA, 4, emp, [emp.sucursalId]);
  cajaId = await emp.cuenta("110101");
  cuentaGasto = await emp.cuenta("4201");
  cuentaIngreso = await emp.cuenta("5101");

  process.env["DATABASE_URL"] = urlBase;
  const modulo = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(SupabaseAuthService)
    .useValue({
      verificarToken: async (token: string) => (/^[0-9a-f-]{36}$/.test(token) ? { id: token } : null),
    })
    .compile();
  app = modulo.createNestApplication({ logger: false });
  await app.listen(0, "127.0.0.1");
  url = await app.getUrl();

  const tercero = async (cuerpo: Record<string, unknown>) =>
    (await pedir("POST", "/terceros", CONTADOR, cuerpo)).cuerpo["id"] as string;
  proveedorId = await tercero({
    nombre: "Totalynk",
    nit: "0000-000000-104-0",
    nrc: "123456-7",
    esProveedor: true,
  });
  clienteId = await tercero({
    nombre: "Tecno Plaza",
    nit: "1234-567890-123-0",
    nrc: "245871-4",
    esCliente: true,
  });
}, 60_000);

afterAll(async () => {
  await app?.close();
  await c?.end();
});

const saldoDe = async (documentoId: string) =>
  (await c.query(`select interno.saldo_documento($1, true)::text as saldo`, [documentoId])).rows[0]
    .saldo as string;

describe("abonos simultáneos sobre el mismo documento", () => {
  it("de cuatro abonos por el total de una compra, solo uno se acepta y el saldo no es negativo", async () => {
    const doc = await compra(1000);
    const resultados = await Promise.all(
      [1, 2, 3, 4].map(() => abono("compra", [{ documentoId: doc.id, monto: doc.totalNeto }])),
    );
    const aceptados = resultados.filter((r) => r.status === 201).length;
    expect(aceptados, JSON.stringify(resultados.map((r) => r.status))).toBe(1);
    expect(Number(await saldoDe(doc.id))).toBeGreaterThanOrEqual(0);
  });

  it("lo mismo en una venta cobrada en paralelo", async () => {
    const doc = await venta(500);
    const resultados = await Promise.all(
      [1, 2, 3].map(() => abono("venta", [{ documentoId: doc.id, monto: doc.totalNeto }])),
    );
    expect(resultados.filter((r) => r.status === 201).length).toBe(1);
    expect(Number(await saldoDe(doc.id))).toBeGreaterThanOrEqual(0);
  });
});
