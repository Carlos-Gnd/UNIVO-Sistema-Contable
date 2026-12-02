import { Body, Controller, ForbiddenException, Param, ParseUUIDPipe, Post } from "@nestjs/common";
import { esCorreoDemo, invitarUsuarioSchema } from "@contable/shared";
import { UsuarioActual, type Usuario } from "../../compartido/usuario-actual.js";
import { validar } from "../../compartido/validacion.js";
import { InvitacionService } from "./invitacion.service.js";
import { AutorizaEnCasoDeUso } from "../../compartido/permiso.decorator.js";

@Controller("empresas/:empresaId/usuarios/invitaciones")
export class InvitacionController {
  constructor(private readonly invitacionService: InvitacionService) {}

  @AutorizaEnCasoDeUso("El caso de uso valida usuarios.gestionar.")
  @Post()
  invitar(
    @Param("empresaId", ParseUUIDPipe) empresaId: string,
    @UsuarioActual() usuario: Usuario,
    @Body() cuerpo: unknown,
  ): Promise<{ mensaje: string }> {
    // Las cuentas de la demostración no envían invitaciones: cada una manda un correo real desde Supabase
    if (esCorreoDemo(usuario.email ?? "")) {
      throw new ForbiddenException("Las cuentas de demostración no pueden invitar usuarios.");
    }
    const datos = validar(invitarUsuarioSchema, cuerpo);
    return this.invitacionService.invitar(empresaId, usuario.id, datos);
  }
}
