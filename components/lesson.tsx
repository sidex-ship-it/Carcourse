"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  List,
  RotateCcw,
  Target,
} from "lucide-react";
import { EngineViewer } from "./engine-viewer";
import { demoLesson, demoModule } from "@/lib/curriculum";
import { questions } from "@/lib/content";
import { atBottom, isPassed } from "@/lib/mechanics";
import {
  emptyProgress,
  readProgress,
  recordAttempt,
  saveProgress,
  type Progress,
} from "@/lib/progress";
export function Lesson() {
  const [angle, setAngle] = useState(55);
  const [pauseSignal, setPauseSignal] = useState(0);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [storageOk, setStorageOk] = useState(true);
  const [taskMessage, setTaskMessage] = useState("");
  const [menu, setMenu] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  // Hydrate browser-only progress after the server-rendered lesson mounts.
  useEffect(() => {
    const p = { ...readProgress(), lastLesson: "/learn/piston-crank" };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(p);
    setStorageOk(saveProgress(p));
  }, []);
  function persist(p: Progress) {
    setProgress(p);
    setStorageOk(saveProgress(p));
  }
  function checkTask() {
    setPauseSignal((n) => n + 1);
    if (atBottom(angle)) {
      const p = { ...progress, taskDone: true };
      p.completed = isPassed(p.bestScore);
      persist(p);
      setTaskMessage(
        "Верно! Это нижняя мёртвая точка. Поршень находится ближе всего к оси коленвала.",
      );
    } else
      setTaskMessage(
        "Пока нет. Найдите самое нижнее положение поршня. Подсказка: кривошип должен смотреть вниз. Допуск — ±5°.",
      );
  }
  const score = questions.reduce(
    (sum, q, i) => sum + (answers[i] === q.correct ? 1 : 0),
    0,
  );
  function submit() {
    if (Object.keys(answers).length < 5) {
      setError("Ответьте на все пять вопросов.");
      return;
    }
    setError("");
    setSubmitted(true);
    persist(recordAttempt(progress, score));
  }
  return (
    <main className="lesson-layout shell">
      <aside className={`lesson-sidebar ${menu ? "open" : ""}`}>
        <button
          className="mobile-program"
          onClick={() => setMenu((v) => !v)}
          aria-expanded={menu}
        >
          <List size={17} /> Программа урока <ChevronDown size={16} />
        </button>
        <div className="sidebar-inner">
          <Link href="/program" className="back-link">
            <ArrowLeft size={14} /> Вся программа
          </Link>
          <span className="eyebrow">
            МОДУЛЬ {String(demoModule.number).padStart(2, "0")}
          </span>
          <h2>{demoModule.title}</h2>
          <Link
            className="sidebar-active"
            href="/learn/piston-crank"
            onClick={() => setMenu(false)}
          >
            <span>{demoLesson.number}</span> Как поршень вращает коленвал{" "}
            <span className="sidebar-dot" />
          </Link>
          <div className="sidebar-sections">
            <a href="#understand" onClick={() => setMenu(false)}>
              01 <span>Разобраться</span>
            </a>
            <a href="#explore" onClick={() => setMenu(false)}>
              02 <span>Исследовать</span>
            </a>
            <a href="#practice" onClick={() => setMenu(false)}>
              03 <span>Попробовать</span>
              {progress.taskDone && <Check size={14} />}
            </a>
            <a href="#quiz" onClick={() => setMenu(false)}>
              04 <span>Проверить себя</span>
              {progress.completed && <Check size={14} />}
            </a>
          </div>
          <div className="sidebar-progress">
            <div>
              <span>Прогресс демо</span>
              <strong>{progress.completed ? "100" : "0"}%</strong>
            </div>
            <div className="progress-track">
              <i style={{ width: progress.completed ? "100%" : "0%" }} />
            </div>
            <p>
              {progress.completed
                ? "1 из 1 урока завершён"
                : "0 из 1 урока завершено"}
            </p>
          </div>
          <p className="sidebar-note">
            Остальные уроки модуля
            <br />
            находятся в разработке.
          </p>
        </div>
      </aside>
      <article className="lesson-content">
        <div className="lesson-breadcrumb">
          Бесплатный урок <span>/</span> Двигатель <span>/</span>{" "}
          {demoLesson.number}
        </div>
        <div className="lesson-title">
          <span className="eyebrow">ОДНО ДВИЖЕНИЕ МЕНЯЕТ ВСЁ</span>
          <h1>
            Как поршень
            <br />
            вращает коленвал<span className="red">.</span>
          </h1>
          <p>
            Поступательное движение становится вращательным.
            <br />
            Разберёмся, как это происходит.
          </p>
        </div>
        {progress.completed && (
          <div className="saved-notice">
            <CheckCircle2 size={20} />
            <span>
              Урок пройден. Лучший результат: {progress.bestScore}/5. Можно
              повторить материал и тест.
            </span>
          </div>
        )}
        {!storageOk && (
          <p className="storage-warning" role="status">
            Браузер не разрешил локальное сохранение. Урок работает, но после
            закрытия результат может не сохраниться.
          </p>
        )}
        <section id="understand" className="lesson-section">
          <div className="goal">
            <Target size={23} />
            <div>
              <span className="eyebrow">ЦЕЛЬ УРОКА</span>
              <p>
                Объяснить, как поршень передаёт усилие на коленвал через шатун,
                и найти нижнюю мёртвую точку.
              </p>
            </div>
          </div>
          <h2>
            <span className="section-num">01</span> От прямой линии к окружности
          </h2>
          <p>
            Поршень движется вверх и вниз внутри цилиндра. При рабочем ходе
            расширяющиеся газы давят на поршень. Он передаёт усилие через шатун
            на кривошип — часть коленвала, смещённую от оси вращения.
          </p>
          <p>
            Это смещение создаёт плечо силы: коленвал получает вращающий момент.
            Шатун при этом качается, но сохраняет свою длину. В мёртвых точках
            момент от давления равен нулю — пройти их помогают инерция
            вращающихся деталей и работа других цилиндров.
          </p>
          <div className="engineering-note">
            <span>ВАЖНО ПОНИМАТЬ</span>
            <p>
              Не каждый ход вниз — рабочий. В четырёхтактном двигателе поршень
              опускается и при впуске. Здесь показана только кинематика
              механизма за один оборот (360°), а не полный цикл двигателя
              (720°).
            </p>
          </div>
        </section>
        <section id="explore" className="lesson-section">
          <div className="section-heading">
            <h2>
              <span className="section-num">02</span> Исследуйте механизм
            </h2>
            <span className="pill">Интерактивная 3D-сцена</span>
          </div>
          <p>
            Поверните модель, приблизьте её кнопками + / − и выберите деталь.
            Ползунок меняет угол коленвала и останавливает движение. Все детали
            можно выбрать кнопками под сценой.
          </p>
          <EngineViewer
            angle={angle}
            onAngleChange={setAngle}
            pauseSignal={pauseSignal}
          />
        </section>
        <section id="practice" className="practice-card">
          <div className="practice-heading">
            <span className="eyebrow">03 / ВАША ОЧЕРЕДЬ</span>
            {progress.taskDone && (
              <span className="success-label">
                <Check size={15} /> Выполнено
              </span>
            )}
          </div>
          <h2>
            Поймайте нижнюю
            <br />
            мёртвую точку.
          </h2>
          <p>
            Ползунком над этой карточкой поставьте поршень в самое нижнее
            положение. Затем проверьте себя.
          </p>
          <div className="task-action">
            <button className="button primary" onClick={checkTask}>
              Проверить положение <ArrowRight size={17} />
            </button>
            <span className="mono">Текущий угол: {Math.round(angle)}°</span>
          </div>
          {taskMessage && (
            <p
              className={
                atBottom(angle)
                  ? "task-feedback success-label"
                  : "task-feedback"
              }
              role="status"
            >
              {taskMessage}
            </p>
          )}
        </section>
        <section id="quiz" className="lesson-section quiz">
          <div className="section-heading">
            <h2>
              <span className="section-num">04</span> Проверьте понимание
            </h2>
            <span className="mono">5 ВОПРОСОВ / ЗАЧЁТ ОТ 4</span>
          </div>
          <p>
            Выберите один ответ в каждом вопросе. После проверки получите
            объяснения. Число попыток не ограничено.
          </p>
          <div className="quiz-questions">
            {questions.map((q, i) => (
              <fieldset key={q.text} disabled={submitted}>
                <legend>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {q.text}
                </legend>
                {q.answers.map((answer, j) => (
                  <label
                    className={`answer ${answers[i] === j ? "chosen" : ""} ${submitted && j === q.correct ? "correct" : ""} ${submitted && answers[i] === j && j !== q.correct ? "incorrect" : ""}`}
                    key={answer}
                  >
                    <input
                      type="radio"
                      name={`question-${i}`}
                      value={j}
                      checked={answers[i] === j}
                      onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                    />
                    <span>{answer}</span>
                    {submitted && j === q.correct && <Check size={17} />}
                  </label>
                ))}
                {submitted && (
                  <div className="answer-explanation">
                    <strong>
                      {answers[i] === q.correct ? "Верно." : "Разберёмся."}
                    </strong>{" "}
                    {q.explanation}
                  </div>
                )}
              </fieldset>
            ))}
          </div>
          {error && (
            <p role="alert" className="red">
              {error}
            </p>
          )}
          {!submitted ? (
            <button className="button primary" onClick={submit}>
              Проверить ответы <ArrowRight size={17} />
            </button>
          ) : (
            <div className="quiz-result" role="status">
              <div>
                <span className="eyebrow">ВАШ РЕЗУЛЬТАТ</span>
                <h2>
                  {score}
                  <span className="muted"> / 5</span>
                </h2>
                <h3>
                  {isPassed(score)
                    ? "Вы поняли принцип."
                    : "Ещё одна попытка — ещё больше понимания."}
                </h3>
                <p>
                  {isPassed(score)
                    ? progress.taskDone
                      ? "Урок завершён. Теперь вы можете объяснить, как движение поршня превращается во вращение коленвала."
                      : "Тест зачтён. Для завершения урока выполните задание на нижнюю мёртвую точку."
                    : "Для зачёта нужно не менее четырёх верных ответов. Перечитайте объяснения и попробуйте снова."}
                </p>
                <p className="muted">
                  Лучший результат: {progress.bestScore}/5 ·{" "}
                  {storageOk
                    ? "Сохранён в этом браузере"
                    : "Сохранение недоступно"}
                </p>
              </div>
              <button
                className="button secondary"
                onClick={() => {
                  setSubmitted(false);
                  setAnswers({});
                  setError("");
                }}
              >
                <RotateCcw size={16} /> Повторить тест
              </button>
            </div>
          )}
        </section>
        <div className="lesson-end">
          <Link className="text-link" href="/program">
            <ArrowLeft size={16} /> К программе курса
          </Link>
          <span className="muted">Другие уроки готовятся</span>
        </div>
      </article>
    </main>
  );
}
