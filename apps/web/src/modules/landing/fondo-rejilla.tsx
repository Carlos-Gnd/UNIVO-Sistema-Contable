import { useEffect, useLayoutEffect, useRef } from "react";

const CELDA = 20;
const FPS = 30;
const ALTURA = 16;

/** Rejilla de celdas que se enciende bajo el puntero y dibuja `simbolo` en celdas iluminadas. Decorativa. */
export function FondoRejilla({
  simbolo,
  pausado,
  reducido,
}: {
  simbolo: string;
  pausado: boolean;
  reducido: boolean;
}) {
  const lienzo = useRef<HTMLCanvasElement | null>(null);
  const props = useRef({ simbolo, pausado, reducido });
  useLayoutEffect(() => {
    props.current = { simbolo, pausado, reducido };
  });
  const cambio = useRef<() => void>(() => undefined);

  useEffect(() => {
    const cv = lienzo.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const marco = cv.parentElement ?? cv;
    let ancho = 0;
    let alto = 0;
    let cols = 0;
    let filas = 0;
    let actual = new Float32Array(0);
    let objetivo = new Float32Array(0);
    const puntero = { x: -9999, y: -9999 };
    let visible = true;
    let raf = 0;
    let ultimo = 0;

    const calcularSimbolo = () => {
      objetivo = new Float32Array(cols * filas);
      const lado = Math.max(
        8,
        Math.min(Math.floor((ancho * 0.34) / CELDA), Math.floor((alto * 0.7) / CELDA)),
      );
      const aux = document.createElement("canvas");
      aux.width = lado;
      aux.height = lado;
      const g = aux.getContext("2d");
      if (!g) return;
      g.clearRect(0, 0, lado, lado);
      g.fillStyle = "#fff";
      g.font = `700 ${lado * 1.05}px "Geist Variable", system-ui, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(props.current.simbolo, lado / 2, lado / 2 + lado * 0.04);
      const datos = g.getImageData(0, 0, lado, lado).data;
      const ox = Math.round(ancho > 700 ? cols * 0.2 - lado / 2 : cols * 0.5 - lado / 2);
      const oy = Math.round(filas / 2 - lado / 2);
      for (let y = 0; y < lado; y++) {
        for (let x = 0; x < lado; x++) {
          const c = ox + x;
          const f = oy + y;
          if (c < 0 || f < 0 || c >= cols || f >= filas) continue;
          objetivo[f * cols + c] = (datos[(y * lado + x) * 4 + 3] ?? 0) / 255;
        }
      }
    };
    cambio.current = calcularSimbolo;

    const medir = () => {
      const r = marco.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = Math.max(1, Math.round(r.width));
      alto = Math.max(1, Math.round(r.height));
      cv.width = ancho * dpr;
      cv.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(ancho / CELDA);
      filas = Math.ceil(alto / CELDA);
      actual = new Float32Array(cols * filas);
      calcularSimbolo();
      if (props.current.reducido) {
        actual.set(objetivo);
        pintar(0, 0);
      }
    };

    const pintar = (dt: number, t: number) => {
      const { pausado: p, reducido: r } = props.current;
      const k = r ? 1 : 1 - Math.exp(-5 * dt);
      ctx.clearRect(0, 0, ancho, alto);
      const radio = 170;
      for (let f = 0; f < filas; f++) {
        for (let c = 0; c < cols; c++) {
          const i = f * cols + c;
          const meta = objetivo[i] ?? 0;
          const v = (actual[i] ?? 0) + (meta - (actual[i] ?? 0)) * k;
          actual[i] = v;
          const x = c * CELDA;
          const y = f * CELDA;
          let a = 0.028 + v * (ancho > 700 ? 0.2 : 0.11);
          let brillo = 0;
          if (!p && !r) {
            const dx = x + CELDA / 2 - puntero.x;
            const dy = y + CELDA / 2 - puntero.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < radio) brillo = (1 - d / radio) ** 2;
            a += brillo * 0.5;
            a += (Math.sin(t / 1400 + c * 0.35 + f * 0.25) + 1) * 0.012 * (0.4 + v);
          }
          // Las celdas encendidas se levantan como prismas: altura según su intensidad y la cercanía del puntero
          const latido = p || r ? 1 : 1 + 0.12 * Math.sin(t / 900 + c * 0.4 + f * 0.3);
          const h = (v * ALTURA + brillo * 11) * latido;
          const bx = x + 2;
          const by = y + 2;
          const w = CELDA - 4;
          if (h < 1.2) {
            ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
            ctx.fillRect(bx, by, w, w);
            continue;
          }
          const ox = -h * 0.35;
          const oy = -h;
          ctx.fillStyle = `rgba(255,255,255,${(a * 0.4).toFixed(3)})`;
          ctx.fillRect(bx, by, w, w);
          ctx.fillStyle = `rgba(255,255,255,${(a * 0.5).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(bx, by + w);
          ctx.lineTo(bx + w, by + w);
          ctx.lineTo(bx + w + ox, by + w + oy);
          ctx.lineTo(bx + ox, by + w + oy);
          ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${(a * 0.28).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(bx + w, by);
          ctx.lineTo(bx + w, by + w);
          ctx.lineTo(bx + w + ox, by + w + oy);
          ctx.lineTo(bx + w + ox, by + oy);
          ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${Math.min(0.9, a * 1.8 + 0.12).toFixed(3)})`;
          ctx.fillRect(bx + ox, by + oy, w, w);
        }
      }
    };

    const bucle = (t: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(bucle);
      if (t - ultimo < 1000 / FPS) return;
      const dt = Math.min((t - ultimo) / 1000, 0.1);
      ultimo = t;
      pintar(dt, t);
    };
    const arrancar = () => {
      if (!raf && visible && !document.hidden && !props.current.reducido) raf = requestAnimationFrame(bucle);
    };

    const mover = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      puntero.x = e.clientX - r.left;
      puntero.y = e.clientY - r.top;
    };
    const salir = () => {
      puntero.x = puntero.y = -9999;
    };
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            medir();
            arrancar();
          });
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([e]) => {
            visible = e?.isIntersecting ?? true;
            arrancar();
          });
    ro?.observe(marco);
    io?.observe(marco);
    marco.addEventListener("pointermove", mover, { passive: true });
    marco.addEventListener("pointerleave", salir);
    document.addEventListener("visibilitychange", arrancar);
    void document.fonts?.load('700 40px "Geist Variable"').then(() => {
      calcularSimbolo();
      if (props.current.reducido) {
        actual.set(objetivo);
        pintar(0, 0);
      }
    });
    medir();
    arrancar();
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      marco.removeEventListener("pointermove", mover);
      marco.removeEventListener("pointerleave", salir);
      document.removeEventListener("visibilitychange", arrancar);
    };
  }, []);

  useEffect(() => {
    cambio.current();
  }, [simbolo]);

  return <canvas ref={lienzo} className="lp-fondo" aria-hidden="true" />;
}
