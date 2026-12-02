import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PantallaLanding } from "./pantalla-landing";

describe("presentación pública", () => {
  it("muestra el estado del caso, el recorrido del mes y la puerta a la demostración", () => {
    render(<PantallaLanding />);
    expect(
      screen.getByRole("heading", { level: 1, name: /La contabilidad que no se equivoca/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("US$ 46,051.20")).toBeInTheDocument();
    expect(screen.getByText("(US$ 34,112.00)")).toBeInTheDocument();
    expect(screen.getAllByText("Registra la compra y el sistema la cuadra").length).toBeGreaterThan(0);
    for (const enlace of screen.getAllByRole("link", { name: "Iniciar usuarios demo" })) {
      expect(enlace).toHaveAttribute("href", "/?demo");
    }
  });

  it("enlaza el GitHub de cada desarrollador desde su nombre", () => {
    render(<PantallaLanding />);
    const pie = screen.getByRole("contentinfo");
    const enlaces = within(pie).getAllByRole("link");
    expect(enlaces.map((e) => e.getAttribute("href"))).toEqual([
      "https://github.com/Carlos-Gnd",
      "https://github.com/ReneAraniva",
      "https://github.com/leninalejan",
      "https://github.com/bremondhernandez7",
      "https://github.com/NelsonDev10",
      "https://github.com/kevinguardad",
    ]);
    for (const e of enlaces) expect(e).toHaveAttribute("target", "_blank");
    expect(within(pie).getByRole("link", { name: /Carlos Alberto Granados Amaya/ })).toBeInTheDocument();
  });

  it("no usa guiones largos", () => {
    const { container } = render(<PantallaLanding />);
    expect(container.textContent).not.toContain("\u2014");
  });
});
