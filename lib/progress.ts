import { isPassed } from "./mechanics";
export const PROGRESS_KEY = "carcourse.demo.v1";
export type Progress = {
  bestScore: number;
  completed: boolean;
  taskDone: boolean;
  lastLesson: string | null;
};
export const emptyProgress: Progress = {
  bestScore: 0,
  completed: false,
  taskDone: false,
  lastLesson: null,
};
export function parseProgress(raw: string | null): Progress {
  try {
    const p = JSON.parse(raw ?? "{}");
    const bestScore =
      Number.isInteger(p.bestScore) && p.bestScore >= 0 && p.bestScore <= 5
        ? p.bestScore
        : 0;
    const taskDone = p.taskDone === true;
    return {
      bestScore,
      taskDone,
      completed: isPassed(bestScore) && taskDone,
      lastLesson: p.lastLesson === "/learn/piston-crank" ? p.lastLesson : null,
    };
  } catch {
    return { ...emptyProgress };
  }
}
export function recordAttempt(previous: Progress, score: number): Progress {
  const bestScore = Math.max(
    previous.bestScore,
    Number.isInteger(score) && score >= 0 && score <= 5 ? score : 0,
  );
  return {
    ...previous,
    bestScore,
    completed: isPassed(bestScore) && previous.taskDone,
    lastLesson: "/learn/piston-crank",
  };
}
export function readProgress() {
  try {
    return parseProgress(localStorage.getItem(PROGRESS_KEY));
  } catch {
    return { ...emptyProgress };
  }
}
export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
