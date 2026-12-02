import { useEffect, useRef, type CSSProperties, type Ref } from "react";
import { Isologo } from "@/components/brand";
import { TEXTOS_LANDING as T } from "./textos";
import { useContador } from "./use-contador";
import { usePasoActivo, useRevelar } from "./use-escena";
import "@fontsource-variable/bitter";
import "./landing.css";

/** Formato US$ 12,450.00, sin depender del paquete compartido para que esta página cargue rápido. */
const dinero = (n: number) =>
  `US$ ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const estilo = (vars: Record<string, string | number>) => vars as CSSProperties;

function Monto({ valor, fuerte }: { valor: number; fuerte?: boolean }) {
  const { ref, valor: v } = useContador(Math.abs(valor), 1800);
  return (
    <b ref={ref as Ref<HTMLElement>} className={fuerte ? "lp-oro" : valor < 0 ? "lp-rojo" : undefined}>
      {valor < 0 ? `(${dinero(v)})` : dinero(v)}
    </b>
  );
}

type Paso = (typeof T.mes.pasos)[number];

/** Pantalla dibujada en código del paso activo: se vuelve a montar con cada paso para repetir su animación. */
function Pantalla({ paso }: { paso: Paso }) {
  const maximo = "barras" in paso ? Math.max(...paso.barras) : 1;
  return (
    <div className="lp-pantalla" key={paso.clave}>
      <div className="lp-pantalla-barra">
        <i /> <i /> <i />
        <span>{paso.pantalla}</span>
      </div>
      <div className="lp-pantalla-cuerpo">
        {"filas" in paso && (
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
        {"barras" in paso && (
          <div className="lp-barras" role="img" aria-label={paso.pantalla}>
            {paso.barras.map((b, i) => (
              <span key={i} style={estilo({ "--i": i, "--h": `${(b / maximo) * 100}%` })} />
            ))}
          </div>
        )}
        {"empleados" in paso && (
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
        {"comparacion" in paso && (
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
        {"linea" in paso && (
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
        {"firma" in paso && (
          <div className="lp-firma">
            <div className="lp-sello-oro">EQUUS</div>
            <code>SHA-256 · 9f2c…b71e</code>
            <span className="lp-verificado">Firma válida</span>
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
  const { activo, ref } = usePasoActivo(T.mes.pasos.length);
  const paso = T.mes.pasos[activo] ?? T.mes.pasos[0];
  return (
    <section id="mes" className="lp-mes" aria-label={T.mes.titulo}>
      <div className="lp-contenido">
        <h2>{T.mes.titulo}</h2>
        <p className="lp-lead">{T.mes.descripcion}</p>
        <div className="lp-mes-grid">
          <div className="lp-escena">
            <ol className="lp-ruta" aria-hidden="true">
              {T.mes.pasos.map((p, i) => (
                <li key={p.clave} className={i === activo ? "activo" : i < activo ? "hecho" : undefined}>
                  {p.nombre}
                </li>
              ))}
            </ol>
            <Pantalla paso={paso} />
          </div>
          <div className="lp-textos">
            {T.mes.pasos.map((p, i) => (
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
  const { ref, valor } = useContador(T.confianza.pruebas.cantidad, 2200);
  return (
    <p className="lp-pruebas">
      <b ref={ref as Ref<HTMLElement>}>{Math.round(valor).toLocaleString("en-US")}+</b>
      <span>{T.confianza.pruebas.texto}</span>
    </p>
  );
}

/** Inclina el panel del hero hacia el cursor: solo adorno, no pide nada al visitante. */
function useInclinacion<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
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

/** Presentación pública del sistema: demuestra lo que hace con scroll, sin pedir datos al visitante. */
export function PantallaLanding() {
  const h = T.hero;
  const q = T.porque;
  const inclinar = useInclinacion<HTMLElement>();
  return (
    <div className="lp">
      <div className="lp-progreso" aria-hidden="true" />
      <header className="lp-barra">
        <a href="/sistema" className="lp-marca" aria-label={T.marca}>
          <Isologo alto={30} />
          <span>{T.marca}</span>
        </a>
        <nav aria-label="Secciones" className="lp-nav">
          <a href="#mes">{T.navegacion.mes}</a>
          <a href="#porque">{T.navegacion.porque}</a>
          <a href="#modulos">{T.navegacion.modulos}</a>
        </nav>
        <a href="/" className="lp-entrar">
          {T.navegacion.entrar}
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
            {[...T.actividad, ...T.actividad].map((a, i) => (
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

        <section id="modulos" className="lp-modulos">
          <div className="lp-contenido">
            <h2>{T.modulos.titulo}</h2>
            <ul className="lp-malla">
              {T.modulos.lista.map((m, i) => (
                <li key={m} style={estilo({ "--i": i })}>
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-confianza">
          <div className="lp-contenido">
            <h2>{T.confianza.titulo}</h2>
            <div className="lp-hechos">
              {T.confianza.hechos.map(([t, d]) => (
                <div key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
            <Pruebas />
          </div>
        </section>

        <section className="lp-cierre">
          <div className="lp-luz lp-luz--fin" aria-hidden="true" />
          <div className="lp-contenido">
            <h2>{T.cierre.titulo}</h2>
            <p className="lp-lead">{T.cierre.descripcion}</p>
            <a href="/?demo" className="lp-boton">
              {T.cierre.demo}
            </a>
            <p className="lp-contacto">
              {T.cierre.contacto}{" "}
              <a href={`mailto:${T.cierre.correo}?subject=${encodeURIComponent(T.cierre.asunto)}`}>
                {T.cierre.correo}
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer className="lp-pie">
        <div className="lp-contenido">
          <p>{T.pie.curso}</p>
          <ul>
            {T.pie.equipo.map(([nombre, usuario]) => (
              <li key={usuario}>
                <a
                  href={`https://github.com/${usuario}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${T.pie.github} ${nombre}`}
                >
                  {nombre}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
