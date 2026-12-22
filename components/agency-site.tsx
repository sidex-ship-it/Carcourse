"use client";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  ArrowUpRight,
  ArrowDown,
  Plus,
  X,
  Menu,
  Check,
  Copy,
  Download,
} from "lucide-react";
import { agency, services } from "@/config/agency";
import {
  formatBrief,
  rubles,
  telegramUrl,
  validateBrief,
  type Brief,
} from "@/lib/brief";
import { TrafficFlow } from "./traffic-flow";
import { Report } from "./commercial-sections";
import { BudgetModel } from "./budget-model";
const steps = [
  "Знакомимся с брендом и уточняем цели.",
  "Анализируем продукт, рынок и целевую аудиторию.",
  "Готовим подробный план продвижения на 1–2 месяца.",
  "Согласовываем стратегию, рекламные каналы и бюджет.",
  "Запускаем и оптимизируем рекламные кампании.",
  "Изучаем результаты и корректируем стратегию.",
];
export function AgencySite() {
  const [activeSection, setActiveSection] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const [activeService, setActiveService] = useState(0);
  const [plan, setPlan] = useState("");
  const [activeDialog, setActiveDialog] = useState<"menu" | "brief" | null>(
    null,
  );
  const menuRef = useRef<HTMLDialogElement>(null),
    briefRef = useRef<HTMLDialogElement>(null);
  const serviceButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const [brief, setBrief] = useState<Brief>({
    name: "",
    business: "",
    task: "",
    channels: [],
    adBudget: null,
  });
  const [errors, setErrors] = useState<ReturnType<typeof validateBrief>>({});
  const [output, setOutput] = useState(""),
    [copyStatus, setCopyStatus] = useState("");
  const contact = telegramUrl(agency.telegram.username);
  useEffect(() => {
    const sections = agency.navigation
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => !!element);
    let frame = 0;
    const updateNavigation = () => {
      frame = 0;
      const header = headerRef.current;
      const activationLine =
        (header?.offsetHeight ?? 88) + window.innerHeight * 0.15;
      let current = "";
      for (const section of sections)
        if (section.getBoundingClientRect().top <= activationLine)
          current = section.id;
      const maximum =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maximum > 0 && window.scrollY >= maximum - 3)
        current = sections.at(-1)?.id ?? "";
      setActiveSection(current);
      header?.setAttribute("data-scrolled", String(window.scrollY > 24));
      header?.style.setProperty(
        "--reading-progress",
        String(
          maximum > 0 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0,
        ),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updateNavigation);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" },
    );
    const revealElements = document.querySelectorAll("[data-reveal]");
    if (!motion.matches)
      revealElements.forEach((element) => {
        if (element.getBoundingClientRect().top > window.innerHeight) {
          element.classList.add("will-reveal");
          revealObserver.observe(element);
        }
      });
    const motionChanged = () => {
      if (motion.matches) {
        revealObserver.disconnect();
        revealElements.forEach((element) =>
          element.classList.add("is-visible"),
        );
      }
    };
    motion.addEventListener("change", motionChanged);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", motionChanged);
      revealObserver.disconnect();
    };
  }, []);
  useEffect(() => {
    const previous = document.body.style.overflow;
    if (activeDialog) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [activeDialog]);
  useEffect(() => {
    if (!output) return;
    if (briefRef.current) briefRef.current.scrollTop = 0;
    document.getElementById("brief-heading")?.focus({ preventScroll: true });
  }, [output]);
  function openBrief() {
    menuRef.current?.close();
    setActiveDialog("brief");
    briefRef.current?.showModal();
  }
  function choosePackage(value: string) {
    setPlan(value);
    setOutput("");
    openBrief();
  }
  function updateBrief<K extends keyof Brief>(key: K, value: Brief[K]) {
    setBrief((previous) => ({ ...previous, [key]: value }));
    if (key in errors)
      setErrors((previous) => ({ ...previous, [key]: undefined }));
  }
  function closeBrief() {
    briefRef.current?.close();
  }
  function openMenu() {
    setActiveDialog("menu");
    menuRef.current?.showModal();
  }
  function navigate() {
    menuRef.current?.close();
  }
  function changeService(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (index + 1) % services.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (index + services.length - 1) % services.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = services.length - 1;
    else return;
    event.preventDefault();
    setActiveService(next);
    serviceButtons.current[next]?.focus();
  }
  function submitBrief(event: FormEvent) {
    event.preventDefault();
    const issues = validateBrief(brief);
    setErrors(issues);
    if (Object.keys(issues).length) {
      requestAnimationFrame(() =>
        document.getElementById(`brief-${Object.keys(issues)[0]}`)?.focus(),
      );
      return;
    }
    setOutput(formatBrief(brief, plan));
    setCopyStatus("");
  }
  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(output);
      setCopyStatus("Бриф скопирован. Его можно вставить в сообщение.");
    } catch {
      setCopyStatus(
        "Автокопирование недоступно. Выделите и скопируйте текст ниже.",
      );
    }
  }
  function downloadBrief() {
    const url = URL.createObjectURL(
      new Blob([output], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "agency-brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержанию
      </a>
      <header className="header" ref={headerRef}>
        <div className="header-inner">
          <a
            href="#top"
            className="wordmark"
            aria-label={`${agency.name} — в начало`}
          >
            {agency.name}
            <ArrowUpRight
              className="logo-symbol"
              size={22}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </a>
          <nav className="desktop-nav" aria-label="Основная навигация">
            {agency.navigation.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={
                  activeSection === item.id ? "location" : undefined
                }
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button className="header-cta" onClick={openBrief}>
            Обсудить проект
            <ArrowUpRight size={17} />
          </button>
          <button
            className="mobile-toggle"
            onClick={openMenu}
            aria-label="Открыть меню"
            aria-haspopup="dialog"
          >
            <Menu size={23} />
          </button>
        </div>
      </header>
      <main id="main">
        <section className="hero section-shell" id="top">
          <div className="hero-topline">
            <span className="eyebrow">01 / МАРКЕТИНГОВОЕ АГЕНТСТВО</span>
            <span className="hero-region">Рынок / {agency.geography}</span>
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <h1>
                <span className="hero-line">Мы делаем </span>
                <span className="hero-line">маркетинг </span>
                <span className="hero-line hero-line-muted">для брендов.</span>
              </h1>
              <p className="hero-description">
                Объединяем рекламу, технологии и креатив, чтобы ваш бренд
                замечали, запоминали и выбирали.{" "}
              </p>
              <div className="hero-actions">
                <button className="button primary" onClick={openBrief}>
                  Обсудить проект
                  <ArrowUpRight size={18} />
                </button>
                <a className="quiet-link" href="#services">
                  Наши услуги
                  <ArrowDown size={16} />
                </a>
              </div>
            </div>
            <TrafficFlow />
          </div>
        </section>
        <section id="services" className="chapter section-shell spread">
          <div data-reveal>
            <span className="kicker">02 / Направления</span>
            <h2>
              <span>Наши</span> <span>услуги.</span>
            </h2>
          </div>
          <div className="offerings" data-reveal>
            {services.map((item, i) => (
              <div key={item.id}>
                <h3>
                  <button
                    ref={(el) => {
                      serviceButtons.current[i] = el;
                    }}
                    onKeyDown={(e) => changeService(e, i)}
                    onClick={() =>
                      setActiveService(activeService === i ? -1 : i)
                    }
                    aria-expanded={activeService === i}
                    aria-controls={item.id}
                  >
                    <small>0{i + 1}</small>
                    {item.name}
                    <Plus strokeWidth={1.4} />
                  </button>
                </h3>
                <div id={item.id} aria-hidden={activeService !== i}>
                  <div>
                    <p>{item.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="approach" id="approach">
          <div className="chapter section-shell spread">
            <div data-reveal>
              <span className="kicker">03 / Сотрудничество</span>
              <h2>
                <span>Как мы</span> <span>работаем.</span>
              </h2>
              <p className="lead">
                Ещё до заключения договора и оплаты вы получите подробный план
                работы на ближайшие 1–2 месяца.
              </p>
            </div>
            <ol className="route">
              {steps.map((title, i) => (
                <li data-reveal key={title}>
                  <span>0{i + 1}</span>
                  {title}
                </li>
              ))}
            </ol>
          </div>
        </section>
        <Report />
        <section id="pricing" className="chapter section-shell">
          <div data-reveal>
            <span className="kicker">05 / Условия</span>
            <h2>
              <span>Стоимость</span> <span>сотрудничества.</span>
            </h2>
          </div>
          <div className="packages" data-reveal>
            <article>
              <h3>Основной пакет</h3>
              <strong>
                {rubles(agency.pricing.monthlyFee)} <small>/ месяц</small>
              </strong>
              <ul className="includes">
                {[
                  "Разработка стратегии продвижения",
                  "Ведение рекламных кампаний",
                  "Работа с инфлюенсерами",
                  "Аналитика и оптимизация",
                  "Ежемесячная презентация результатов",
                  "Проработка возможностей коллабораций",
                ].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p>
                Разработку и доработку сайта обсуждаем отдельно. Стоимость
                зависит от объёма работ.
              </p>
              <button
                className="button primary"
                onClick={() => choosePackage("Основной")}
              >
                Обсудить основной пакет <ArrowUpRight size={17} />
              </button>
            </article>
            <article>
              <h3>Стартовый пакет</h3>
              <strong>Индивидуально</strong>
              <ul className="includes">
                <li>Таргетированная реклама</li>
                <li>Реклама через инфлюенсеров</li>
              </ul>
              <p>
                Доступен только в первый месяц сотрудничества. Стоимость
                согласуем с вами до запуска.
              </p>
              <button
                className="button outline"
                onClick={() => choosePackage("Стартовый")}
              >
                Обсудить стартовый пакет <ArrowUpRight size={17} />
              </button>
            </article>
          </div>
          <BudgetModel
            apply={(adBudget) => {
              setBrief((prev) => ({ ...prev, adBudget }));
              setErrors({});
              choosePackage("Основной");
            }}
          />
          <aside className="terms" data-reveal>
            <p>
              {rubles(agency.pricing.monthlyFee)} — стоимость ежемесячных услуг
              агентства. Рекламный бюджет оплачивается отдельно и определяется
              исходя из ваших целей и финансовых возможностей.
            </p>
            <p>
              Любые инвестиции в рекламу связаны с определёнными рисками. Мы не
              гарантируем конкретное количество продаж или заявок. До заключения
              договора и оплаты вы получите подробный план работы на ближайшие
              1–2 месяца. Все ключевые решения и расходы согласовываются с вами
              заранее.
            </p>
          </aside>
        </section>
        <section id="contact" className="finale">
          <div className="section-shell chapter" data-reveal>
            <span className="kicker">06 / Контакты</span>
            <h2>
              <span>Давайте обсудим</span> <span>ваш бренд.</span>
            </h2>
            <p className="lead">
              Расскажите о своём проекте, целях и задачах. Мы предложим
              подходящий формат сотрудничества.
            </p>
            {contact ? (
              <a
                className="button"
                href={contact}
                target="_blank"
                rel="noopener noreferrer"
              >
                Написать в Telegram <ArrowUpRight size={20} />
              </a>
            ) : (
              <button className="button" onClick={openBrief}>
                Подготовить бриф <ArrowUpRight size={20} />
              </button>
            )}
          </div>
        </section>
      </main>
      <footer className="footer section-shell">
        <a href="#top" className="wordmark">
          {agency.name}
          <ArrowUpRight
            className="logo-symbol"
            size={22}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </a>
        <span>{agency.tagline}</span>
        <a href="#top" className="back-top">
          В начало
          <ArrowUpRight size={14} />
        </a>
        <span className="copyright">
          © {new Date().getFullYear()} {agency.name}
        </span>
      </footer>
      <dialog
        ref={menuRef}
        className="menu-dialog"
        aria-labelledby="menu-heading"
        onClose={() =>
          setActiveDialog((value) => (value === "menu" ? null : value))
        }
      >
        <div className="menu-dialog-top">
          <span id="menu-heading" className="wordmark">
            {agency.name}
          </span>
          <button
            aria-label="Закрыть меню"
            onClick={() => menuRef.current?.close()}
          >
            <X size={25} />
          </button>
        </div>
        <nav aria-label="Мобильная навигация">
          {agency.navigation.map((item) => (
            <a key={item.id} href={`#${item.id}`} onClick={navigate}>
              {item.label}
              <ArrowUpRight size={23} />
            </a>
          ))}
        </nav>
        <button className="button primary" onClick={openBrief}>
          Обсудить проект
          <ArrowUpRight size={18} />
        </button>
      </dialog>
      <dialog
        ref={briefRef}
        className="brief-dialog"
        aria-labelledby="brief-heading"
        onClose={() =>
          setActiveDialog((value) => (value === "brief" ? null : value))
        }
        onClick={(event) => {
          if (event.target === event.currentTarget) closeBrief();
        }}
      >
        <div className="brief-dialog-inner">
          <button
            className="dialog-close"
            aria-label="Закрыть бриф"
            onClick={closeBrief}
          >
            <X size={22} />
          </button>
          <span className="eyebrow">{agency.name} / ОБСУДИТЬ ПРОЕКТ</span>
          <h2 id="brief-heading" tabIndex={-1}>
            {output ? "Бриф готов." : "С чего начнём?"}
          </h2>
          {!output ? (
            <>
              <p className="brief-intro">
                {plan ? (
                  <button type="button" onClick={() => setPlan("")}>
                    {plan} пакет · Убрать выбор
                  </button>
                ) : (
                  "Несколько вводных, чтобы разговор был предметным."
                )}
              </p>
              <form onSubmit={submitBrief} noValidate>
                <label htmlFor="brief-name">
                  Как к вам обращаться
                  <input
                    id="brief-name"
                    name="name"
                    autoComplete="given-name"
                    maxLength={100}
                    value={brief.name}
                    onChange={(event) =>
                      updateBrief("name", event.target.value)
                    }
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "error-name" : undefined}
                    placeholder="Ваше имя"
                    required
                  />
                </label>
                {errors.name && (
                  <p id="error-name" className="field-error">
                    {errors.name}
                  </p>
                )}
                <label htmlFor="brief-business">
                  Компания или сайт
                  <input
                    id="brief-business"
                    name="business"
                    autoComplete="organization"
                    maxLength={250}
                    value={brief.business}
                    onChange={(event) =>
                      updateBrief("business", event.target.value)
                    }
                    aria-invalid={!!errors.business}
                    aria-describedby={
                      errors.business ? "error-business" : undefined
                    }
                    placeholder="Чем занимается бизнес"
                    required
                  />
                </label>
                {errors.business && (
                  <p id="error-business" className="field-error">
                    {errors.business}
                  </p>
                )}
                <label htmlFor="brief-task">
                  Какая задача стоит перед бизнесом?
                  <textarea
                    id="brief-task"
                    name="task"
                    rows={3}
                    maxLength={3000}
                    value={brief.task}
                    onChange={(event) =>
                      updateBrief("task", event.target.value)
                    }
                    aria-invalid={!!errors.task}
                    aria-describedby={errors.task ? "error-task" : undefined}
                    placeholder="Продукт, регион, цели и текущая реклама"
                    required
                  />
                </label>
                {errors.task && (
                  <p id="error-task" className="field-error">
                    {errors.task}
                  </p>
                )}
                <fieldset>
                  <legend>Интересующие направления</legend>
                  <div className="brief-channels">
                    {services.map((item) => (
                      <label key={item.id}>
                        <input
                          type="checkbox"
                          checked={brief.channels.includes(item.name)}
                          onChange={(event) =>
                            setBrief({
                              ...brief,
                              channels: event.target.checked
                                ? [...brief.channels, item.name]
                                : brief.channels.filter(
                                    (value) => value !== item.name,
                                  ),
                            })
                          }
                        />
                        <span>{item.name}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label htmlFor="brief-adBudget">
                  Рекламный бюджет, ₽ / месяц
                  <input
                    id="brief-adBudget"
                    name="adBudget"
                    type="number"
                    min={0}
                    step={1}
                    value={brief.adBudget ?? ""}
                    placeholder="Обсудить вместе"
                    onChange={(event) =>
                      updateBrief(
                        "adBudget",
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    aria-invalid={!!errors.adBudget}
                    aria-describedby={
                      errors.adBudget ? "error-adBudget" : undefined
                    }
                  />
                </label>
                {errors.adBudget && (
                  <p id="error-adBudget" className="field-error">
                    {errors.adBudget}
                  </p>
                )}
                <button className="button primary brief-submit" type="submit">
                  Подготовить бриф
                  <ArrowUpRight size={18} />
                </button>
                <p className="brief-privacy">
                  Ничего не отправляется автоматически. Вы сможете скопировать
                  или скачать бриф и сами передать его для обсуждения.
                </p>
              </form>
            </>
          ) : (
            <div className="brief-result">
              <p>Сохраните вводные или скопируйте их в сообщение.</p>
              <label htmlFor="brief-output" className="sr-only">
                Текст готового брифа
              </label>
              <textarea id="brief-output" readOnly value={output} rows={10} />
              <div className="brief-result-actions">
                <button className="button primary" onClick={copyBrief}>
                  <Copy size={16} />
                  Скопировать
                </button>
                <button className="button outline" onClick={downloadBrief}>
                  <Download size={16} />
                  Скачать .txt
                </button>
              </div>
              {contact && (
                <a
                  className="button telegram-button"
                  href={contact}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Открыть Telegram
                  <ArrowUpRight size={17} />
                </a>
              )}
              <p role="status" className="copy-status">
                {copyStatus && <Check size={15} />} {copyStatus}
              </p>
              <button
                className="edit-brief"
                onClick={() => {
                  setOutput("");
                  setCopyStatus("");
                }}
              >
                Изменить бриф
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
