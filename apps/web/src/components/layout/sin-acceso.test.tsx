import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderizar } from "@/test/render";
import { simularApi } from "@/test/api-simulada";
import { LayoutPrincipal } from "./layout-principal";

const abrir = (ruta: string, permisos: Parameters<typeof renderizar>[1]) => {
  simularApi({ "GET /empresas/disponibles": { cuerpo: [] }, "GET /empresas/e1/sucursales": { cuerpo: [] } });
  return renderizar(
    <LayoutPrincipal ruta={ruta} empresaId="e1">
      <p>contenido de la pantalla</p>
    </LayoutPrincipal>,
    permisos,
  );
};

describe("pantalla sin acceso", () => {
  it("muestra «No tienes acceso» con el rol y un camino de vuelta cuando falta el permiso de la opción", async () => {
    abrir("/empresas/e1/usuarios", { permisos: ["empresa.ver"], rol: "contador" });
    expect(
      await screen.findByRole("heading", { name: "No tienes acceso a esta pantalla" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Tu rol es Contador/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir al tablero" })).toHaveAttribute(
      "href",
      "/empresas/e1/tablero",
    );
    expect(screen.queryByText("contenido de la pantalla")).not.toBeInTheDocument();
  });

  it("con el permiso muestra la pantalla", async () => {
    abrir("/empresas/e1/usuarios", { permisos: ["usuarios.gestionar"], rol: "administrador" });
    expect(await screen.findByText("contenido de la pantalla")).toBeInTheDocument();
  });

  it("una ruta que no es de ninguna opción del menú no se bloquea", async () => {
    abrir("/empresas/e1/ruta-sin-opcion", { permisos: [] });
    expect(await screen.findByText("contenido de la pantalla")).toBeInTheDocument();
  });
});
