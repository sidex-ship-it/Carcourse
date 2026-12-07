"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { services } from "@/config/agency";
type Props = {
  activeService: number;
  onServiceChange: (index: number) => void;
};
function StaticFlow({ activeService }: Pick<Props, "activeService">) {
  return (
    <svg
      className="traffic-static"
      viewBox="0 0 460 340"
      role="img"
      aria-label="Рекламные каналы соединяются в единую стратегию"
    >
      <g fill="none" strokeWidth="1">
        {services.map((service, index) => (
          <path
            key={service.id}
            d={`M20 ${60 + index * 105} C160 ${60 + index * 105} 165 170 260 ${155 + index * 15}`}
            stroke={index === activeService ? "#2438e8" : "#c6c8ce"}
          />
        ))}
        <path
          d="m265 120 65-30 65 35v95l-65 30-65-35Zm0 0 65 35 65-30m-65 30v95"
          stroke="#2438e8"
        />
        <path d="M408 170h40" stroke="#b8bfd5" />
      </g>
      <circle cx="449" cy="170" r="4" fill="#2438e8" />
    </svg>
  );
}
export function TrafficFlow({ activeService, onServiceChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const phase = useRef(0);
  const motion = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [hasCanvas, setHasCanvas] = useState(true);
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
    let disposed = false;
    if (!context) {
      queueMicrotask(() => {
        if (!disposed) setHasCanvas(false);
      });
      return () => {
        disposed = true;
      };
    }
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      time = phase.current,
      inViewport = true,
      visible = !document.hidden;
    const spring = motion.current;
    const draw = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.035) : 0;
      last = now;
      if (playing && visible) time += dt;
      phase.current = time;
      const step = dt || 1 / 60;
      spring.vx += (pointer.current.x - spring.x) * 70 * step;
      spring.vy += (pointer.current.y - spring.y) * 70 * step;
      spring.vx *= Math.exp(-12 * step);
      spring.vy *= Math.exp(-12 * step);
      spring.x += spring.vx * step;
      spring.y += spring.vy * step;
      context.clearRect(0, 0, width, height);
      const unit = Math.min(width, height),
        cx = width * 0.67,
        cy = height * 0.49;
      const laneCount = services.length * 2;
      for (let lane = 0; lane < laneCount; lane++) {
        const source = Math.floor(lane / 2),
          selected = source === activeService;
        const startY =
          height * (0.18 + source * (0.63 / Math.max(services.length - 1, 1))) +
          (lane % 2 ? 6 : -6);
        const endY = cy + (lane - (laneCount - 1) / 2) * unit * 0.018;
        const startX = width * 0.04,
          endX = cx - unit * 0.12;
        const cp1 = {
          x: width * 0.3 + spring.x * 12,
          y: startY + spring.y * 14,
        };
        const cp2 = {
          x: width * 0.44 + spring.x * 20,
          y: endY - spring.y * 20,
        };
        context.beginPath();
        context.moveTo(startX, startY);
        context.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, endX, endY);
        context.strokeStyle = selected ? "#2438e85c" : "#d9dce1";
        context.lineWidth = selected ? 1 : 0.7;
        context.stroke();
        for (let i = 0; i < 13; i++) {
          const t =
              (i / 13 + time * (0.045 + source * 0.008) + lane * 0.019) % 1,
            k = 1 - t;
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
          const size = selected ? (i % 4 === 0 ? 3.5 : 2.4) : 1.8;
          context.fillStyle = selected ? "#2438e8" : "#9299a3";
          context.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
      const rotation = -0.42 + Math.sin(time * 0.12) * 0.065 + spring.x * 0.16;
      const vertices: number[][] = [];
      for (const z of [-1, 1])
        for (const y of [-1, 1])
          for (const x of [-1, 1]) {
            const rx = x * Math.cos(rotation) - z * Math.sin(rotation),
              rz = x * Math.sin(rotation) + z * Math.cos(rotation);
            vertices.push([
              cx + (rx + rz * 0.42) * unit * 0.12,
              cy + (y - rz * 0.4) * unit * 0.145 + spring.y * 10,
            ]);
          }
      context.beginPath();
      for (const [i, index] of [0, 1, 3, 2].entries()) {
        if (i === 0) context.moveTo(...(vertices[index] as [number, number]));
        else context.lineTo(...(vertices[index] as [number, number]));
      }
      context.closePath();
      context.fillStyle = "#2438e808";
      context.fill();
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
        context.lineWidth = 1.05;
        context.stroke();
      }
      for (const [x, y] of vertices) {
        context.fillStyle = "#2438e8";
        context.fillRect(x - 1.6, y - 1.6, 3.2, 3.2);
      }
      for (let i = 1; i < 6; i++) {
        const f = i / 6;
        context.beginPath();
        context.moveTo(
          vertices[0][0] * (1 - f) + vertices[2][0] * f,
          vertices[0][1] * (1 - f) + vertices[2][1] * f,
        );
        context.lineTo(
          vertices[1][0] * (1 - f) + vertices[3][0] * f,
          vertices[1][1] * (1 - f) + vertices[3][1] * f,
        );
        context.strokeStyle = "#2438e82a";
        context.lineWidth = 0.6;
        context.stroke();
      }
      const scan = (Math.sin(time * 0.4) + 1) / 2;
      context.beginPath();
      context.moveTo(
        vertices[0][0] * (1 - scan) + vertices[2][0] * scan,
        vertices[0][1] * (1 - scan) + vertices[2][1] * scan,
      );
      context.lineTo(
        vertices[1][0] * (1 - scan) + vertices[3][0] * scan,
        vertices[1][1] * (1 - scan) + vertices[3][1] * scan,
      );
      context.strokeStyle = "#2438e875";
      context.lineWidth = 1;
      context.stroke();
      const exitX = cx + unit * 0.21;
      context.beginPath();
      context.moveTo(exitX, cy);
      context.lineTo(width * 0.94, cy);
      context.strokeStyle = "#bdc4d5";
      context.lineWidth = 0.8;
      context.stroke();
      for (let i = 0; i < 5; i++) {
        const t = (i / 5 + time * 0.1) % 1;
        context.fillStyle = "#2438e8";
        context.beginPath();
        context.arc(
          exitX + (width * 0.94 - exitX) * t,
          cy,
          1.8,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      context.fillStyle = "#2438e8";
      context.beginPath();
      context.arc(width * 0.955, cy, 3.2, 0, Math.PI * 2);
      context.fill();
      if (playing && visible) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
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
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [playing, activeService]);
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
        <div
          className="traffic-inputs"
          role="group"
          aria-label="Источники трафика"
        >
          {services.map((service, index) => (
            <button
              key={service.id}
              aria-label={`Выделить ${service.name}`}
              title={service.name}
              aria-pressed={activeService === index}
              onClick={() => onServiceChange(index)}
            >
              {service.mark}
            </button>
          ))}
        </div>
        {hasCanvas ? (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Рекламные каналы соединяются в единую стратегию и поток обращений"
          >
            Рекламные каналы → стратегия → обращения.
          </canvas>
        ) : (
          <StaticFlow activeService={activeService} />
        )}
      </div>
      <div className="traffic-bottom">
        <span key={activeService} className="traffic-caption">
          {services[activeService].name}
          <span> / {services[activeService].short}</span>
        </span>
        {hasCanvas ? (
          <button
            aria-label={
              playing ? "Приостановить визуализацию" : "Запустить визуализацию"
            }
            onClick={() => setPlaying((value) => !value)}
            disabled={!ready}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            <span>{playing ? "Пауза" : "Запустить"}</span>
          </button>
        ) : (
          <span className="traffic-static-label">Статичная схема</span>
        )}
      </div>
    </div>
  );
}
