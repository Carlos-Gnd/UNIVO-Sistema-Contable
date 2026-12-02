export const TEXTOS_LANDING = {
  marca: "EQUUS",
  navegacion: {
    recorrido: "Cómo funciona",
    modulos: "Módulos",
    cifras: "Cifras",
    roles: "Roles",
    entrar: "Iniciar sesión",
  },
  hero: {
    titulo: "Cada partida cuadra, o no se guarda.",
    descripcion:
      "EQUUS lleva la contabilidad de tu empresa en dólares, al centavo: partidas, libros, IVA, planilla, facturación electrónica y estados financieros firmados, para una o varias empresas y sucursales.",
    demo: "Iniciar usuarios demo",
    recorrido: "Ver cómo funciona",
    nota: "La demostración usa el caso CheroPhonex, sin contraseñas.",
  },
  libro: {
    titulo: "Partida n.º 3",
    concepto: "Compra de mercadería a crédito, CCF-P001",
    debe: "Debe",
    haber: "Haber",
    lineas: [
      { cuenta: "Inventarios", debe: "11,670.00", haber: "" },
      { cuenta: "Crédito fiscal IVA", debe: "1,517.10", haber: "" },
      { cuenta: "Cuentas por pagar", debe: "", haber: "13,187.10" },
    ],
    sumas: "Sumas iguales",
    totalDebe: "13,187.10",
    totalHaber: "13,187.10",
    sello: "Cuadra",
  },
  recorrido: {
    titulo: "Del registro a la firma, en el orden en que se trabaja",
    descripcion:
      "El auxiliar registra, el contador revisa y contabiliza, y cada declaración sale de los libros: nadie vuelve a digitar una cifra.",
    pasos: [
      [
        "Registra",
        "El auxiliar captura la partida en borrador. Si el debe y el haber no son iguales, el sistema no la deja pasar.",
      ],
      [
        "Contabiliza",
        "El contador la revisa y la contabiliza. Recibe su número correlativo y entra al diario, al mayor y a los estados.",
      ],
      [
        "Cierra el período",
        "Con el mes cerrado nadie puede contabilizar ni anular en él. Reabrirlo exige permiso y queda en la bitácora.",
      ],
      [
        "Declara",
        "El IVA (F-07), el pago a cuenta (F-14) y las planillas de ISSS y AFP salen de las partidas y los libros del mes.",
      ],
      [
        "Firma",
        "Los estados financieros se firman con huella y sello. Cualquiera los verifica con su código, sin iniciar sesión.",
      ],
    ],
  },
  modulos: {
    titulo: "Todo lo que la contabilidad de una empresa necesita",
    descripcion: "Diecisiete módulos que comparten un mismo catálogo de cuentas y un mismo libro.",
    lista: [
      [
        "Contabilidad",
        "Catálogo de cuentas, partidas, ajustes, períodos, cierre del ejercicio y reapertura.",
      ],
      [
        "Libros y reportes",
        "Libro diario, mayor, balanzas, hoja de trabajo y estados financieros en formato de clase o NIIF.",
      ],
      [
        "IVA y declaraciones",
        "Libros de IVA, liquidación F-07, pago a cuenta F-14, retenciones y calendario tributario.",
      ],
      [
        "Facturación electrónica",
        "Factura, comprobante de crédito fiscal, notas y su invalidación, con QR y firma.",
      ],
      ["Compras y ventas", "Clientes y proveedores, documentos al crédito, abonos y antigüedad de saldos."],
      ["Inventario", "Productos, kardex con costo exacto, valuación y toma física."],
      ["Planilla", "Cálculo de ISSS, AFP y renta, boletas de pago y prestaciones."],
      ["Tesorería", "Caja general, caja chica, bancos y conciliación con el estado de cuenta."],
      ["Activo fijo", "Altas, bajas y depreciación mensual con partida de ajuste."],
      ["Análisis", "Tablero con gráficas, razones financieras y proyecciones."],
    ],
  },
  cifras: {
    titulo: "Tus cifras, al centavo",
    descripcion:
      "El caso de CheroPhonex se calculó por separado y el sistema coincide con él. Cada resultado se comprueba con una prueba automática.",
    caso: "CheroPhonex, octubre de 2026",
    filas: [
      { etiqueta: "Ventas netas", valor: 46051.2 },
      { etiqueta: "Costo de ventas", valor: -34112.0 },
      { etiqueta: "Utilidad bruta", valor: 11939.2, fuerte: true },
      { etiqueta: "Utilidad del ejercicio", valor: 7594.99, fuerte: true },
      { etiqueta: "IVA por pagar", valor: 643.67 },
      { etiqueta: "Pago a cuenta", valor: 805.9 },
    ],
  },
  roles: {
    titulo: "Cada quien ve lo que le toca",
    descripcion:
      "Los permisos se asignan por empresa y por sucursal, y el servidor los verifica en cada acción.",
    columnas: ["Administrador", "Contador", "Auxiliar", "Solo consulta"],
    filas: [
      ["Registrar partidas en borrador", [true, true, true, false]],
      ["Contabilizar y anular", [true, true, false, false]],
      ["Cerrar períodos y declarar", [true, true, false, false]],
      ["Firmar estados financieros", [false, true, false, false]],
      ["Invitar usuarios y asignar roles", [true, false, false, false]],
      ["Consultar reportes y estados", [true, true, true, true]],
    ] as [string, boolean[]][],
    si: "Puede",
    no: "No puede",
  },
  confianza: {
    titulo: "Hecho para que los números no se discutan",
    hechos: [
      [
        "Montos exactos",
        "Toda la aritmética es decimal. Ninguna cifra pasa por punto flotante, así que no hay centavos perdidos.",
      ],
      [
        "Bitácora que no se borra",
        "Cada cambio guarda quién lo hizo, cuándo y qué valor tenía antes. Nadie puede modificar ni borrar ese registro.",
      ],
      [
        "Empresas aisladas",
        "Cada empresa y sucursal ve solo sus datos, y las reglas contables viven también en la base de datos.",
      ],
    ],
    pruebas: {
      cantidad: 2400,
      texto: "pruebas automáticas verifican cada regla contable, cada permiso y cada cálculo del caso.",
    },
  },
  cierre: {
    titulo: "Pruébalo con los datos de CheroPhonex",
    descripcion: "Elige un rol y recorre las pantallas que ese rol puede usar. No necesitas cuenta.",
    demo: "Iniciar usuarios demo",
    contacto: "¿Quieres usarlo en tu empresa? Escribe a",
    correo: "contacto@equus.test",
    asunto: "Solicitud de credenciales EQUUS",
  },
  pie: {
    curso: "Proyecto final de Aplicación de Técnicas Contables, Universidad de Oriente (UNIVO)",
    equipo: [
      "Carlos Alberto Granados Amaya",
      "René Francisco Pacheco Araniva",
      "Lenin Alejandro Hernández Coreas",
      "Bremond Antony Hernández Coreas",
      "Nelson René Rodríguez Quintanilla",
      "Kevin Bladimir Guardado Ortez",
    ],
  },
} as const;
