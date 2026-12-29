import { promises as fs } from "fs";
import path from "path";
import { Booking, DEFAULT_PRICES, Prices } from "./data";
type DB = { bookings: Booking[]; prices: Prices };
const file = path.join(process.cwd(), "data", "db.json");
const g = globalThis as unknown as { db?: DB; queue?: Promise<unknown> };
export async function read(): Promise<DB> {
  if (!g.db) {
    try { g.db = JSON.parse(await fs.readFile(file, "utf8")) as DB; }
    catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") console.error("Не удалось прочитать data/db.json", e);
      if (e instanceof SyntaxError) throw e;
      g.db = { bookings: [], prices: { ...DEFAULT_PRICES } };
    }
  }
  return g.db;
}
export function update(fn: (db: DB) => void) {
  const job = (g.queue ?? Promise.resolve()).catch(() => {}).then(async () => {
    const db = await read();
    fn(db);
    try { await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file, JSON.stringify(db, null, 2)); }
    catch (e) { console.warn("Данные сохранены только в памяти", e); }
  });
  g.queue = job;
  return job;
}
