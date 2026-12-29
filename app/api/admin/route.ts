import { DEFAULT_PRICES, Prices, clash } from "@/lib/data";
import { read, update } from "@/lib/store";
const allowed = (r: Request) => !!process.env.ADMIN_PASSWORD && decodeURIComponent(r.headers.get("x-password") ?? "") === process.env.ADMIN_PASSWORD;
const deny = () => Response.json({ error: "Неверный пароль или не задан ADMIN_PASSWORD" }, { status: 401 });
export async function GET(r: Request) { return allowed(r) ? Response.json(await read()) : deny(); }
export async function PATCH(r: Request) {
  if (!allowed(r)) return deny();
  const b = await r.json();
  let taken = false;
  await update((db) => {
    const x = db.bookings.find((i) => i.id === b.id);
    if (x?.status === "Отменена" && b.status !== "Отменена" && clash(x, db.bookings)) taken = true;
    else if (x && ["Новая", "Подтверждена", "Отменена"].includes(b.status)) x.status = b.status;
    if (b.prices) for (const k of Object.keys(DEFAULT_PRICES) as (keyof Prices)[]) { const n = Number(b.prices[k]); if (Number.isFinite(n) && n >= 0) db.prices[k] = Math.round(n); }
  });
  return taken ? Response.json({ error: "Это время уже занято другой бронью" }, { status: 409 }) : Response.json(await read());
}
