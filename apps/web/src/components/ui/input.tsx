import * as React from "react";
import { cn } from "cn";
import { InputFecha } from "./input-fecha";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  // Las fechas y los meses se escriben por partes (dd/mm/aaaa) y se pueden elegir en un calendario
  if (type === "date" || type === "month") {
    const { value, onChange, min, max, ...resto } = props;
    delete resto.defaultValue;
    return (
      <InputFecha
        {...resto}
        modo={type === "date" ? "fecha" : "mes"}
        value={typeof value === "string" ? value : ""}
        onChange={onChange}
        min={typeof min === "string" ? min : undefined}
        max={typeof max === "string" ? max : undefined}
        className={className}
      />
    );
  }
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
