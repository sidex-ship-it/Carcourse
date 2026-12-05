"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, X, LockKeyhole } from "lucide-react";
import {
  curriculum,
  demoLesson,
  demoModule,
  searchCurriculum,
  type CurriculumModule,
} from "@/lib/curriculum";
const number = (value: number) => String(value).padStart(2, "0");
export function CurriculumBrowser() {
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  function revealSelection() {
    requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (panel && panel.getBoundingClientRect().top < 24) {
        panel.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      }
    });
  }
  const [moduleId, setModuleId] = useState(demoModule.id);
  const [lessonId, setLessonId] = useState<string | null>(demoLesson.id);
  const selectedModule = curriculum.find((module) => module.id === moduleId)!;
  const results = searchCurriculum(query);
  const hasQuery = query.trim().length > 0;
  const foundCount = results.reduce(
    (sum, module) => sum + module.lessons.length,
    0,
  );
  function selectModule(module: CurriculumModule) {
    setModuleId(module.id);
    setLessonId(
      (
        module.lessons.find((lesson) => lesson.status === "available") ??
        module.lessons[0]
      ).id,
    );
    setQuery("");
    revealSelection();
  }
  function openSearchResult(module: CurriculumModule, id: string) {
    setModuleId(module.id);
    setLessonId(id);
    setQuery("");
    revealSelection();
  }
  return (
    <section className="lesson-picker" aria-label="Выбор урока">
      <div className="picker-search">
        <Search size={18} />
        <label className="sr-only" htmlFor="curriculum-search">
          Поиск по программе
        </label>
        <input
          id="curriculum-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти урок или тему…"
        />
        {query && (
          <button aria-label="Очистить поиск" onClick={() => setQuery("")}>
            <X size={18} />
          </button>
        )}
      </div>
      {hasQuery ? (
        <div className="picker-search-results">
          <div className="picker-panel-heading">
            <h2>Результаты поиска</h2>
            <span role="status">Найдено: {foundCount}</span>
          </div>
          {foundCount ? (
            results.map((module) => (
              <div key={module.id} className="picker-result-group">
                <p>
                  Модуль {number(module.number)} · {module.title}
                </p>
                {module.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    className="picker-result"
                    onClick={() => openSearchResult(module, lesson.id)}
                  >
                    <span className="picker-lesson-number">
                      {number(lesson.number)}
                    </span>
                    <span>{lesson.title}</span>
                    {lesson.status === "available" && (
                      <span className="picker-available">Доступен</span>
                    )}
                  </button>
                ))}
              </div>
            ))
          ) : (
            <div className="picker-empty">
              <h3>Уроков по этому запросу нет</h3>
              <p>Попробуйте название детали, например «коленвал».</p>
              <button className="button secondary" onClick={() => setQuery("")}>
                Вернуться к модулям
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="picker-layout">
          <nav className="picker-modules" aria-label="Модули курса">
            <div className="picker-nav-label">Модули курса</div>
            {curriculum.map((module) => (
              <button
                key={module.id}
                className="picker-module"
                aria-current={module.id === moduleId ? "true" : undefined}
                onClick={() => selectModule(module)}
                aria-controls="selected-module"
              >
                <span>{number(module.number)}</span>
                <span>{module.title}</span>
                {module.lessons.some(
                  (lesson) => lesson.status === "available",
                ) && <i aria-label="Есть доступный урок" />}
              </button>
            ))}
          </nav>
          <div className="picker-mobile-module">
            <label htmlFor="module-select">Модуль курса</label>
            <select
              id="module-select"
              value={moduleId}
              onChange={(event) =>
                selectModule(
                  curriculum.find(
                    (module) => module.id === event.target.value,
                  )!,
                )
              }
            >
              {curriculum.map((module) => (
                <option key={module.id} value={module.id}>
                  {number(module.number)}. {module.title}
                </option>
              ))}
            </select>
          </div>
          <div className="picker-panel" id="selected-module" ref={panelRef}>
            <div className="picker-panel-heading">
              <div>
                <span className="eyebrow">
                  МОДУЛЬ {number(selectedModule.number)} · УРОКИ{" "}
                  {number(selectedModule.lessons[0].number)}–
                  {number(selectedModule.lessons.at(-1)!.number)}
                </span>
                <h2>{selectedModule.title}</h2>
              </div>
              <span className="picker-count">5 уроков</span>
            </div>
            <p className="picker-instruction">
              Выберите урок, чтобы посмотреть описание.
            </p>
            <ol className="picker-lessons">
              {selectedModule.lessons.map((lesson) => {
                const isSelected = lesson.id === lessonId;
                return (
                  <li
                    key={lesson.id}
                    className={`picker-lesson ${isSelected ? "is-selected" : ""} ${lesson.status === "available" ? "is-available" : ""}`}
                  >
                    <button
                      className="picker-lesson-toggle"
                      aria-expanded={isSelected}
                      aria-controls={`description-${lesson.id}`}
                      onClick={() => setLessonId(isSelected ? null : lesson.id)}
                    >
                      <span className="picker-lesson-number">
                        {number(lesson.number)}
                      </span>
                      <span className="picker-lesson-title">
                        {lesson.title}
                      </span>
                      {lesson.status === "available" ? (
                        <span className="picker-available">Доступен</span>
                      ) : (
                        <LockKeyhole
                          size={14}
                          className="picker-lock"
                          aria-label="Урок в разработке"
                        />
                      )}
                      <ChevronDown
                        size={17}
                        className="picker-lesson-chevron"
                      />
                    </button>
                    <div
                      id={`description-${lesson.id}`}
                      className="picker-lesson-description"
                      hidden={!isSelected}
                    >
                      <p>{lesson.description}</p>
                      {lesson.href ? (
                        <Link className="button primary" href={lesson.href}>
                          Открыть бесплатный урок
                        </Link>
                      ) : (
                        <span className="picker-planned">
                          Этот урок готовится. Пока можно ознакомиться с его
                          темой.
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="picker-legend">
              <span>
                <i /> Доступен для прохождения
              </span>
              <span>
                <LockKeyhole size={12} /> Урок готовится
              </span>
            </div>
            <details className="picker-module-about" key={moduleId}>
              <summary>
                О модуле и практике <ChevronDown size={16} />
              </summary>
              <div>
                <p>{selectedModule.question}</p>
                <h3>Практика модуля</h3>
                <p>{selectedModule.practice}</p>
                <span>
                  {selectedModule.id === demoModule.id
                    ? "Задание на нижнюю мёртвую точку уже есть в уроке 13. Остальная практика и тест модуля из 10 вопросов готовятся."
                    : "Практика и тест модуля из 10 вопросов появятся вместе с готовыми уроками."}
                </span>
              </div>
            </details>
          </div>
        </div>
      )}
    </section>
  );
}
