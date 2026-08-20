/**
 * 日付は時刻を持たない `YYYY-MM-DD` 形式の文字列で扱う。
 * 現在日は必ず呼び出し側から Date として渡すこと。この層でも Date を暗黙に生成しない。
 */
export type DateOnly = string;

export function toDateOnly(date: Date): DateOnly {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(base: DateOnly, days: number): DateOnly {
  const [year, month, day] = base.split('-').map(Number);
  return toDateOnly(new Date(year, month - 1, day + days));
}

/** to - from の日数。to のほうが過去なら負の値を返す。 */
export function diffInDays(from: DateOnly, to: DateOnly): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
}

/** 画面に日付を出すときは必ずこの関数を経由する。 */
export function formatDate(value: DateOnly): string {
  const [year, month, day] = value.split('-').map(Number);
  return `${year}年${month}月${day}日`;
}

/** UI 層で現在日を Date に変換する際に使う。 */
export function fromDateOnly(value: DateOnly): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}
