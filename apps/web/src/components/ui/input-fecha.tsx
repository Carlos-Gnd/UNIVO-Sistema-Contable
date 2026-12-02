import * as React from "react";
import { CalendarDays } from "lucide-react";
import { cn } from "cn";
import { enmascarar, isoATexto, textoAIso, type Modo } from "./mascara-fecha";

type Props = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "min" | "max"
> & {
  modo?: Modo;
  /** AAAA-MM-DD (AAAA-MM en modo mes); vacío si no hay fecha */
  value?: string;
  onChange?: (evento: React.ChangeEvent<HTMLInputElement>) => void;
  min?: string;
  max?: string;
};

/**
 * Campo de fecha: se escribe por partes como dd/mm/aaaa (las barras se ponen solas) o se elige en el calendario. Hacia
 * el resto del sistema entrega el mismo valor ISO que un input de tipo date: AAAA-MM-DD, o vacío mientras la fecha esté
 * incompleta o no exista.
 */
function InputFecha({
  modo = "fecha",
  value = "",
  onChange,
  min,
  max,
  className,
  disabled,
  readOnly,
  ...props
}: Props) {
  // Lo escrito a medias se conserva mientras coincida con el valor recibido (vacío si está incompleto); si el valor
  // cambia desde fuera (por ejemplo, al limpiar el formulario), manda el valor recibido
  const [escrito, setEscrito] = React.useState<string | null>(null);
  const texto = escrito !== null && textoAIso(escrito, modo) === value ? escrito : isoATexto(value, modo);
  const selector = React.useRef<HTMLInputElement>(null);

  const avisar = (iso: string) => {
    onChange?.({
      target: { value: iso, name: props.name ?? "", id: props.id ?? "" },
      currentTarget: { value: iso, name: props.name ?? "", id: props.id ?? "" },
    } as unknown as React.ChangeEvent<HTMLInputElement>);
  };

  const alEscribir = (e: React.ChangeEvent<HTMLInputElement>) => {
    const crudo = e.target.value;
    // Un valor ISO completo (pegado, o puesto por una prueba o el autocompletado) se acepta tal cual
    const directo = modo === "fecha" ? /^\d{4}-\d{2}-\d{2}$/.test(crudo) : /^\d{4}-\d{2}$/.test(crudo);
    const nuevo = directo ? isoATexto(crudo, modo) : enmascarar(crudo, modo, crudo.length < texto.length);
    setEscrito(nuevo);
    const iso = textoAIso(nuevo, modo);
    if (iso !== value) avisar(iso);
  };

  const alElegir = (iso: string) => {
    setEscrito(isoATexto(iso, modo));
    avisar(iso);
  };

  return (
    <div className={cn("relative h-8 w-full min-w-0", className)}>
      <input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        data-slot="input"
        placeholder={modo === "fecha" ? "dd/mm/aaaa" : "mm/aaaa"}
        maxLength={modo === "fecha" ? 10 : 7}
        value={texto}
        onChange={alEscribir}
        disabled={disabled}
        readOnly={readOnly}
        className="h-full w-full min-w-0 rounded-lg border border-input bg-transparent py-1 pr-9 pl-2.5 text-base tabular-nums transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30"
      />
      {!disabled && !readOnly && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Abrir calendario"
            onClick={() => selector.current?.showPicker?.()}
            className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <CalendarDays aria-hidden="true" className="size-4" />
          </button>
          <input
            ref={selector}
            type={modo === "fecha" ? "date" : "month"}
            tabIndex={-1}
            aria-hidden="true"
            value={value}
            min={min}
            max={max}
            onChange={(e) => alElegir(e.target.value)}
            className="pointer-events-none absolute right-0 bottom-0 size-0 opacity-0"
          />
        </>
      )}
    </div>
  );
}

export { InputFecha };
