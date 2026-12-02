import { ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { describe, expect, it, vi } from "vitest";
import { Public } from "./public.decorator.js";
import { SupabaseAuthGuard } from "./supabase-auth.guard.js";
import { SupabaseAuthService, type AuthenticatedUser } from "./supabase-auth.service.js";

class ControladorDePrueba {
  @Public()
  rutaPublica(): void {}

  rutaProtegida(): void {}
}

@Public()
class ControladorPublico {
  ruta(): void {}
}

const usuario: AuthenticatedUser = { id: "usuario-123", email: "usuario@ejemplo.com" };

function crearContexto(
  authorization: string | undefined,
  handler: () => void,
  controlador: typeof ControladorDePrueba | typeof ControladorPublico = ControladorDePrueba,
): {
  context: ExecutionContext;
  request: { headers: Record<string, string | undefined>; user?: AuthenticatedUser };
} {
  const request: {
    headers: Record<string, string | undefined>;
    user?: AuthenticatedUser;
  } = {
    headers: authorization ? { authorization } : {},
  };

  const context = {
    getClass: () => controlador,
    getHandler: () => handler,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;

  return { context, request };
}

function crearGuard(verificarToken: (token: string) => Promise<AuthenticatedUser | null>) {
  const servicio = { verificarToken } as SupabaseAuthService;
  return new SupabaseAuthGuard(new Reflector(), servicio);
}

describe("SupabaseAuthGuard", () => {
  it("permite rutas públicas sin consultar Supabase", async () => {
    const verificarToken = vi.fn();
    const guard = crearGuard(verificarToken);
    const { context } = crearContexto(undefined, ControladorDePrueba.prototype.rutaPublica);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(verificarToken).not.toHaveBeenCalled();
  });

  it("permite que un controlador completo sea público", async () => {
    const verificarToken = vi.fn();
    const guard = crearGuard(verificarToken);
    const { context } = crearContexto(undefined, ControladorPublico.prototype.ruta, ControladorPublico);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(verificarToken).not.toHaveBeenCalled();
  });

  it("rechaza solicitudes sin token Bearer", async () => {
    const verificarToken = vi.fn();
    const guard = crearGuard(verificarToken);
    const { context } = crearContexto(undefined, ControladorDePrueba.prototype.rutaProtegida);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(verificarToken).not.toHaveBeenCalled();
  });

  it("rechaza un token que Supabase no reconoce", async () => {
    const guard = crearGuard(vi.fn().mockResolvedValue(null));
    const { context } = crearContexto("Bearer token-invalido", ControladorDePrueba.prototype.rutaProtegida);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("valida el token y agrega el usuario autenticado a la solicitud", async () => {
    const verificarToken = vi.fn().mockResolvedValue(usuario);
    const guard = crearGuard(verificarToken);
    const { context, request } = crearContexto(
      "Bearer token-valido",
      ControladorDePrueba.prototype.rutaProtegida,
    );

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(verificarToken).toHaveBeenCalledWith("token-valido");
    expect(request.user).toBe(usuario);
  });

  it.each([
    ["en minúsculas", "bearer token-valido"],
    ["con espacios de más", "  Bearer    token-valido  "],
  ])("acepta el esquema Bearer %s", async (_caso, authorization) => {
    const verificarToken = vi.fn().mockResolvedValue(usuario);
    const guard = crearGuard(verificarToken);
    const { context } = crearContexto(authorization, ControladorDePrueba.prototype.rutaProtegida);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(verificarToken).toHaveBeenCalledWith("token-valido");
  });

  it.each([
    ["otro esquema de autenticación", "Basic dXN1YXJpbzpjbGF2ZQ=="],
    ["Bearer sin token", "Bearer"],
    ["Bearer con espacios y sin token", "Bearer    "],
    ["un token con espacios", "Bearer token con espacios"],
    ["el token sin el esquema", "token-valido"],
  ])("rechaza %s sin consultar Supabase", async (_caso, authorization) => {
    const verificarToken = vi.fn();
    const guard = crearGuard(verificarToken);
    const { context } = crearContexto(authorization, ControladorDePrueba.prototype.rutaProtegida);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(verificarToken).not.toHaveBeenCalled();
  });

  it("rechaza el encabezado Authorization repetido", async () => {
    const verificarToken = vi.fn();
    const guard = crearGuard(verificarToken);
    const { context, request } = crearContexto(undefined, ControladorDePrueba.prototype.rutaProtegida);
    (request.headers as Record<string, string | string[] | undefined>).authorization = [
      "Bearer uno",
      "Bearer dos",
    ];

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(verificarToken).not.toHaveBeenCalled();
  });

  it("no agrega usuario a la solicitud cuando rechaza el token", async () => {
    const guard = crearGuard(vi.fn().mockResolvedValue(null));
    const { context, request } = crearContexto(
      "Bearer token-invalido",
      ControladorDePrueba.prototype.rutaProtegida,
    );

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(request.user).toBeUndefined();
  });

  it("propaga 503 cuando Supabase no está disponible", async () => {
    const guard = crearGuard(
      vi.fn().mockRejectedValue(new ServiceUnavailableException("Supabase no disponible")),
    );
    const { context } = crearContexto("Bearer token-valido", ControladorDePrueba.prototype.rutaProtegida);

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it("tras muchos tokens rechazados desde una IP responde 429 a los tokens de forma ajena, no a los plausibles", async () => {
    const verificarToken = vi.fn().mockResolvedValue(null);
    const guard = crearGuard(verificarToken);
    const plausible = `${Buffer.from(JSON.stringify({ alg: "ES256", kid: "k" })).toString("base64url")}.e30.firma`;
    const intento = (token: string) => {
      const { context, request } = crearContexto(
        `Bearer ${token}`,
        ControladorDePrueba.prototype.rutaProtegida,
      );
      (request as { ip?: string }).ip = "10.0.0.9";
      return guard.canActivate(context);
    };
    for (let i = 0; i < 30; i++) await expect(intento("falso")).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(intento("falso")).rejects.toMatchObject({ status: 429 });
    expect(verificarToken).toHaveBeenCalledTimes(30);
    // Un token con la forma de los del proyecto se sigue verificando aunque la IP esté sobre el tope de los ajenos
    verificarToken.mockResolvedValueOnce({ id: "u1" });
    await expect(intento(plausible)).resolves.toBe(true);
  });

  it("fabricar una cabecera plausible no evita el límite: tiene su propio tope, más alto", async () => {
    const verificarToken = vi.fn().mockResolvedValue(null);
    const guard = crearGuard(verificarToken);
    const plausible = `${Buffer.from(JSON.stringify({ alg: "ES256", kid: "k" })).toString("base64url")}.e30.falsa`;
    const intento = () => {
      const { context, request } = crearContexto(
        `Bearer ${plausible}`,
        ControladorDePrueba.prototype.rutaProtegida,
      );
      (request as { ip?: string }).ip = "10.0.0.7";
      return guard.canActivate(context);
    };
    for (let i = 0; i < 300; i++) await expect(intento()).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(intento()).rejects.toMatchObject({ status: 429 });
    expect(verificarToken).toHaveBeenCalledTimes(300);
  });
});
