import { Injectable, Logger, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  CORREOS_DEMO,
  NIT_EMPRESA_DEMOSTRACION,
  type RolDemo,
  type SesionDemo,
} from "@contable/shared";
import { BaseDatos } from "../../compartido/base-datos.js";

/**
 * Acceso a la empresa de demostración sin credenciales (login > «Iniciar usuarios demo»).
 *
 * No hay contraseñas compartidas: se genera un enlace mágico de un solo uso para la cuenta del rol y se devuelve
 * su `token_hash`, que la web canjea en Supabase. Solo sirve para las cuatro cuentas demo, que tienen membresía
 * únicamente en la empresa de demostración. Está apagado salvo que DEMO_ACCESO_HABILITADO sea "true".
 */
@Injectable()
export class DemoSesionService {
  private readonly logger = new Logger(DemoSesionService.name);
  private cliente: SupabaseClient | undefined;

  constructor(private readonly baseDatos: BaseDatos) {}

  async iniciar(rol: RolDemo): Promise<SesionDemo> {
    if (process.env["DEMO_ACCESO_HABILITADO"] !== "true") {
      throw new NotFoundException("El acceso de demostración no está habilitado.");
    }
    const empresa = await this.baseDatos.prisma.empresa.findFirst({
      where: { nit: NIT_EMPRESA_DEMOSTRACION },
      select: { id: true },
    });
    if (!empresa) throw new ServiceUnavailableException("No existe la empresa de demostración.");

    const { data, error } = await this.getClient().auth.admin.generateLink({
      type: "magiclink",
      email: CORREOS_DEMO[rol],
    });
    const tokenHash = data?.properties?.hashed_token;
    if (error || !tokenHash) {
      this.logger.warn(`No se pudo generar la sesión demo (${rol}): ${error?.message ?? "sin token"}`);
      throw new ServiceUnavailableException("No se pudo iniciar la demostración. Inténtalo de nuevo.");
    }
    return { tokenHash, empresaId: empresa.id };
  }

  private getClient(): SupabaseClient {
    if (this.cliente) return this.cliente;
    const supabaseUrl = process.env["SUPABASE_URL"];
    const secretKey = process.env["SUPABASE_SECRET_KEY"];
    if (!supabaseUrl || !secretKey) {
      throw new ServiceUnavailableException("Falta configurar SUPABASE_URL o SUPABASE_SECRET_KEY");
    }
    this.cliente = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
    });
    return this.cliente;
  }
}
