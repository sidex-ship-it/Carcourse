import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  MousePointer2,
  MoveUpRight,
} from "lucide-react";
import { Header, Footer } from "@/components/header";
import { ContinueLink } from "@/components/continue-link";
import { EngineViewer } from "@/components/engine-viewer";
import { curriculumStats, demoLesson } from "@/lib/curriculum";
import { coursePrice } from "@/lib/course";
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero shell">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" /> ИНТЕРАКТИВНЫЙ КУРС ОБ УСТРОЙСТВЕ
              АВТОМОБИЛЯ
            </div>
            <h1>
              Как устроен
              <br />
              автомобиль<span className="red">.</span>
            </h1>
            <p className="hero-lead">
              Сложная инженерия.
              <br />
              <span>Теперь — понятная.</span>
            </p>
            <p className="hero-description">
              Загляните внутрь механизмов. Приведите детали в движение. Поймите,
              как всё работает вместе.
            </p>
            <ContinueLink />
            <div className="hero-note">
              Без регистрации <span>·</span> Бесплатная демонстрация
            </div>
          </div>
          <div className="hero-visual">
            <EngineViewer hero />
            <div className="visual-caption">
              <span>
                <span className="live-dot" /> КРИВОШИПНО-ШАТУННЫЙ МЕХАНИЗМ
              </span>
              <span>3D / 01</span>
            </div>
          </div>
          <div className="hero-bottom">
            <span>ОТ ПЕРВОГО ДВИЖЕНИЯ ДО ПОЛНОЙ КАРТИНЫ</span>
            <a href="#approach">Листайте, чтобы узнать больше ↓</a>
          </div>
        </section>
        <section id="approach" className="approach shell">
          <div className="section-intro">
            <span className="eyebrow">01 / ПОДХОД</span>
            <h2>
              Понимание начинается
              <br />с движения.
            </h2>
            <p>
              Не заучивайте названия деталей.
              <br />
              Разберитесь в том, что их связывает.
            </p>
          </div>
          <div className="feature-grid">
            {[
              {
                icon: <Box />,
                n: "01",
                title: "Посмотрите изнутри",
                text: "Вращайте 3D-модель и выбирайте детали. Каждый элемент — часть понятной системы.",
              },
              {
                icon: <MousePointer2 />,
                n: "02",
                title: "Попробуйте сами",
                text: "Управляйте механизмом. Найдите нижнюю мёртвую точку и проследите передачу движения.",
              },
              {
                icon: <MoveUpRight />,
                n: "03",
                title: "Закрепите понимание",
                text: "Ответьте на пять вопросов с разбором. Ваш лучший результат сохранится в этом браузере.",
              },
            ].map((f) => (
              <article className="feature" key={f.n}>
                <div className="feature-top">
                  {f.icon}
                  <span>{f.n}</span>
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="demo-section shell">
          <div className="demo-art">
            <span className="eyebrow">ПЕРВЫЙ ШАГ ВНУТРЬ ДВИГАТЕЛЯ</span>
            <div className="technical-number">
              {demoLesson.number}
              <span>
                <ArrowUpRight size={100} strokeWidth={1} />
              </span>
            </div>
            <span className="mono">ДВИГАТЕЛЬ / ОСНОВЫ МЕХАНИКИ</span>
          </div>
          <div className="demo-copy">
            <span className="pill">Уже доступно · бесплатно</span>
            <h2>
              От движения поршня
              <br />к вращению колёс.
            </h2>
            <p>
              Начните с главного: узнайте, как поршень, шатун и коленвал
              превращают поступательное движение во вращательное.
            </p>
            <ContinueLink />
            <Link className="text-link" href="/program">
              Посмотреть всю программу <ArrowRight size={16} />
            </Link>
          </div>
        </section>
        <section className="access shell">
          <div>
            <span className="eyebrow">02 / ПОЛНАЯ ПРОГРАММА</span>
            <h2>
              Одна система.
              <br />
              {curriculumStats.modules} модулей.
            </h2>
            <p>
              {curriculumStats.lessons} уроков — от основ до виртуальной сборки
              двигателя.
              <br />
              Сейчас открыт один демонстрационный урок.
              <br />
              Остальная программа — в разработке.
            </p>
            <Link className="text-link" href="/program">
              Изучить программу <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="price-panel">
            <span className="eyebrow">ПЛАНИРУЕМЫЕ УСЛОВИЯ ДОСТУПА</span>
            <div className="price">
              {coursePrice.toLocaleString("ru-RU")} <span>₽</span>
            </div>
            <p>Разовая оплата. Бессрочный доступ.</p>
            <div className="divider" />
            <span className="muted">
              Продажи ещё не открыты. Бесплатный урок доступен без регистрации.
              Курс дополняет практику и не присваивает квалификацию.
            </span>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
