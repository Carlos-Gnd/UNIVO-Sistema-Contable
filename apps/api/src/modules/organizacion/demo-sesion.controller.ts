import { Body, Controller, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { iniciarDemoSchema, type SesionDemo } from "@contable/shared";
import { Public } from "../../auth/public.decorator.js";
import { validar } from "../../compartido/validacion.js";
import { DemoSesionService } from "./demo-sesion.service.js";

/** Acceso público a la empresa de demostración: sin sesión previa, limitado por IP. */
@Controller("demo")
@Public()
@Throttle({ default: { limit: 20, ttl: 60_000 } })
export class DemoSesionController {
  constructor(private readonly servicio: DemoSesionService) {}

  @Post("sesion")
  iniciar(@Body() cuerpo: unknown): Promise<SesionDemo> {
    return this.servicio.iniciar(validar(iniciarDemoSchema, cuerpo).rol);
  }
}
