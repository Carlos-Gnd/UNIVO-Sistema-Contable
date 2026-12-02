import { NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CORREOS_DEMO } from "@contable/shared";
import { DemoSesionService } from "./demo-sesion.service.js";

function crear(generarEnlace: ReturnType<typeof vi.fn>, empresa: { id: string } | null = { id: "e1" }) {
  const baseDatos = { prisma: { empresa: { findFirst: vi.fn().mockResolvedValue(empresa) } } };
  const servicio = new DemoSesionService(baseDatos as never);
  (servicio as unknown as { cliente: unknown }).cliente = {
    auth: { admin: { generateLink: generarEnlace } },
  };
  return { servicio, baseDatos };
}

afterEach(() => vi.unstubAllEnvs());

describe("DemoSesionService", () => {
  it("está apagado salvo que DEMO_ACCESO_HABILITADO sea true", async () => {
    const generar = vi.fn();
    await expect(crear(generar).servicio.iniciar("contador")).rejects.toBeInstanceOf(NotFoundException);
    expect(generar).not.toHaveBeenCalled();
  });

  it("genera el enlace de la cuenta del rol y devuelve su token y la empresa demo", async () => {
    vi.stubEnv("DEMO_ACCESO_HABILITADO", "true");
    const generar = vi.fn().mockResolvedValue({ data: { properties: { hashed_token: "abc" } }, error: null });
    const r = await crear(generar).servicio.iniciar("auxiliar");
    expect(generar).toHaveBeenCalledWith({ type: "magiclink", email: CORREOS_DEMO.auxiliar });
    expect(r).toEqual({ tokenHash: "abc", empresaId: "e1" });
  });

  it("falla con 503 si Supabase no entrega el token", async () => {
    vi.stubEnv("DEMO_ACCESO_HABILITADO", "true");
    const generar = vi.fn().mockResolvedValue({ data: null, error: { message: "x" } });
    await expect(crear(generar).servicio.iniciar("consulta")).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it("falla con 503 si no existe la empresa de demostración", async () => {
    vi.stubEnv("DEMO_ACCESO_HABILITADO", "true");
    await expect(crear(vi.fn(), null).servicio.iniciar("administrador")).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it("cada rol tiene su propia cuenta demo", () => {
    expect(new Set(Object.values(CORREOS_DEMO)).size).toBe(4);
  });
});
