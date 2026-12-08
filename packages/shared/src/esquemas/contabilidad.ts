import { z } from "zod";
import { fechaSchema, idSchema, montoSchema, textoOpcionalSchema, textoSchema } from "./comunes";
import {
  naturalezaSchema,
  tipoCuentaSchema,
  tipoPartidaSchema,
  type EstadoPartida,
  type EstadoPeriodo,
  type TipoPartida,
} from "./enums";

/** Longitudes de código válidas en el catálogo: rubro, cuenta, subcuenta y niveles auxiliares. */
export const LONGITUDES_CODIGO = [1, 2, 4, 6, 8, 10] as const;

export const codigoCuentaSchema = z
  .string()
  .trim()
  .regex(/^\d+$/, { error: "El código solo lleva dígitos." })
  .refine((c) => (LONGITUDES_CODIGO as readonly number[]).includes(c.length), {
    error: "El código debe tener 1, 2, 4, 6, 8 o 10 dígitos.",
  });

/** El nivel y la cuenta padre los calcula la base de datos a partir del código. */
export const crearCuentaSchema = z.object({
  codigo: codigoCuentaSchema,
  nombre: textoSchema(200),
  naturaleza: naturalezaSchema,
  tipo: tipoCuentaSchema,
  activa: z.boolean().default(true),
});
export type CrearCuenta = z.infer<typeof crearCuentaSchema>;
export type CrearCuentaEntrada = z.input<typeof crearCuentaSchema>;

/** Campos editables, incluido el estado para reactivar o inactivar la cuenta. */
export const editarCuentaSchema = z
  .object({
    codigo: codigoCuentaSchema,
    nombre: textoSchema(200),
    naturaleza: naturalezaSchema,
    tipo: tipoCuentaSchema,
    activa: z.boolean(),
  })
  .partial()
  .refine((cambios) => Object.keys(cambios).length > 0, {
    error: "Indique al menos un campo para actualizar.",
  });
export type EditarCuenta = z.infer<typeof editarCuentaSchema>;

export const crearEjercicioSchema = z
  .object({
    anio: z.int().min(2000).max(2100),
    fechaInicio: fechaSchema,
    fechaFin: fechaSchema,
  })
  .refine((e) => e.fechaFin > e.fechaInicio, {
    error: "La fecha final debe ser posterior a la inicial.",
    path: ["fechaFin"],
  })
  .refine((e) => e.fechaInicio === `${e.anio}-01-01` && e.fechaFin === `${e.anio}-12-31`, {
    error: "El ejercicio debe cubrir del 1 de enero al 31 de diciembre del año indicado.",
    path: ["fechaInicio"],
  });
export type CrearEjercicio = z.infer<typeof crearEjercicioSchema>;

/** Justificación obligatoria para reabrir un período cerrado (HU-33, S2-T40). */
export const reabrirPeriodoSchema = z.object({ motivo: textoSchema(500) }).strict();
export type ReabrirPeriodo = z.infer<typeof reabrirPeriodoSchema>;

/** Período contable como lo expone la API; las fechas DATE usan AAAA-MM-DD. */
export interface PeriodoDetalle {
  id: string;
  mes: number;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoPeriodo;
  cerradoEn: string | null;
  motivoReapertura: string | null;
}

/** Ejercicio contable y sus períodos mensuales. */
export interface EjercicioDetalle {
  id: string;
  anio: number;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoPeriodo;
  periodos: PeriodoDetalle[];
}

/**
 * Forma de una línea de partida. Las reglas que dependen del catálogo (cuenta activa, de último nivel)
 * y el cuadre se validan con validarPartida, que devuelve un error por línea para la interfaz.
 */
export const lineaPartidaSchema = z.object({
  cuentaId: idSchema,
  debe: montoSchema.default("0.00"),
  haber: montoSchema.default("0.00"),
  concepto: textoOpcionalSchema(500),
});
export type LineaPartidaEntrada = z.input<typeof lineaPartidaSchema>;

/**
 * Partida manual. Se guarda como borrador; el número correlativo se asigna al contabilizar.
 * Concepto y documento de soporte son opcionales (levantamiento, pregunta 22; HU-20).
 */
export const crearPartidaSchema = z.object({
  sucursalId: idSchema,
  fecha: fechaSchema,
  tipo: tipoPartidaSchema.default("operacion"),
  concepto: textoOpcionalSchema(1000),
  documentoTipo: textoOpcionalSchema(30),
  documentoNumero: textoOpcionalSchema(60),
  lineas: z.array(lineaPartidaSchema).min(1, { error: "La partida necesita al menos una línea." }),
});
export type CrearPartida = z.infer<typeof crearPartidaSchema>;
export type CrearPartidaEntrada = z.input<typeof crearPartidaSchema>;

/** Editar un borrador: se envía la partida completa y sus líneas reemplazan a las anteriores. */
export const editarPartidaSchema = crearPartidaSchema;
export type EditarPartida = CrearPartida;

/** Línea de una partida como la devuelve la API, con los datos de su cuenta. */
export interface LineaPartidaVista {
  cuentaId: string;
  codigo: string;
  nombre: string;
  debe: string;
  haber: string;
  concepto: string | null;
}

export interface ReglaDidacticaPartida {
  codigo: string;
  nombre: string;
  explicacion: string;
}

export interface LineaDidacticaPartida {
  cuentaId: string;
  lado: "debe" | "haber" | "sin_movimiento";
  explicacion: string;
}

export interface MovimientoEsquemaT {
  codigo: string;
  nombre: string;
  monto: string;
}

/** Explicación para el panel didáctico; el esquema T agrupa los cargos y abonos de la partida. */
export interface ExplicacionDidacticaPartida {
  regla: ReglaDidacticaPartida;
  lineas: LineaDidacticaPartida[];
  esquemaT: { debe: MovimientoEsquemaT[]; haber: MovimientoEsquemaT[] };
}

/** Partida como la devuelve la API, con sus totales calculados con decimal.js (HU-20 y HU-21). */
/** Filtros del listado de partidas (todas las contabilizadas, anuladas y en borrador de las sucursales visibles). */
export const consultaPartidasSchema = z.object({
  estado: z.enum(["borrador", "contabilizada", "anulada"]).optional(),
  tipo: tipoPartidaSchema.optional(),
  desde: fechaSchema.optional(),
  hasta: fechaSchema.optional(),
  /** Texto contenido en el concepto, el documento o el número de la partida */
  busqueda: z.string().trim().max(100).optional(),
});
export type ConsultaPartidas = z.infer<typeof consultaPartidasSchema>;

export interface PartidaVista {
  id: string;
  sucursalId: string;
  /** AAAA-MM-DD */
  fecha: string;
  tipo: TipoPartida;
  estado: EstadoPartida;
  /** Solo las contabilizadas tienen número */
  numero: number | null;
  concepto: string | null;
  documentoTipo: string | null;
  documentoNumero: string | null;
  origen: string;
  lineas: LineaPartidaVista[];
  /** null para partidas manuales; la interfaz la presenta si el usuario activó el modo didáctico. */
  explicacionDidactica: ExplicacionDidacticaPartida | null;
  totalDebe: string;
  totalHaber: string;
  /** Valor absoluto de debe − haber */
  diferencia: string;
  cuadra: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

/** Versión anterior guardada por la base antes de editar una partida contabilizada (S2-T07). */
export interface PartidaVersionVista {
  version: number;
  reemplazadaEn: string;
  reemplazadaPor: string | null;
  partida: PartidaVista;
}

/**
 * Una partida contabilizada solo se anula con su reversión, indicando el motivo (HU-24). La fecha de la
 * reversión es opcional: sin ella se usa la de hoy, y no puede ser anterior a la de la partida.
 */
export const anularPartidaSchema = z
  .object({
    motivo: textoSchema(500),
    fecha: fechaSchema.optional(),
  })
  .strict();
export type AnularPartida = z.infer<typeof anularPartidaSchema>;

/** Resultado de anular una partida: la original queda anulada y su reversión, contabilizada. */
export interface ResultadoAnulacion {
  original: { id: string; numero: number; ambito: string };
  reversion: { id: string; fecha: string; numero: number; ambito: string };
}

/** Máximo de partidas que se contabilizan en una sola operación desde la bandeja (HU-22). */
export const MAXIMO_LOTE_CONTABILIZACION = 100;

/** Contabilización por lote: las partidas reciben su número en orden de fecha. */
export const contabilizarLoteSchema = z.object({
  ids: z
    .array(idSchema)
    .min(1, { error: "Seleccione al menos una partida." })
    .max(MAXIMO_LOTE_CONTABILIZACION, {
      error: `Se contabilizan como máximo ${MAXIMO_LOTE_CONTABILIZACION} partidas a la vez.`,
    })
    .transform((ids) => [...new Set(ids)]),
});
export type ContabilizarLote = z.infer<typeof contabilizarLoteSchema>;

/** Por qué una partida no se contabilizó. */
export type MotivoRechazo =
  | "no_encontrada"
  | "no_es_borrador"
  | "sucursal_no_autorizada"
  | "no_cuadra"
  | "regla_contable";

export interface PartidaContabilizada {
  id: string;
  numero: number;
  /** Ámbito del correlativo: año, año-mes o año-tipo según la empresa */
  ambito: string;
}

export interface PartidaRechazada {
  id: string;
  motivo: MotivoRechazo;
  mensaje: string;
}

/** Respuesta de la API al contabilizar: las que recibieron número y las que se quedan en la bandeja. */
export interface ResultadoContabilizacion {
  contabilizadas: PartidaContabilizada[];
  rechazadas: PartidaRechazada[];
}
