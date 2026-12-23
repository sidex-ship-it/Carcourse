"use client";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "./use-media-query";
export function useScene(mode: "entry" | "hero" | "slides" = "entry") {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const compact = useMediaQuery("(max-width: 700px)");
  const [progress, set] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    let frame = 0;
    function update() {
      frame = 0;
      if (!node || document.hidden) return;
      const { top, height } = node.getBoundingClientRect();
      const screen = window.innerHeight;
      const t =
        mode === "hero"
          ? window.scrollY / Math.min(screen * 0.48, 360)
          : mode === "slides"
            ? window.innerWidth > 850 && screen >= 740
              ? (104 - top) / Math.max(height - screen + 104, 1)
              : (-top + 60) / Math.max(300, height * 0.56)
            : (screen - top) / Math.min(screen * 0.68, height * 0.98);
      const resolution = compact ? 30 : 80;
      set(Math.round(Math.min(1, Math.max(0, t)) * resolution) / resolution);
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function stop() {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      document.removeEventListener("visibilitychange", request);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    const io = new IntersectionObserver(([entry]) => {
      stop();
      if (entry.isIntersecting) {
        window.addEventListener("scroll", request, { passive: true });
        window.addEventListener("resize", request);
        document.addEventListener("visibilitychange", request);
        request();
      }
    });
    io.observe(node);
    return () => {
      stop();
      io.disconnect();
    };
  }, [compact, reduced, mode]);
  return { ref, progress: reduced ? 1 : progress, compact, reduced };
}
