import { useState } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "./input";
import { enmascarar, isoATexto, textoAIso } from "./mascara-fecha";

function Campo({ inicial = "", modo = "date" as "date" | "month" }) {
  const [valor, setValor] = useState(inicial);
  return (
    <>
      <Input aria-label="Fecha" type={modo} value={valor} onChange={(e) => setValor(e.target.value)} />
      <output aria-label="ISO">{valor}</output>
    </>
  );
}

describe("enmascarar y convertir", () => {
  it("pone las barras solas al escribir y las respeta al borrar", () => {
    expect(enmascarar("1", "fecha")).toBe("1");
    expect(enmascarar("12", "fecha")).toBe("12/");
    expect(enmascarar("123", "fecha")).toBe("12/3");
    expect(enmascarar("1234", "fecha")).toBe("12/34/");
    expect(enmascarar("12/34/2026", "fecha")).toBe("12/34/2026");
    expect(enmascarar("12/", "fecha", true)).toBe("12");
    expect(enmascarar("0526", "mes")).toBe("05/26");
  });

  it("solo convierte fechas que existen", () => {
    expect(textoAIso("29/02/2028", "fecha")).toBe("2028-02-29");
    expect(textoAIso("29/02/2027", "fecha")).toBe("");
    expect(textoAIso("31/04/2026", "fecha")).toBe("");
    expect(textoAIso("10/13/2026", "fecha")).toBe("");
    expect(textoAIso("10/11/26", "fecha")).toBe("");
    expect(textoAIso("11/2026", "mes")).toBe("2026-11");
    expect(isoATexto("2026-11-05", "fecha")).toBe("05/11/2026");
  });
});

describe("campo de fecha", () => {
  it("se escribe por partes, con las barras automáticas, y entrega la fecha en ISO", async () => {
    const usuario = userEvent.setup();
    render(<Campo />);
    const campo = screen.getByLabelText("Fecha");
    expect(campo).toHaveAttribute("placeholder", "dd/mm/aaaa");

    await usuario.type(campo, "05112026");
    expect(campo).toHaveValue("05/11/2026");
    expect(screen.getByLabelText("ISO")).toHaveTextContent("2026-11-05");
  });

  it("mientras la fecha está incompleta o no existe entrega vacío", async () => {
    const usuario = userEvent.setup();
    render(<Campo />);
    const campo = screen.getByLabelText("Fecha");
    await usuario.type(campo, "3104");
    expect(campo).toHaveValue("31/04/");
    expect(screen.getByLabelText("ISO")).toHaveTextContent("");
    await usuario.type(campo, "2026");
    expect(campo).toHaveValue("31/04/2026");
    expect(screen.getByLabelText("ISO")).toHaveTextContent("");
  });

  it("permite retroceder sobre las barras y ignora lo que no es un dígito", async () => {
    const usuario = userEvent.setup();
    render(<Campo />);
    const campo = screen.getByLabelText("Fecha");
    await usuario.type(campo, "12ab/3");
    expect(campo).toHaveValue("12/3");
    await usuario.type(campo, "{Backspace}");
    expect(campo).toHaveValue("12");
    await usuario.type(campo, "{Backspace}");
    expect(campo).toHaveValue("1");
  });

  it("muestra una fecha recibida y la reemplaza cuando cambia desde fuera", () => {
    const { rerender } = render(
      <Input aria-label="Fecha" type="date" value="2026-10-31" onChange={() => undefined} />,
    );
    expect(screen.getByLabelText("Fecha")).toHaveValue("31/10/2026");
    rerender(<Input aria-label="Fecha" type="date" value="" onChange={() => undefined} />);
    expect(screen.getByLabelText("Fecha")).toHaveValue("");
  });

  it("acepta un valor ISO completo (pegado o elegido en el calendario)", () => {
    render(<Campo />);
    fireEvent.change(screen.getByLabelText("Fecha"), { target: { value: "2026-12-12" } });
    expect(screen.getByLabelText("Fecha")).toHaveValue("12/12/2026");
    expect(screen.getByLabelText("ISO")).toHaveTextContent("2026-12-12");
  });

  it("el calendario tiene su botón y entrega la fecha elegida", () => {
    render(<Campo />);
    expect(screen.getByRole("button", { name: "Abrir calendario" })).toBeInTheDocument();
    const nativo = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(nativo, { target: { value: "2026-03-09" } });
    expect(screen.getByLabelText("Fecha")).toHaveValue("09/03/2026");
    expect(screen.getByLabelText("ISO")).toHaveTextContent("2026-03-09");
  });

  it("el campo de mes se escribe como mm/aaaa", async () => {
    const usuario = userEvent.setup();
    render(<Campo modo="month" />);
    const campo = screen.getByLabelText("Fecha");
    expect(campo).toHaveAttribute("placeholder", "mm/aaaa");
    await usuario.type(campo, "112026");
    expect(campo).toHaveValue("11/2026");
    expect(screen.getByLabelText("ISO")).toHaveTextContent("2026-11");
  });

  it("deshabilitado no ofrece el calendario", () => {
    render(<Input aria-label="Fecha" type="date" value="2026-10-31" disabled onChange={() => undefined} />);
    expect(screen.queryByRole("button", { name: "Abrir calendario" })).not.toBeInTheDocument();
  });
});
