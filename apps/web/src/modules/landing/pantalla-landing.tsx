import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import { Isologo } from "@/components/brand";
import { EN, ES, type Idioma, type PasoMes, type Textos } from "./textos";
import { useContador } from "./use-contador";
import { usePasoActivo, useRevelar } from "./use-escena";
import "@fontsource-variable/bitter";
import "./landing.css";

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

function Monto({ valor, fuerte }: { valor: number; fuerte?: boolean }) {
  const { ref, valor: v } = useContador(Math.abs(valor), 1800);
  return (
    <b ref={ref as Ref<HTMLElement>} className={fuerte ? "lp-oro" : valor < 0 ? "lp-rojo" : undefined}>
      {valor < 0 ? `(${dinero(v)})` : dinero(v)}
    </b>
  );
}

/** Intro de unos 3 segundos: el logo aparece, una partida se escribe y se sella. No bloquea: la página carga debajo. */
function Intro() {
  const t = useT();
  const [visible, setVisible] = useState(() => {
    try {
      return !sinMovimiento() && window.sessionStorage.getItem("equus-intro") === null;
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!visible) return;
    const id = window.setTimeout(() => {
      setVisible(false);
      try {
        window.sessionStorage.setItem("equus-intro", "1");
      } catch {
        /* sin almacenamiento: la intro solo se repite */
      }
    }, 3300);
    return () => window.clearTimeout(id);
  }, [visible]);
  if (!visible) return null;
  return (
    <div className="lp-intro" aria-hidden="true">
      <div className="lp-intro-centro">
        <Isologo alto={86} />
        <p className="lp-intro-linea">{t.intro.linea}</p>
        <span className="lp-intro-sello">{t.intro.sello}</span>
      </div>
    </div>
  );
}

/** Pantalla dibujada en código del paso activo: se vuelve a montar con cada paso para repetir su animación. */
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
          <div className="lp-textos">
            {t.mes.pasos.map((p, i) => (
              <article
                key={p.clave}
                data-paso={i}
                ref={ref(i)}
                className={i === activo ? "activo" : undefined}
              >
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </article>
            ))}
          </div>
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
function useInclinacion<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || sinMovimiento()) return;
    const mover = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.transform = `perspective(1100px) rotateY(${x * 9}deg) rotateX(${-y * 7}deg)`;
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);
  return ref;
}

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

          <Revelar className="lp-b lp-a--verificar">
            <h3>{a.verificar.titulo}</h3>
            <p>{a.verificar.texto}</p>
            <div className="lp-verifica" aria-hidden="true">
              <div className="lp-qr-caja">
                <Qr />
                <i className="lp-escaner" />
                <span>{a.verificar.escaneando}</span>
              </div>
              <div className="lp-resultado">
                <strong>{a.verificar.valida}</strong>
                <span>{a.verificar.documento}</span>
                <span>{a.verificar.firmado}</span>
                <code>SHA-256 · 9f2c…b71e</code>
              </div>
            </div>
          </Revelar>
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

/** Presentación pública del sistema: demuestra lo que hace con scroll, sin pedir datos al visitante. */
export function PantallaLanding() {
  const [idioma, setIdioma] = useState<Idioma>(idiomaInicial);
  const t = idioma === "en" ? EN : ES;
  const inclinar = useInclinacion<HTMLElement>();
  const h = t.hero;
  const q = t.porque;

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
      <div className="lp">
        <Intro />
        <div className="lp-progreso" aria-hidden="true" />
        <header className="lp-barra">
          <a href="/sistema" className="lp-marca" aria-label={t.marca}>
            <Isologo alto={30} />
            <span>{t.marca}</span>
          </a>
          <nav aria-label={t.navegacion.secciones} className="lp-nav">
            <a href="#mes">{t.navegacion.mes}</a>
            <a href="#porque">{t.navegacion.porque}</a>
            <a href="#accion">{t.navegacion.accion}</a>
            <a href="#modulos">{t.navegacion.modulos}</a>
          </nav>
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
        </header>

        <main>
          <section className="lp-hero">
            <div className="lp-luz" aria-hidden="true" />
            <div className="lp-lluvia" aria-hidden="true">
              {[
                "110101",
                "13,187.10",
                "F-07",
                "46,051.20",
                "2101",
                "643.67",
                "7,594.99",
                "310101",
                "805.90",
              ].map((n, i) => (
                <span key={n} style={estilo({ "--i": i })}>
                  {n}
                </span>
              ))}
            </div>
            <div className="lp-hero-texto">
              <h1>{h.titulo}</h1>
              <p>{h.descripcion}</p>
              <div className="lp-acciones">
                <a href="/?demo" className="lp-boton">
                  {h.demo}
                </a>
                <a href="#mes" className="lp-enlace">
                  {h.mes}
                </a>
              </div>
              <small>{h.nota}</small>
            </div>
            <figure
              ref={inclinar as Ref<HTMLElement>}
              className="lp-panel"
              aria-label={`${h.panel.titulo}, ${h.panel.periodo}`}
            >
              <figcaption>
                <b>{h.panel.titulo}</b>
                <span>{h.panel.periodo}</span>
              </figcaption>
              <dl>
                {h.panel.filas.map(([n, v], i) => (
                  <div key={n} style={estilo({ "--i": i })}>
                    <dt>{n}</dt>
                    <dd>
                      <Monto valor={v} fuerte={i >= 2} />
                    </dd>
                  </div>
                ))}
              </dl>
              <span className="lp-cuadra">{h.panel.cuadra}</span>
            </figure>
          </section>

          <div className="lp-cinta" aria-hidden="true">
            <ul>
              {[...t.actividad, ...t.actividad].map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>

          <Mes />

          <section id="porque" className="lp-porque">
            <div className="lp-contenido">
              <h2>{q.titulo}</h2>
              <div className="lp-bento">
                <Revelar className="lp-b lp-b--cero">
                  <h3>{q.ceroErrores.titulo}</h3>
                  <p>{q.ceroErrores.texto}</p>
                  <Balanza />
                  <div className="lp-duelo" aria-hidden="true">
                    <div className="lp-duelo-mal">
                      <b>{q.ceroErrores.mal}</b>
                      <span>{q.ceroErrores.malTexto}</span>
                    </div>
                    <div className="lp-duelo-bien">
                      <b>{q.ceroErrores.bien}</b>
                      <span>{q.ceroErrores.bienTexto}</span>
                    </div>
                  </div>
                </Revelar>
                <Revelar className="lp-b lp-b--una">
                  <h3>{q.unaVez.titulo}</h3>
                  <p>{q.unaVez.texto}</p>
                  <div className="lp-red" aria-hidden="true">
                    <span className="lp-origen">{q.unaVez.origen}</span>
                    {q.unaVez.destinos.map((d, i) => (
                      <span key={d} className="lp-destino" style={estilo({ "--i": i })}>
                        {d}
                      </span>
                    ))}
                  </div>
                </Revelar>
                <Revelar className="lp-b lp-b--ley">
                  <h3>{q.ley.titulo}</h3>
                  <p>{q.ley.texto}</p>
                  <ul className="lp-sellos">
                    {q.ley.sellos.map((s, i) => (
                      <li key={s} style={estilo({ "--i": i })}>
                        {s}
                      </li>
                    ))}
                  </ul>
                </Revelar>
                <Revelar className="lp-b lp-b--vistazo">
                  <div>
                    <h3>{q.vistazo.titulo}</h3>
                    <p>{q.vistazo.texto}</p>
                    <ul className="lp-leyenda">
                      <li className="oro">{q.vistazo.etiqueta}</li>
                      <li>{q.vistazo.resto}</li>
                    </ul>
                  </div>
                  <Donut porcentaje={q.vistazo.porcentaje} />
                </Revelar>
                <Revelar className="lp-b lp-b--solo">
                  <h3>{q.unSolo.titulo}</h3>
                  <p>{q.unSolo.texto}</p>
                </Revelar>
              </div>
            </div>
          </section>

          <Accion />

          <section id="modulos" className="lp-modulos">
            <div className="lp-contenido">
              <h2>{t.modulos.titulo}</h2>
              <ul className="lp-malla">
                {t.modulos.lista.map((m, i) => (
                  <li key={m} style={estilo({ "--i": i })}>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="lp-confianza">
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
