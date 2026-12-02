import { lazy } from "react";
import type { DefinicionRuta } from "@/app/rutas";

const PantallaInicio = lazy(() => import("./pantalla-inicio").then((m) => ({ default: m.PantallaInicio })));

export default [
  { patron: "/empresas/:empresaId/tablero", componente: PantallaInicio },
] satisfies DefinicionRuta[];
