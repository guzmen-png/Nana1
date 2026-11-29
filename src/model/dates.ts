export function formatISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseISODate(value);
  return formatISODate(date) === value;
}

export function inRange(day: string, start: string, end: string): boolean {
  return day >= start && day <= end;
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const date = new Date(year, month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function todayISO(now = new Date()): string {
  return formatISODate(now);
}

/** Media library timestamps are seconds. Values that are already milliseconds stay as-is. */
export function epochToISODate(value: number): string | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  const millis = value < 1e11 ? value * 1000 : value;
  const date = new Date(millis);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  if (year < 1970 || year > 2100) return null;
  return formatISODate(date);
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;

export function weekdayLabel(iso: string): string {
  return WEEKDAYS[parseISODate(iso).getDay()];
}

export function formatKoreanDate(iso: string): string {
  const date = parseISODate(iso);
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function formatKoreanDay(iso: string): string {
  return `${formatKoreanDate(iso)} ${weekdayLabel(iso)}요일`;
}

export function formatRange(start: string, end: string): string {
  const [startYear, startMonth, startDay] = start.split("-").map(Number);
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  if (startYear === endYear) {
    return `${startYear}년 ${startMonth}월 ${startDay}일 – ${endMonth}월 ${endDay}일`;
  }
  return `${formatKoreanDate(start)} – ${formatKoreanDate(end)}`;
}
