"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Plus,
  Minus,
  Move,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { mechanism } from "@/lib/mechanics";
import { parts, type Part } from "@/lib/content";
const Scene = dynamic(() => import("./engine-scene"), {
  ssr: false,
  loading: () => (
    <div className="scene-loading">Загрузка инженерной сцены…</div>
  ),
});
class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    const ctx = c.getContext("webgl2") || c.getContext("webgl");
    if (!ctx) return false;
    ctx.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
export function EngineDiagram({
  angle,
  selected,
  onSelect,
}: {
  angle: number;
  selected: Part | null;
  onSelect: (p: Part) => void;
}) {
  const p = mechanism(angle);
  const scale = 63;
  const x = 200 + p.crank.x * scale;
  const y = 330 - p.crank.y * scale;
  const py = 330 - p.piston.y * scale;
  return (
    <div className="svg-fallback">
      <span>SVG-схема · WebGL недоступен</span>
      <svg
        viewBox="0 0 400 420"
        role="img"
        aria-label="Учебная схема: цилиндр, поршень, шатун и коленвал"
      >
        <g fill="none" stroke="#778796" strokeWidth="2">
          <path
            d="M150 80V255 M250 80V255 M150 80H250"
            stroke={selected === "cylinder" ? "#e53935" : "#778796"}
            onClick={() => onSelect("cylinder")}
          />
          <circle cx="200" cy="330" r="44" strokeDasharray="4 5" />
          <path
            d={`M200 330L${x} ${y}`}
            stroke={selected === "crank" ? "#e53935" : "#9aabbb"}
            strokeWidth="20"
            onClick={() => onSelect("crank")}
          />
          <path
            d={`M${x} ${y}L200 ${py}`}
            stroke={selected === "rod" ? "#e53935" : "#abb9c7"}
            strokeWidth="12"
            onClick={() => onSelect("rod")}
          />
          <rect
            x="160"
            y={py - 28}
            width="80"
            height="50"
            rx="5"
            fill={selected === "piston" ? "#e53935" : "#a9b5c2"}
            onClick={() => onSelect("piston")}
          />
          <circle cx={x} cy={y} r="8" fill="#171a20" />
          <circle cx="200" cy="330" r="6" fill="#e53935" />
        </g>
        <g fill="#c5cbd2" fontSize="12">
          <text x="266" y="95">
            Цилиндр
          </text>
          <text x="266" y={py}>
            Поршень
          </text>
          <text x="266" y="240">
            Шатун
          </text>
          <text x="266" y="340">
            Коленвал
          </text>
        </g>
      </svg>
    </div>
  );
}
export function EngineViewer({
  hero = false,
  angle: controlledAngle,
  onAngleChange,
  pauseSignal = 0,
}: {
  hero?: boolean;
  angle?: number;
  onAngleChange?: (angle: number) => void;
  pauseSignal?: number;
}) {
  const [internalAngle, setInternalAngle] = useState(55);
  const angle = controlledAngle ?? internalAngle;
  const [running, setRunning] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<Part | null>(hero ? null : "piston");
  const [cameraAction, setCameraAction] = useState<{
    id: number;
    type: "reset" | "in" | "out" | "left" | "right";
  }>({ id: 0, type: "reset" });
  // Browser capability detection must happen after hydration.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebgl(hasWebGL());
    setRunning(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  // Synchronize playback with the external task-check command.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (pauseSignal > 0) setRunning(false);
  }, [pauseSignal]);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = 0;
    const tick = (time: number) => {
      if (last) {
        const delta = Math.min(time - last, 50) * 0.035;
        setInternalAngle((a) => (a + delta) % 360);
      }
      last = time;
      raf = requestAnimationFrame(tick);
    };
    // Controlled lesson angle uses the same timing without a stale closure.
    if (controlledAngle !== undefined) {
      let a = controlledAngle;
      const controlledTick = (t: number) => {
        if (last) {
          a = (a + Math.min(t - last, 50) * 0.035) % 360;
          onAngleChange?.(a);
        }
        last = t;
        raf = requestAnimationFrame(controlledTick);
      };
      raf = requestAnimationFrame(controlledTick);
    } else raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // The animation is restarted only when playback changes; slider pauses it first.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const changeAngle = (value: number) => {
    setRunning(false);
    setInternalAngle(value);
    onAngleChange?.(value);
  };
  const camera = (type: "reset" | "in" | "out" | "left" | "right") =>
    setCameraAction((a) => ({ id: a.id + 1, type }));
  const fallback = (
    <EngineDiagram angle={angle} selected={selected} onSelect={setSelected} />
  );
  return (
    <div className={`engine-viewer ${hero ? "hero-engine" : "lesson-engine"}`}>
      <div className="scene-top">
        <span className="scene-badge">
          <span className="live-dot" />
          {hero ? "ИНЖЕНЕРИЯ В ДВИЖЕНИИ" : "УЧЕБНАЯ СХЕМА"}
        </span>
        <span className="mono">
          {String(Math.round(angle)).padStart(3, "0")}°
        </span>
      </div>
      <div className="scene-canvas">
        {webgl === null ? (
          <div className="scene-loading">Подготовка модели…</div>
        ) : webgl ? (
          <SceneBoundary fallback={fallback}>
            <Scene
              angle={angle}
              selected={selected}
              onSelect={setSelected}
              cameraAction={cameraAction}
              hero={hero}
            />
          </SceneBoundary>
        ) : (
          fallback
        )}
      </div>
      <div className="scene-hint">
        <Move size={13} />
        {webgl ? "Потяните, чтобы повернуть" : "Выберите деталь ниже"}
        <span>Учебная схема</span>
      </div>
      <div className="viewer-tools">
        <button
          className="icon-button"
          aria-label={running ? "Приостановить механизм" : "Запустить механизм"}
          onClick={() => {
            setRunning((v) => !v);
          }}
        >
          {running ? <Pause size={17} /> : <Play size={17} />}
        </button>
        <span className="tools-label">
          {running ? "В движении" : "На паузе"}
        </span>
        <div className="tool-spacer" />
        <button
          className="icon-button"
          aria-label="Повернуть модель влево"
          disabled={!webgl}
          onClick={() => camera("left")}
        >
          <ArrowLeft size={15} />
        </button>
        <button
          className="icon-button"
          aria-label="Повернуть модель вправо"
          disabled={!webgl}
          onClick={() => camera("right")}
        >
          <ArrowRight size={15} />
        </button>
        <button
          className="icon-button"
          aria-label="Приблизить модель"
          disabled={!webgl}
          onClick={() => camera("in")}
        >
          <Plus size={17} />
        </button>
        <button
          className="icon-button"
          aria-label="Отдалить модель"
          disabled={!webgl}
          onClick={() => camera("out")}
        >
          <Minus size={17} />
        </button>
        <button
          className="icon-button"
          aria-label="Сбросить ракурс и угол"
          onClick={() => {
            camera("reset");
            changeAngle(0);
            setSelected(hero ? null : "piston");
          }}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      {!hero && (
        <>
          <div className="angle-control">
            <label htmlFor="crank-angle">
              Угол коленвала <span>{Math.round(angle)}°</span>
            </label>
            <input
              id="crank-angle"
              type="range"
              min="0"
              max="360"
              step="1"
              value={angle}
              onChange={(e) => changeAngle(Number(e.target.value))}
            />
            <div className="angle-ticks">
              <span>0° · ВМТ</span>
              <span>180° · НМТ</span>
              <span>360° · ВМТ</span>
            </div>
          </div>
          <div className="part-selector" aria-label="Выбор детали">
            {(Object.keys(parts) as Part[]).map((id) => (
              <button
                key={id}
                aria-pressed={selected === id}
                onClick={() => setSelected(id)}
              >
                {parts[id].name}
              </button>
            ))}
          </div>
          {selected && (
            <div className="part-description" aria-live="polite">
              <div>
                <span className="eyebrow">{parts[selected].tag}</span>
                <h3>
                  {parts[selected].name}
                  <ChevronRight size={17} />
                </h3>
              </div>
              <p>{parts[selected].text}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
