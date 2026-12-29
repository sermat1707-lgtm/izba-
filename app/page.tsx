import { ITEMS, ItemId, PHONE, money } from "@/lib/data";
import { read } from "@/lib/store";
import Booking from "./Booking";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { prices } = await read();
  return (
    <main className="mx-auto max-w-5xl px-4">
      <header className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-3 border-b border-line bg-bg/95 px-4 py-3">
        <b className="font-head text-3xl text-amber">Иzба</b>
        <a className="hidden sm:block" href="tel:+77080707771">{PHONE}</a>
        <a className="btn" href="#book">Забронировать</a>
      </header>
      <section className="hero my-4 flex items-center justify-between gap-8 rounded-3xl px-6 py-16 md:px-12 md:py-24">
        <div>
          <h1 className="max-w-xl text-4xl leading-tight md:text-6xl">Жаркая баня на дровах и уютный отдых на природе в Темиртау</h1>
          <p className="mt-5 text-lg">Берег, Мичурина, 102. Ежедневно с 10:00 до 00:00.</p>
          <div className="mt-8 flex flex-wrap gap-3"><a className="btn" href="#book">Рассчитать и забронировать</a><a className="btn alt" href="#prices">Посмотреть тарифы</a></div>
        </div>
        <div className="window hidden shrink-0 lg:grid" aria-hidden><i /><i /><i /><i /></div>
      </section>
      <h2 id="prices" className="mt-20 mb-6 scroll-mt-20 text-4xl">Бани, домик и беседки</h2>
      <div className="grid gap-5 md:grid-cols-6">
        {(Object.keys(ITEMS) as ItemId[]).map((id, n) => { const i = ITEMS[id]; return (
          <article key={id} className={`card flex flex-col ${n < 3 ? "md:col-span-6 lg:col-span-2" : "md:col-span-2"}`}>
            <h3 className="text-2xl">{i.name}</h3>
            <p className="my-3 opacity-80">{i.text} {i.cap ? `До ${i.cap} человек.` : "Вместимость уточняйте."}</p>
            <p className="price">{id === "house" ? "от " : ""}{money(prices[id])}{id === "big" ? ` – ${money(prices.bigOver10)}` : ""} <span className="font-sans text-sm text-ink/70">за {i.unit === "бронь" ? "бронь" : i.unit}</span></p>
          </article>); })}
      </div>
      <h2 className="mt-16 mb-4 text-3xl">Развлечения зимой и летом</h2>
      <ul className="list-disc space-y-1 pl-5"><li>Ледяная горка и прокат тюбингов</li><li>Квадроциклы и снегоходы</li><li>Детская игровая избушка и площадка</li></ul>
      <Booking prices={prices} />
      <footer className="space-y-1 border-t border-line py-8">
        <p>г. Темиртау, ул. Мичурина, 102, береговая зона</p>
        <p>Бани и домики с 10:00 до 00:00, в праздники до 03:00</p>
        <p><a className="text-amber" href="https://instagram.com/izba_temirtau">Instagram @izba_temirtau</a></p>
      </footer>
    </main>
  );
}
