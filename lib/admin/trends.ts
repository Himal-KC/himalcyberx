/** Counts of dates per week for the last `weeks` weeks (oldest first). */
export function weeklyCounts(dates: Array<string | null | undefined>, weeks = 12, now = new Date()): number[] {
  const week = 7 * 86_400_000;
  const end = now.getTime();
  const counts = new Array<number>(weeks).fill(0);
  for (const value of dates) {
    if (!value) continue;
    const time = Date.parse(value);
    if (Number.isNaN(time) || time > end) continue;
    const index = weeks - 1 - Math.floor((end - time) / week);
    if (index >= 0 && index < weeks) counts[index] += 1;
  }
  return counts;
}

/** Number of dates within the last `days` days. */
export function countSince(dates: Array<string | null | undefined>, days: number, now = new Date()): number {
  const since = now.getTime() - days * 86_400_000;
  return dates.filter((value) => value && Date.parse(value) >= since).length;
}

/** Average of non-null positive numbers, rounded; null when empty. */
export function averageScore(values: Array<number | null | undefined>): number | null {
  const valid = values.filter((value): value is number => typeof value === "number" && value > 0);
  return valid.length > 0 ? Math.round(valid.reduce((sum, value) => sum + value, 0) / valid.length) : null;
}
