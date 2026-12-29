const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function formatToday(date: Date = new Date()): string {
  return `${date.getMonth() + 1}月${date.getDate()}日 · ${WEEKDAYS[date.getDay()]}`;
}

/** YYYY-MM -> 2026年8月 */
export function formatMonth(value?: string): string {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  return `${match[1]}年${Number(match[2])}月`;
}

export const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
