"use client";
import { memo, useEffect, useRef, useState } from "react";
import type { Pose } from "./model-view";
import { Product } from "./product";

type Props = Pose & { index: number; compact: boolean; prefix: string };
export const Showpiece = memo(function Showpiece(props: Props) {
  const { yaw, pitch, index, compact } = props;
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const pose = useRef({ yaw, pitch });
  const paint = useRef<((moving: boolean) => void) | null>(null);
  useEffect(() => {
    pose.current = { yaw, pitch };
    paint.current?.(true);
  }, [yaw, pitch]);
  useEffect(() => {
    const canvas = ref.current!;
    let disposed = false,
      visible = false,
      timer = 0;
    async function load() {
      const [{ productMeshes }, { targetRenderer }] = await Promise.all([
        import("@/lib/product-mesh"),
        import("@/lib/target-renderer"),
      ]);
      if (disposed || !visible) return;
      const model = targetRenderer(canvas, productMeshes(index));
      function update(moving = false) {
        clearTimeout(timer);
        if (!visible || document.hidden) return;
        const { yaw, pitch } = pose.current;
        model.draw(
          [0, -0.7, -0.44, -0.38, -0.44][index] + yaw,
          -pitch - (index === 2 ? 0.18 : 0.04),
          -1,
          0,
          moving ? (compact ? 420 : 520) : compact ? 900 : 1200,
          [0.24, 0.15, 0.13, 0.22, -0.15][index],
        );
        setReady(true);
        if (moving) timer = window.setTimeout(() => update(), 120);
      }
      paint.current = update;
      update();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        if (paint.current) paint.current(false);
        else void load();
      }
    });
    const resume = () => paint.current?.(false);
    document.addEventListener("visibilitychange", resume);
    io.observe(canvas);
    return () => {
      disposed = true;
      clearTimeout(timer);
      io.disconnect();
      paint.current = null;
      document.removeEventListener("visibilitychange", resume);
    };
  }, [index, compact]);
  return (
    <>
      {!ready && !index && (
        <svg viewBox="0 0 560 452" aria-hidden="true">
          <Product {...props} />
        </svg>
      )}
      <canvas ref={ref} width="560" height="452" aria-hidden="true" />
    </>
  );
});
