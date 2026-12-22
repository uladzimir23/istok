export interface CalendarCell {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function useCalendarGrid(viewMonth: Date, weekStartsOn: WeekStart = 1): CalendarCell[][] {
  const today = new Date();
  const first = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const firstWeekday = first.getDay();
  const offset = (firstWeekday - weekStartsOn + 7) % 7;

  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - offset);

  const rows: CalendarCell[][] = [];
  const current = new Date(gridStart);
  for (let row = 0; row < 6; row++) {
    const cells: CalendarCell[] = [];
    for (let col = 0; col < 7; col++) {
      const date = new Date(current);
      cells.push({
        date,
        isCurrentMonth: date.getMonth() === viewMonth.getMonth(),
        isToday: isSameDay(date, today),
      });
      current.setDate(current.getDate() + 1);
    }
    rows.push(cells);
  }
  return rows;
}
