import type { UserEvent } from "@testing-library/user-event";

/** Escribe una fecha AAAA-MM-DD en un campo de fecha como lo haría una persona: dd/mm/aaaa, solo con los dígitos. */
export async function escribirFecha(usuario: UserEvent, campo: HTMLElement, iso: string): Promise<void> {
  const [anio, mes, dia] = iso.split("-");
  await usuario.clear(campo);
  await usuario.type(campo, `${dia}${mes}${anio}`);
}
