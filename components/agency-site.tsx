"use client";
import {
  useEffect,
  useCallback,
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
import {
  agency,
  services,
  tariffs,
  categories,
  otherCategory,
  platforms,
  together,
  type Platform,
  otherPlans,
} from "@/config/agency";
import {
  formatBrief,
  planLabel,
  expenseAllowed,
  type TrialPlatform,
  telegramUrl,
  validateBrief,
  type Brief,
  track,
  expenses,
  maxExpense,
} from "@/lib/brief";
import { TrafficFlow } from "./traffic-flow";
import { Report } from "./report";
import { Faq, Principles } from "./editorial";
import { Pricing } from "./commercial-sections";
import { Partnerships } from "./brand-scenes";
import { Targeting } from "./targeting";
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
    contact: "",
    category: "",
    comment: "",
    business: "",
    task: "",
    channels: [],
    adBudget: null,
  });
  const [errors, setErrors] = useState<ReturnType<typeof validateBrief>>({});
  const [output, setOutput] = useState(""),
    [copyStatus, setCopyStatus] = useState("");
  const [contact, setContact] = useState(telegramUrl(agency.telegram.username));
  const [enabled, setEnabled] = useState(false),
    [sending, setSending] = useState(false),
    [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  useEffect(() => {
    fetch("/api/leads", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        setEnabled(info?.enabled === true);
        if (info?.contact) setContact(telegramUrl(info.contact));
      })
      .catch(() => {});
  }, []);
  const pending = useRef(false);

  useEffect(() => {
    const magnetic = document.querySelectorAll<HTMLElement>(
      ".hero .primary,.finale .button",
    );
    const magnet = window.matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    function follow(event: PointerEvent) {
      if (!magnet.matches) return;
      const button = event.currentTarget as HTMLElement;
      const rect = button.getBoundingClientRect();
      button.style.setProperty(
        "--magx",
        ((event.clientX - rect.left) / rect.width - 0.5) * 9 + "px",
      );
      button.style.setProperty(
        "--magy",
        ((event.clientY - rect.top) / rect.height - 0.5) * 6 + "px",
      );
    }
    function clear(event: PointerEvent) {
      const button = event.currentTarget as HTMLElement;
      button.style.removeProperty("--magx");
      button.style.removeProperty("--magy");
    }
    magnetic.forEach((b) => {
      b.addEventListener("pointermove", follow);
      b.addEventListener("pointerleave", clear);
    });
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
      magnetic.forEach((b) => {
        b.removeEventListener("pointermove", follow);
        b.removeEventListener("pointerleave", clear);
      });
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", motionChanged);
      revealObserver.disconnect();
    };
  }, []);
  useEffect(() => {
    const viewport = window.visualViewport;
    function fit() {
      if (activeDialog === "brief" && viewport)
        briefRef.current?.style.setProperty("--usable", viewport.height + "px");
    }
    fit();
    viewport?.addEventListener("resize", fit);
    const previous = document.body.style.overflow;
    if (activeDialog) document.body.style.overflow = "hidden";
    return () => {
      viewport?.removeEventListener("resize", fit);
      document.body.style.overflow = previous;
    };
  }, [activeDialog]);
  useEffect(() => {
    if (!output) return;
    if (briefRef.current) briefRef.current.scrollTop = 0;
    document.getElementById("brief-heading")?.focus({ preventScroll: true });
  }, [output]);
  const openBrief = useCallback(() => {
    if (pending.current) return;
    if (sent) {
      setBrief({
        name: "",
        business: "",
        contact: "",
        category: "",
        task: "",
        channels: [],
        adBudget: null,
        comment: "",
      });
      setPlan("");
      setSent(false);
    }
    track("brief_open");
    setFailure("");
    setErrors({});
    setOutput("");
    menuRef.current?.close();
    setActiveDialog("brief");
    briefRef.current?.showModal();
    if (briefRef.current) briefRef.current.scrollTop = 0;
  }, [sent]);
  const openOtherCategory = useCallback(() => {
    openBrief();
    setBrief((b) => ({ ...b, category: otherCategory }));
    requestAnimationFrame(() =>
      document.querySelector<HTMLInputElement>("#brief-category")?.select(),
    );
  }, [openBrief]);
  const selectedTariff = tariffs.find((t) => t.name === plan);
  function selectPlan(
    value: string,
    allocation?: number[],
    platform?: Platform,
  ) {
    const trial = tariffs.find((t) => t.name === value)?.trial;
    setPlan(value);
    if (value) track("tariff_selected", value);
    setBrief((b) => ({
      ...b,
      channels: trial
        ? b.channels.filter((c) => !platforms.some((p) => p === c))
        : b.channels,
      platform: trial ? (platform ?? together) : undefined,
      allocation,
      adBudget: allocation
        ? allocation.reduce((x, y) => x + y, 0)
        : b.allocation
          ? null
          : b.adBudget,
    }));
  }
  function choosePackage(
    value: string,
    allocation?: number[],
    platform?: Platform,
  ) {
    openBrief();
    selectPlan(value, allocation, platform);
  }
  function changePlatform(platform: TrialPlatform) {
    setBrief((b) => {
      if (!b.allocation) return { ...b, platform };
      // A budget for one network must never be reassigned to the other.
      const allocation = b.allocation.map((n, i) =>
        expenseAllowed(i, true, platform) ? n : 0,
      );
      return {
        ...b,
        platform,
        adBudget: allocation.reduce((x, y) => x + y, 0),
        allocation: platform === together ? undefined : allocation,
      };
    });
  }
  function updateBrief<K extends keyof Brief>(key: K, value: Brief[K]) {
    setBrief((previous) => ({
      ...previous,
      [key]: value,
      allocation: key === "adBudget" ? undefined : previous.allocation,
    }));
    if (key in errors)
      setErrors((previous) => ({ ...previous, [key]: undefined }));
  }
  function closeBrief() {
    if (!pending.current) briefRef.current?.close();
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
  async function submitBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const draft =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
        "draft" || !enabled;
    const issues = validateBrief(brief);
    if (draft) delete issues.contact;
    setErrors(issues);
    setFailure("");
    setCopyStatus("");
    if (Object.keys(issues).length) {
      requestAnimationFrame(() =>
        document.getElementById("brief-" + Object.keys(issues)[0])?.focus(),
      );
      return;
    }
    const text = formatBrief(brief, plan);
    if (draft) {
      setOutput(text);
      return;
    }
    const companyUrl = new FormData(event.currentTarget).get("companyUrl");
    pending.current = true;
    setSending(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...brief, plan, companyUrl }),
        signal: AbortSignal.timeout(14000),
      });
      if (response.ok && (await response.json()).ok === true) {
        setSent(true);
        setOutput(text);
        track("lead_sent", plan);
      } else
        setFailure(
          response.status === 429
            ? "Слишком много попыток. Попробуйте через минуту."
            : response.status === 422
              ? "Проверьте контакт и данные брифа."
              : "Не удалось подтвердить отправку. Сохраните бриф или попробуйте позже.",
        );
    } catch {
      setFailure(
        "Нет подтверждения от сервера. Проверьте соединение или сохраните бриф.",
      );
    } finally {
      pending.current = false;
      setSending(false);
    }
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
    link.download = `${agency.name}-brief.txt`;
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
            <span className="eyebrow">01 / РЕКЛАМА ДЛЯ БРЕНДОВ</span>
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
                Разрабатываем стратегии продвижения, управляем рекламой,
                работаем с инфлюенсерами и создаём возможности для
                сотрудничества между брендами.
              </p>
              <div className="hero-actions">
                <button className="button primary" onClick={openBrief}>
                  Обсудить проект
                  <ArrowUpRight size={18} />
                </button>
                <a className="quiet-link" href="#pricing">
                  Изучить тарифы
                  <ArrowDown size={16} />
                </a>
              </div>
              <p className="hero-promise">
                Персональный план продвижения до заключения договора.
              </p>
            </div>
            <TrafficFlow onOtherCategory={openOtherCategory} />
          </div>
        </section>
        <section id="services" className="chapter section-shell spread">
          <div data-reveal>
            <span className="kicker">02 / Направления</span>
            <h2>
              <span>Наши</span> <span>услуги.</span>
            </h2>
            <Targeting service={activeService} select={setActiveService} />
          </div>
          <div className="offerings">
            {services.map((item, i) => (
              <div key={item.id} data-reveal>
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
        <Partnerships />
        <Principles />
        <Pricing
          choose={choosePackage}
          apply={(allocation, tariff, platform) =>
            choosePackage(tariff, allocation, platform)
          }
        />
        <Report />
        <Faq />
        <section id="contact" className="finale">
          <div className="section-shell chapter" data-reveal>
            <span className="kicker">08 / Контакты</span>
            <h2>
              <span>Давайте развивать</span> <span>ваш бренд.</span>
            </h2>
            <p className="lead">
              Расскажите о вашем бренде и задачах. Мы предложим подходящий
              формат сотрудничества.
            </p>
            <div className="contactActions">
              {contact ? (
                <a
                  className="button"
                  href={contact}
                  onClick={() => track("telegram_click")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Написать в Telegram <ArrowUpRight size={20} />
                </a>
              ) : null}
              <button className="button" onClick={openBrief}>
                {enabled ? "Оставить заявку" : "Подготовить бриф"}{" "}
                <ArrowUpRight size={20} />
              </button>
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
        <span>{agency.tagline} Россия</span>
        <a className="footerLink" href="#budget">
          Рассчитать бюджет
        </a>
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
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeSection === item.id ? "location" : undefined}
              onClick={navigate}
            >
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
        onCancel={(e) => {
          if (pending.current) e.preventDefault();
        }}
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
            {sent
              ? "Заявка отправлена."
              : output
                ? "Бриф готов."
                : "С чего начнём?"}
          </h2>
          {!output ? (
            <>
              <p className="brief-intro">
                {plan && (
                  <strong>
                    {selectedTariff ? "Тариф " : ""}
                    {planLabel(plan)}.{" "}
                  </strong>
                )}
                {enabled
                  ? "Для заявки нужны имя, бренд и контакт."
                  : "Онлайн-отправка пока недоступна. Бриф можно скопировать или скачать."}
              </p>
              <form onSubmit={submitBrief} noValidate aria-busy={sending}>
                <input
                  className="trap"
                  name="companyUrl"
                  type="text"
                  aria-hidden="true"
                  tabIndex={-1}
                  autoComplete="off"
                />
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
                  Бренд или сайт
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
                    placeholder="Название бренда или ссылка на сайт"
                    required
                  />
                </label>
                {errors.business && (
                  <p id="error-business" className="field-error">
                    {errors.business}
                  </p>
                )}
                <label htmlFor="brief-contact">
                  Telegram, телефон или email
                  <input
                    id="brief-contact"
                    autoComplete="email"
                    autoCapitalize="off"
                    maxLength={180}
                    placeholder="Контакт для обратной связи"
                    value={brief.contact}
                    onChange={(e) => updateBrief("contact", e.target.value)}
                    aria-invalid={!!errors.contact}
                    required={enabled}
                  />
                </label>
                {errors.contact && (
                  <p role="alert" className="field-error">
                    {errors.contact}
                  </p>
                )}
                <label>
                  Сфера деятельности
                  <input
                    id="brief-category"
                    list="brief-spheres"
                    placeholder="Выберите или укажите свою сферу"
                    maxLength={100}
                    value={brief.category}
                    onChange={(e) => updateBrief("category", e.target.value)}
                  />
                </label>
                <datalist id="brief-spheres">
                  {[...categories, "Услуги", otherCategory].map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                <label htmlFor="brief-task">
                  Какая задача стоит перед брендом?
                  <textarea
                    id="brief-task"
                    name="task"
                    rows={3}
                    maxLength={900}
                    value={brief.task}
                    onChange={(event) =>
                      updateBrief("task", event.target.value)
                    }
                    aria-invalid={!!errors.task}
                    aria-describedby={errors.task ? "error-task" : undefined}
                    placeholder="Что хотите продвигать и какого результата ждёте?"
                  />
                </label>
                {errors.task && (
                  <p id="error-task" className="field-error">
                    {errors.task}
                  </p>
                )}
                <label>
                  Тариф
                  <select
                    id="brief-plan"
                    value={plan || otherPlans[0]}
                    onChange={(e) => selectPlan(e.target.value)}
                  >
                    <option value={otherPlans[0]}>{otherPlans[0]}</option>
                    {tariffs.map((t) => (
                      <option key={t.name} value={t.name}>
                        {t.name} — {t.price.toLocaleString("ru-RU")} ₽
                      </option>
                    ))}
                    <option value={otherPlans[1]}>{otherPlans[1]}</option>
                  </select>
                </label>
                {selectedTariff?.trial && (
                  <label>
                    Рекламная площадка TRIAL
                    <select
                      id="brief-platform"
                      value={brief.platform ?? together}
                      onChange={(e) =>
                        changePlatform(e.target.value as TrialPlatform)
                      }
                    >
                      {[together, ...platforms].map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                )}
                <fieldset>
                  <legend>Интересующие направления</legend>
                  <div className="brief-channels">
                    {services
                      .filter(
                        (item) =>
                          !selectedTariff?.trial ||
                          !platforms.some((p) => p === item.name),
                      )
                      .map((item) => (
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
                    max={maxExpense * 4}
                    inputMode="numeric"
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
                {brief.allocation && (
                  <div className="splitInfo">
                    {brief.allocation.map(
                      (n, i) =>
                        expenseAllowed(
                          i,
                          !!selectedTariff?.trial,
                          brief.platform,
                        ) && (
                          <div key={i}>
                            {expenses[i]} · {n.toLocaleString("ru-RU")} ₽
                          </div>
                        ),
                    )}
                    {selectedTariff && (
                      <strong>
                        Всего за месяц ·{" "}
                        {(
                          selectedTariff.price + (brief.adBudget ?? 0)
                        ).toLocaleString("ru-RU")}{" "}
                        ₽
                      </strong>
                    )}
                    <small>
                      Изменение общей суммы или тарифа сбросит разбивку.{" "}
                      {selectedTariff?.trial &&
                        "При смене площадки её предыдущий бюджет исключается."}
                    </small>
                  </div>
                )}
                <label>
                  Дополнительный комментарий
                  <textarea
                    rows={2}
                    maxLength={800}
                    value={brief.comment}
                    onChange={(e) => updateBrief("comment", e.target.value)}
                    placeholder="Что ещё стоит учесть?"
                  />
                </label>
                {failure && (
                  <p className="field-error" role="alert">
                    {failure}
                  </p>
                )}
                {enabled && (
                  <>
                    <p className="brief-privacy">
                      При отправке данные брифа будут переданы агентству через
                      Telegram для связи с вами.
                    </p>
                    <button
                      type="submit"
                      className="button primary brief-submit"
                      disabled={sending}
                    >
                      {sending ? "Отправляем…" : "Отправить заявку"}{" "}
                      <ArrowUpRight size={18} />
                    </button>
                  </>
                )}
                <button
                  type="submit"
                  value="draft"
                  className={
                    enabled ? "edit-brief" : "button primary brief-submit"
                  }
                  disabled={sending}
                >
                  Подготовить бриф <Copy size={16} />
                </button>
              </form>
            </>
          ) : (
            <div className="brief-result">
              <p>
                {sent
                  ? "Telegram подтвердил доставку заявки в чат агентства."
                  : "Бриф не отправлен. Сохраните текст или скопируйте его в сообщение."}
              </p>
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
                  href={telegramUrl(contact, plan, brief.platform) ?? contact}
                  onClick={() => track("telegram_click", plan)}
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
                  setSent(false);
                  setOutput("");
                  setCopyStatus("");
                }}
              >
                {sent ? "Вернуться к данным" : "Изменить бриф"}
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
