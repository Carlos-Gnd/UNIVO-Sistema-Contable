import { Inject, Injectable } from "@nestjs/common";
import { comoUsuario } from "@contable/db";
import type {
  CrearPartida,
  GenerarPartidaApertura,
  ReporteCatalogo,
  ReporteImportacion,
  ResultadoCargaCatalogo,
  ReporteSaldosIniciales,
  ResultadoPartidaApertura,
  TipoImportacion,
} from "@contable/shared";
import { BaseDatos } from "../../../compartido/base-datos.js";
import { PartidasBorrador } from "../../contabilidad/application/partidas-borrador.js";
import {
  EmpresaNoEncontradaError,
  LIBROS_EXCEL,
  PERMISO_IMPORTAR,
  PLANTILLAS,
  REPOSITORIO_IMPORTACION,
  SinPermisoImportarError,
  type LibrosExcel,
  type RepositorioImportacion,
} from "../domain/plantillas.js";
import { validarCatalogo, validarSaldos } from "../domain/validacion.js";

export interface ArchivoExcel {
  nombre: string;
  contenido: Buffer;
}

/**
 * Importación desde Excel (HU-17): descarga de plantillas (S1-T68) y lectura con validación por fila
 * (S1-T69). Validar no guarda nada; la carga usa las filas del reporte solo si no tiene errores (la partida
 * de apertura a partir de los saldos es S1-T70).
 */
@Injectable()
export class ImportacionExcel {
  constructor(
    @Inject(REPOSITORIO_IMPORTACION) private readonly repositorio: RepositorioImportacion,
    @Inject(LIBROS_EXCEL) private readonly libros: LibrosExcel,
    private readonly partidas: PartidasBorrador,
    private readonly baseDatos: BaseDatos,
  ) {}

  private async exigirPermiso(usuarioId: string, empresaId: string) {
    const permisos = await this.repositorio.permisos(usuarioId, empresaId);
    if (!permisos) throw new EmpresaNoEncontradaError();
    if (!permisos.has(PERMISO_IMPORTAR)) throw new SinPermisoImportarError();
  }

  async plantilla(usuarioId: string, empresaId: string, tipo: TipoImportacion): Promise<ArchivoExcel> {
    await this.exigirPermiso(usuarioId, empresaId);
    const plantilla = PLANTILLAS[tipo];
    const contenido =
      tipo === "catalogo"
        ? await this.libros.plantillaCatalogo(plantilla)
        : await this.libros.plantillaSaldos(plantilla, await this.repositorio.cuentas(empresaId));
    return { nombre: plantilla.archivo, contenido };
  }

  async validar(
    usuarioId: string,
    empresaId: string,
    tipo: TipoImportacion,
    archivo: Buffer,
  ): Promise<ReporteImportacion> {
    await this.exigirPermiso(usuarioId, empresaId);
    const hoja = await this.libros.leerHoja(archivo, PLANTILLAS[tipo]);
    const cuentas = await this.repositorio.cuentas(empresaId);
    return tipo === "catalogo" ? validarCatalogo(hoja, cuentas) : validarSaldos(hoja, cuentas);
  }

  /**
   * Valida el catálogo y, si no hay errores, crea todas las cuentas en una sola transacción: padres antes que
   * hijas (el nivel y la cuenta padre los calcula la base a partir del código). Si algo falla no queda ninguna.
   */
  async cargarCatalogo(
    usuarioId: string,
    empresaId: string,
    archivo: Buffer,
  ): Promise<ResultadoCargaCatalogo> {
    const reporte = (await this.validar(usuarioId, empresaId, "catalogo", archivo)) as ReporteCatalogo;
    if (!reporte.valido) return { reporte, creadas: 0 };
    const ordenadas = [...reporte.filas].sort(
      (a, b) => a.codigo.length - b.codigo.length || a.codigo.localeCompare(b.codigo),
    );
    await comoUsuario(this.baseDatos.prisma, usuarioId, async (tx) => {
      for (const { codigo, nombre, naturaleza, tipo } of ordenadas) {
        await tx.cuenta.create({ data: { empresaId, codigo, nombre, naturaleza, tipo, activa: true } });
      }
    });
    return { reporte, creadas: ordenadas.length };
  }

  async generarPartidaApertura(
    usuarioId: string,
    empresaId: string,
    datos: GenerarPartidaApertura,
    archivo: Buffer,
  ): Promise<ResultadoPartidaApertura> {
    const reporte = (await this.validar(
      usuarioId,
      empresaId,
      "saldos-iniciales",
      archivo,
    )) as ReporteSaldosIniciales;
    if (!reporte.valido) return { reporte, partida: null };

    const datosPartida: CrearPartida = {
      sucursalId: datos.sucursalId,
      fecha: datos.fecha,
      tipo: "apertura",
      concepto: "Saldos iniciales",
      lineas: reporte.filas.map(({ cuentaId, debe, haber }) => ({ cuentaId, debe, haber })),
    };
    const partida = await this.partidas.crear(usuarioId, empresaId, datosPartida);
    return { reporte, partida };
  }
}
