import { Inject, Injectable } from "@nestjs/common";
import { ReglaContableError } from "../domain/contabilizacion.js";
import {
  validarPartida,
  type ConsultaPartidas,
  type CrearPartida,
  type PartidaVersionVista,
  type PartidaVista,
} from "@contable/shared";
import {
  EmpresaNoEncontradaError,
  LineasInvalidasError,
  NoEsBorradorError,
  NoEsPartidaContabilizadaError,
  PartidaNoEncontradaError,
  PartidaDescuadradaError,
  PERMISO_REGISTRAR_PARTIDAS,
  PERMISO_EDITAR_PARTIDA_CONTABILIZADA,
  PERMISO_VER_PARTIDAS,
  puedeUsarSucursal,
  REPOSITORIO_PARTIDAS,
  SinPermisoPartidasError,
  SucursalNoAutorizadaError,
  type AccesoPartidas,
  type RepositorioPartidas,
  type OrigenPartida,
  type UnidadPartidas,
} from "../domain/partida-borrador.js";

async function exigirAcceso(
  unidad: UnidadPartidas,
  usuarioId: string,
  empresaId: string,
  permiso: string,
  mensaje: string,
): Promise<AccesoPartidas> {
  const acceso = await unidad.acceso(usuarioId, empresaId);
  if (!acceso) throw new EmpresaNoEncontradaError();
  if (!acceso.permisos.has(permiso)) throw new SinPermisoPartidasError(mensaje);
  return acceso;
}

/**
 * Las reglas que dependen del catálogo se revisan antes de guardar para responder un error por línea.
 * El cuadre no se exige: un borrador puede guardarse descuadrado y completarse después (HU-21).
 */
async function validarLineas(unidad: UnidadPartidas, empresaId: string, datos: CrearPartida) {
  const ids = [...new Set(datos.lineas.map((l) => l.cuentaId))];
  const cuentas = await unidad.cuentas(empresaId, ids);
  const { errores } = validarPartida(datos.lineas, new Map(cuentas.map((c) => [c.id, c])));
  if (errores.length > 0) throw new LineasInvalidasError(errores);
}

async function validarLineasBalanceadas(unidad: UnidadPartidas, empresaId: string, datos: CrearPartida) {
  const ids = [...new Set(datos.lineas.map((l) => l.cuentaId))];
  const cuentas = await unidad.cuentas(empresaId, ids);
  const resultado = validarPartida(datos.lineas, new Map(cuentas.map((c) => [c.id, c])));
  if (resultado.errores.length > 0) throw new LineasInvalidasError(resultado.errores);
  if (!resultado.puedeContabilizarse) {
    throw new PartidaDescuadradaError();
  }
}

async function leerGuardada(unidad: UnidadPartidas, empresaId: string, id: string): Promise<PartidaVista> {
  const partida = await unidad.leer(empresaId, id);
  if (!partida) throw new Error(`La partida ${id} no se encontró después de guardarla`);
  return partida;
}

/** Tipos que solo genera el sistema: el cierre y la reapertura del ejercicio y la reversión de una anulación. */
const TIPOS_RESERVADOS = ["cierre", "reapertura", "reversion"] as const;

/** Una partida manual no puede llevar un tipo reservado: quedaría fuera de balanzas, estados y declaraciones. */
function exigirTipoManual(datos: CrearPartida): void {
  if ((TIPOS_RESERVADOS as readonly string[]).includes(datos.tipo)) {
    throw new ReglaContableError(
      `El tipo «${datos.tipo}» lo genera el sistema (cierre del ejercicio o anulación): una partida manual es de operación, ajuste o apertura.`,
    );
  }
}

const SIN_PERMISO_REGISTRAR = "Su rol no permite registrar partidas en esta empresa.";

/**
 * Registrar y editar partidas en borrador (HU-20, S1-T78). La partida queda en borrador y sin número;
 * el correlativo se asigna al contabilizarla (HU-22).
 */
@Injectable()
export class PartidasBorrador {
  constructor(@Inject(REPOSITORIO_PARTIDAS) private readonly repositorio: RepositorioPartidas) {}

  listarBorradores(usuarioId: string, empresaId: string): Promise<PartidaVista[]> {
    return this.repositorio.enTransaccion(usuarioId, async (unidad) => {
      const acceso = await exigirAcceso(
        unidad,
        usuarioId,
        empresaId,
        PERMISO_VER_PARTIDAS,
        "Su rol no permite consultar partidas en esta empresa.",
      );
      return unidad.listarBorradores(empresaId, acceso.todasSucursales, acceso.sucursales);
    });
  }

  listar(usuarioId: string, empresaId: string, filtro: ConsultaPartidas): Promise<PartidaVista[]> {
    return this.repositorio.enTransaccion(usuarioId, async (unidad) => {
      const acceso = await exigirAcceso(
        unidad,
        usuarioId,
        empresaId,
        PERMISO_VER_PARTIDAS,
        "Su rol no permite consultar partidas en esta empresa.",
      );
      return unidad.listar(empresaId, acceso.todasSucursales, acceso.sucursales, filtro);
    });
  }

  crear(
    usuarioId: string,
    empresaId: string,
    datos: CrearPartida,
    origen: OrigenPartida = "manual",
  ): Promise<PartidaVista> {
    return this.repositorio.enTransaccion(usuarioId, async (unidad) => {
      const acceso = await exigirAcceso(
        unidad,
        usuarioId,
        empresaId,
        PERMISO_REGISTRAR_PARTIDAS,
        SIN_PERMISO_REGISTRAR,
      );
      if (!puedeUsarSucursal(acceso, datos.sucursalId)) throw new SucursalNoAutorizadaError();
      if (origen === "manual") exigirTipoManual(datos);
      await validarLineas(unidad, empresaId, datos);
      const id = await unidad.crear(empresaId, datos, origen);
      return leerGuardada(unidad, empresaId, id);
    });
  }

  editar(
    usuarioId: string,
    empresaId: string,
    partidaId: string,
    datos: CrearPartida,
  ): Promise<PartidaVista> {
    return this.repositorio.enTransaccion(usuarioId, async (unidad) => {
      const acceso = await exigirAcceso(
        unidad,
        usuarioId,
        empresaId,
        PERMISO_REGISTRAR_PARTIDAS,
        SIN_PERMISO_REGISTRAR,
      );
      const actual = await unidad.bloquear(empresaId, partidaId);
      // Una partida de una sucursal que no ve se trata como inexistente, igual que la de otra empresa
      if (!actual || !puedeUsarSucursal(acceso, actual.sucursalId)) throw new PartidaNoEncontradaError();
      if (actual.estado !== "borrador") throw new NoEsBorradorError(actual.estado);
      // La partida de un activo fijo o de su depreciación nace del registro del activo: editarla la desviaría de él
      if (actual.origen === "activo_fijo" || actual.origen === "depreciacion") {
        throw new ReglaContableError(
          "La partida proviene de activos fijos y no se edita desde contabilidad: se contabiliza tal como está o se corrige el activo.",
        );
      }
      if (!puedeUsarSucursal(acceso, datos.sucursalId)) throw new SucursalNoAutorizadaError();
      exigirTipoManual(datos);
      await validarLineas(unidad, empresaId, datos);
      await unidad.reemplazar(partidaId, datos);
      return leerGuardada(unidad, empresaId, partidaId);
    });
  }

  editarContabilizada(
    usuarioId: string,
    empresaId: string,
    partidaId: string,
    datos: CrearPartida,
  ): Promise<PartidaVista> {
    return this.repositorio.enTransaccion(usuarioId, async (unidad) => {
      const acceso = await exigirAcceso(
        unidad,
        usuarioId,
        empresaId,
        PERMISO_EDITAR_PARTIDA_CONTABILIZADA,
        "Su rol no permite editar partidas contabilizadas en esta empresa.",
      );
      const actual = await unidad.bloquear(empresaId, partidaId);
      if (!actual || !puedeUsarSucursal(acceso, actual.sucursalId)) throw new PartidaNoEncontradaError();
      if (actual.estado !== "contabilizada") throw new NoEsPartidaContabilizadaError(actual.estado);
      if (!puedeUsarSucursal(acceso, datos.sucursalId)) throw new SucursalNoAutorizadaError();
      const declaracion = await unidad.declaracionPresentada(empresaId, partidaId);
      if (declaracion) {
        throw new ReglaContableError(
          `La partida respalda una declaración ya presentada (${declaracion}) y no se edita: las cifras presentadas no deben cambiar.`,
        );
      }
      await validarLineasBalanceadas(unidad, empresaId, datos);
      await unidad.reemplazar(partidaId, datos);
      return leerGuardada(unidad, empresaId, partidaId);
    });
  }

  consultar(usuarioId: string, empresaId: string, partidaId: string): Promise<PartidaVista> {
    return this.repositorio.enTransaccion(usuarioId, async (unidad) => {
      const acceso = await exigirAcceso(
        unidad,
        usuarioId,
        empresaId,
        PERMISO_VER_PARTIDAS,
        "Su rol no permite consultar partidas en esta empresa.",
      );
      const partida = await unidad.leer(empresaId, partidaId);
      if (!partida || !puedeUsarSucursal(acceso, partida.sucursalId)) throw new PartidaNoEncontradaError();
      return partida;
    });
  }

  consultarVersiones(
    usuarioId: string,
    empresaId: string,
    partidaId: string,
  ): Promise<PartidaVersionVista[]> {
    return this.repositorio.enTransaccion(usuarioId, async (unidad) => {
      const acceso = await exigirAcceso(
        unidad,
        usuarioId,
        empresaId,
        PERMISO_VER_PARTIDAS,
        "Su rol no permite consultar partidas en esta empresa.",
      );
      const partida = await unidad.leer(empresaId, partidaId);
      if (!partida || !puedeUsarSucursal(acceso, partida.sucursalId)) throw new PartidaNoEncontradaError();
      return unidad.versiones(empresaId, partidaId);
    });
  }
}
