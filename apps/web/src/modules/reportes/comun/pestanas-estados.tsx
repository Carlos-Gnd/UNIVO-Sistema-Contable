import { Enlace } from "@/components/enlace";
import { TEXTOS_ESTADOS_FINANCIEROS } from "./textos-estados-financieros";

/** Pestañas «Estado de resultados» y «Balance general» de la pantalla Estados financieros (prototipo). */
export function PestanasEstados({
  empresaId,
  activa,
}: {
  empresaId: string;
  activa: "resultados" | "balance";
}) {
  const base = `/empresas/${encodeURIComponent(empresaId)}/estados`;
  const items = [
    { id: "resultados" as const, href: base },
    { id: "balance" as const, href: `${base}/balance-general` },
  ];
  return (
    <nav aria-label={TEXTOS_ESTADOS_FINANCIEROS.titulo} className="flex gap-1 border-b border-border">
      {items.map(({ id, href }) => (
        <Enlace
          key={id}
          href={href}
          aria-current={activa === id ? "page" : undefined}
          className={`-mb-px inline-flex h-10 items-center border-b-2 px-3 text-sm font-medium ${
            activa === id
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          {TEXTOS_ESTADOS_FINANCIEROS.pestanas[id]}
        </Enlace>
      ))}
    </nav>
  );
}
