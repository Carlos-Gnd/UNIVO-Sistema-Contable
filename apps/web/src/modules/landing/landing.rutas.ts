import { lazy } from "react";
import type { DefinicionRuta } from "@/app/rutas";

const PantallaLanding = lazy(() =>
  import("./pantalla-landing").then((m) => ({ default: m.PantallaLanding })),
);

/** Presentación pública del sistema: se abre sin iniciar sesión. */
export default [
  { patron: "/sistema", componente: PantallaLanding, publica: true },
] satisfies DefinicionRuta[];
