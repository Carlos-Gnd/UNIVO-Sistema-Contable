import { ArrowLeft, Mail } from "lucide-react";
import { navegar } from "@/app/navegacion";
import { Isologo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TEXTOS_FIN_DEMO as T } from "./textos";

/** Correo al que se solicitan credenciales; se define en VITE_CORREO_CONTACTO. */
const correoContacto = () => (import.meta.env.VITE_CORREO_CONTACTO as string | undefined)?.trim() || null;

/** Cierre de la demostración (pública): contacto para pedir credenciales y plan para usar el sistema. */
export function PantallaFinDemo() {
  const correo = correoContacto();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex items-center gap-3">
        <Isologo alto={40} />
        <div>
          <p className="text-lg font-semibold">{T.marca}</p>
          <p className="text-sm text-muted-foreground">{T.subtitulo}</p>
        </div>
      </header>

      <div>
        <h1 className="text-[32px] font-normal tracking-tight">{T.titulo}</h1>
        <p className="mt-2 text-muted-foreground">{T.descripcion}</p>
      </div>

      <Card className="grid gap-3 p-6">
        <h2 className="text-lg font-semibold">{T.contacto.titulo}</h2>
        <p className="text-sm text-muted-foreground">{T.contacto.descripcion}</p>
        {correo ? (
          <div>
            <Button asChild>
              <a href={`mailto:${correo}?subject=${encodeURIComponent(T.contacto.asunto)}`}>
                <Mail aria-hidden="true" />
                {T.contacto.boton}
              </a>
            </Button>
            <p className="mt-2 text-sm font-semibold">{correo}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{T.contacto.sinCorreo}</p>
        )}
      </Card>

      <Card className="grid gap-4 p-6">
        <h2 className="text-lg font-semibold">{T.plan.titulo}</h2>
        <ol className="grid gap-3">
          {T.plan.pasos.map(([titulo, detalle], i) => (
            <li key={titulo} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span>
                <b className="block font-semibold">{titulo}</b>
                <span className="text-sm text-muted-foreground">{detalle}</span>
              </span>
            </li>
          ))}
        </ol>
      </Card>

      <div>
        <Button variant="outline" onClick={() => navegar("/", { reemplazar: true })}>
          <ArrowLeft aria-hidden="true" />
          {T.volver}
        </Button>
      </div>
    </main>
  );
}
