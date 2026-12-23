"use client";
import { useEffect, useRef, type RefObject } from "react";
import { useMediaQuery } from "@/lib/use-media-query";
import type { targetRenderer } from "@/lib/target-renderer";
import { ModelView, type Pose } from "./model-view";

const channels = [
  {
    label: "VK Реклама",
    goal: "Интересы",
    description:
      "Показываем рекламу наушников людям, которые интересуются бегом. Из ленты VK они могут сразу перейти к товару.",
  },
  {
    label: "Директ",
    goal: "Спрос",
    description:
      "Человек ищет в Яндексе «наушники для бега». Ведём его из объявления сразу на страницу подходящей модели.",
  },
  {
    label: "Блогеры",
    goal: "Доверие",
    description:
      "Автор блога о беге проверяет, как наушники держатся на тренировке. Под обзором размещаем ссылку на товар.",
  },
];

type Renderer = ReturnType<typeof targetRenderer>;
function TargetCanvas({
  yaw,
  pitch,
  active,
  renderer,
}: Pose & {
  active: number;
  renderer: RefObject<Renderer | null>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const state = useRef({ yaw, pitch, active, reduced, launch: 0 });
  const repaint = useRef<((moving: boolean) => void) | null>(null);
  useEffect(() => {
    const prev = state.current;
    const launch = active === prev.active ? prev.launch : performance.now();
    state.current = { yaw, pitch, active, reduced, launch };
    repaint.current?.(prev.yaw !== yaw || prev.pitch !== pitch);
  }, [yaw, pitch, active, reduced]);

  useEffect(() => {
    const surface = canvas.current!;
    let visible = false,
      disposed = false,
      arrival = 0,
      frame = 0,
      timer = 0;
    function stop() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    }
    function paint(moving = false) {
      stop();
      if (!visible || !renderer.current || document.hidden) return;
      const { yaw, pitch, active, reduced, launch } = state.current;
      const t =
        active < 0 || reduced || !launch
          ? 1
          : Math.min(1, (performance.now() - launch) / 430);
      // Pull the selected dart along its shaft, then accelerate it into the face.
      const distance =
        t < 0.55
          ? 28 * Math.sin(((t / 0.55) * Math.PI) / 2)
          : 28 * (1 - ((t - 0.55) / 0.45) ** 2);
      // A single volley when the board enters. Dragging or selecting takes over.
      if (moving || active >= 0 || reduced) arrival = 0;
      const elapsed = performance.now() - arrival;
      const approach =
        arrival && elapsed < 840
          ? [0, 1, 2].map((i) => {
              const u = Math.min(
                1,
                Math.max(0, (elapsed - 120 - i * 165) / 390),
              );
              return 43 * (1 - u * u);
            })
          : undefined;
      const width = surface.clientWidth;
      const size =
        moving || approach || t < 1
          ? Math.min(600, Math.ceil(width * 1.25))
          : Math.min(1260, Math.ceil(width * 2.4));
      if (!size) return;
      renderer.current.draw(yaw, pitch, active, distance, size, 0, approach);
      if (approach || t < 1) frame = requestAnimationFrame(() => paint());
      else if (moving) timer = window.setTimeout(() => paint(), 115);
    }
    repaint.current = paint;
    const io = new IntersectionObserver(
      async ([entry]) => {
        visible =
          entry.isIntersecting &&
          (renderer.current !== null || entry.intersectionRatio >= 0.18);
        if (!visible) {
          stop();
          return;
        }
        if (!renderer.current) {
          const { targetRenderer } = await import("@/lib/target-renderer");
          if (disposed || !visible) return;
          if (renderer.current) return;
          renderer.current = targetRenderer(surface);
          arrival = performance.now();
        }
        paint();
      },
      { threshold: [0, 0.18] },
    );
    const resize = new ResizeObserver(() => paint());
    const resume = () => paint();
    io.observe(surface);
    resize.observe(surface);
    document.addEventListener("visibilitychange", resume);
    return () => {
      disposed = true;
      stop();
      io.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", resume);
      repaint.current = null;
      renderer.current = null;
    };
  }, [renderer]);
  return <canvas ref={canvas} width="560" height="452" aria-hidden="true" />;
}

export function Targeting({
  service,
  select,
}: {
  service: number;
  select: (i: number) => void;
}) {
  const renderer = useRef<Renderer | null>(null);
  const active = service >= 1 && service <= 3 ? service - 1 : -1;
  const choose = (i: number) => select(i + 1);
  return (
    <div id="targeting" className="targeting" data-reveal>
      <div className="scenario">
        <span>Пример.</span> Как привести покупателей на страницу спортивных
        наушников?
      </div>
      <ModelView
        name="Рекламные каналы и аудитория"
        home={{ yaw: -0.84, pitch: -0.12 }}
        range={[-1.28, 1.28]}
        onPick={choose}
        hitTest={(x, y) => renderer.current?.pick(x, y) ?? null}
      >
        {(pose) => (
          <TargetCanvas {...pose} active={active} renderer={renderer} />
        )}
      </ModelView>
      <div
        className="channelChoices"
        role="group"
        aria-label="Выберите рекламный канал"
      >
        {channels.map(({ label, goal }, i) => (
          <button
            key={label}
            aria-pressed={i === active}
            onClick={() => choose(i)}
          >
            <span>{label}</span>
            {goal}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {active < 0
          ? "Каждый дротик — рекламный канал. Поворачивайте мишень и нажимайте на дротики, чтобы увидеть путь покупателя."
          : channels[active].description}
      </p>
    </div>
  );
}
