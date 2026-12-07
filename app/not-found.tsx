import Link from "next/link";
import { agency } from "@/config/agency";
export default function NotFound() {
  return (
    <main className="not-found section-shell">
      <Link className="wordmark" href="/">
        {agency.name}
      </Link>
      <span className="eyebrow">404 / СТРАНИЦА НЕ НАЙДЕНА</span>
      <h1>
        Здесь пока
        <br />
        ничего нет.
      </h1>
      <Link className="button primary" href="/">
        На главную
      </Link>
    </main>
  );
}
