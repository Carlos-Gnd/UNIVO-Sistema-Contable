import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PUBLIC_ROUTE_KEY } from "./public.decorator.js";
import {
  SupabaseAuthService,
  cabeceraJwtPlausible,
  type AuthenticatedUser,
} from "./supabase-auth.service.js";

const VENTANA_MS = 60_000;
const MAXIMO_RECHAZOS = 30;

interface AuthenticatedRequest {
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
  user?: AuthenticatedUser;
}

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  /** Tokens rechazados por IP en la última ventana (por instancia): el limitador general corre después de este guard. */
  private readonly rechazos = new Map<string, { desde: number; cuenta: number }>();

  constructor(
    private readonly reflector: Reflector,
    private readonly supabaseAuth: SupabaseAuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_ROUTE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match = typeof authorization === "string" ? /^Bearer\s+(\S+)$/i.exec(authorization.trim()) : null;

    const accessToken = match?.[1];

    if (!accessToken) {
      throw new UnauthorizedException("Se requiere un token Bearer de Supabase");
    }

    const ip = request.ip ?? "desconocida";
    // Pasado el tope solo se cierra el paso a los tokens que no tienen la forma de los del proyecto: quien comparte la
    // IP (una red de oficina o de clase) con un atacante sigue entrando con su token real
    if (this.excedeRechazos(ip) && !cabeceraJwtPlausible(accessToken)) {
      throw new HttpException("Demasiados intentos con un token no válido.", HttpStatus.TOO_MANY_REQUESTS);
    }
    const user = await this.supabaseAuth.verificarToken(accessToken);

    if (!user) {
      this.registrarRechazo(ip);
      throw new UnauthorizedException("El token de Supabase no es válido");
    }

    request.user = user;
    return true;
  }

  private excedeRechazos(ip: string): boolean {
    const r = this.rechazos.get(ip);
    return r !== undefined && Date.now() - r.desde < VENTANA_MS && r.cuenta >= MAXIMO_RECHAZOS;
  }

  /** Quita las entradas vencidas y, si aun así no hay lugar, las más antiguas (el Map conserva el orden de alta). */
  private expirarRechazos(ahora: number): void {
    for (const [ip, r] of this.rechazos) if (ahora - r.desde >= VENTANA_MS) this.rechazos.delete(ip);
    for (const ip of this.rechazos.keys()) {
      if (this.rechazos.size < 9_000) break;
      this.rechazos.delete(ip);
    }
  }

  private registrarRechazo(ip: string): void {
    const ahora = Date.now();
    const r = this.rechazos.get(ip);
    if (!r || ahora - r.desde >= VENTANA_MS) {
      if (this.rechazos.size >= 10_000) this.expirarRechazos(ahora);
      this.rechazos.set(ip, { desde: ahora, cuenta: 1 });
    } else {
      r.cuenta += 1;
    }
  }
}
