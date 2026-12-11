/** SM-2 rút gọn. Grade: 1 = Quên, 3 = Khó, 4 = Nhớ, 5 = Dễ. */
export type Card = {ef: number; interval: number; reps: number; due: string};
export type Grade = 1 | 3 | 4 | 5;

export function localDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export const newCard = (): Card => ({ef: 2.5, interval: 0, reps: 0, due: localDate()});

function nextInterval(c: Card, g: Grade): number {
  if (g < 3) return 0;
  const reps = c.reps + 1;
  if (reps === 1) return 1;
  if (reps === 2) return g === 3 ? 2 : 3;
  const factor = g === 5 ? 1.3 : g === 3 ? 0.8 : 1;
  return Math.max(1, Math.round(c.interval * c.ef * factor));
}

export function review(c: Card, g: Grade): Card {
  if (g < 3) return {...c, reps: 0, interval: 0, due: localDate()};
  const interval = nextInterval(c, g);
  const ef = Math.max(1.3, c.ef + 0.1 - (5 - g) * (0.08 + (5 - g) * 0.02));
  return {ef, interval, reps: c.reps + 1, due: localDate(interval)};
}

export function intervalLabel(c: Card, g: Grade): string {
  const n = nextInterval(c, g);
  return n === 0 ? 'hôm nay' : `${n} ngày`;
}

export const isDue = (c: Card | undefined) => !c || c.due <= localDate();
