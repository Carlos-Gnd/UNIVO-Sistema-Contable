import {
  createContext,
  useLayoutEffect,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import { Isologo } from "@/components/brand";
import { ISOLOGO } from "@/components/brand/trazos";
import { Rueda } from "./rueda";
import { EN, ES, type Idioma, type PasoMes, type Textos } from "./textos";
import { useContador } from "./use-contador";
import { usePasoActivo, useRevelar } from "./use-escena";
import "@fontsource-variable/geist";
import "./landing.css";
import "./elegante.css";

const ContextoTextos = createContext<Textos>(ES);
const useT = () => useContext(ContextoTextos);

/** Formato US$ 12,450.00, sin depender del paquete compartido para que esta página cargue rápido. */
const dinero = (n: number) =>
  `US$ ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const estilo = (vars: Record<string, string | number>) => vars as CSSProperties;
const sinMovimiento = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

function idiomaInicial(): Idioma {
  try {
    return window.localStorage.getItem("equus-idioma") === "en" ? "en" : "es";
  } catch {
    return "es";
  }
}

function Pantalla({ paso }: { paso: PasoMes }) {
  const maximo = paso.barras ? Math.max(...paso.barras) : 1;
  return (
    <div className="lp-pantalla" key={paso.clave}>
      <div className="lp-pantalla-barra">
        <i /> <i /> <i />
        <span>{paso.pantalla}</span>
      </div>
      <div className="lp-pantalla-cuerpo">
        {paso.filas && paso.pie && (
          <table className="lp-asiento">
            <tbody>
              {paso.filas.map(([cuenta, debe, haber], i) => (
                <tr key={cuenta} style={estilo({ "--i": i })}>
                  <th scope="row" className={haber ? "lp-sangria" : undefined}>
                    {cuenta}
                  </th>
                  <td>{debe}</td>
                  <td>{haber}</td>
                </tr>
              ))}
              <tr className="lp-suma" style={estilo({ "--i": 3 })}>
                <th scope="row">{paso.pie[0]}</th>
                <td>{paso.pie[1]}</td>
                <td>{paso.pie[2]}</td>
              </tr>
            </tbody>
          </table>
        )}
        {paso.barras && (
          <div className="lp-barras" role="img" aria-label={paso.pantalla}>
            {paso.barras.map((b, i) => (
              <span key={i} style={estilo({ "--i": i, "--h": `${(b / maximo) * 100}%` })} />
            ))}
          </div>
        )}
        {paso.empleados && (
          <ul className="lp-empleados">
            {paso.empleados.map(([n, s], i) => (
              <li key={n} style={estilo({ "--i": i, "--w": `${(s / 600) * 100}%` })}>
                <span>{n}</span>
                <i />
                <b>{dinero(s)}</b>
              </li>
            ))}
          </ul>
        )}
        {paso.comparacion && (
          <div className="lp-duo">
            {paso.comparacion.map(([n, v], i) => (
              <div key={n} style={estilo({ "--i": i, "--h": `${(v / 900) * 100}%` })}>
                <i />
                <b>{dinero(v)}</b>
                <span>{n}</span>
              </div>
            ))}
          </div>
        )}
        {paso.linea && (
          <svg viewBox="0 0 300 140" className="lp-lineas" role="img" aria-label={paso.pantalla}>
            <path
              className="lp-linea lp-linea--a"
              d="M5 120 C50 100 70 90 110 70 S190 40 240 30 S280 20 295 12"
            />
            <path
              className="lp-linea lp-linea--b"
              d="M5 125 C60 118 90 110 130 100 S200 85 250 78 S285 72 295 68"
            />
          </svg>
        )}
        {paso.firma && (
          <div className="lp-firma">
            <div className="lp-sello-oro">EQUUS</div>
            <code>SHA-256 · 9f2c…b71e</code>
          </div>
        )}
        <p className="lp-pantalla-total">
          <span>{paso.total[0]}</span>
          <b>{paso.total[1]}</b>
        </p>
      </div>
    </div>
  );
}

function Mes() {
  const t = useT();
  const { activo, ref } = usePasoActivo(t.mes.pasos.length);
  const paso = t.mes.pasos[activo] ?? t.mes.pasos[0];
  return (
    <section id="mes" className="lp-mes" aria-label={t.mes.titulo}>
      <div className="lp-mes-pista" style={estilo({ "--n": t.mes.pasos.length })}>
        <div className="lp-mes-fijo">
          <div className="lp-contenido">
            <h2>{t.mes.titulo}</h2>
            <p className="lp-lead">{t.mes.descripcion}</p>
            <div className="lp-mes-grid">
              <div className="lp-escena">
                <ol className="lp-ruta" aria-hidden="true">
                  {t.mes.pasos.map((p, i) => (
                    <li key={p.clave} className={i === activo ? "activo" : i < activo ? "hecho" : undefined}>
                      {p.nombre}
                    </li>
                  ))}
                </ol>
                {paso && <Pantalla paso={paso} />}
              </div>
              <div className="lp-textos" aria-live="polite">
                <span className="lp-contador" aria-hidden="true">
                  {String(activo + 1).padStart(2, "0")}
                  <i> / {String(t.mes.pasos.length).padStart(2, "0")}</i>
                </span>
                {t.mes.pasos.map((p, i) => (
                  <article
                    key={p.clave}
                    className={i === activo ? "activo" : undefined}
                    aria-hidden={i !== activo}
                  >
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="lp-mes-sensores" aria-hidden="true">
          {t.mes.pasos.map((p, i) => (
            <div key={p.clave} data-paso={i} ref={ref(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Revelar({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, visto } = useRevelar<HTMLDivElement>();
  return (
    <div ref={ref} className={`lp-rev ${visto ? "visto" : ""} ${className}`}>
      {children}
    </div>
  );
}

function Pruebas() {
  const t = useT();
  const { ref, valor } = useContador(t.confianza.pruebas.cantidad, 2200);
  return (
    <p className="lp-pruebas">
      <b ref={ref as Ref<HTMLElement>}>{Math.round(valor).toLocaleString("en-US")}+</b>
      <span>{t.confianza.pruebas.texto}</span>
    </p>
  );
}

/** Inclina el panel del hero hacia el cursor: solo adorno, no pide nada al visitante. */
function Donut({ porcentaje }: { porcentaje: number }) {
  const { ref, valor } = useContador(porcentaje, 1800);
  const circ = 2 * Math.PI * 54;
  return (
    <div className="lp-donut" role="img" aria-label={`${porcentaje}%`}>
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <circle cx="70" cy="70" r="54" className="lp-donut-base" />
        <circle
          cx="70"
          cy="70"
          r="54"
          className="lp-donut-valor"
          style={estilo({ "--c": circ, "--d": circ * (1 - porcentaje / 100) })}
        />
      </svg>
      <b ref={ref as Ref<HTMLElement>}>{valor.toFixed(1)}%</b>
    </div>
  );
}

function Balanza() {
  return (
    <svg className="lp-balanza" viewBox="0 0 200 110" aria-hidden="true">
      <line x1="100" y1="14" x2="100" y2="100" className="lp-balanza-eje" />
      <line x1="60" y1="100" x2="140" y2="100" className="lp-balanza-eje" />
      <g className="lp-balanza-brazo">
        <line x1="30" y1="26" x2="170" y2="26" className="lp-balanza-eje" />
        <path d="M30 26 L16 62 H44 Z" className="lp-balanza-plato" />
        <path d="M170 26 L156 62 H184 Z" className="lp-balanza-plato" />
      </g>
    </svg>
  );
}

/** Código QR dibujado (decorativo): tres marcas de esquina y celdas generadas con una semilla fija. */
function Qr() {
  const celdas = useMemo(() => {
    const n = 21;
    const marca = (x: number, y: number) => {
      const esquinas: [number, number][] = [
        [0, 0],
        [n - 7, 0],
        [0, n - 7],
      ];
      for (const [ox, oy] of esquinas) {
        const rx = x - ox;
        const ry = y - oy;
        if (rx >= 0 && rx < 7 && ry >= 0 && ry < 7) {
          const borde = rx === 0 || rx === 6 || ry === 0 || ry === 6;
          const centro = rx >= 2 && rx <= 4 && ry >= 2 && ry <= 4;
          return borde || centro ? 1 : 0;
        }
        if (rx >= -1 && rx <= 7 && ry >= -1 && ry <= 7) return 0;
      }
      return null;
    };
    let semilla = 20261031;
    const lista: [number, number][] = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        semilla = (semilla * 1664525 + 1013904223) % 4294967296;
        const fija = marca(x, y);
        if (fija === 1 || (fija === null && semilla % 100 < 48)) lista.push([x, y]);
      }
    }
    return lista;
  }, []);
  return (
    <svg viewBox="-1 -1 23 23" className="lp-qr" aria-hidden="true">
      <rect x="-1" y="-1" width="23" height="23" rx="1.4" fill="oklch(0.9696 0 0)" />
      {celdas.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="oklch(0.1457 0 0)" />
      ))}
    </svg>
  );
}

function Accion() {
  const t = useT();
  const a = t.accion;
  return (
    <section id="accion" className="lp-accion">
      <div className="lp-contenido">
        <h2>{a.titulo}</h2>
        <p className="lp-lead">{a.descripcion}</p>
        <div className="lp-accion-grid">
          <Revelar className="lp-b lp-a--venta">
            <h3>{a.venta.titulo}</h3>
            <p>{a.venta.texto}</p>
            <div className="lp-flujo" aria-hidden="true">
              <div className="lp-factura">
                <b>{a.venta.documento}</b>
                <span>{a.venta.cliente}</span>
                <span>{a.venta.neto}</span>
                <span>{a.venta.iva}</span>
                <strong>{a.venta.total}</strong>
              </div>
              <div className="lp-pista">
                <i className="lp-ficha" />
                {a.venta.destinos.map((d, i) => (
                  <span key={d} className="lp-nodo" style={estilo({ "--i": i })}>
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </Revelar>

          <Revelar className="lp-b lp-a--planilla">
            <h3>{a.planilla.titulo}</h3>
            <p>{a.planilla.texto}</p>
            <ul className="lp-boletas" aria-hidden="true">
              {a.planilla.boletas.map(([n, v], i) => (
                <li key={n} style={estilo({ "--i": i })}>
                  <span>{n}</span>
                  <b>US$ {v}</b>
                  <em>{a.planilla.lista}</em>
                </li>
              ))}
            </ul>
          </Revelar>

          <Revelar className="lp-b lp-a--cierre">
            <h3>{a.cierre.titulo}</h3>
            <p>{a.cierre.texto}</p>
            <div className="lp-calendario" aria-hidden="true">
              <p>{a.cierre.mes}</p>
              <ol>
                {Array.from({ length: 4 }, (_, i) => (
                  <li key={`v${i}`} className="vacio" />
                ))}
                {Array.from({ length: 31 }, (_, i) => {
                  const dia = i + 1;
                  const orden = a.cierre.dias.indexOf(dia);
                  return (
                    <li
                      key={dia}
                      className={orden >= 0 ? "venta" : undefined}
                      style={estilo({ "--i": orden })}
                    >
                      {dia}
                    </li>
                  );
                })}
              </ol>
              <div className="lp-candado">
                <svg viewBox="0 0 24 24">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                <span>{a.cierre.cerrado}</span>
              </div>
            </div>
          </Revelar>
        </div>
      </div>
    </section>
  );
}

const HUELLA = "SHA-256 · 9f2c…b71e";

/** Verificación pública del estado firmado: un escáner lee el código y aparece la confirmación. */
function Verificar() {
  const t = useT();
  const a = t.accion.verificar;
  return (
    <section id="verificar" className="lp-ver">
      <div className="lp-contenido lp-ver-grid">
        <div className="lp-ver-texto">
          <h2>{a.titulo}</h2>
          <p className="lp-lead">{a.texto}</p>
          <code className="lp-ver-huella">{HUELLA}</code>
        </div>
        <Revelar className="lp-ver-escena">
          <div className="lp-doc" aria-hidden="true">
            <div className="lp-doc-cabeza">{a.documento}</div>
            <div className="lp-doc-lineas">
              {[92, 78, 86, 54, 70, 40].map((w, i) => (
                <span key={i} style={estilo({ "--w": `${w}%`, "--i": i })} />
              ))}
            </div>
            <div className="lp-doc-pie">
              <span>{a.firmado}</span>
              <div className="lp-qr-caja">
                <Qr />
                <i className="lp-escaner" />
              </div>
            </div>
          </div>
          <div className="lp-ver-ok" aria-hidden="true">
            <svg viewBox="0 0 52 52" className="lp-ver-check">
              <circle cx="26" cy="26" r="24" pathLength={1} />
              <path d="M15 27l8 8 15-17" pathLength={1} />
            </svg>
            <strong>{a.valida}</strong>
            <span>{a.firmado}</span>
            <code>{HUELLA}</code>
          </div>
        </Revelar>
      </div>
    </section>
  );
}

/** «Por qué usarlo»: una lista de razones a la izquierda y, fija a la derecha, la imagen de la razón activa. */
function Razones() {
  const t = useT();
  const q = t.porque;
  const razones = [q.ceroErrores, q.unaVez, q.ley, q.vistazo, q.unSolo];
  const { activo, ref } = usePasoActivo(razones.length);
  return (
    <section id="porque" className="lp-porque">
      <div className="lp-razones-pista" style={estilo({ "--n": razones.length })}>
        <div className="lp-razones-fijo">
          <div className="lp-contenido">
            <h2>{q.titulo}</h2>
            <p className="lp-lead">{q.descripcion}</p>
            <div className="lp-razones-grid">
              <ol className="lp-razones">
                {razones.map((r, i) => (
                  <li key={r.titulo} className={i === activo ? "activo" : undefined}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{r.titulo}</h3>
                      <p>{r.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="lp-visual" aria-hidden="true">
                <div key={activo} className="lp-rev visto lp-visual-in">
                  {activo === 0 && (
                    <>
                      <Balanza />
                      <div className="lp-duelo">
                        <div className="lp-duelo-mal">
                          <b>{q.ceroErrores.mal}</b>
                          <span>{q.ceroErrores.malTexto}</span>
                        </div>
                        <div className="lp-duelo-bien">
                          <b>{q.ceroErrores.bien}</b>
                          <span>{q.ceroErrores.bienTexto}</span>
                        </div>
                      </div>
                    </>
                  )}
                  {activo === 1 && (
                    <div className="lp-red">
                      <span className="lp-origen">{q.unaVez.origen}</span>
                      {q.unaVez.destinos.map((d, i) => (
                        <span key={d} className="lp-destino" style={estilo({ "--i": i })}>
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                  {activo === 2 && (
                    <ul className="lp-sellos">
                      {q.ley.sellos.map((x, i) => (
                        <li key={x} style={estilo({ "--i": i })}>
                          {x}
                        </li>
                      ))}
                    </ul>
                  )}
                  {activo === 3 && (
                    <div className="lp-visual-dona">
                      <Donut porcentaje={q.vistazo.porcentaje} />
                      <ul className="lp-leyenda">
                        <li className="oro">{q.vistazo.etiqueta}</li>
                        <li>{q.vistazo.resto}</li>
                      </ul>
                    </div>
                  )}
                  {activo === 4 && (
                    <ul className="lp-libro">
                      {t.modulos.lista.map((m, i) => (
                        <li key={m} style={estilo({ "--i": i })}>
                          {m}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lp-razones-sensores" aria-hidden="true">
          {razones.map((r, i) => (
            <div key={r.titulo} data-paso={i} ref={ref(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}

function GitHub() {
  return (
    <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.67.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.6.83-2.16-.08-.2-.36-1.02.08-2.13 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.11.16 1.93.08 2.13.52.56.83 1.28.83 2.16 0 3.08-1.87 3.76-3.66 3.96.29.25.54.74.54 1.5v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

/** Caballo de EQUUS que se dibuja a trazo (el contorno corre y luego se rellena). Decorativo. */
function CaballoTrazo({ alto, className = "" }: { alto: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 603 595"
      height={alto}
      style={{ height: alto, width: "auto" }}
      className={className}
      aria-hidden="true"
    >
      <g transform="translate(0 595) scale(0.1 -0.1)">
        {ISOLOGO.map((trazo) => (
          <path key={trazo} d={trazo} pathLength={1} className="lp-trazo" />
        ))}
      </g>
    </svg>
  );
}

/** Sigue el puntero sobre las tarjetas y deja su posición en --mx/--my para el brillo que las acompaña. */
function useFocoLuz<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const raiz = ref.current;
    if (!raiz || sinMovimiento()) return;
    const mover = (e: PointerEvent) => {
      const tarjeta = (e.target as HTMLElement).closest<HTMLElement>(".lp-b, .lp-hechos > div, .lp-equipo a");
      if (!tarjeta) return;
      const r = tarjeta.getBoundingClientRect();
      tarjeta.style.setProperty("--mx", `${e.clientX - r.left}px`);
      tarjeta.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    raiz.addEventListener("pointermove", mover, { passive: true });
    return () => raiz.removeEventListener("pointermove", mover);
  }, []);
  return ref;
}

/** Líneas grandes en mayúsculas separadas por barras inclinadas; el texto completo queda para lectores de pantalla. */
function Lineas({ lineas, texto }: { lineas: string[]; texto: string }) {
  return (
    <>
      <span className="lp-oculto">{texto}</span>
      {lineas.map((l, i) => (
        <span key={l} className="lp-renglon" aria-hidden="true" style={estilo({ "--i": i })}>
          {l}
        </span>
      ))}
    </>
  );
}

/** Texto del hero: la promesa y el eslogan se turnan en el mismo lugar. */
function Rotor() {
  const t = useT();
  const h = t.hero;
  const mensajes = [
    { titulo: h.titulo, lineas: h.lineas, texto: h.descripcion },
    { titulo: h.eslogan, lineas: h.esloganLineas, texto: h.esloganTexto },
    { titulo: h.salvador.titulo, lineas: h.salvador.lineas, texto: h.salvador.texto },
  ];
  const [actual, setActual] = useState(0);
  const [pausa, setPausa] = useState(false);
  useEffect(() => {
    if (pausa || sinMovimiento()) return;
    const id = window.setInterval(() => setActual((n) => (n + 1) % mensajes.length), 6200);
    return () => window.clearInterval(id);
  }, [pausa, mensajes.length]);
  return (
    <div
      className="lp-rotor"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
    >
      <div className="lp-rota">
        {mensajes.map((m, i) => (
          <div
            key={m.titulo}
            className={i === actual ? "lp-msg activo" : "lp-msg"}
            aria-hidden={i !== actual && i !== 0}
          >
            {i === 0 ? (
              <h1>
                <Lineas lineas={m.lineas} texto={m.titulo} />
              </h1>
            ) : (
              <p className="lp-msg-titulo">
                <Lineas lineas={m.lineas} texto={m.titulo} />
              </p>
            )}
            {m.texto && <p className="lp-msg-texto">{m.texto}</p>}
          </div>
        ))}
      </div>
      <div className="lp-puntos" role="group" aria-label={t.navegacion.secciones}>
        {mensajes.map((m, i) => (
          <button
            key={m.titulo}
            type="button"
            className={i === actual ? "activo" : undefined}
            aria-label={m.titulo}
            aria-current={i === actual}
            onClick={() => setActual(i)}
          />
        ))}
      </div>
    </div>
  );
}

/** Caballo con volumen: cara oscura brillante, borde plateado y varias copias desplazadas como grosor. */
function Caballo3D({ alto }: { alto: number }) {
  const grosor = [4, 3, 2, 1];
  return (
    <div className="lp-tilt">
      <svg viewBox="0 0 603 595" height={alto} style={{ height: alto, width: "auto" }} aria-hidden="true">
        <defs>
          <linearGradient id="lp-borde" gradientUnits="userSpaceOnUse" x1="0" y1="5950" x2="6030" y2="0">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.45" stopColor="#7d8591" />
            <stop offset="1" stopColor="#eef1f6" />
          </linearGradient>
          <linearGradient id="lp-cara" gradientUnits="userSpaceOnUse" x1="0" y1="5950" x2="6030" y2="0">
            <stop offset="0" stopColor="#272a33" />
            <stop offset="0.55" stopColor="#0b0c10" />
            <stop offset="1" stopColor="#020203" />
          </linearGradient>
        </defs>
        <g transform="translate(0 595) scale(0.1 -0.1)">
          <g className="lp-ext">
            {grosor.map((k) =>
              ISOLOGO.map((d) => (
                <path key={`${k}${d}`} d={d} transform={`translate(${k * 13} ${-k * 13})`} />
              )),
            )}
          </g>
          {ISOLOGO.map((d) => (
            <path key={`r${d}`} d={d} className="lp-relleno" />
          ))}
          {ISOLOGO.map((d) => (
            <path key={`t${d}`} d={d} pathLength={1} className="lp-trazo" />
          ))}
        </g>
      </svg>
    </div>
  );
}

const ESTRELLAS = Array.from({ length: 70 }, (_, i) => {
  const a = (i * 9301 + 49297) % 233280;
  const b = (i * 7919 + 12345) % 233280;
  return { x: (a / 233280) * 100, y: (b / 233280) * 100, d: 3 + (i % 5), t: 1 + (i % 3) };
});

/** Presentación pública del sistema: demuestra lo que hace con scroll, sin pedir datos al visitante. */
export function PantallaLanding() {
  const [idioma, setIdioma] = useState<Idioma>(idiomaInicial);
  const t = idioma === "en" ? EN : ES;
  const foco = useFocoLuz<HTMLDivElement>();
  const marca = useRef<HTMLDivElement | null>(null);
  const [fase, setFase] = useState<"intro" | "hero" | "listo">(() => (sinMovimiento() ? "listo" : "intro"));
  const [abierto, setAbierto] = useState(false);
  const [rebasado, setRebasado] = useState(false);

  // Intro: el caballo se dibuja en el centro de la pantalla y luego viaja al fondo del hero, que es su lugar final.
  useLayoutEffect(() => {
    const el = marca.current;
    if (fase !== "intro" || !el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--dx", `${window.innerWidth / 2 - (r.left + r.width / 2)}px`);
    el.style.setProperty("--dy", `${window.innerHeight / 2 - (r.top + r.height / 2)}px`);
  }, [fase]);
  useEffect(() => {
    if (fase !== "intro") return;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => {
      document.body.style.overflow = "";
      setFase("hero");
    }, 3400);
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = "";
    };
  }, [fase]);
  const h = t.hero;

  // Menú escondido: se cierra con Escape, con un clic fuera o al elegir un enlace; la barra se vela al bajar
  useEffect(() => {
    const alBajar = () => setRebasado(window.scrollY > 40);
    alBajar();
    window.addEventListener("scroll", alBajar, { passive: true });
    return () => window.removeEventListener("scroll", alBajar);
  }, []);
  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    const fuera = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".lp-menu")) setAbierto(false);
    };
    document.addEventListener("keydown", tecla);
    document.addEventListener("pointerdown", fuera);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.removeEventListener("pointerdown", fuera);
    };
  }, [abierto]);

  useEffect(() => {
    document.documentElement.lang = idioma;
    try {
      window.localStorage.setItem("equus-idioma", idioma);
    } catch {
      /* sin almacenamiento: la elección solo dura la visita */
    }
  }, [idioma]);

  return (
    <ContextoTextos.Provider value={t}>
      <div className="lp" ref={foco} data-fase={fase}>
        <div className="lp-progreso" aria-hidden="true" />
        <header className={rebasado ? "lp-barra rebasado" : "lp-barra"}>
          <a href="/sistema" className="lp-marca" aria-label={t.marca}>
            <Isologo alto={30} />
            <span>{t.marca}</span>
          </a>
          <div className="lp-menu" data-abierto={abierto}>
            <nav
              id="lp-tira"
              className="lp-tira"
              aria-label={t.navegacion.secciones}
              inert={!abierto}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setAbierto(false);
              }}
            >
              <a href="#mes">{t.navegacion.mes}</a>
              <a href="#porque">{t.navegacion.porque}</a>
              <a href="#accion">{t.navegacion.accion}</a>
              <a href="#modulos">{t.navegacion.modulos}</a>
              <button
                type="button"
                className="lp-idioma"
                aria-label={t.idioma.cambiar}
                onClick={() => setIdioma(idioma === "en" ? "es" : "en")}
              >
                {idioma === "en" ? "ES" : "EN"}
              </button>
              <a href="/" className="lp-entrar">
                {t.navegacion.entrar}
              </a>
            </nav>
            <button
              type="button"
              className="lp-burger"
              aria-expanded={abierto}
              aria-controls="lp-tira"
              aria-label={abierto ? t.navegacion.cerrar : t.navegacion.abrir}
              onClick={() => setAbierto(!abierto)}
            >
              <i />
              <i />
            </button>
          </div>
        </header>

        <main>
          <section className="lp-hero">
            <div className="lp-nebulosa" aria-hidden="true" />
            <div className="lp-estrellas" aria-hidden="true">
              {ESTRELLAS.map((e, i) => (
                <span
                  key={i}
                  style={estilo({ "--x": `${e.x}%`, "--y": `${e.y}%`, "--d": `${e.d}s`, "--s": `${e.t}px` })}
                />
              ))}
            </div>
            <svg className="lp-olas" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 210 C 180 120 360 270 620 200 S 1080 110 1440 190 V320 H0Z" />
              <path d="M0 250 C 240 170 420 300 700 240 S 1120 170 1440 250 V320 H0Z" />
            </svg>
            <div className="lp-hero-marca" aria-hidden="true" ref={marca}>
              <Caballo3D alto={640} />
            </div>
            <span className="lp-intro-nombre" aria-hidden="true">
              <b>{t.marca}</b>
              <em>{h.eslogan}</em>
            </span>
            <div className="lp-hero-grid">
              <div className="lp-hero-texto">
                <Rotor />
                <div className="lp-acciones">
                  <a href="/?demo" className="lp-cta">
                    <span>{h.demo}</span>
                    <i aria-hidden="true">↗</i>
                  </a>
                  <a href="#mes" className="lp-enlace">
                    {h.mes}
                  </a>
                </div>
                <small>{h.nota}</small>
              </div>
            </div>
            <span className="lp-bajar" aria-hidden="true" />
          </section>

          <div className="lp-cinta" aria-hidden="true">
            <ul>
              {[...t.actividad, ...t.actividad].map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>

          <Mes />

          <Razones />

          <Accion />

          <Verificar />

          <Rueda textos={t.modulos} />

          <section id="confianza" className="lp-confianza">
            <div className="lp-contenido">
              <h2>{t.confianza.titulo}</h2>
              <div className="lp-hechos">
                {t.confianza.hechos.map(([titulo, detalle]) => (
                  <div key={titulo}>
                    <h3>{titulo}</h3>
                    <p>{detalle}</p>
                  </div>
                ))}
              </div>
              <Pruebas />
            </div>
          </section>

          <section className="lp-cierre">
            <div className="lp-luz lp-luz--fin" aria-hidden="true" />
            <div className="lp-caballo-cierre" aria-hidden="true">
              <CaballoTrazo alto={520} />
            </div>
            <div className="lp-contenido">
              <h2>{t.cierre.titulo}</h2>
              <p className="lp-lead">{t.cierre.descripcion}</p>
              <a href="/?demo" className="lp-boton">
                {t.cierre.demo}
              </a>
              <p className="lp-contacto">
                {t.cierre.contacto}{" "}
                <a href={`mailto:${t.cierre.correo}?subject=${encodeURIComponent(t.cierre.asunto)}`}>
                  {t.cierre.correo}
                </a>
              </p>
            </div>
          </section>
        </main>

        <footer className="lp-pie">
          <div className="lp-contenido">
            <div className="lp-pie-cabeza">
              <div>
                <p className="lp-pie-lema">{t.pie.lema}</p>
                <p className="lp-pie-curso">{t.pie.curso}</p>
              </div>
              <h2>{t.pie.equipoTitulo}</h2>
            </div>
            <ul className="lp-equipo">
              {t.pie.equipo.map(([nombre, usuario, rol]) => (
                <li key={usuario}>
                  <a
                    href={`https://github.com/${usuario}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`${t.pie.github} ${nombre}`}
                  >
                    <GitHub />
                    <span className="lp-equipo-nombre">{nombre}</span>
                    <span className="lp-equipo-rol">{rol}</span>
                    <span className="lp-equipo-usuario">@{usuario}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="lp-derechos">{t.pie.derechos}</p>
          </div>
          <div className="lp-pie-marca" aria-hidden="true">
            {t.marca}
          </div>
        </footer>
      </div>
    </ContextoTextos.Provider>
  );
}
