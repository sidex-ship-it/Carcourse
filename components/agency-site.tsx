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
  Minus,
  X,
  Menu,
  Check,
  Copy,
  Download,
} from "lucide-react";
import { agency, services } from "@/config/agency";
import {
  budgetRange,
  discountedFee,
  formatBrief,
  rubles,
  telegramUrl,
  validateBrief,
  type Brief,
} from "@/lib/brief";
import { TrafficFlow } from "./traffic-flow";
import { useMediaQuery } from "@/lib/use-media-query";
import {
  FAQSection,
  IntroductoryOffer,
  TransparencySection,
} from "./commercial-sections";
const principles = [
  [
    "Экономика до запуска",
    "Разбираемся в продукте, маржинальности и допустимой стоимости привлечения клиента.",
  ],
  [
    "Каналы под задачу",
    "Выбираем площадки по аудитории и спросу, а не по привычному набору инструментов.",
  ],
  [
    "Бюджет под контролем",
    "Отдельно фиксируем рекламные расходы и стоимость нашей работы.",
  ],
  [
    "Качество вместо объёма",
    "Смотрим на обращения и их ценность для бизнеса, а не только на клики.",
  ],
  [
    "Оптимизация как процесс",
    "Проверяем гипотезы и перераспределяем вложения по результатам.",
  ],
];
const steps = [
  [
    "Погружаемся",
    "Продукт, аудитория, география, экономика и текущий путь клиента.",
  ],
  [
    "Собираем стратегию",
    "Приоритетные каналы, рекламные гипотезы, бюджет и критерии оценки.",
  ],
  [
    "Запускаем и проверяем",
    "Настройка аналитики, первые кампании, креативы и интеграции.",
  ],
  [
    "Разбираем результат",
    "Сопоставляем расходы, обращения и данные о качестве заявок.",
  ],
  [
    "Улучшаем систему",
    "Корректируем аудитории и сообщения. Усиливаем работающие связки.",
  ],
];
export function AgencySite() {
  const [activeSection, setActiveSection] = useState("");
  const compact = useMediaQuery("(max-width: 700px)");
  const headerRef = useRef<HTMLElement>(null);
  const [activeService, setActiveService] = useState(0);
  const [adBudget, setAdBudget] = useState(agency.pricing.minimumAdBudget);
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
    adBudget: agency.pricing.minimumAdBudget,
  });
  const [errors, setErrors] = useState<ReturnType<typeof validateBrief>>({});
  const [output, setOutput] = useState(""),
    [copyStatus, setCopyStatus] = useState("");
  const total = budgetRange(adBudget),
    contact = telegramUrl(agency.telegram.username);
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
  function openBudgetBrief() {
    setBrief((value) => ({ ...value, adBudget }));
    setOutput("");
    setCopyStatus("");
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
    setOutput(formatBrief(brief));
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
  const service = services[activeService];
  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержанию
      </a>
      <a className="promo-strip" href="#offer">
        <span>{agency.promotion.strip}</span>
        <span className="promo-strip-action">
          Подробнее <ArrowUpRight size={15} aria-hidden="true" />
        </span>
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
            <span className="eyebrow">НЕЗАВИСИМОЕ МАРКЕТИНГОВОЕ АГЕНТСТВО</span>
            <span className="hero-region">
              Стратегия и трафик / {agency.geography}
            </span>
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <h1>
                <span className="hero-line">Привлекаем </span>
                <span className="hero-line">клиентов для </span>
                <span className="hero-line hero-line-muted">
                  вашего бизнеса.
                </span>
              </h1>
              <p className="hero-description">
                Разрабатываем рекламные стратегии, управляем трафиком и
                размещаем рекламу у блогеров. От первого контакта с аудиторией
                до анализа заявок.
              </p>
              <div className="hero-actions">
                <button className="button primary" onClick={openBrief}>
                  Обсудить проект
                  <ArrowUpRight size={18} />
                </button>
                <a className="quiet-link" href="#approach">
                  Наш подход
                  <ArrowDown size={16} />
                </a>
              </div>
              <a className="hero-offer-link" href="#offer">
                <span>−{agency.promotion.discountPercent}%</span>
                <span>На первый месяц сотрудничества</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
            <TrafficFlow
              activeService={activeService}
              onServiceChange={setActiveService}
            />
          </div>
          <div className="hero-foot">
            <span>Работаем со средним бизнесом</span>
            <span>
              Рекламный бюджет — от {rubles(agency.pricing.minimumAdBudget)}
            </span>
            <a href="#agency" aria-label="Перейти к разделу об агентстве">
              <ArrowDown size={18} />
            </a>
          </div>
        </section>
        <section className="about section-shell" id="agency">
          <div className="section-label" data-reveal>
            <span className="eyebrow">АГЕНТСТВО</span>
            <span className="small-note">
              Не больше рекламы.
              <br />
              Больше смысла в каждом вложении.
            </span>
          </div>
          <div className="about-main" data-reveal>
            <h2>
              Реклама должна
              <br />
              сходиться <span className="secondary-text">в экономике.</span>
            </h2>
            <p className="about-lead">
              Для собственников и руководителей, которым важно понимать, куда
              уходит бюджет и что он приносит бизнесу.
            </p>
            <div className="principles">
              {principles.map(([title, text]) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="services section-shell" id="services">
          <div className="section-heading" data-reveal>
            <span className="eyebrow">НАПРАВЛЕНИЯ РАБОТЫ</span>
            <h2>
              У каждого канала —<br />
              своя роль.
            </h2>
            <p>
              Объединяем инструменты вокруг задачи.
              <br />
              Подбираем сочетание под ваш бизнес.
            </p>
          </div>
          <div className="services-grid" data-reveal>
            <div
              className="service-tabs"
              role="tablist"
              aria-label="Рекламные направления"
              aria-orientation={compact ? "horizontal" : "vertical"}
            >
              {services.map((item, index) => (
                <button
                  key={item.id}
                  ref={(element) => {
                    serviceButtons.current[index] = element;
                  }}
                  id={`tab-${item.id}`}
                  role="tab"
                  type="button"
                  aria-selected={activeService === index}
                  aria-controls={`panel-${item.id}`}
                  tabIndex={activeService === index ? 0 : -1}
                  onClick={() => setActiveService(index)}
                  onKeyDown={(event) => changeService(event, index)}
                >
                  <span className="tab-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{item.name}</span>
                  <span className="tab-indicator">
                    {activeService === index ? (
                      <Minus size={19} />
                    ) : (
                      <Plus size={19} />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div
              className="service-panel"
              role="tabpanel"
              id={`panel-${service.id}`}
              aria-labelledby={`tab-${service.id}`}
              key={service.id}
              tabIndex={0}
            >
              <div className="service-panel-top">
                <span className="platform-mark">{service.mark}</span>
                <span className="eyebrow">{service.short}</span>
              </div>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <ul>
                {service.tasks.map((task) => (
                  <li key={task}>
                    <span />
                    {task}
                  </li>
                ))}
              </ul>
              <div
                className="service-path"
                aria-label={`${service.signal} — ${service.result}`}
              >
                <span>{service.signal}</span>
                <svg viewBox="0 0 100 24" aria-hidden="true">
                  <path d="M0 12H100" stroke="currentColor" />
                  <circle cx="50" cy="12" r="3" fill="currentColor" />
                </svg>
                <span>{service.result}</span>
              </div>
            </div>
          </div>
        </section>
        <section className="approach" id="approach">
          <div className="section-shell approach-inner">
            <div className="approach-intro" data-reveal>
              <span className="eyebrow">ПОДХОД</span>
              <h2>
                От гипотезы
                <br />
                до стоимости
                <br />
                <span>клиента.</span>
              </h2>
              <p>
                Рекламная стратегия, запуск, аналитика и оптимизация — один
                непрерывный процесс.
              </p>
              <div className="approach-note">
                <span className="thin-cross" aria-hidden="true" />
                Решения принимаем по данным,
                <br />а не по ощущениям.
              </div>
            </div>
            <ol className="process-list" data-reveal>
              {steps.map(([title, text], index) => (
                <li key={title}>
                  <span className="process-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <TransparencySection />
        <IntroductoryOffer onDiscuss={openBrief} />
        <section className="pricing section-shell" id="pricing">
          <div className="pricing-heading" data-reveal>
            <span className="eyebrow">СТОИМОСТЬ</span>
            <h2>
              Понятный бюджет.
              <br />
              <span className="secondary-text">Отдельно от обещаний.</span>
            </h2>
          </div>
          <div className="pricing-grid" data-reveal>
            <div className="agency-fee">
              <span className="price-label">
                Услуги агентства / первый месяц
              </span>
              <div className="fee-standard">
                <span>Обычная стоимость / месяц</span>
                <s>
                  {rubles(agency.pricing.monthlyFeeMin)} —{" "}
                  {rubles(agency.pricing.monthlyFeeMax)}
                </s>
              </div>
              <div className="fee-value">
                {discountedFee(agency.pricing.monthlyFeeMin) / 1000}
                <span>—</span>
                {discountedFee(agency.pricing.monthlyFeeMax) / 1000}
              </div>
              <div className="fee-unit">
                тыс. ₽{" "}
                <span className="fee-discount">
                  −{agency.promotion.discountPercent}% ·{" "}
                  {agency.promotion.audience.toLowerCase()}
                </span>
              </div>
              <p className="fee-renewal">
                Со второго месяца — {rubles(agency.pricing.monthlyFeeMin)} —{" "}
                {rubles(agency.pricing.monthlyFeeMax)} / месяц.
              </p>
              <p>
                Стоимость зависит от объёма задач, числа каналов и рекламного
                бюджета. Состав работ и условия фиксируем до запуска.
              </p>
              <div className="fee-includes">
                <span>Стратегия</span>
                <span>Управление кампаниями</span>
                <span>Аналитика и оптимизация</span>
              </div>
            </div>
            <div className="budget-planner">
              <h3>С чего планируете начать?</h3>
              <label htmlFor="ad-budget">
                Рекламный бюджет в месяц<strong>{rubles(adBudget)}</strong>
              </label>
              <input
                id="ad-budget"
                type="range"
                min={agency.pricing.minimumAdBudget}
                max={agency.pricing.maximumPlannerBudget}
                step={agency.pricing.budgetStep}
                value={adBudget}
                onChange={(event) => setAdBudget(Number(event.target.value))}
              />
              <div className="range-ends">
                <span>{rubles(agency.pricing.minimumAdBudget)}</span>
                <span>{rubles(agency.pricing.maximumPlannerBudget)}</span>
              </div>
              <div className="budget-total" aria-live="polite">
                <dl className="budget-breakdown">
                  <div>
                    <dt>Рекламный бюджет / без скидки</dt>
                    <dd>{rubles(total.adBudget)}</dd>
                  </div>
                  <div>
                    <dt>
                      Услуги / первый месяц, −{agency.promotion.discountPercent}
                      %
                    </dt>
                    <dd>
                      {rubles(total.firstMonth.feeMinimum)} —{" "}
                      {rubles(total.firstMonth.feeMaximum)}
                    </dd>
                  </div>
                </dl>
                <span>Итого / первый месяц</span>
                <strong>
                  {rubles(total.firstMonth.minimum)} —{" "}
                  {rubles(total.firstMonth.maximum)}
                </strong>
                <div className="budget-renewal">
                  <span>Со второго месяца / услуги</span>
                  <span>
                    {rubles(total.standardFee.minimum)} —{" "}
                    {rubles(total.standardFee.maximum)}
                  </span>
                  <span>Итого с рекламным бюджетом</span>
                  <b>
                    {rubles(total.minimum)} — {rubles(total.maximum)}
                  </b>
                </div>
              </div>
              <p>
                Рекламный бюджет оплачивается отдельно. Диапазон включает
                выбранный бюджет и стоимость услуг агентства; это ориентир, а не
                коммерческое предложение.
              </p>
              <button className="button outline" onClick={openBudgetBrief}>
                Обсудить объём работ
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
          <aside
            className="marketing-risk"
            aria-labelledby="risk-heading"
            data-reveal
          >
            <span className="eyebrow">ВАЖНО ПОНИМАТЬ</span>
            <div>
              <h3 id="risk-heading">{agency.marketingRisk.title}</h3>
              <p>{agency.marketingRisk.text}</p>
            </div>
          </aside>
        </section>
        <FAQSection />
        <section className="contact section-shell" id="contact">
          <div className="contact-top" data-reveal>
            <span className="eyebrow">КОНТАКТЫ</span>
            <span className="small-note">Начнём с вашей задачи.</span>
          </div>
          <div className="contact-grid" data-reveal>
            <h2>
              Есть задача?
              <br />
              <span className="secondary-text">Давайте обсудим.</span>
            </h2>
            <div className="contact-copy">
              <p>
                Расскажите о продукте, аудитории и планах. Вместе определим, с
                чего стоит начать.
              </p>
              <button className="button primary" onClick={openBrief}>
                Обсудить проект
                <ArrowUpRight size={18} />
              </button>
              <div className="contact-channel">
                <span>Telegram</span>
                {contact ? (
                  <a href={contact} target="_blank" rel="noopener noreferrer">
                    @{agency.telegram.username?.replace(/^@/, "")}
                    <ArrowUpRight size={15} />
                  </a>
                ) : (
                  <span className="contact-handle">
                    {agency.telegram.placeholder}
                  </span>
                )}
              </div>
            </div>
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
                Несколько вводных, чтобы разговор был предметным.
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
                    min={agency.pricing.minimumAdBudget}
                    step={1000}
                    value={brief.adBudget}
                    onChange={(event) =>
                      updateBrief("adBudget", Number(event.target.value))
                    }
                    aria-invalid={!!errors.adBudget}
                    aria-describedby={
                      errors.adBudget ? "error-adBudget" : undefined
                    }
                    required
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
