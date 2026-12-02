import { ServiceUnavailableException, Injectable } from "@nestjs/common";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface AuthenticatedUser {
  id: string;
  email?: string;
}

/** Algoritmos con los que Supabase firma los tokens de este proyecto (claves asimétricas); configurable. */
const algoritmosPermitidos = () =>
  new Set(
    (process.env["JWT_ALGORITMOS_PERMITIDOS"] ?? "ES256,RS256")
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean),
  );

/**
 * Revisa la cabecera del JWT sin verificarlo: un token con otro algoritmo (HS256, none) o sin `kid` no puede ser de
 * este proyecto y, si se enviara a Supabase, cada petición provocaría una llamada saliente a /auth/v1/user.
 */
export function cabeceraJwtPlausible(token: string): boolean {
  try {
    const [cabecera] = token.split(".");
    if (!cabecera || token.split(".").length !== 3) return false;
    const datos = JSON.parse(Buffer.from(cabecera, "base64url").toString("utf8")) as {
      alg?: unknown;
      kid?: unknown;
    };
    return (
      typeof datos.alg === "string" && algoritmosPermitidos().has(datos.alg) && typeof datos.kid === "string"
    );
  } catch {
    return false;
  }
}

@Injectable()
export class SupabaseAuthService {
  private client: SupabaseClient | undefined;

  async verificarToken(accessToken: string): Promise<AuthenticatedUser | null> {
    // Un token de otra forma no es de este proyecto: se descarta sin llamar a Supabase
    if (!cabeceraJwtPlausible(accessToken)) return null;
    try {
      const { data, error } = await this.getClient().auth.getClaims(accessToken);

      if (error) {
        if (error.status === undefined || error.status >= 500) {
          throw new ServiceUnavailableException(
            "El servicio de autenticación de Supabase no está disponible",
          );
        }

        return null;
      }

      if (!data) {
        return null;
      }

      const id = data.claims.sub;

      if (typeof id !== "string" || id.length === 0) {
        return null;
      }

      // Solo cuentas de personas con sesión de usuario: no las anónimas ni tokens de otra audiencia (por ejemplo, el rol de servicio)
      const audiencia = data.claims.aud;
      const esDeUsuario = Array.isArray(audiencia)
        ? audiencia.includes("authenticated")
        : audiencia === "authenticated";
      if (data.claims.is_anonymous === true || !esDeUsuario) return null;

      const email = data.claims.email;

      return typeof email === "string" ? { id, email } : { id };
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      throw new ServiceUnavailableException("No se pudo verificar el token con Supabase");
    }
  }

  private getClient(): SupabaseClient {
    if (this.client) {
      return this.client;
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !publishableKey) {
      throw new ServiceUnavailableException("Falta configurar SUPABASE_URL o SUPABASE_PUBLISHABLE_KEY");
    }

    this.client = createClient(supabaseUrl, publishableKey, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    });

    return this.client;
  }
}
