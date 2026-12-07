"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { services } from "@/config/agency";
export function TrafficFlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const phase = useRef(0);
  const motion = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setPlaying(!media.matches);
      setReady(true);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      time = phase.current,
      inViewport = true,
      visible = inViewport && !document.hidden;
    const spring = motion.current;
    const draw = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.04) : 0;
      last = now;
      if (playing && visible) time += dt;
      phase.current = time;
      spring.vx = (spring.vx + (pointer.current.x - spring.x) * 0.045) * 0.8;
      spring.vy = (spring.vy + (pointer.current.y - spring.y) * 0.045) * 0.8;
      spring.x += spring.vx;
      spring.y += spring.vy;
      context.clearRect(0, 0, width, height);
      const cx = width * 0.69,
        cy = height * 0.49;
      const unit = Math.min(width, height);
      // Configured channels converge into one measurable system.
      const laneCount = services.length * 2;
      for (let lane = 0; lane < laneCount; lane++) {
        const source = Math.floor(lane / 2),
          startY =
            height *
              (0.18 + source * (0.63 / Math.max(services.length - 1, 1))) +
            (lane % 2 ? 7 : -7);
        const endY = cy + (lane - (laneCount - 1) / 2) * unit * 0.018;
        const startX = width * 0.04,
          endX = cx - unit * 0.105;
        const cp1 = {
          x: width * 0.3 + spring.x * 10,
          y: startY + spring.y * 12,
        };
        const cp2 = {
          x: width * 0.44 + spring.x * 18,
          y: endY - spring.y * 20,
        };
        context.beginPath();
        context.moveTo(startX, startY);
        context.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, endX, endY);
        context.strokeStyle = lane % 2 ? "#dededb" : "#c9cac9";
        context.lineWidth = 0.75;
        context.stroke();
        for (let i = 0; i < 12; i++) {
          const t =
            (i / 12 + time * (0.05 + source * 0.009) + lane * 0.019) % 1;
          const k = 1 - t;
          const x =
            k * k * k * startX +
            3 * k * k * t * cp1.x +
            3 * k * t * t * cp2.x +
            t * t * t * endX;
          const y =
            k * k * k * startY +
            3 * k * k * t * cp1.y +
            3 * k * t * t * cp2.y +
            t * t * t * endY;
          context.fillStyle = (i + lane) % 5 === 0 ? "#2438e8" : "#2c3036";
          const size = (i + lane) % 5 === 0 ? 3 : 1.9;
          context.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
      // A restrained axonometric lattice, not a random particle field.
      const rotation = -0.42 + Math.sin(time * 0.15) * 0.07 + spring.x * 0.13;
      const vertices: number[][] = [];
      for (const z of [-1, 1])
        for (const y of [-1, 1])
          for (const x of [-1, 1]) {
            const rx = x * Math.cos(rotation) - z * Math.sin(rotation),
              rz = x * Math.sin(rotation) + z * Math.cos(rotation);
            vertices.push([
              cx + (rx + rz * 0.42) * unit * 0.105,
              cy + (y - rz * 0.4) * unit * 0.13 + spring.y * 7,
            ]);
          }
      const edges = [
        [0, 1],
        [0, 2],
        [0, 4],
        [1, 3],
        [1, 5],
        [2, 3],
        [2, 6],
        [3, 7],
        [4, 5],
        [4, 6],
        [5, 7],
        [6, 7],
      ];
      for (const [a, b] of edges) {
        context.beginPath();
        context.moveTo(...(vertices[a] as [number, number]));
        context.lineTo(...(vertices[b] as [number, number]));
        context.strokeStyle = "#2438e8";
        context.lineWidth = 1.1;
        context.stroke();
      }
      for (const [x, y] of vertices) {
        context.fillStyle = "#2438e8";
        context.fillRect(x - 2, y - 2, 4, 4);
      }
      for (let i = 1; i < 5; i++) {
        const f = i / 5;
        context.beginPath();
        context.moveTo(
          vertices[0][0] * (1 - f) + vertices[2][0] * f,
          vertices[0][1] * (1 - f) + vertices[2][1] * f,
        );
        context.lineTo(
          vertices[1][0] * (1 - f) + vertices[3][0] * f,
          vertices[1][1] * (1 - f) + vertices[3][1] * f,
        );
        context.strokeStyle = "#2438e836";
        context.lineWidth = 0.7;
        context.stroke();
      }
      const exitX = cx + unit * 0.21;
      context.beginPath();
      context.moveTo(exitX, cy);
      context.lineTo(width * 0.94, cy);
      context.strokeStyle = "#b9bdc9";
      context.stroke();
      for (let i = 0; i < 5; i++) {
        const t = (i / 5 + time * 0.12) % 1;
        context.fillStyle = "#2438e8";
        context.beginPath();
        context.arc(
          exitX + (width * 0.94 - exitX) * t,
          cy,
          2.1,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      context.fillStyle = "#2438e8";
      context.beginPath();
      context.arc(width * 0.955, cy, 4, 0, Math.PI * 2);
      context.fill();
      if (playing && visible) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      width = r.width;
      height = r.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!playing) draw(0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const intersection = new IntersectionObserver((entries) => {
      inViewport = entries[0].isIntersecting;
      visible = inViewport && !document.hidden;
      cancelAnimationFrame(frame);
      last = 0;
      if (visible) draw(0);
    });
    intersection.observe(canvas);
    const visibility = () => {
      visible = inViewport && !document.hidden;
      cancelAnimationFrame(frame);
      last = 0;
      if (visible) draw(0);
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [playing]);
  return (
    <div className="traffic-visual">
      <div className="traffic-labels">
        <span>Каналы</span>
        <span>Единая стратегия</span>
      </div>
      <div
        className="traffic-canvas-wrap"
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          pointer.current = {
            x: ((event.clientX - box.left) / box.width) * 2 - 1,
            y: ((event.clientY - box.top) / box.height) * 2 - 1,
          };
        }}
        onPointerLeave={() => {
          pointer.current = { x: 0, y: 0 };
        }}
      >
        <div className="traffic-inputs" aria-hidden="true">
          {services.map((service) => (
            <span key={service.id}>{service.mark}</span>
          ))}
        </div>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Рекламные каналы соединяются в единую стратегию и поток обращений"
        >
          Рекламные каналы → стратегия → обращения.
        </canvas>
      </div>
      <div className="traffic-bottom">
        <span>Разные источники. Один фокус.</span>
        <button
          aria-label={
            playing ? "Приостановить визуализацию" : "Запустить визуализацию"
          }
          onClick={() => setPlaying((v) => !v)}
          disabled={!ready}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          <span>{playing ? "Пауза" : "Движение"}</span>
        </button>
      </div>
    </div>
  );
}
