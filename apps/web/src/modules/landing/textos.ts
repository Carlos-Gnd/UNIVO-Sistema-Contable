export type Idioma = "es" | "en";

export interface PasoMes {
  clave: string;
  nombre: string;
  titulo: string;
  texto: string;
  pantalla: string;
  total: [string, string];
  filas?: [string, string, string][];
  pie?: [string, string, string];
  barras?: number[];
  empleados?: [string, number][];
  comparacion?: [string, number][];
  linea?: boolean;
  firma?: boolean;
}

export interface Textos {
  marca: string;
  idioma: { etiqueta: string; cambiar: string };
  intro: { linea: string; sello: string };
  navegacion: {
    mes: string;
    porque: string;
    accion: string;
    modulos: string;
    entrar: string;
    secciones: string;
    abrir: string;
    cerrar: string;
  };
  hero: {
    titulo: string;
    lineas: string[];
    esloganLineas: string[];
    esloganTexto: string;
    salvador: { titulo: string; lineas: string[]; texto: string };
    descripcion: string;
    demo: string;
    mes: string;
    nota: string;
    eslogan: string;
    entrar: string;
  };
  actividad: string[];
  mes: { titulo: string; descripcion: string; pasos: PasoMes[] };
  porque: {
    titulo: string;
    descripcion: string;
    ceroErrores: {
      titulo: string;
      texto: string;
      mal: string;
      malTexto: string;
      bien: string;
      bienTexto: string;
    };
    unaVez: { titulo: string; texto: string; origen: string; destinos: string[] };
    ley: { titulo: string; texto: string; sellos: string[] };
    vistazo: { titulo: string; texto: string; porcentaje: number; etiqueta: string; resto: string };
    unSolo: { titulo: string; texto: string };
  };
  accion: {
    titulo: string;
    descripcion: string;
    venta: {
      titulo: string;
      texto: string;
      documento: string;
      cliente: string;
      neto: string;
      iva: string;
      total: string;
      destinos: string[];
    };
    planilla: { titulo: string; texto: string; boletas: [string, string][]; lista: string };
    cierre: { titulo: string; texto: string; mes: string; dias: number[]; cerrado: string };
    verificar: {
      titulo: string;
      texto: string;
      escaneando: string;
      valida: string;
      documento: string;
      firmado: string;
    };
  };
  modulos: {
    titulo: string;
    lista: string[];
    anterior: string;
    siguiente: string;
    pausar: string;
    reanudar: string;
    saltar: string;
  };
  confianza: {
    titulo: string;
    hechos: [string, string][];
    pruebas: { cantidad: number; texto: string };
  };
  cierre: {
    titulo: string;
    descripcion: string;
    demo: string;
    contacto: string;
    correo: string;
    asunto: string;
  };
  pie: {
    lema: string;
    curso: string;
    equipoTitulo: string;
    equipo: [string, string, string][];
    github: string;
    derechos: string;
  };
}

const BARRAS_REALES = [
  2740.5, 3152.25, 3928.5, 4627.8, 2218.05, 2582.55, 3325.05, 3048.3, 3966.3, 4999.05, 6470.55, 4992.3,
];

export const ES: Textos = {
  marca: "EQUUS",
  idioma: { etiqueta: "ES", cambiar: "Cambiar a inglés" },
  intro: { linea: "Debe 1,000.00 · Haber 1,000.00", sello: "Cuadra" },
  navegacion: {
    mes: "Un mes",
    porque: "Por qué",
    accion: "En acción",
    modulos: "Módulos",
    entrar: "Iniciar sesión",
    secciones: "Secciones",
    abrir: "Abrir el menú",
    cerrar: "Cerrar el menú",
  },
  hero: {
    titulo: "Tu contabilidad, clara y al centavo.",
    lineas: ["Contabilidad", "clara y", "al centavo"],
    esloganLineas: ["Tu mejor", "movimiento", "contable"],
    esloganTexto: "Del primer registro al estado firmado, sin salir del sistema.",
    salvador: {
      titulo: "Hecho para El Salvador.",
      lineas: ["Hecho", "para El", "Salvador"],
      texto: "IVA F-07, ISSS, AFP, renta y factura electrónica ya resueltos.",
    },
    descripcion:
      "Partidas, IVA, planilla, facturación electrónica y estados firmados, en dólares y al centavo.",
    demo: "Iniciar usuarios demo",
    mes: "Ver un mes completo",
    nota: "Caso real de CheroPhonex. Sin contraseñas.",
    eslogan: "Tu mejor movimiento contable",
    entrar: "Iniciar sesión",
  },
  actividad: [
    "Partida n.º 3 contabilizada",
    "CCF emitido y enviado",
    "Planilla de octubre calculada",
    "F-07 lista para presentar",
    "Kardex actualizado con costo exacto",
    "Conciliación bancaria cuadrada",
    "Depreciación mensual registrada",
    "Estado de resultados firmado",
  ],
  mes: {
    titulo: "Un mes de CheroPhonex, de la compra a la firma",
    descripcion: "Baja por la página. Cada paso es una pantalla del sistema con los datos del caso.",
    pasos: [
      {
        clave: "compra",
        nombre: "Compra",
        titulo: "Registra la compra y el sistema la cuadra",
        texto:
          "Mercadería a crédito con su comprobante. El crédito fiscal del IVA se separa solo y el debe iguala al haber, o la partida no se guarda.",
        pantalla: "Partida n.º 3 · Compra a crédito",
        filas: [
          ["Inventarios", "11,670.00", ""],
          ["Crédito fiscal IVA", "1,517.10", ""],
          ["Cuentas por pagar", "", "13,187.10"],
        ],
        pie: ["Sumas iguales", "13,187.10", "13,187.10"],
        total: ["Partida cuadrada", "Debe = Haber"],
      },
      {
        clave: "venta",
        nombre: "Venta",
        titulo: "Ocho comprobantes de crédito fiscal y cuatro resúmenes de consumidor final",
        texto:
          "Cada documento genera su partida con ingreso, IVA por pagar y costo de ventas. El inventario sale con su costo exacto.",
        pantalla: "Ventas de octubre",
        barras: BARRAS_REALES,
        total: ["Ventas netas", "US$ 46,051.20"],
      },
      {
        clave: "planilla",
        nombre: "Planilla",
        titulo: "La planilla se calcula con las retenciones de ley",
        texto: "ISSS, AFP y renta salen de la ficha de cada empleado, con su boleta de pago.",
        pantalla: "Planilla de octubre",
        empleados: [
          ["Administrador", 600],
          ["Vendedor 1", 450],
          ["Vendedor 2", 450],
          ["Vendedor 3", 450],
          ["Cajero", 408.8],
        ],
        total: ["Salario bruto", "US$ 2,358.80"],
      },
      {
        clave: "iva",
        nombre: "IVA",
        titulo: "La liquidación del IVA sale de los libros",
        texto: "Débito, crédito, retenciones y pago a cuenta. La declaración F-07 y la F-14 se arman solas.",
        pantalla: "Liquidación F-07",
        comparacion: [
          ["IVA por pagar", 643.67],
          ["Pago a cuenta", 805.9],
        ],
        total: ["Obligación del mes", "F-07 y F-14"],
      },
      {
        clave: "cierre",
        nombre: "Cierre",
        titulo: "Se cierra el período y nadie puede tocarlo",
        texto:
          "Con el mes cerrado no se contabiliza ni se anula. Reabrirlo exige permiso y queda en la bitácora.",
        pantalla: "Utilidad del ejercicio",
        linea: true,
        total: ["Utilidad del ejercicio", "US$ 7,594.99"],
      },
      {
        clave: "firma",
        nombre: "Firma",
        titulo: "Los estados se firman y cualquiera puede verificarlos",
        texto:
          "Huella y sello digital con un código público. Quien recibe el estado lo comprueba sin iniciar sesión.",
        pantalla: "Estado firmado",
        firma: true,
        total: ["Verificación", "Pública, con código"],
      },
    ],
  },
  porque: {
    titulo: "Por qué usarlo",
    descripcion:
      "Las reglas contables viven en la base de datos, no en la memoria de nadie. Esto es lo que cambia.",
    ceroErrores: {
      titulo: "Cero errores contables",
      texto:
        "Una partida descuadrada no se guarda. La regla vive en la base de datos, no solo en la pantalla.",
      mal: "Debe 1,000.00 · Haber 900.00",
      malTexto: "Diferencia de 100.00. No se guarda.",
      bien: "Debe 1,000.00 · Haber 1,000.00",
      bienTexto: "Cuadra. Se guarda.",
    },
    unaVez: {
      titulo: "Digitas una vez, aparece en todo",
      texto: "Una cifra registrada llega sola al diario, al mayor, a la balanza, al IVA y a los estados.",
      origen: "US$ 13,187.10",
      destinos: ["Diario", "Mayor", "Balanza", "IVA", "Estados"],
    },
    ley: {
      titulo: "Hecho para la ley salvadoreña",
      texto: "Las obligaciones del país ya vienen resueltas, sin armar fórmulas.",
      sellos: [
        "IVA F-07",
        "Pago a cuenta F-14",
        "ISSS",
        "AFP",
        "Renta",
        "Aguinaldo",
        "Vacaciones",
        "Indemnización",
        "Retención y percepción",
        "Factura electrónica",
      ],
    },
    vistazo: {
      titulo: "Entiendes tu negocio de un vistazo",
      texto:
        "De cada dólar vendido en octubre, 26 centavos fueron utilidad bruta. Sin armar una sola fórmula.",
      porcentaje: 25.93,
      etiqueta: "Utilidad bruta",
      resto: "Costo de ventas",
    },
    unSolo: {
      titulo: "Todo en un solo lugar",
      texto: "Diez áreas que comparten el mismo catálogo y el mismo libro: nada de hojas de cálculo sueltas.",
    },
  },
  accion: {
    titulo: "Míralo en acción",
    descripcion: "Cuatro cosas que el sistema hace por ti, con los datos reales de octubre.",
    venta: {
      titulo: "De la factura a los estados, sin volver a digitar",
      texto:
        "Emites un comprobante y su cifra viaja sola por el IVA, el mayor, la balanza y el estado de resultados.",
      documento: "CCF-0001",
      cliente: "Tecno Plaza San Miguel",
      neto: "Venta 2,740.50",
      iva: "IVA 356.27",
      total: "US$ 3,096.77",
      destinos: ["Libro de IVA", "Libro mayor", "Balanza", "Estado de resultados"],
    },
    planilla: {
      titulo: "Las boletas de pago se generan solas",
      texto: "Un clic calcula la planilla y deja una boleta lista por cada empleado.",
      boletas: [
        ["Administrador", "600.00"],
        ["Vendedor 1", "450.00"],
        ["Vendedor 2", "450.00"],
        ["Vendedor 3", "450.00"],
        ["Cajero", "408.80"],
      ],
      lista: "Boleta lista",
    },
    cierre: {
      titulo: "El mes se llena y se cierra",
      texto: "Cada venta del mes entra en su día. Al cerrar, el período queda protegido.",
      mes: "Octubre 2026",
      dias: [8, 10, 15, 17, 22, 24, 29, 31],
      cerrado: "Octubre cerrado",
    },
    verificar: {
      titulo: "Verifica un estado firmado en segundos",
      texto: "El código QR del estado lleva a una página pública que confirma la firma, sin iniciar sesión.",
      escaneando: "Escaneando",
      valida: "Firma válida",
      documento: "Estado de resultados, octubre 2026",
      firmado: "Firmado por el contador",
    },
  },
  modulos: {
    titulo: "Todo lo que la contabilidad necesita",
    anterior: "Área anterior",
    siguiente: "Área siguiente",
    pausar: "Pausar la animación del fondo",
    reanudar: "Reanudar la animación del fondo",
    saltar: "Saltar esta sección",
    lista: [
      "Contabilidad",
      "Libros y reportes",
      "IVA y declaraciones",
      "Facturación electrónica",
      "Compras y ventas",
      "Inventario",
      "Planilla",
      "Tesorería",
      "Activo fijo",
      "Análisis y proyecciones",
    ],
  },
  confianza: {
    titulo: "Los números no se discuten",
    hechos: [
      ["Montos exactos", "Aritmética decimal. Ninguna cifra pasa por punto flotante."],
      ["Bitácora que no se borra", "Cada cambio guarda quién, cuándo y el valor anterior."],
      ["Empresas aisladas", "Cada empresa y sucursal ve solo sus datos."],
    ],
    pruebas: {
      cantidad: 2400,
      texto: "pruebas automáticas verifican cada regla contable, permiso y cálculo del caso.",
    },
  },
  cierre: {
    titulo: "Míralo funcionar con los datos de CheroPhonex",
    descripcion: "Elige un rol y recorre las pantallas que le corresponden. No necesitas cuenta.",
    demo: "Iniciar usuarios demo",
    contacto: "¿Lo quieres para tu empresa? Escríbenos a",
    correo: "contacto@equus.test",
    asunto: "Solicitud de credenciales EQUUS",
  },
  pie: {
    lema: "Tu mejor movimiento contable",
    curso: "Proyecto final de Aplicación de Técnicas Contables, Universidad de Oriente (UNIVO)",
    equipoTitulo: "El equipo",
    equipo: [
      ["Carlos Alberto Granados Amaya", "Carlos-Gnd", "Scrum Master y base de datos"],
      ["René Francisco Pacheco Araniva", "ReneAraniva", "Product Owner y frontend"],
      ["Lenin Alejandro Hernández Coreas", "leninalejan", "Backend"],
      ["Bremond Antony Hernández Coreas", "bremondhernandez7", "Frontend"],
      ["Nelson René Rodríguez Quintanilla", "NelsonDev10", "Frontend"],
      ["Kevin Bladimir Guardado Ortez", "kevinguardad", "Backend"],
    ],
    github: "Perfil de GitHub de",
    derechos: "EQUUS · Hecho en El Salvador",
  },
};

export const EN: Textos = {
  marca: "EQUUS",
  idioma: { etiqueta: "EN", cambiar: "Switch to Spanish" },
  intro: { linea: "Debit 1,000.00 · Credit 1,000.00", sello: "Balanced" },
  navegacion: {
    mes: "One month",
    porque: "Why",
    accion: "In action",
    modulos: "Modules",
    entrar: "Sign in",
    secciones: "Sections",
    abrir: "Open the menu",
    cerrar: "Close the menu",
  },
  hero: {
    titulo: "Your accounting, clear to the cent.",
    lineas: ["Accounting", "clear to", "the cent"],
    esloganLineas: ["Your best", "accounting", "move"],
    esloganTexto: "From the first entry to the signed statement, without leaving the system.",
    salvador: {
      titulo: "Made for El Salvador.",
      lineas: ["Made", "for El", "Salvador"],
      texto: "VAT F-07, ISSS, AFP, income tax and e-invoicing already solved.",
    },
    descripcion:
      "Journal entries, VAT, payroll, e-invoicing and signed statements, in dollars and to the cent.",
    demo: "Start demo users",
    mes: "See a full month",
    nota: "Real CheroPhonex case. No passwords.",
    eslogan: "Your best accounting move",
    entrar: "Sign in",
  },
  actividad: [
    "Entry no. 3 posted",
    "Tax invoice issued and sent",
    "October payroll calculated",
    "VAT return ready to file",
    "Inventory ledger updated at exact cost",
    "Bank reconciliation balanced",
    "Monthly depreciation recorded",
    "Income statement signed",
  ],
  mes: {
    titulo: "One month at CheroPhonex, from purchase to signature",
    descripcion: "Scroll down. Each step is a system screen with the case data.",
    pasos: [
      {
        clave: "compra",
        nombre: "Purchase",
        titulo: "Record the purchase and the system balances it",
        texto:
          "Merchandise on credit with its invoice. The VAT credit is split out automatically and debits equal credits, or the entry is not saved.",
        pantalla: "Entry no. 3 · Purchase on credit",
        filas: [
          ["Inventory", "11,670.00", ""],
          ["VAT credit", "1,517.10", ""],
          ["Accounts payable", "", "13,187.10"],
        ],
        pie: ["Totals equal", "13,187.10", "13,187.10"],
        total: ["Entry balanced", "Debit = Credit"],
      },
      {
        clave: "venta",
        nombre: "Sales",
        titulo: "Eight tax invoices and four end-consumer summaries",
        texto:
          "Each document creates its entry with revenue, VAT payable and cost of sales. Inventory leaves at its exact cost.",
        pantalla: "October sales",
        barras: BARRAS_REALES,
        total: ["Net sales", "US$ 46,051.20"],
      },
      {
        clave: "planilla",
        nombre: "Payroll",
        titulo: "Payroll is calculated with legal withholdings",
        texto:
          "Social security, pension and income tax come from each employee's record, with their payslip.",
        pantalla: "October payroll",
        empleados: [
          ["Administrator", 600],
          ["Salesperson 1", 450],
          ["Salesperson 2", 450],
          ["Salesperson 3", 450],
          ["Cashier", 408.8],
        ],
        total: ["Gross pay", "US$ 2,358.80"],
      },
      {
        clave: "iva",
        nombre: "VAT",
        titulo: "The VAT settlement comes from the ledgers",
        texto:
          "Output, input, withholdings and advance payment. The F-07 and F-14 returns assemble themselves.",
        pantalla: "F-07 settlement",
        comparacion: [
          ["VAT payable", 643.67],
          ["Advance payment", 805.9],
        ],
        total: ["Monthly obligation", "F-07 and F-14"],
      },
      {
        clave: "cierre",
        nombre: "Close",
        titulo: "The period is closed and nobody can touch it",
        texto:
          "With the month closed, nothing is posted or voided. Reopening needs permission and is logged.",
        pantalla: "Net income",
        linea: true,
        total: ["Net income", "US$ 7,594.99"],
      },
      {
        clave: "firma",
        nombre: "Sign",
        titulo: "Statements are signed and anyone can verify them",
        texto:
          "Digital fingerprint and seal with a public code. Whoever receives the statement checks it without signing in.",
        pantalla: "Signed statement",
        firma: true,
        total: ["Verification", "Public, with code"],
      },
    ],
  },
  porque: {
    titulo: "Why use it",
    descripcion: "The accounting rules live in the database, not in anyone's memory. Here is what changes.",
    ceroErrores: {
      titulo: "Zero accounting errors",
      texto: "An unbalanced entry is not saved. The rule lives in the database, not only on the screen.",
      mal: "Debit 1,000.00 · Credit 900.00",
      malTexto: "Difference of 100.00. Not saved.",
      bien: "Debit 1,000.00 · Credit 1,000.00",
      bienTexto: "Balanced. Saved.",
    },
    unaVez: {
      titulo: "Type it once, it shows up everywhere",
      texto: "One recorded figure reaches the journal, ledger, trial balance, VAT and statements on its own.",
      origen: "US$ 13,187.10",
      destinos: ["Journal", "Ledger", "Trial balance", "VAT", "Statements"],
    },
    ley: {
      titulo: "Built for Salvadoran law",
      texto: "The country's obligations come solved, with no formulas to assemble.",
      sellos: [
        "VAT F-07",
        "Advance payment F-14",
        "ISSS",
        "AFP",
        "Income tax",
        "Christmas bonus",
        "Vacation",
        "Severance",
        "VAT withholding",
        "E-invoicing",
      ],
    },
    vistazo: {
      titulo: "Understand your business at a glance",
      texto:
        "Of every dollar sold in October, 26 cents were gross profit. Without building a single formula.",
      porcentaje: 25.93,
      etiqueta: "Gross profit",
      resto: "Cost of sales",
    },
    unSolo: {
      titulo: "Everything in one place",
      texto: "Ten areas sharing the same chart of accounts and the same ledger: no loose spreadsheets.",
    },
  },
  accion: {
    titulo: "See it in action",
    descripcion: "Four things the system does for you, with the real October data.",
    venta: {
      titulo: "From invoice to statements, without retyping",
      texto:
        "You issue an invoice and its figure travels on its own through VAT, ledger, trial balance and income statement.",
      documento: "CCF-0001",
      cliente: "Tecno Plaza San Miguel",
      neto: "Sale 2,740.50",
      iva: "VAT 356.27",
      total: "US$ 3,096.77",
      destinos: ["VAT book", "General ledger", "Trial balance", "Income statement"],
    },
    planilla: {
      titulo: "Payslips generate themselves",
      texto: "One click calculates payroll and leaves a payslip ready for every employee.",
      boletas: [
        ["Administrator", "600.00"],
        ["Salesperson 1", "450.00"],
        ["Salesperson 2", "450.00"],
        ["Salesperson 3", "450.00"],
        ["Cashier", "408.80"],
      ],
      lista: "Payslip ready",
    },
    cierre: {
      titulo: "The month fills up and closes",
      texto: "Each sale of the month lands on its day. On closing, the period is protected.",
      mes: "October 2026",
      dias: [8, 10, 15, 17, 22, 24, 29, 31],
      cerrado: "October closed",
    },
    verificar: {
      titulo: "Verify a signed statement in seconds",
      texto: "The statement's QR code opens a public page that confirms the signature, without signing in.",
      escaneando: "Scanning",
      valida: "Valid signature",
      documento: "Income statement, October 2026",
      firmado: "Signed by the accountant",
    },
  },
  modulos: {
    titulo: "Everything accounting needs",
    anterior: "Previous area",
    siguiente: "Next area",
    pausar: "Pause the background animation",
    reanudar: "Resume the background animation",
    saltar: "Skip this section",
    lista: [
      "Accounting",
      "Books and reports",
      "VAT and returns",
      "E-invoicing",
      "Purchases and sales",
      "Inventory",
      "Payroll",
      "Treasury",
      "Fixed assets",
      "Analysis and projections",
    ],
  },
  confianza: {
    titulo: "Numbers are not up for debate",
    hechos: [
      ["Exact amounts", "Decimal arithmetic. No figure passes through floating point."],
      ["A log that can't be erased", "Every change records who, when and the previous value."],
      ["Isolated companies", "Each company and branch sees only its own data."],
    ],
    pruebas: {
      cantidad: 2400,
      texto: "automated tests verify every accounting rule, permission and case calculation.",
    },
  },
  cierre: {
    titulo: "Watch it work with the CheroPhonex data",
    descripcion: "Pick a role and walk through the screens it can use. No account needed.",
    demo: "Start demo users",
    contacto: "Want it for your company? Write to",
    correo: "contacto@equus.test",
    asunto: "EQUUS credentials request",
  },
  pie: {
    lema: "Your best accounting move",
    curso: "Final project, Accounting Techniques Applications, Universidad de Oriente (UNIVO)",
    equipoTitulo: "The team",
    equipo: [
      ["Carlos Alberto Granados Amaya", "Carlos-Gnd", "Scrum Master and database"],
      ["René Francisco Pacheco Araniva", "ReneAraniva", "Product Owner and frontend"],
      ["Lenin Alejandro Hernández Coreas", "leninalejan", "Backend"],
      ["Bremond Antony Hernández Coreas", "bremondhernandez7", "Frontend"],
      ["Nelson René Rodríguez Quintanilla", "NelsonDev10", "Frontend"],
      ["Kevin Bladimir Guardado Ortez", "kevinguardad", "Backend"],
    ],
    github: "GitHub profile of",
    derechos: "EQUUS · Made in El Salvador",
  },
};

export const TEXTOS_LANDING = ES;
