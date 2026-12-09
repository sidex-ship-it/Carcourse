import { ArrowUpRight, Plus } from "lucide-react";
import {
  agency,
  frequentlyAskedQuestions,
  transparency,
} from "@/config/agency";
import { discountedFee, rubles } from "@/lib/brief";

export function TransparencySection() {
  return (
    <section
      className="transparency"
      id="transparency"
      aria-labelledby="transparency-heading"
    >
      <div className="section-shell transparency-inner">
        <div className="commercial-heading" data-reveal>
          <span className="eyebrow">ПРОЗРАЧНОСТЬ И УПРАВЛЕНИЕ РИСКАМИ</span>
          <h2 id="transparency-heading">{transparency.title}</h2>
        </div>
        <div className="transparency-copy" data-reveal>
          {transparency.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <ol className="control-principles" data-reveal>
          {transparency.principles.map((item, index) => (
            <li key={item.title}>
              <span className="control-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <p className="control-statement" data-reveal>
          {transparency.statement}
        </p>
      </div>
    </section>
  );
}

export function IntroductoryOffer({ onDiscuss }: { onDiscuss: () => void }) {
  return (
    <section
      className="intro-offer section-shell"
      id="offer"
      aria-labelledby="offer-heading"
    >
      <div className="offer-topline" data-reveal>
        <span className="eyebrow">ПЕРВОЕ ЗНАКОМСТВО</span>
        <span className="small-note">{agency.promotion.audience}</span>
      </div>
      <div className="offer-grid">
        <div className="offer-figure" data-reveal aria-hidden="true">
          {["−", ...String(agency.promotion.discountPercent), "%"].map(
            (digit, index) => (
              <span
                className="offer-digit"
                key={index}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {digit}
              </span>
            ),
          )}
        </div>
        <div className="offer-copy" data-reveal>
          <h2 id="offer-heading">{agency.promotion.title}</h2>
          <p className="offer-subtitle">{agency.promotion.subtitle}</p>
          <ul className="offer-terms">
            {agency.promotion.terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
            <li>
              Минимальная стоимость услуг в первый месяц —{" "}
              <strong>
                {rubles(discountedFee(agency.pricing.monthlyFeeMin))}
              </strong>{" "}
              вместо <s>{rubles(agency.pricing.monthlyFeeMin)}</s>.
            </li>
          </ul>
          <button className="button primary" onClick={onDiscuss}>
            {agency.promotion.cta}
            <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

export function FAQSection() {
  return (
    <section
      className="faq section-shell"
      id="faq"
      aria-labelledby="faq-heading"
    >
      <div className="commercial-heading" data-reveal>
        <span className="eyebrow">ВОПРОСЫ И ОТВЕТЫ</span>
        <h2 id="faq-heading">
          Всё важное.
          <br />
          <span className="secondary-text">До начала работы.</span>
        </h2>
      </div>
      <div className="faq-list" data-reveal>
        {frequentlyAskedQuestions.map((item) => (
          <details className="faq-item" key={item.question}>
            <summary>
              <h3>{item.question}</h3>
              <Plus size={20} aria-hidden="true" />
            </summary>
            <div className="faq-answer">
              <p>{item.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
