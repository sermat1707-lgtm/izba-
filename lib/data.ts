export const PHONE = "+7 708 070-77-71";
export const ITEMS = {
  small: { name: "Малая баня на дровах", cap: 6, unit: "час", text: "Парная, комната отдыха, TV, полотенца и тапочки." },
  big: { name: "Большая баня на дровах", cap: 12, unit: "час", text: "Жаркая парная, караоке, музыкальная система, мангальная зона." },
  house: { name: "Домик из сруба с баней", cap: 0, unit: "сутки", text: "Панорамный вид, своя баня. Посуточно или почасово." },
  gazeboS: { name: "Малая беседка", cap: 6, unit: "бронь", text: "Тёплая, с мангалом и розетками." },
  gazeboM: { name: "Средняя беседка", cap: 8, unit: "бронь", text: "Тёплая, с мангалом и розетками." },
  gazeboL: { name: "Панорамная беседка", cap: 35, unit: "бронь", text: "Для компании от 16 до 35 человек, мангал и розетки." },
} as const;
export const EXTRAS = { oak: "Дубовый веник", birch: "Берёзовый веник", wood: "Вязанка дров", tube: "Прокат тюбинга", samovar: "Самовар на дровах" } as const;
export type ItemId = keyof typeof ITEMS;
export type ExtraId = keyof typeof EXTRAS;
export type Prices = Record<ItemId | ExtraId | "bigOver10", number>;
export const DEFAULT_PRICES: Prices = { small: 8000, big: 12000, bigOver10: 15000, house: 35000, gazeboS: 10000, gazeboM: 15000, gazeboL: 25000, oak: 1500, birch: 1200, wood: 2000, tube: 1500, samovar: 3000 };
export type Order = { item: ItemId; date: string; time: string; hours: number; guests: number; extras: Partial<Record<ExtraId, number>>; name: string; phone: string };
export type Status = "Новая" | "Подтверждена" | "Отменена";
export type Booking = Order & { id: string; total: number; status: Status; created: string };
export const money = (n: number) => n.toLocaleString("ru-RU") + " ₸";
export function total(o: Order, p: Prices) {
  const base = o.item === "small" ? p.small * o.hours : o.item === "big" ? (o.guests > 10 ? p.bigOver10 : p.big) * o.hours : p[o.item];
  return (Object.keys(EXTRAS) as ExtraId[]).reduce((s, k) => s + p[k] * (o.extras[k] ?? 0), base);
}
export function problem(o: Order): string {
  const it = ITEMS[o.item];
  if (!it) return "Выберите объект";
  if (!/^\d{4}-\d\d-\d\d$/.test(o.date)) return "Укажите дату";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.time) || o.time < "10:00") return "Выберите время начала (с 10:00)";
  if (!Number.isInteger(o.hours) || o.hours < 2 || o.hours > 12) return "От 2 до 12 часов";
  const [h, m] = o.time.split(":").map(Number);
  if (h + m / 60 + o.hours > 27) return "Мы работаем максимум до 03:00";
  if (!Number.isInteger(o.guests) || o.guests < 1 || (it.cap && o.guests > it.cap)) return `Гостей: от 1${it.cap ? " до " + it.cap : ""}`;
  return "";
}
export function message(o: Order, sum: number) {
  const ex = (Object.keys(EXTRAS) as ExtraId[]).filter((k) => o.extras[k]).map((k) => `${EXTRAS[k]} × ${o.extras[k]}`).join(", ");
  return `Бронь «Иzба»\n${ITEMS[o.item].name}\n${o.date} в ${o.time}, часов: ${o.hours}\nГостей: ${o.guests}\nДопы: ${ex || "нет"}\nИтого: ${money(sum)}\n${o.name} ${o.phone}`;
}

export type Slot = Pick<Order, "date" | "time" | "hours">;
const start = (s: Slot) => Date.parse(`${s.date}T${s.time}Z`) / 60000;
export const overlaps = (a: Slot, b: Slot) => start(a) < start(b) + b.hours * 60 && start(b) < start(a) + a.hours * 60;
export const clash = (o: Slot & { item: ItemId }, list: Booking[]) => list.some((b) => b.status !== "Отменена" && b.item === o.item && (o.item === "house" ? b.date === o.date : overlaps(o, b)));
