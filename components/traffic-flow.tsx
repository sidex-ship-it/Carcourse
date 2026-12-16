"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Maximize,
  Pause,
  Play,
  Rotate3D,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { services } from "@/config/agency";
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
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [manualPlay, setManualPlay] = useState<boolean>();
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const playing = manualPlay ?? !reduced;
  const service = services[activeService];

  useEffect(() => {
    const controller = createViewer(setMoved, setZoom);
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
  function display(full: boolean) {
    return (
      <div className={styles.view}>
        <div className={styles.stage}>
          <div
            ref={full ? large : inline}
            className={styles.object}
            role="group"
            tabIndex={0}
            aria-label={`Интерактивная модель, ${service.name}`}
            aria-description="Перетащите для вращения или используйте клавиши со стрелками. Home возвращает исходный ракурс."
            aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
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
        </div>
        <div className={styles.tools}>
          {moved || (full && zoom > 1) ? (
            <button
              type="button"
              className={styles.reset}
              onClick={() => {
                viewer.current?.home();
                (full ? large : inline).current?.focus({ preventScroll: true });
              }}
            >
              <RotateCcw size={16} />
              Сбросить вид
            </button>
          ) : (
            <span className={styles.hint}>
              <Rotate3D size={18} strokeWidth={1.6} />
              Вращайте модель
            </span>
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
