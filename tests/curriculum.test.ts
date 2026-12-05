import { describe, it, expect } from "vitest";
import {
  curriculum,
  curriculumLessons,
  curriculumStats,
  demoLesson,
  demoModule,
  searchCurriculum,
} from "../lib/curriculum";
describe("Программа Carcourse-55", () => {
  it("содержит 11 модулей по 5 уроков, без пропусков и повторов", () => {
    expect(curriculum).toHaveLength(11);
    expect(curriculumLessons.map((l) => l.number)).toEqual(
      Array.from({ length: 55 }, (_, i) => i + 1),
    );
    expect(new Set(curriculumLessons.map((l) => l.id)).size).toBe(55);
    expect(new Set(curriculum.map((m) => m.id)).size).toBe(11);
    for (const m of curriculum) {
      expect(m.lessons).toHaveLength(5);
      expect(m.question.length).toBeGreaterThan(30);
      expect(m.practice.length).toBeGreaterThan(60);
      for (const l of m.lessons)
        expect(l.description.length).toBeGreaterThan(60);
    }
  });
  it("сохраняет стабильную ссылку демо и переносит его в урок 13 модуля 3", () => {
    expect(demoLesson.number).toBe(13);
    expect(demoModule.number).toBe(3);
    expect(demoLesson.href).toBe("/learn/piston-crank");
    expect(curriculumLessons.filter((l) => l.status === "available")).toEqual([
      demoLesson,
    ]);
    expect(curriculumLessons.filter((l) => l.href)).toEqual([demoLesson]);
  });
  it("считает вопросы без смешения готового демо и плана", () => {
    expect(curriculumStats.lessons).toBe(55);
    expect(
      curriculumStats.lessonQuestions +
        curriculumStats.moduleQuestions +
        curriculumStats.finalQuestions,
    ).toBe(435);
  });
  it("ищет по описаниям, не зависит от регистра и ё, обрабатывает пустой результат", () => {
    expect(
      searchCurriculum("DSG")
        .flatMap((m) => m.lessons)
        .map((l) => l.number),
    ).toEqual([35]);
    expect(searchCurriculum("КОЛЁСА")).toEqual(searchCurriculum("колеса"));
    expect(searchCurriculum("несуществующая тема")).toEqual([]);
    expect(searchCurriculum("")).toEqual(curriculum);
  });
});
