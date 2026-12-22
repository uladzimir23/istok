function parseHM(hm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hm);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function fmtHM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function useTimeSlots(step = 15, min?: string, max?: string): string[] {
  let actualStep = step;
  if (!Number.isFinite(step) || step <= 0) actualStep = 15;
  if (actualStep > 60) return ['00:00'];

  const minM = min ? (parseHM(min) ?? 0) : 0;
  const maxM = max ? (parseHM(max) ?? 24 * 60 - 1) : 24 * 60 - 1;
  if (minM >= maxM) return [];

  const slots: string[] = [];
  for (let t = minM; t <= maxM; t += actualStep) slots.push(fmtHM(t));
  return slots;
}
