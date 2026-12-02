import { useEffect, useRef, useState } from "react";

const sinMovimiento = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/** Marca como visto (una sola vez) el elemento que recibe `ref` cuando entra en pantalla. */
export function useRevelar<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visto, setVisto] = useState(() => typeof IntersectionObserver === "undefined" || sinMovimiento());
  useEffect(() => {
    const el = ref.current;
    if (!el || visto) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisto(true);
          o.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    o.observe(el);
    return () => o.disconnect();
  }, [visto]);
  return { ref, visto };
}

/** Índice del paso que cruza el centro de la pantalla, para la escena fija del recorrido. */
export function usePasoActivo(cantidad: number) {
  const pasos = useRef<(HTMLElement | null)[]>([]);
  const [activo, setActivo] = useState(0);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const o = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setActivo(Number((e.target as HTMLElement).dataset["paso"]));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    pasos.current.slice(0, cantidad).forEach((p) => p && o.observe(p));
    return () => o.disconnect();
  }, [cantidad]);
  return { activo, ref: (i: number) => (el: HTMLElement | null) => void (pasos.current[i] = el) };
}
