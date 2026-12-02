import { Enlace } from "@/components/enlace";
import { Isologo } from "@/components/brand";
import { formatearDinero } from "@/lib/formato";
import { TEXTOS_LANDING as T } from "./textos";
import { useContador } from "./use-contador";
import "@fontsource-variable/bitter";
import "./landing.css";

const dinero = (n: number) => formatearDinero(n.toFixed(2));

function Cifra({ etiqueta, valor, fuerte }: { etiqueta: string; valor: number; fuerte?: boolean }) {
  const { ref, valor: v } = useContador(Math.abs(valor));
  const negativa = valor < 0;
  return (
    <div className={`lp-cifra${fuerte ? " lp-cifra--fuerte" : ""}`}>
      <dt>{etiqueta}</dt>
      <dd ref={ref as React.Ref<HTMLElement>} className={negativa ? "lp-negativa" : undefined}>
        {negativa ? `(${dinero(v)})` : dinero(v)}
      </dd>
    </div>
  );
}

function Pruebas() {
  const { ref, valor } = useContador(T.confianza.pruebas.cantidad, 1800);
  return (
    <p className="lp-pruebas">
      <b ref={ref as React.Ref<HTMLElement>}>{Math.round(valor).toLocaleString("en-US")}+</b>
      <span>{T.confianza.pruebas.texto}</span>
    </p>
  );
}

/** Presentación pública del sistema: qué hace, cómo se trabaja y una puerta a la demostración. */
export function PantallaLanding() {
  const l = T.libro;
  return (
    <div className="lp">
      <header className="lp-barra">
        <Enlace href="/sistema" className="lp-marca" aria-label={T.marca}>
          <Isologo alto={30} />
          <span>{T.marca}</span>
        </Enlace>
        <nav aria-label="Secciones" className="lp-nav">
          <a href="#recorrido">{T.navegacion.recorrido}</a>
          <a href="#modulos">{T.navegacion.modulos}</a>
          <a href="#cifras">{T.navegacion.cifras}</a>
          <a href="#roles">{T.navegacion.roles}</a>
        </nav>
        <Enlace href="/" className="lp-entrar">
          {T.navegacion.entrar}
        </Enlace>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-texto">
            <h1>{T.hero.titulo}</h1>
            <p>{T.hero.descripcion}</p>
            <div className="lp-acciones">
              <Enlace href="/?demo" className="lp-boton">
                {T.hero.demo}
              </Enlace>
              <a href="#recorrido" className="lp-enlace">
                {T.hero.recorrido}
              </a>
            </div>
            <small>{T.hero.nota}</small>
          </div>

          <figure className="lp-libro" aria-label={`${l.titulo}: ${l.concepto}. ${l.sumas} ${l.totalDebe}`}>
            <figcaption>
              <b>{l.titulo}</b>
              <span>{l.concepto}</span>
            </figcaption>
            <table>
              <thead>
                <tr>
                  <th scope="col">Cuenta</th>
                  <th scope="col">{l.debe}</th>
                  <th scope="col">{l.haber}</th>
                </tr>
              </thead>
              <tbody>
                {l.lineas.map((fila, i) => (
                  <tr key={fila.cuenta} className="lp-escribe" style={{ ["--i" as string]: i }}>
                    <th scope="row" className={fila.haber ? "lp-sangria" : undefined}>
                      {fila.cuenta}
                    </th>
                    <td>{fila.debe}</td>
                    <td>{fila.haber}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="lp-sumas">
                  <th scope="row">{l.sumas}</th>
                  <td>{l.totalDebe}</td>
                  <td>{l.totalHaber}</td>
                </tr>
              </tfoot>
            </table>
            <span className="lp-sello" aria-hidden="true">
              {l.sello}
            </span>
          </figure>
        </section>

        <section id="recorrido" className="lp-papel">
          <div className="lp-contenido">
            <h2>{T.recorrido.titulo}</h2>
            <p className="lp-lead">{T.recorrido.descripcion}</p>
            <ol className="lp-pasos">
              {T.recorrido.pasos.map(([titulo, detalle], i) => (
                <li key={titulo}>
                  <span className="lp-numero" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{titulo}</h3>
                  <p>{detalle}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="modulos" className="lp-oscura">
          <div className="lp-contenido">
            <h2>{T.modulos.titulo}</h2>
            <p className="lp-lead">{T.modulos.descripcion}</p>
            <ul className="lp-indice">
              {T.modulos.lista.map(([nombre, detalle]) => (
                <li key={nombre}>
                  <h3>{nombre}</h3>
                  <p>{detalle}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="cifras" className="lp-papel">
          <div className="lp-contenido lp-dos">
            <div>
              <h2>{T.cifras.titulo}</h2>
              <p className="lp-lead">{T.cifras.descripcion}</p>
            </div>
            <figure className="lp-estado">
              <figcaption>{T.cifras.caso}</figcaption>
              <dl>
                {T.cifras.filas.map((f) => (
                  <Cifra
                    key={f.etiqueta}
                    etiqueta={f.etiqueta}
                    valor={f.valor}
                    fuerte={"fuerte" in f && f.fuerte}
                  />
                ))}
              </dl>
            </figure>
          </div>
        </section>

        <section id="roles" className="lp-oscura">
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
              {T.confianza.hechos.map(([titulo, detalle]) => (
                <div key={titulo}>
                  <h3>{titulo}</h3>
                  <p>{detalle}</p>
                </div>
              ))}
            </div>
            <Pruebas />
          </div>
        </section>

        <section className="lp-papel lp-cierre">
          <div className="lp-contenido">
            <h2>{T.cierre.titulo}</h2>
            <p className="lp-lead">{T.cierre.descripcion}</p>
            <Enlace href="/?demo" className="lp-boton lp-boton--tinta">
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
            {T.pie.equipo.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
