import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export function Header() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Carcourse — главная">
        <span className="brand-icon">
          <i />
          <i />
          <i />
        </span>
        carcourse<span className="brand-dot">®</span>
      </Link>
      <nav aria-label="Основная навигация">
        <Link href="/program">Программа курса</Link>
        <Link href="/learn/piston-crank" className="nav-demo">
          Бесплатный урок <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <Link className="brand" href="/">
        carcourse<span className="brand-dot">®</span>
      </Link>
      <span>Понимать. Не просто водить.</span>
      <span>Учебная демонстрация · 2026</span>
    </footer>
  );
}
