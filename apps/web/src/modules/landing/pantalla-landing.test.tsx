import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PantallaLanding } from "./pantalla-landing";

describe("presentación pública", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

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

  it("se puede cambiar a inglés y la elección se recuerda", async () => {
    const usuario = userEvent.setup();
    const { unmount } = render(<PantallaLanding />);
    await usuario.click(screen.getByRole("button", { name: "Cambiar a inglés" }));
    expect(
      screen.getByRole("heading", { level: 1, name: /Accounting that doesn't get it wrong/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
    unmount();
    render(<PantallaLanding />);
    expect(
      screen.getByRole("heading", { level: 1, name: /Accounting that doesn't get it wrong/ }),
    ).toBeInTheDocument();
  });

  it("muestra las cuatro demostraciones con los datos reales de octubre", () => {
    render(<PantallaLanding />);
    expect(
      screen.getByRole("heading", { name: "De la factura a los estados, sin volver a digitar" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Las boletas de pago se generan solas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "El mes se llena y se cierra" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Verifica un estado firmado en segundos" }),
    ).toBeInTheDocument();
    expect(screen.getByText("US$ 3,096.77")).toBeInTheDocument();
  });

  it("la intro es decorativa y no oculta el contenido a los lectores de pantalla", () => {
    const { container } = render(<PantallaLanding />);
    const intro = container.querySelector(".lp-intro");
    expect(intro).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });
});
