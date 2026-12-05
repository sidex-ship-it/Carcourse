import Link from "next/link";
import { Header, Footer } from "@/components/header";
import { ContinueLink } from "@/components/continue-link";
import { CurriculumBrowser } from "@/components/curriculum-browser";
import { curriculumStats } from "@/lib/curriculum";
export const metadata = {
  title: "Программа курса — 11 модулей, 55 уроков",
  description:
    "Программа Carcourse: 55 уроков об устройстве автомобиля, практика 11 модулей, виртуальная сборка двигателя и итоговый экзамен. Бесплатно открыт урок 13.",
};
export default function Program() {
  return (
    <>
      <Header />
      <main className="shell program-page">
        <Link className="breadcrumb" href="/">
          Главная / Программа
        </Link>
        <div className="program-heading">
          <div>
            <span className="eyebrow">ПРОГРАММА CARCOURSE</span>
            <h1>
              Устройство
              <br />
              автомобиля<span className="red">.</span>
            </h1>
          </div>
          <div className="program-intro">
            <p>
              От первого знакомства с системами
              <br />
              до виртуальной сборки двигателя.
            </p>
            <a
              className="text-link pdf-download"
              href="/carcourse-program.pdf"
              download
            >
              Скачать программу PDF
            </a>
          </div>
        </div>
        <div className="curriculum-stats">
          <div>
            <strong>{curriculumStats.modules}</strong>
            <span>модулей в программе</span>
          </div>
          <div>
            <strong>{curriculumStats.lessons}</strong>
            <span>уроков запланировано</span>
          </div>
          <div>
            <strong>{curriculumStats.models}</strong>
            <span>базовых 3D-моделей в плане</span>
          </div>
          <div>
            <strong>{curriculumStats.finalQuestions}</strong>
            <span>вопросов на итоговом экзамене</span>
          </div>
        </div>
        <div className="curriculum-availability">
          <span className="live-dot" />
          <p>
            Сейчас открыт{" "}
            <Link href="/learn/piston-crank">
              урок 13 «Как поршень вращает коленвал»
            </Link>
            . Остальные уроки, модели, модульные тесты и итоговый экзамен — в
            разработке.
          </p>
        </div>
        <CurriculumBrowser />
        <section className="program-format" id="lesson-format">
          <span className="eyebrow">ФОРМАТ ОБУЧЕНИЯ</span>
          <h2>
            Один урок.
            <br />
            Один главный вопрос.
          </h2>
          <p>
            Изучите принцип, проверьте его на модели и объясните результат
            своими словами.
          </p>
          <div className="program-format-grid">
            {[
              [
                "Разобраться",
                "Цель и короткое объяснение. В блоке «Важно понимать» — типичная ошибка или исключение из правила.",
              ],
              [
                "Исследовать",
                "3D-модель, анимация или схема. Выберите деталь, чтобы узнать её назначение и связь с соседними узлами.",
              ],
              [
                "Попробовать",
                "Одно задание с проверяемым результатом. В уроке 13 — остановить поршень в нижней мёртвой точке.",
              ],
              [
                "Проверить себя",
                "Пять вопросов с объяснениями. Для зачёта выполните практику и ответьте верно минимум на четыре вопроса. Попытку можно повторить.",
              ],
            ].map(([title, text]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="planned-models">
          <div>
            <span className="eyebrow">ВИЗУАЛЬНАЯ ОСНОВА КУРСА · В ПЛАНЕ</span>
            <h2>
              Восемь моделей.
              <br />
              Одна связанная система.
            </h2>
            <p>
              Сейчас в демоуроке работает упрощённая модель поршня, шатуна и
              коленвала. Остальные сцены будут добавляться по мере разработки.
            </p>
          </div>
          <ul>
            {[
              "Автомобиль целиком",
              "Двигатель",
              "Турбокомпрессор",
              "Механическая коробка передач",
              "Автоматическая коробка передач",
              "Дифференциал с приводными валами",
              "Подвеска с рулевым управлением",
              "Тормозная система",
            ].map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
        <section className="assembly-plan" id="course-final">
          <span className="pill">Финал курса · в разработке</span>
          <h2>Собери двигатель.</h2>
          <p>
            В уроке 55 — виртуальная сборка рядного четырёхцилиндрового
            бензинового двигателя. Три уровня подсказок в зависимости от
            подготовки.
          </p>
          <div className="assembly-levels">
            {[
              [
                "Новичок",
                "Названия деталей видны, подходящие места установки подсвечены.",
              ],
              [
                "Продвинутый",
                "Названия деталей остаются. Место каждой детали нужно найти самостоятельно.",
              ],
              [
                "Эксперт",
                "Без названий и подсветки. Нужно объяснить взаимодействие выбранных деталей.",
              ],
            ].map(([title, text]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="assembly-spec">
            <div>
              <h3>Работа с моделью</h3>
              <p>
                В плане: вращение на 360°, масштаб, снятие компонентов, изучение
                назначения и материалов деталей, прозрачность, разрез, собранный
                и разобранный виды.
              </p>
            </div>
            <div>
              <h3>Результат сборки</h3>
              <p>
                Время, количество ошибок и темы для повторения. Сборка помогает
                изучить конструкцию; для реального двигателя нужны практика и
                документация конкретной модели.
              </p>
            </div>
          </div>
          <div className="final-exam-plan">
            <h3>
              Итоговый экзамен / {curriculumStats.finalQuestions} вопросов
            </h3>
            <p>
              После каждого из {curriculumStats.modules} модулей предусмотрен
              тест из 10 вопросов. Вместе с {curriculumStats.lessonQuestions}{" "}
              вопросами в уроках и {curriculumStats.moduleQuestions} в модульных
              тестах программа включает{" "}
              {curriculumStats.lessonQuestions +
                curriculumStats.moduleQuestions +
                curriculumStats.finalQuestions}{" "}
              вопросов. Это план полного курса; сейчас доступен тест демоурока
              из пяти вопросов.
            </p>
          </div>
        </section>
        <div className="program-cta">
          <h2>Начните с одного движения.</h2>
          <ContinueLink />
        </div>
      </main>
      <Footer />
    </>
  );
}
