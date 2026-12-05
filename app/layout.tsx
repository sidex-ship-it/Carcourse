import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Carcourse — Как устроен автомобиль",
    template: "%s · Carcourse",
  },
  description:
    "Поймите устройство автомобиля с помощью интерактивной 3D-модели. Бесплатный урок: как поршень вращает коленвал.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
