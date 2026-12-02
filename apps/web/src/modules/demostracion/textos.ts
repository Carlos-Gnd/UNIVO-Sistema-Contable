export const TEXTOS_FIN_DEMO = {
  marca: "EQUUS",
  subtitulo: "Fin de la demostración",
  titulo: "Gracias por recorrer EQUUS",
  descripcion:
    "Viste el sistema con el caso de CheroPhonex: partidas, libros, IVA, planilla, facturación electrónica y estados financieros firmados.",
  contacto: {
    titulo: "Solicita tus credenciales",
    descripcion:
      "Escríbenos con el nombre de tu empresa, su NIT y el rol que necesitas (administrador, contador, auxiliar o solo consulta). Te responderemos con el acceso.",
    boton: "Escribir al correo de contacto",
    asunto: "Solicitud de credenciales EQUUS",
    sinCorreo: "El correo de contacto se publicará aquí.",
  },
  plan: {
    titulo: "Plan para usar el sistema",
    pasos: [
      ["Solicita el acceso", "Recibes tus credenciales y entras con el rol que corresponde a tu trabajo."],
      [
        "Registra la empresa",
        "El administrador crea la empresa, su casa matriz y sus sucursales; el sistema carga el catálogo de cuentas según el tipo de contribuyente.",
      ],
      [
        "Carga los saldos iniciales",
        "Importa el catálogo y los saldos desde Excel y verifica que la partida de apertura cuadre.",
      ],
      [
        "Invita a tu equipo",
        "Asigna a cada persona su rol y sus sucursales: el contador contabiliza, el auxiliar registra y la consulta solo lee.",
      ],
      [
        "Opera el mes",
        "Registra compras, ventas, planilla y movimientos de caja y bancos; el contador revisa y contabiliza.",
      ],
      [
        "Cierra y declara",
        "Cierra el período, presenta el IVA y el pago a cuenta, y firma los estados financieros.",
      ],
      [
        "Respalda y da seguimiento",
        "Exporta un respaldo antes de cada cierre y consulta el tablero, las razones y la bitácora.",
      ],
    ],
  },
  volver: "Volver al inicio de sesión",
} as const;
