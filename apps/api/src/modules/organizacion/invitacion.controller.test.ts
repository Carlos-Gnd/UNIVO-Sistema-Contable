import { ForbiddenException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";
import { CORREOS_DEMO } from "@contable/shared";
import { InvitacionController } from "./invitacion.controller.js";

const EMPRESA = "11111111-1111-4111-8111-111111111111";
const CUERPO = { correo: "nuevo@gmail.com", rol: "contador" };

describe("InvitacionController", () => {
  it("una cuenta de demostración no puede invitar usuarios", () => {
    const invitar = vi.fn();
    const controlador = new InvitacionController({ invitar } as never);
    expect(() =>
      controlador.invitar(EMPRESA, { id: "u1", email: CORREOS_DEMO.administrador }, CUERPO),
    ).toThrow(ForbiddenException);
    expect(invitar).not.toHaveBeenCalled();
  });

  it("un usuario normal sigue invitando", async () => {
    const invitar = vi.fn().mockResolvedValue({ mensaje: "ok" });
    const controlador = new InvitacionController({ invitar } as never);
    await controlador.invitar(EMPRESA, { id: "u1", email: "contador@empresa.com" }, CUERPO);
    expect(invitar).toHaveBeenCalled();
  });
});
