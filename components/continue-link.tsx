"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { PROGRESS_KEY, parseProgress } from "@/lib/progress";
const subscribe = (fn: () => void) => {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
};
function snapshot() {
  try {
    return localStorage.getItem(PROGRESS_KEY);
  } catch {
    return null;
  }
}
export function ContinueLink({
  className = "button primary",
}: {
  className?: string;
}) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const progress = parseProgress(raw);
  return (
    <Link className={className} href="/learn/piston-crank">
      {progress.completed
        ? "Повторить урок"
        : progress.lastLesson
          ? "Продолжить урок"
          : "Пройти бесплатный урок"}
      <ArrowUpRight size={18} />
    </Link>
  );
}
