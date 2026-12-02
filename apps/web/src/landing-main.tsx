// Entrada propia de la presentación pública (/sistema): solo React y la landing, sin el resto de la aplicación,
// para que abra rápido. Dentro del sistema, la misma pantalla sigue disponible como ruta pública.
import "@fontsource-variable/nunito";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PantallaLanding } from "./modules/landing/pantalla-landing";

const raiz = document.getElementById("root");
if (!raiz) throw new Error("No se encontró el elemento raíz de la presentación.");

createRoot(raiz).render(
  <StrictMode>
    <PantallaLanding />
  </StrictMode>,
);
