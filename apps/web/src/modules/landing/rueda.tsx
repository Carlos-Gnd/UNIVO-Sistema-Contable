import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { FondoRejilla } from "./fondo-rejilla";

/** Un símbolo contable por área, en el mismo orden que la lista de módulos. */
const SIMBOLOS = ["$", "Σ", "%", "#", "±", "≡", "=", "¢", "Δ", "∞"];
const PASO = 5.25; // distancia vertical entre etiquetas, en unidades de diseño
const mod = (a: number, n: number) => ((a % n) + n) % n;
const sinMovimiento = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

interface Textos {
  titulo: string;
  lista: string[];
  anterior: string;
  siguiente: string;
  pausar: string;
  reanudar: string;
  saltar: string;
}

/**
 * «Todo lo que la contabilidad necesita»: una rueda de áreas que avanza con el scroll de una sección fija y que
 * también se arrastra, se pulsa o se recorre con el teclado. El fondo es una rejilla que dibuja un símbolo por área.
 */
export function Rueda({ textos: t }: { textos: Textos }) {
  const n = t.lista.length;
  const [activo, setActivo] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [reducido] = useState(sinMovimiento);
  const pista = useRef<HTMLDivElement | null>(null);
  const marco = useRef<HTMLDivElement | null>(null);
  const rueda = useRef<HTMLDivElement | null>(null);
  const etiquetas = useRef<(HTMLButtonElement | null)[]>([]);
  const s = useRef({
    pos: 0,
    desv: 0,
    scroll: 0,
    activo: 0,
    unidad: 20,
    arrastre: null as null | { y: number; activo: boolean },
    ignorarClic: false,
    ultimaAccion: 0,
  });

  const total = () => s.current.scroll + s.current.desv;

  /** Lleva la rueda hasta `c` por el camino circular más corto, sin tocar el scroll. */
  const elegir = useCallback(
    (c: number) => {
      s.current.ultimaAccion = performance.now();
      const base = Math.round(total());
      const dif = mod(c - base + n / 2, n) - n / 2;
      s.current.desv = base + dif - s.current.scroll;
    },
    [n],
  );
  const paso = useCallback((d: number, manual = true) => {
    if (manual) s.current.ultimaAccion = performance.now();
    s.current.desv = Math.round(total()) + d - s.current.scroll;
  }, []);

  // Cambio automático cada pocos segundos, salvo que esté en pausa o la persona acabe de usar la rueda
  useEffect(() => {
    if (reducido || pausado) return;
    let visible = true;
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([x]) => {
            visible = x?.isIntersecting ?? true;
          });
    if (marco.current) io?.observe(marco.current);
    const id = window.setInterval(() => {
      if (!visible || document.hidden) return;
      if (performance.now() - s.current.ultimaAccion < 5000) return;
      paso(1, false);
    }, 3200);
    return () => {
      window.clearInterval(id);
      io?.disconnect();
    };
  }, [reducido, pausado, paso]);

  // Progreso de scroll de la pista -> índice lógico continuo
  useEffect(() => {
    const leer = () => {
      const p = pista.current;
      const m = marco.current;
      if (!p || !m) return;
      if (reducido) {
        s.current.scroll = 0;
        return;
      }
      const r = p.getBoundingClientRect();
      const recorrido = Math.max(1, r.height - m.offsetHeight);
      const top = Number.parseFloat(getComputedStyle(m).top) || 0;
      s.current.scroll = Math.min(1, Math.max(0, (top - r.top) / recorrido)) * (n - 1);
    };
    leer();
    window.addEventListener("scroll", leer, { passive: true });
    window.addEventListener("resize", leer);
    return () => {
      window.removeEventListener("scroll", leer);
      window.removeEventListener("resize", leer);
    };
  }, [n, reducido]);

  // Bucle de render: suaviza la posición y coloca las etiquetas sobre la curva
  useEffect(() => {
    const el = rueda.current;
    if (!el) return;
    let raf = 0;
    let ultimo = 0;
    let visible = true;
    const pintar = (dt: number) => {
      const e = s.current;
      e.unidad = Number.parseFloat(getComputedStyle(el).getPropertyValue("--u")) || 20;
      const meta = total();
      e.pos = reducido ? meta : e.pos + (meta - e.pos) * (1 - Math.exp(-10 * dt));
      for (let c = 0; c < n; c++) {
        const b = etiquetas.current[c];
        if (!b) continue;
        const d = mod(c - e.pos + n / 2, n) - n / 2;
        const ad = Math.abs(d);
        const x = (0.55 * ad * ad + 1.5 * ad) * e.unidad;
        const y = PASO * d * e.unidad;
        b.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateY(-50%)`;
        const limite = window.innerWidth <= 700 ? 3.4 : 4.6;
        b.style.opacity = ad > limite ? "0" : String(1 - Math.min(1, ad) * 0.55);
        b.style.pointerEvents = ad > limite ? "none" : "auto";
      }
      const a = mod(Math.round(e.pos), n);
      if (a !== e.activo) {
        e.activo = a;
        setActivo(a);
      }
    };
    const bucle = (t: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(bucle);
      if (t - ultimo < 1000 / 30) return;
      const dt = Math.min((t - ultimo) / 1000, 0.1);
      ultimo = t;
      pintar(dt);
    };
    const arrancar = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(bucle);
    };
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([x]) => {
            visible = x?.isIntersecting ?? true;
            arrancar();
          });
    io?.observe(el);
    document.addEventListener("visibilitychange", arrancar);
    pintar(1);
    arrancar();
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener("visibilitychange", arrancar);
    };
  }, [n, reducido]);

  // Arrastre vertical de la rueda: se activa tras 4 px y se ajusta a la etiqueta más cercana al soltar
  const bajar = (e: React.PointerEvent<HTMLDivElement>) => {
    s.current.ultimaAccion = performance.now();
    s.current.arrastre = { y: e.clientY, activo: false };
  };
  const mover = (e: React.PointerEvent<HTMLDivElement>) => {
    const a = s.current.arrastre;
    if (!a) return;
    const dy = e.clientY - a.y;
    if (!a.activo) {
      if (Math.abs(dy) < 4) return;
      a.activo = true;
      s.current.ignorarClic = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    s.current.ultimaAccion = performance.now();
    s.current.desv -= dy / (PASO * s.current.unidad);
    a.y = e.clientY;
  };
  const soltar = (e: React.PointerEvent<HTMLDivElement>) => {
    const a = s.current.arrastre;
    s.current.arrastre = null;
    if (a?.activo) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      s.current.desv = Math.round(total()) - s.current.scroll;
      window.setTimeout(() => (s.current.ignorarClic = false), 0);
    }
  };
  const teclado = (e: KeyboardEvent) => {
    const d =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    paso(d);
  };

  return (
    <section id="modulos" className="lp-rueda" aria-label={t.titulo}>
      <a className="lp-saltar" href="#confianza">
        {t.saltar}
      </a>
      <div
        ref={pista}
        className={reducido ? "lp-rueda-pista reducido" : "lp-rueda-pista"}
        style={{ "--n": n } as CSSProperties}
      >
        <div ref={marco} className="lp-rueda-marco">
          <FondoRejilla simbolo={SIMBOLOS[activo] ?? "$"} pausado={pausado} reducido={reducido} />
          <h2>{t.titulo}</h2>
          <div
            ref={rueda}
            className="lp-rueda-lista"
            role="group"
            aria-label={t.titulo}
            onPointerDown={bajar}
            onPointerMove={mover}
            onPointerUp={soltar}
            onPointerCancel={soltar}
            onKeyDown={teclado}
          >
            {t.lista.map((m, c) => (
              <button
                key={m}
                type="button"
                ref={(b) => void (etiquetas.current[c] = b)}
                aria-current={c === activo ? "true" : undefined}
                onFocus={() => elegir(c)}
                onClick={() => {
                  if (s.current.ignorarClic) return;
                  elegir(c);
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="lp-rueda-mando">
            <button type="button" aria-label={t.anterior} onClick={() => paso(-1)}>
              ←
            </button>
            <span>{t.lista[activo]}</span>
            <button type="button" aria-label={t.siguiente} onClick={() => paso(1)}>
              →
            </button>
          </div>
          <button
            type="button"
            className="lp-rueda-pausa"
            aria-pressed={pausado}
            aria-label={pausado ? t.reanudar : t.pausar}
            onClick={() => setPausado(!pausado)}
          >
            {pausado ? "▶" : "❚❚"}
          </button>
          <p className="lp-oculto" role="status">
            {activo + 1}/{n}: {t.lista[activo]}
          </p>
        </div>
      </div>
    </section>
  );
}
