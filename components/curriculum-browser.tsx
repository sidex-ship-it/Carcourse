"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, X, CheckCircle2 } from "lucide-react";
import { curriculum, searchCurriculum } from "@/lib/curriculum";
export function CurriculumBrowser() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"default" | "expanded" | "collapsed">(
    "default",
  );
  const results = searchCurriculum(query);
  const hasQuery = query.trim().length > 0;
  return (
    <section className="curriculum-browser" aria-label="Модули и уроки курса">
      <div className="curriculum-toolbar">
        <div className="curriculum-search">
          <Search size={18} />
          <label className="sr-only" htmlFor="curriculum-search">
            Поиск по программе
          </label>
          <input
            id="curriculum-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Название урока, деталь или система"
          />
          {query && (
            <button aria-label="Очистить поиск" onClick={() => setQuery("")}>
              <X size={17} />
            </button>
          )}
        </div>
        <button
          className="expand-modules"
          onClick={() =>
            setMode((v) => (v === "expanded" ? "collapsed" : "expanded"))
          }
        >
          {mode === "expanded" ? "Свернуть все модули" : "Раскрыть все модули"}
        </button>
      </div>
      <p className="curriculum-result-count" role="status">
        {hasQuery
          ? `Найдено уроков: ${results.reduce((n, m) => n + m.lessons.length, 0)}`
          : `${curriculum.length} модулей · в каждом 5 уроков`}
      </p>
      <div className="module-list">
        {results.map((module) => (
          <details
            key={`${module.id}-${mode}-${hasQuery}`}
            className={`module-row curriculum-module ${module.lessons.some((l) => l.status === "available") ? "has-demo" : ""}`}
            open={
              hasQuery ||
              mode === "expanded" ||
              (mode === "default" && module.number === 3)
            }
            id={`module-${module.number}`}
          >
            <summary>
              <span className="curriculum-index">
                {String(module.number).padStart(2, "0")}
              </span>
              <div className="curriculum-module-heading">
                <h2>{module.title}</h2>
                <p>
                  Уроки {String((module.number - 1) * 5 + 1).padStart(2, "0")}–
                  {String(module.number * 5).padStart(2, "0")}
                  {module.number === 3 && (
                    <span className="demo-status">Демоурок открыт</span>
                  )}
                </p>
              </div>
              <ChevronDown size={20} className="curriculum-chevron" />
            </summary>
            <div className="curriculum-module-body">
              <p className="module-question">{module.question}</p>
              <ol className="curriculum-lessons">
                {module.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className={
                      lesson.status === "available" ? "available-lesson" : ""
                    }
                  >
                    <span className="curriculum-lesson-number">
                      {String(lesson.number).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>
                        {lesson.href ? (
                          <Link href={lesson.href}>{lesson.title}</Link>
                        ) : (
                          lesson.title
                        )}
                      </h3>
                      <p>{lesson.description}</p>
                      <span
                        className={
                          lesson.status === "available"
                            ? "lesson-open"
                            : "lesson-planned"
                        }
                      >
                        {lesson.status === "available" ? (
                          <>
                            <CheckCircle2 size={13} /> Бесплатный урок ·
                            доступен
                          </>
                        ) : (
                          "В разработке"
                        )}
                      </span>
                    </div>
                    {lesson.href && (
                      <Link className="lesson-start" href={lesson.href}>
                        Пройти урок
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
              <div className="module-practice">
                <span className="eyebrow">
                  ПРАКТИКА МОДУЛЯ
                  {module.number === 3
                    ? " · ЗАДАНИЕ НМТ УЖЕ ДОСТУПНО"
                    : " · В ПЛАНЕ"}
                </span>
                <p>{module.practice}</p>
                <span className="practice-availability">
                  {module.number === 3
                    ? "Сейчас можно выполнить задание урока 13. Полный цикл 720° и остальные упражнения готовятся."
                    : "Упражнение появится вместе с готовыми уроками модуля."}
                </span>
              </div>
              <p className="module-exam-note">
                В плане: промежуточный тест модуля · 10 вопросов
              </p>
            </div>
          </details>
        ))}
      </div>
      {results.length === 0 && (
        <div className="curriculum-empty">
          <h2>Такой темы пока не нашли.</h2>
          <p>
            Попробуйте название детали, например «коленвал», или номер урока.
          </p>
          <button className="button secondary" onClick={() => setQuery("")}>
            Показать всю программу
          </button>
        </div>
      )}
    </section>
  );
}
