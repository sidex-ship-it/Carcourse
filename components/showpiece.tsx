"use client";
import { useEffect, useRef } from "react";
import type { Pose } from "./model-view";
import { Product } from "./product";

type Props = Pose & { index: number; compact: boolean; prefix: string };
export function Showpiece(props: Props) {
  if (!props.index) return <Product {...props} />;
  return (
    <foreignObject x={0} y={0} width={560} height={452} pointerEvents="none">
      <ProductCanvas {...props} />
    </foreignObject>
  );
}

function ProductCanvas({ yaw, pitch, index, compact }: Props) {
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
          [0, -0.61, -0.48, -0.38, -0.44][index] + yaw,
          -pitch - (index === 2 ? 0.18 : 0.04),
          -1,
          0,
          moving ? 520 : compact ? 820 : 1120,
        );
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
    <canvas
      ref={ref}
      width="560"
      height="452"
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}
