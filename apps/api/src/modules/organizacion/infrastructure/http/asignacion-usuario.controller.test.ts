import { ForbiddenException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";
import { CORREOS_DEMO } from "@contable/shared";
import { AsignacionUsuarioController } from "./asignacion-usuario.controller.js";

const ID = "11111111-1111-4111-8111-111111111111";
const CUERPO = { rol: "contador", sucursales: [] };

describe("AsignacionUsuarioController", () => {
  it("una cuenta de demostración no cambia roles", () => {
    const ejecutar = vi.fn();
    const controlador = new AsignacionUsuarioController({ ejecutar } as never, {} as never);
    expect(() =>
      controlador.asignar(ID, ID, { id: "u1", email: CORREOS_DEMO.administrador }, CUERPO),
    ).toThrow(ForbiddenException);
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it("un usuario normal sigue asignando roles", async () => {
    const ejecutar = vi.fn().mockResolvedValue({ mensaje: "ok" });
    const controlador = new AsignacionUsuarioController({ ejecutar } as never, {} as never);
    await controlador.asignar(ID, ID, { id: "u1", email: "admin@empresa.com" }, CUERPO);
    expect(ejecutar).toHaveBeenCalled();
  });
});
