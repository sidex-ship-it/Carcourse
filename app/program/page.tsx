import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { Header, Footer } from "@/components/header";
import { modules } from "@/lib/content";
import { ContinueLink } from "@/components/continue-link";
export const metadata = { title: "Программа курса" };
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
            <span className="eyebrow">КАРТА ВАШЕГО ПОНИМАНИЯ</span>
            <h1>
              Автомобиль.
              <br />
              От целого к деталям<span className="red">.</span>
            </h1>
          </div>
          <p>
            15 модулей в плане.
            <br />
            Один урок уже можно пройти.
            <br />
            <span className="muted">Остальные материалы готовятся.</span>
          </p>
        </div>
        <div className="module-list">
          {modules.map(([name, count], i) => (
            <article
              key={name}
              className={`module-row ${i === 3 ? "available" : ""}`}
            >
              <span className="module-index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="module-info">
                <h2>{name}</h2>
                <span className="muted">В плане: {count} уроков</span>
                {i === 3 && (
                  <div className="available-lesson">
                    <Link href="/learn/piston-crank">
                      4.1 Как поршень вращает коленвал{" "}
                      <ArrowUpRight size={16} />
                    </Link>
                    <span>Бесплатный демонстрационный урок</span>
                  </div>
                )}
              </div>
              <span className="module-status">
                {i === 3 ? (
                  <span className="red">Открыт демоурок</span>
                ) : (
                  <>
                    <LockKeyhole size={13} /> В разработке
                  </>
                )}
              </span>
            </article>
          ))}
        </div>
        <div className="program-cta">
          <h2>Начните с одного движения.</h2>
          <ContinueLink />
        </div>
      </main>
      <Footer />
    </>
  );
}
