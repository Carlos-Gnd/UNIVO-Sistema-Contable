import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PantallaFinDemo } from "./pantalla-fin-demo";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("PantallaFinDemo", () => {
  it("muestra el plan de uso en siete pasos y el aviso mientras no haya correo de contacto", () => {
    vi.stubEnv("VITE_CORREO_CONTACTO", "");
    render(<PantallaFinDemo />);
    expect(screen.getByRole("heading", { name: "Plan para usar el sistema" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
    expect(screen.getByText("El correo de contacto se publicará aquí.")).toBeInTheDocument();
  });

  it("con correo de contacto ofrece escribirle para solicitar credenciales", () => {
    vi.stubEnv("VITE_CORREO_CONTACTO", "contacto@equus.example");
    render(<PantallaFinDemo />);
    const enlace = screen.getByRole("link", { name: "Escribir al correo de contacto" });
    expect(enlace).toHaveAttribute("href", expect.stringContaining("mailto:contacto@equus.example"));
  });
});
