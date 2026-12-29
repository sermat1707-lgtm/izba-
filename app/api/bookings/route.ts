import { randomUUID } from "crypto";
import { EXTRAS, ExtraId, Order, clash, message, problem, total } from "@/lib/data";
import { read, update } from "@/lib/store";
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  const extras: Order["extras"] = {};
  for (const k of Object.keys(EXTRAS) as ExtraId[]) extras[k] = Math.min(50, Math.max(0, Math.floor(Number(b.extras?.[k]) || 0)));
  const o: Order = { item: b.item, date: String(b.date), time: String(b.time), hours: Number(b.hours), guests: Number(b.guests), extras, name: String(b.name ?? "").trim().slice(0, 80), phone: String(b.phone ?? "").trim().slice(0, 30) };
  const error = problem(o) || (!o.name || o.phone.replace(/\D/g, "").length < 10 ? "Укажите имя и телефон" : "");
  if (error) return Response.json({ error }, { status: 400 });
  const sum = total(o, (await read()).prices);
  let taken = false;
  await update((db) => { if ((taken = clash(o, db.bookings))) return; db.bookings.unshift({ ...o, id: randomUUID(), total: sum, status: "Новая", created: new Date().toISOString() }); });
  if (taken) return Response.json({ error: "Это время уже забронировано. Выберите другое." }, { status: 409 });
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (token && chat) {
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: chat, text: message(o, sum) }), signal: AbortSignal.timeout(5000) });
      if (!r.ok) console.error("Telegram:", r.status);
    } catch { console.error("Telegram недоступен"); }
  }
  return Response.json({ total: sum });
}
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const { bookings } = await read();
  const busy = bookings.filter((b) => b.status !== "Отменена" && b.item === q.get("item") && b.date === q.get("date"));
  return Response.json(busy.map(({ date, time, hours }) => ({ date, time, hours })), { headers: { "cache-control": "no-store" } });
}
