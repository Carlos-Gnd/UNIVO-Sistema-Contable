import type { CSSProperties, Ref } from "react";
import { Enlace } from "@/components/enlace";
import { Isologo } from "@/components/brand";
import { formatearDinero } from "@/lib/formato";
import { TEXTOS_LANDING as T } from "./textos";
import { useContador } from "./use-contador";
import { usePasoActivo, useRevelar } from "./use-escena";
import "@fontsource-variable/bitter";
import "./landing.css";

const dinero = (n: number) => formatearDinero(n.toFixed(2));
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

/** Presentación pública del sistema: demuestra lo que hace con scroll, sin pedir datos al visitante. */
export function PantallaLanding() {
  const h = T.hero;
  const q = T.porque;
  return (
    <div className="lp">
      <header className="lp-barra">
        <Enlace href="/sistema" className="lp-marca" aria-label={T.marca}>
          <Isologo alto={30} />
          <span>{T.marca}</span>
        </Enlace>
        <nav aria-label="Secciones" className="lp-nav">
          <a href="#mes">{T.navegacion.mes}</a>
          <a href="#porque">{T.navegacion.porque}</a>
          <a href="#modulos">{T.navegacion.modulos}</a>
          <a href="#roles">{T.navegacion.roles}</a>
        </nav>
        <Enlace href="/" className="lp-entrar">
          {T.navegacion.entrar}
        </Enlace>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-luz" aria-hidden="true" />
          <div className="lp-hero-texto">
            <h1>{h.titulo}</h1>
            <p>{h.descripcion}</p>
            <div className="lp-acciones">
              <Enlace href="/?demo" className="lp-boton">
                {h.demo}
              </Enlace>
              <a href="#mes" className="lp-enlace">
                {h.mes}
              </a>
            </div>
            <small>{h.nota}</small>
          </div>
          <figure className="lp-panel" aria-label={`${h.panel.titulo}, ${h.panel.periodo}`}>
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

        <Mes />

        <section id="porque" className="lp-porque">
          <div className="lp-contenido">
            <h2>{q.titulo}</h2>
            <div className="lp-bento">
              <Revelar className="lp-b lp-b--cero">
                <h3>{q.ceroErrores.titulo}</h3>
                <p>{q.ceroErrores.texto}</p>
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

        <section id="roles" className="lp-roles">
          <div className="lp-contenido">
            <h2>{T.roles.titulo}</h2>
            <p className="lp-lead">{T.roles.descripcion}</p>
            <div className="lp-tabla-roles">
              <table>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="lp-oculto">Acción</span>
                    </th>
                    {T.roles.columnas.map((c) => (
                      <th key={c} scope="col">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {T.roles.filas.map(([accion, permisos]) => (
                    <tr key={accion}>
                      <th scope="row">{accion}</th>
                      {permisos.map((ok, i) => (
                        <td key={T.roles.columnas[i]}>
                          <span className={ok ? "lp-si" : "lp-no"} aria-hidden="true" />
                          <span className="lp-oculto">{ok ? T.roles.si : T.roles.no}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
            <Enlace href="/?demo" className="lp-boton">
              {T.cierre.demo}
            </Enlace>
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
