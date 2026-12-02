import { z } from "zod";
import { fechaSchema, idSchema } from "./comunes";
import type { PartidaVista } from "./contabilidad";
import type { Naturaleza, TipoCuenta } from "./enums";

/**
 * Importación desde Excel (HU-17): plantillas descargables (S1-T68) y lectura con reporte de errores
 * por fila (S1-T69). Si el reporte tiene errores no se carga nada.
 */
export const tipoImportacionSchema = z.enum(["catalogo", "saldos-iniciales"], {
  error: "Tipo de importación inválido: use catalogo o saldos-iniciales.",
});
export type TipoImportacion = z.infer<typeof tipoImportacionSchema>;

/** Datos para crear la partida de apertura a partir de una plantilla de saldos iniciales. */
export const generarPartidaAperturaSchema = z.object({
  sucursalId: idSchema,
  fecha: fechaSchema,
});
export type GenerarPartidaApertura = z.infer<typeof generarPartidaAperturaSchema>;

/** Resultado de cargar el catálogo: si el reporte tiene errores no se crea ninguna cuenta. */
export interface ResultadoCargaCatalogo {
  reporte: ReporteCatalogo;
  creadas: number;
}

export interface ResultadoPartidaApertura {
  reporte: ReporteSaldosIniciales;
  partida: PartidaVista | null;
}

/** Tamaño máximo del archivo que se sube para validar. */
export const MAXIMO_BYTES_IMPORTACION = 5 * 1024 * 1024;
/** Filas de datos que se leen como máximo de una hoja. */
export const MAXIMO_FILAS_IMPORTACION = 5000;

/** Un problema en el archivo. `fila` es el número de fila de Excel; null si es del archivo completo. */
export interface ProblemaImportacion {
  fila: number | null;
  columna: string | null;
  mensaje: string;
}

/** Cuenta leída de la plantilla del catálogo, ya normalizada. */
export interface FilaCatalogo {
  fila: number;
  codigo: string;
  nombre: string;
  naturaleza: Naturaleza;
  tipo: TipoCuenta;
}

/** Saldo inicial leído de la plantilla; exactamente uno de debe o haber es mayor que cero. */
export interface FilaSaldoInicial {
  fila: number;
  cuentaId: string;
  codigo: string;
  /** Texto con dos decimales, como los montos de la API */
  debe: string;
  haber: string;
}

export interface ResumenSaldos {
  totalDebe: string;
  totalHaber: string;
  diferencia: string;
  cuadra: boolean;
}

interface ReporteBase<T> {
  /** Sin errores: el archivo se puede cargar */
  valido: boolean;
  /** Filas con datos que se leyeron (las vacías no cuentan) */
  filasLeidas: number;
  errores: ProblemaImportacion[];
  /** Avisos que no impiden la carga, como un saldo contrario a la naturaleza de la cuenta */
  advertencias: ProblemaImportacion[];
  /** Filas listas para cargar; vacío si hay errores */
  filas: T[];
}

export interface ReporteCatalogo extends ReporteBase<FilaCatalogo> {
  tipo: "catalogo";
}

export interface ReporteSaldosIniciales extends ReporteBase<FilaSaldoInicial> {
  tipo: "saldos-iniciales";
  resumen: ResumenSaldos;
}

export type ReporteImportacion = ReporteCatalogo | ReporteSaldosIniciales;

/** Producto leído de la plantilla de productos, ya validado y con la categoría resuelta. */
export interface FilaProductoImportacion {
  fila: number;
  codigo: string;
  nombre: string;
  categoriaId: string | null;
  unidadMedida: string | null;
  precioVenta: string;
  existenciaMinima: string;
  controlaSeries: boolean;
  metodoValuacion: "promedio_ponderado" | "peps" | null;
}

/** Resultado de validar el Excel de productos; no guarda nada. */
export interface ReporteImportacionProductos {
  valido: boolean;
  filasLeidas: number;
  errores: ProblemaImportacion[];
  advertencias: ProblemaImportacion[];
  /** Filas listas para cargar; vacío si hay errores */
  filas: FilaProductoImportacion[];
}

export interface ResultadoImportacionProductos {
  reporte: ReporteImportacionProductos;
  /** Productos creados; 0 si el reporte tiene errores */
  creados: number;
}

/** Cliente o proveedor leído de la plantilla de terceros, ya validado y normalizado (NIT y NRC con formato). */
export interface FilaTerceroImportacion {
  fila: number;
  nombre: string;
  nit: string;
  nrc: string | null;
  actividadEconomica: string | null;
  clasificacion: "grande" | "mediano" | "otro";
  direccion: string | null;
  telefono: string | null;
  correo: string | null;
  esCliente: boolean;
  esProveedor: boolean;
  diasCredito: number;
}

/** Resultado de validar el Excel de clientes y proveedores; no guarda nada. */
export interface ReporteImportacionTerceros {
  valido: boolean;
  filasLeidas: number;
  errores: ProblemaImportacion[];
  advertencias: ProblemaImportacion[];
  /** Filas listas para cargar; vacío si hay errores */
  filas: FilaTerceroImportacion[];
}

export interface ResultadoImportacionTerceros {
  reporte: ReporteImportacionTerceros;
  /** Clientes y proveedores creados; 0 si el reporte tiene errores */
  creados: number;
}
