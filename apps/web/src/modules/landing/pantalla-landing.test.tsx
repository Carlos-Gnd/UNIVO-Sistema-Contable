import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PantallaLanding } from "./pantalla-landing";

describe("presentación pública", () => {
  it("muestra la partida que cuadra, las cifras del caso y la puerta a la demostración", () => {
    render(<PantallaLanding />);
    expect(screen.getByRole("heading", { level: 1, name: /Cada partida cuadra/ })).toBeInTheDocument();
    expect(screen.getAllByText("13,187.10").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("US$ 46,051.20")).toBeInTheDocument();
    expect(screen.getByText("(US$ 34,112.00)")).toBeInTheDocument();
    for (const enlace of screen.getAllByRole("link", { name: "Iniciar usuarios demo" })) {
      expect(enlace).toHaveAttribute("href", "/?demo");
    }
    expect(screen.getByRole("link", { name: "contacto@equus.test" })).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:contacto@equus.test"),
    );
  });

  it("no menciona nada fuera de lo entregable (sin guiones largos)", () => {
    const { container } = render(<PantallaLanding />);
    expect(container.textContent).not.toContain("—");
  });
});
