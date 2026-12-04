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
      screen.getByRole("heading", { level: 1, name: /Tu contabilidad, clara y al centavo/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: /Un mes de CheroPhonex/ })).toBeInTheDocument();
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
      screen.getByRole("heading", { level: 1, name: /Your accounting, clear to the cent/ }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Sign in" })).not.toHaveLength(0);
    expect(document.documentElement.lang).toBe("en");
    unmount();
    render(<PantallaLanding />);
    expect(
      screen.getByRole("heading", { level: 1, name: /Your accounting, clear to the cent/ }),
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

  it("el hero turna la promesa, el eslogan y «Hecho para El Salvador», y los puntos permiten elegir", async () => {
    render(<PantallaLanding />);
    const mensajes = document.querySelectorAll(".lp-msg");
    expect(mensajes).toHaveLength(3);
    expect(mensajes[0]).toHaveClass("activo");
    await userEvent.click(screen.getByRole("button", { name: "Tu mejor movimiento contable" }));
    expect(document.querySelector(".lp-msg.activo")).toHaveTextContent("Tu mejor movimiento contable");
    await userEvent.click(screen.getByRole("button", { name: "Hecho para El Salvador." }));
    expect(document.querySelector(".lp-msg.activo")).toHaveTextContent("ISSS, AFP");
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("la rueda de áreas se puede elegir con clic, botones y teclado", async () => {
    render(<PantallaLanding />);
    const rueda = screen.getByRole("region", { name: "Todo lo que la contabilidad necesita" });
    const areas = within(rueda)
      .getAllByRole("button", { name: /^[A-ZÁ]/ })
      .filter((b) => b.closest(".lp-rueda-lista"));
    expect(areas).toHaveLength(10);
    expect(areas[0]).toHaveAttribute("aria-current", "true");
    await userEvent.click(within(rueda).getByRole("button", { name: "Área siguiente" }));
    expect(rueda.querySelector(".lp-rueda-mando span")).toBeInTheDocument();
    expect(within(rueda).getByRole("status")).toHaveTextContent("/10:");
  });
});
