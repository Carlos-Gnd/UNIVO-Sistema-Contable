import { lazy } from "react";
import type { DefinicionRuta } from "@/app/rutas";

const PantallaListaPartidas = lazy(() =>
  import("./pantalla-lista-partidas").then((m) => ({ default: m.PantallaListaPartidas })),
);

export default [
  { patron: "/empresas/:empresaId/partidas", componente: PantallaListaPartidas },
] satisfies DefinicionRuta[];
