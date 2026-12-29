"use client";
import { useState } from "react";
import { Booking, EXTRAS, ITEMS, Prices, message } from "@/lib/data";
export default function Admin() {
  const [pw, setPw] = useState("");
  const [db, setDb] = useState<{ bookings: Booking[]; prices: Prices } | null>(null);
  const [note, setNote] = useState("");
  async function call(body?: object) {
    const r = await fetch("/api/admin", { method: body ? "PATCH" : "GET", headers: { "x-password": encodeURIComponent(pw) }, body: body && JSON.stringify(body), cache: "no-store" });
    const d = await r.json();
    if (r.ok) setDb(d);
    setNote(r.ok ? (body ? "Сохранено" : "") : d.error);
  }
  const label = (k: string) => k === "bigOver10" ? "Большая баня, 11–12 гостей" : { ...ITEMS, ...EXTRAS }[k as "small"] ;
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1 className="text-3xl">Админ-панель</h1>
      {!db ? <form onSubmit={(e) => { e.preventDefault(); call(); }} className="space-y-3"><input type="password" placeholder="Пароль" value={pw} onChange={(e) => setPw(e.target.value)} /><button className="btn">Войти</button></form> : <>
        <button className="btn alt" onClick={() => call()}>Обновить заявки</button>
        {!db.bookings.length && <p>Заявок пока нет.</p>}
        {db.bookings.map((b) => <div key={b.id} className="card"><p className="mb-3 whitespace-pre-line">{message(b, b.total)}</p><select value={b.status} onChange={(e) => call({ id: b.id, status: e.target.value })}><option>Новая</option><option>Подтверждена</option><option>Отменена</option></select></div>)}
        <h2 className="text-2xl">Цены, ₸</h2>
        <form key={JSON.stringify(db.prices)} className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); call({ prices: Object.fromEntries(new FormData(e.currentTarget)) }); }}>
          {Object.entries(db.prices).map(([k, v]) => { const l = label(k); return <label key={k}>{typeof l === "string" ? l : l.name}<input name={k} type="number" min={0} required defaultValue={v} /></label>; })}
          <button className="btn sm:col-span-2">Сохранить цены</button>
        </form>
      </>}
      <p role="status">{note}</p>
    </main>
  );
}
