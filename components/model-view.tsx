"use client";
import { useRef, useState, useEffect, type ReactNode } from "react";
import { Rotate3D, RotateCcw } from "lucide-react";
import { useMediaQuery } from "@/lib/use-media-query";

export type Pose = { yaw: number; pitch: number };
type Props = {
  name: string;
  home: Pose;
  range: [number, number];
  onPick: (index: number) => void;
  layered?: boolean;
  hitTest?: (x: number, y: number) => number | null;
  children: (pose: Pose) => ReactNode;
};

export function ModelView({
  name,
  home,
  range,
  onPick,
  hitTest,
  layered,
  children,
}: Props) {
  const Stage = hitTest || layered ? "div" : "svg";
  const [pose, setPose] = useState(home);
  const current = useRef(pose);
  const frame = useRef(0);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    pose: Pose;
    moved: boolean;
    lastTime: number;
    lastX: number;
    speed: number;
    part: string | number | null;
  } | null>(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function move(target: Pose, animate = false) {
    cancelAnimationFrame(frame.current);
    const from = current.current;
    const start = performance.now();
    const pitch = Math.max(range[0], Math.min(range[1], target.pitch));
    const delta = target.yaw - from.yaw;
    // For reset, take the shorter arc even after multiple full rotations.
    const yaw = animate ? Math.atan2(Math.sin(delta), Math.cos(delta)) : delta;
    function update(time: number) {
      const t =
        animate && !reduced
          ? Math.min(1, Math.max(0, (time - start) / 370))
          : 1;
      const ease = 1 - (1 - t) ** 3;
      current.current = {
        yaw: t === 1 ? target.yaw : from.yaw + ease * yaw,
        pitch: from.pitch + ease * (pitch - from.pitch),
      };
      setPose(current.current);
      if (t < 1) frame.current = requestAnimationFrame(update);
    }
    if (animate && reduced) update(start);
    else frame.current = requestAnimationFrame(update);
  }
  return (
    <div className="model" role="group" aria-label={name}>
      <Stage
        className="modelStage"
        tabIndex={0}
        role="img"
        aria-label={
          name +
          ". Перетащите или используйте стрелки для вращения. Home — исходный вид."
        }
        viewBox={Stage === "div" ? undefined : "0 0 560 452"}
        onKeyDown={(e) => {
          const directions: Record<string, number[]> = {
            ArrowLeft: [-0.3, 0],
            ArrowRight: [0.3, 0],
            ArrowUp: [0, 0.09],
            ArrowDown: [0, -0.09],
          };
          if (e.key === "Home") {
            e.preventDefault();
            move(home, true);
            return;
          }
          const d = directions[e.key];
          if (!d) return;
          e.preventDefault();
          move({ yaw: pose.yaw + d[0], pitch: pose.pitch + d[1] });
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          cancelAnimationFrame(frame.current);
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            pose: current.current,
            moved: false,
            lastTime: e.timeStamp,
            lastX: e.clientX,
            speed: 0,
            part: hitTest
              ? hitTest(e.clientX, e.clientY)
              : ((e.target as Element)
                  .closest("[data-part]")
                  ?.getAttribute("data-part") ?? null),
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const x = e.clientX - d.x,
            y = e.clientY - d.y;
          if (!d.moved && Math.hypot(x, y) < 5) return;
          d.moved = true;
          const dt = Math.max(8, e.timeStamp - d.lastTime);
          d.speed = 0.35 * d.speed + (0.65 * (e.clientX - d.lastX)) / dt;
          d.lastX = e.clientX;
          d.lastTime = e.timeStamp;
          const unit = 1 / e.currentTarget.clientWidth;
          move({
            yaw: d.pose.yaw + 5 * x * unit,
            pitch: d.pose.pitch - 1.6 * y * unit,
          });
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d?.id !== e.pointerId) return;
          drag.current = null;
          if (!d.moved && d.part !== null) onPick(Number(d.part));
          // Let a quick swipe settle over a bounded arc. A slow drag stops exactly
          // at release and never imparts a permanent spin.
          if (
            d.moved &&
            !reduced &&
            e.timeStamp - d.lastTime < 65 &&
            Math.abs(d.speed) > 0.12
          ) {
            const unit = 1 / e.currentTarget.clientWidth;
            const glide = Math.max(-0.55, Math.min(0.55, d.speed * unit * 340));
            move(
              {
                yaw: d.pose.yaw + 5 * (e.clientX - d.x) * unit + glide,
                pitch: d.pose.pitch - 1.6 * (e.clientY - d.y) * unit,
              },
              true,
            );
          }
        }}
        onLostPointerCapture={(e) => {
          if (drag.current?.id === e.pointerId) drag.current = null;
        }}
      >
        {children(pose)}
      </Stage>
      <div className="modelTools">
        <button
          aria-label={"Повернуть — " + name}
          title="Повернуть"
          onClick={() => move({ ...pose, yaw: pose.yaw + 0.65 }, true)}
        >
          <Rotate3D size={18} />
        </button>
        <button
          aria-label={"Исходный вид — " + name}
          title="Исходный вид"
          onClick={() => move(home, true)}
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  );
}
