import { useEffect, useRef, useState } from "react";

const reduceMovimiento = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/**
 * Cuenta de 0 al valor final la primera vez que el elemento entra en pantalla. Con movimiento reducido, o sin
 * IntersectionObserver, muestra el valor final de inmediato.
 */
export function useContador(final: number, duracionMs = 1400) {
  const ref = useRef<HTMLElement | null>(null);
  const [valor, setValor] = useState(final);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMovimiento() || typeof IntersectionObserver === "undefined") return;
    let cuadro = 0;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada?.isIntersecting) return;
        observador.disconnect();
        const inicio = performance.now();
        const paso = (ahora: number) => {
          const t = Math.min(1, (ahora - inicio) / duracionMs);
          setValor(final * (1 - Math.pow(1 - t, 3)));
          if (t < 1) cuadro = requestAnimationFrame(paso);
        };
        setValor(0);
        cuadro = requestAnimationFrame(paso);
      },
      { threshold: 0.4 },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(cuadro);
    };
  }, [final, duracionMs]);

  return { ref, valor };
}
