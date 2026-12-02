import { useState } from "react";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import type { RolDemo } from "@contable/shared";
import { mensajeDeAcceso } from "@/components/auth/error-acceso";

export type DemoLabels = {
  open: string;
  title: string;
  description: string;
  back: string;
  entering: string;
  error: string;
  roles: { rol: RolDemo; name: string; description: string }[];
};

type PanelDemoProps = {
  labels: DemoLabels;
  onBack: () => void;
  onSelect: (rol: RolDemo) => void | Promise<void>;
};

/** Elección del rol con el que se entra a la empresa de demostración (sin credenciales propias). */
export function PanelDemo({ labels, onBack, onSelect }: PanelDemoProps) {
  const [entrando, setEntrando] = useState<RolDemo>();
  const [error, setError] = useState<string>();

  async function elegir(rol: RolDemo) {
    setError(undefined);
    setEntrando(rol);
    try {
      await onSelect(rol);
    } catch (e) {
      setError(mensajeDeAcceso(e, labels.error));
      setEntrando(undefined);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-[40px]! leading-tight! font-normal! tracking-tight text-foreground">
          {labels.title}
        </h1>
        <p className="text-base leading-7 text-muted-foreground sm:text-lg">{labels.description}</p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {labels.roles.map(({ rol, name, description }) => (
          <li key={rol}>
            <button
              type="button"
              disabled={entrando !== undefined}
              onClick={() => void elegir(rol)}
              className="flex h-full w-full flex-col items-start gap-1.5 rounded-xl border border-input bg-card p-4 text-left transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60"
            >
              <span className="flex items-center gap-2 text-base font-semibold text-foreground">
                {name}
                {entrando === rol && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
              </span>
              <span className="text-sm leading-6 text-muted-foreground">
                {entrando === rol ? labels.entering : description}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {error && (
        <p aria-live="polite" className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={entrando !== undefined}
        onClick={onBack}
        className="inline-flex items-center gap-2 text-base text-muted-foreground underline decoration-input underline-offset-4 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {labels.back}
      </button>
    </div>
  );
}
