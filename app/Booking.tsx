"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { EXTRAS, ExtraId, ITEMS, ItemId, Order, Prices, message, money, problem, total, Slot, overlaps } from "@/lib/data";
export default function Booking({ prices }: { prices: Prices }) {
  const [o, setO] = useState<Order>({ item: "small", date: "", time: "", hours: 2, guests: 4, extras: {}, name: "", phone: "" });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<Order>) => { setO({ ...o, ...p }); setNote(""); };
  const sum = total(o, prices);
  const late = Number(o.time.slice(0, 2)) + Number(o.time.slice(3)) / 60 + o.hours > 24;
  const [busyList, setBusyList] = useState<{ key: string; list: Slot[] }>({ key: "", list: [] });
  const key = `item=${o.item}&date=${o.date}`;
  const load = useCallback(async () => {
    if (!o.date) return;
    try { const r = await fetch("/api/bookings?" + key, { cache: "no-store" }); if (r.ok) setBusyList({ key, list: await r.json() }); } catch {}
  }, [key, o.date]);
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [load]);
  const ready = busyList.key === key;
  const list = ready ? busyList.list : [];
  const blocked = (time: string, hours: number) => o.item === "house" ? list.length > 0 : list.some((b) => overlaps({ date: o.date, time, hours }, b));
  const conflict = !!o.time && blocked(o.time, o.hours);
  function whatsapp() {
    if (conflict) return setNote("Это время уже занято");
    const e = problem(o);
    if (e) return setNote(e);
    window.location.href = "https://wa.me/77080707771?text=" + encodeURIComponent(message(o, sum));
  }
  async function send(ev: FormEvent) {
    ev.preventDefault();
    setBusy(true);
    try {
      const r = await fetch("/api/bookings", { method: "POST", body: JSON.stringify(o) });
      const d = await r.json();
      setNote(r.ok ? `Заявка принята, ${money(d.total)}. Мы свяжемся с вами для подтверждения.` : d.error);
    } catch { setNote("Не удалось отправить. Напишите нам в WhatsApp."); }
    await load();
    setBusy(false);
  }
  return (
    <section id="book" className="card my-16 scroll-mt-20">
      <h2 className="mb-5 text-3xl">Бронирование</h2>
      <form onSubmit={send} className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">Объект<select value={o.item} onChange={(e) => set({ item: e.target.value as ItemId })}>{(Object.keys(ITEMS) as ItemId[]).map((k) => <option key={k} value={k}>{ITEMS[k].name}</option>)}</select></label>
        <label>Дата<input type="date" required value={o.date} onChange={(e) => set({ date: e.target.value })} /></label>
        <label>Часов (2–12)<input type="number" min={2} max={12} value={o.hours || ""} onChange={(e) => set({ hours: Number(e.target.value) })} /></label>
        <label>Гостей<input type="number" min={1} value={o.guests || ""} onChange={(e) => set({ guests: Number(e.target.value) })} /></label>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2">Время начала {!ready && <span className="opacity-70">(сначала выберите дату)</span>}</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {Array.from({ length: 14 }, (_, i) => `${i + 10}:00`).map((t) => { const taken = blocked(t, 1); const off = !ready || blocked(t, o.hours); return (
              <button type="button" key={t} disabled={off} aria-pressed={o.time === t} onClick={() => set({ time: t })} className={`slot ${taken ? "taken" : ""}`}>{t}<small>{taken ? "занято" : !ready ? "" : off ? "не влезает" : "свободно"}</small></button>); })}
          </div>
        </fieldset>
        {(Object.keys(EXTRAS) as ExtraId[]).map((k) => <label key={k}>{EXTRAS[k]}, {money(prices[k])}<input type="number" min={0} max={50} value={o.extras[k] ?? 0} onChange={(e) => set({ extras: { ...o.extras, [k]: Number(e.target.value) } })} /></label>)}
        <label>Ваше имя<input required value={o.name} onChange={(e) => set({ name: e.target.value })} /></label>
        <label>Телефон<input type="tel" required value={o.phone} onChange={(e) => set({ phone: e.target.value })} /></label>
        <div className="sm:col-span-2">
          <p className="text-2xl text-amber">Итого: {money(sum)}</p>
          {conflict && <p>Выбранное время пересекается с другой бронью.</p>}
          {late && <p>После 00:00 работаем только в праздничные дни.</p>}
          <div className="mt-3 flex flex-wrap gap-3"><button type="button" className="btn alt" onClick={whatsapp}>Отправить бронь в WhatsApp</button><button className="btn" disabled={busy || conflict}>Оставить заявку на сайте</button></div>
          <p role="status" className="mt-3">{note}</p>
        </div>
      </form>
    </section>
  );
}
