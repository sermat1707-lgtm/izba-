import "./globals.css";
export const metadata = { title: "Иzба (IZBA) — бани на дровах и домики в Темиртау", description: "Русские бани, домики и беседки на берегу. Онлайн-бронирование." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;600&family=Yeseva+One&display=swap" /></head><body>{children}</body></html>;
}
