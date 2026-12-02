// Anulación genérica de una partida con dependientes: se rechaza (409) mientras otro módulo dependa de ella.
// Usa una base propia (contable_api_anulacion_dependientes) para correr en paralelo con las demás pruebas.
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
  const urlBase = await basePropia("contable_api_anulacion_dependientes");
  c = await reiniciarBase(urlBase);
  emp = await crearEmpresaComercial(c, "0614-010190-101-5");
  await crearUsuario(c, CONTADOR, 2, emp);
  await crearUsuario(c, AUXILIAR, 3, emp, [emp.sucursalId]);
  await crearUsuario(c, CONSULTA, 4, emp, [emp.sucursalId]);
  cajaId = await emp.cuenta("110101");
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

const contabilizar = (partidaId: string) =>
  c.query("update partidas set estado = 'contabilizada' where id = $1", [partidaId]);
const anular = (partidaId: string) =>
  pedir("POST", `/partidas/${partidaId}/anular`, CONTADOR, { motivo: "Prueba" });

describe("anulación genérica con dependientes", () => {
  it("una venta con abonos vigentes no se anula hasta anular sus abonos", async () => {
    const doc = await venta(1000);
    await contabilizar(doc.partidaId!);
    const a = await abono("venta", [{ documentoId: doc.id, monto: "100.00" }]);
    expect(a.status, JSON.stringify(a.cuerpo)).toBe(201);
    await contabilizar(a.cuerpo["partidaId"] as string);

    const bloqueada = await anular(doc.partidaId!);
    expect(bloqueada.status).toBe(409);
    expect(JSON.stringify(bloqueada.cuerpo)).toContain("abonos vigentes");

    const anulaAbono = await anular(a.cuerpo["partidaId"] as string);
    expect(anulaAbono.status, JSON.stringify(anulaAbono.cuerpo)).toBe(200);
    expect((await anular(doc.partidaId!)).status).toBe(200);
  });

  it("una venta con una nota de crédito vigente no se anula", async () => {
    const doc = await venta(500);
    await contabilizar(doc.partidaId!);
    const n = await pedir("POST", "/notas-comerciales", CONTADOR, {
      documentoId: doc.id,
      tipo: "credito",
      motivo: "rebaja",
      numeroNota: `NC-${++serie}`,
      fecha: "2026-10-12",
      lineas: [{ lineaOrden: 1, monto: "50.00" }],
    });
    expect(n.status, JSON.stringify(n.cuerpo)).toBe(201);
    await contabilizar((n.cuerpo as { partidaId: string }).partidaId);
    const bloqueada = await anular(doc.partidaId!);
    expect(bloqueada.status).toBe(409);
    expect(JSON.stringify(bloqueada.cuerpo)).toContain("notas");
  });

  it("una venta sin dependientes sí se anula por la vía genérica", async () => {
    const doc = await venta(200);
    await contabilizar(doc.partidaId!);
    expect((await anular(doc.partidaId!)).status).toBe(200);
  });
});
