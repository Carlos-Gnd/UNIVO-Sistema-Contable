import { lazy } from "react";
import type { DefinicionRuta } from "@/app/rutas";

const PantallaFinDemo = lazy(() =>
  import("./pantalla-fin-demo").then((m) => ({ default: m.PantallaFinDemo })),
);

/** Cierre de la demostración: se abre sin sesión, al terminar el recorrido como usuario demo. */
export default [
  { patron: "/demostracion/fin", componente: PantallaFinDemo, publica: true },
] satisfies DefinicionRuta[];
