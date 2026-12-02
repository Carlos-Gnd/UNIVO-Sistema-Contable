import { z } from "zod";

/** Roles con los que se puede entrar a la empresa de demostración sin credenciales propias. */
export const ROLES_DEMO = ["administrador", "contador", "auxiliar", "consulta"] as const;
export type RolDemo = (typeof ROLES_DEMO)[number];

/** Cuenta de Supabase Auth de cada rol de la demostración; solo tienen membresía en la empresa de demostración. */
export const CORREOS_DEMO: Record<RolDemo, string> = {
  administrador: "demo.administrador@equus.test",
  contador: "demo.contador@equus.test",
  auxiliar: "demo.auxiliar@equus.test",
  consulta: "demo.consulta@equus.test",
};

export const esCorreoDemo = (correo: string) =>
  (Object.values(CORREOS_DEMO) as string[]).includes(correo.trim().toLowerCase());

export const iniciarDemoSchema = z.object({ rol: z.enum(ROLES_DEMO) });
export type IniciarDemo = z.infer<typeof iniciarDemoSchema>;

/**
 * Credencial de un solo uso para abrir la sesión del usuario demo: la web la canjea en Supabase con
 * `verifyOtp({ token_hash, type: "magiclink" })`. No hay contraseñas compartidas.
 */
export interface SesionDemo {
  tokenHash: string;
  /** Empresa de demostración a la que se entra */
  empresaId: string;
}
