"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Maximize,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { services, journey } from "@/config/agency";
import { createViewer, maxZoom } from "@/lib/sculpture-controller";
import { useMediaQuery } from "@/lib/use-media-query";
import styles from "./traffic-flow.module.css";

type Props = {
  activeService: number;
  onServiceChange: (index: number) => void;
};

export function TrafficFlow({ activeService, onServiceChange }: Props) {
  const inline = useRef<HTMLDivElement>(null);
  const large = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewer = useRef<ReturnType<typeof createViewer> | null>(null);
  const [moved, setMoved] = useState(false);
  const [stage, setStage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [manualPlay, setManualPlay] = useState<boolean>();
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const playing = manualPlay ?? !reduced;
  const service = services[activeService];

  useEffect(() => {
    const controller = createViewer(setMoved, setZoom, setStage, () =>
      setManualPlay(false),
    );
    viewer.current = controller;
    return () => {
      controller.dispose();
      viewer.current = null;
    };
  }, []);
  useEffect(() => {
    const slot = expanded ? large.current : inline.current;
    if (slot) viewer.current?.mount(slot);
  }, [expanded]);
  useEffect(() => viewer.current?.motion(playing, reduced), [playing, reduced]);
  useEffect(() => viewer.current?.select(activeService), [activeService]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const clear = () => setManualPlay(undefined);
    media.addEventListener("change", clear);
    return () => media.removeEventListener("change", clear);
  }, []);

  const playLabel = playing
    ? "Приостановить визуализацию"
    : "Запустить визуализацию";
  const expandLabel = "Развернуть модель";
  function inspect(index: number) {
    if (moved || zoom > 1) viewer.current?.home();
    viewer.current?.inspect(index);
  }

  function display(full: boolean) {
    const exploring = moved || (full && zoom > 1);
    const description = full ? "expanded-step" : "inline-step";
    return (
      <div className={styles.view}>
        <div className={styles.stage} data-exploring={exploring}>
          <div
            ref={full ? large : inline}
            className={styles.object}
            role="group"
            tabIndex={0}
            aria-label={`Интерактивная модель, ${service.name}`}
            aria-description="Нажмите на участок кольца для выбора этапа. Для вращения перетащите модель или используйте клавиши со стрелками. Home возвращает исходный ракурс."
            aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
            title="Нажмите на этап или перетащите для вращения"
          >
            <Image
              src={`/orbit-${activeService}.webp`}
              width={1280}
              height={1280}
              alt=""
              draggable={false}
              unoptimized
              priority
            />
          </div>
          <svg
            className={styles.leaders}
            viewBox="-500 -500 1000 1000"
            aria-hidden="true"
          >
            {service.path.map((step, i) => (
              <g key={i} data-leader="" data-current={stage === i}>
                <path vectorEffect="non-scaling-stroke" />
                <circle
                  r={stage === i ? 13 : 9}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            ))}
          </svg>
          <div
            className={styles.stages}
            data-stages=""
            role="group"
            aria-label="Этапы пути к заявке"
          >
            {service.path.map((step, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={i === stage}
                aria-controls={description}
                onClick={() => inspect(i)}
                onKeyDown={(event) => {
                  const next =
                    event.key === "ArrowRight"
                      ? (i + 1) % 4
                      : event.key === "ArrowLeft"
                        ? (i + 3) % 4
                        : null;
                  if (next === null) return;
                  event.preventDefault();
                  const buttons =
                    event.currentTarget.parentElement?.querySelectorAll(
                      "button",
                    );
                  buttons?.[next].focus({ preventScroll: true });
                  inspect(next);
                }}
              >
                <span>0{i + 1}</span>
                {step.label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.tools} data-exploring={exploring}>
          <div className={styles.topic}>
            <strong>{journey.title}</strong>
            <span>{journey.example}</span>
          </div>
          {exploring && (
            <button
              type="button"
              title="Сбросить вид"
              onClick={() => {
                viewer.current?.home();
                (full ? large : inline).current?.focus({ preventScroll: true });
              }}
            >
              <RotateCcw size={16} />
              <span className="sr-only">Сбросить вид</span>
            </button>
          )}
          {full && (
            <>
              <button
                type="button"
                onClick={() => viewer.current?.zoomTo(zoom - 0.4)}
                disabled={zoom <= 1}
                aria-label="Отдалить"
                title="Отдалить"
              >
                <ZoomOut size={18} />
              </button>
              <button
                type="button"
                onClick={() => viewer.current?.zoomTo(zoom + 0.4)}
                disabled={zoom >= maxZoom}
                aria-label="Приблизить"
                title="Приблизить"
              >
                <ZoomIn size={18} />
              </button>
            </>
          )}
          <button
            type="button"
            aria-label={playLabel}
            title={playLabel}
            onClick={() => setManualPlay(!playing)}
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
          {!full && (
            <button
              type="button"
              aria-label={expandLabel}
              title={expandLabel}
              aria-haspopup="dialog"
              onClick={() => {
                dialog.current?.showModal();
                setExpanded(true);
              }}
            >
              <Maximize size={17} />
            </button>
          )}
        </div>
        <div
          id={description}
          className={styles.caption}
          aria-live={playing ? "off" : "polite"}
          aria-atomic="true"
        >
          <p key={service.id + stage}>
            <span className="sr-only">{service.path[stage].label}. </span>
            {service.path[stage].text}
          </p>
        </div>
        <div
          className={styles.channels}
          role="group"
          aria-label="Источники трафика"
        >
          {services.map((item, index) => (
            <button
              type="button"
              key={item.id}
              aria-label={`Выделить ${item.name}${index === 2 ? " (Блогеры)" : ""}`}
              aria-pressed={index === activeService}
              title={item.short}
              onClick={() => onServiceChange(index)}
            >
              {index === 2 ? "Блогеры" : item.name}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={`traffic-visual ${styles.visual}`}>
      {display(false)}
      <dialog
        className={styles.expanded}
        ref={dialog}
        aria-label="Просмотр 3D-модели"
        onClose={() => setExpanded(false)}
      >
        <div className={styles.title}>
          <span>{service.short}</span>
          <button
            type="button"
            title="Закрыть просмотр"
            aria-label="Закрыть просмотр"
            onClick={() => dialog.current?.close()}
          >
            <X size={22} />
          </button>
        </div>
        {display(true)}
      </dialog>
    </div>
  );
}
