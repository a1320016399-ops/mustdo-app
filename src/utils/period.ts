import type { Category } from '../data/types';

/** 本地日期，格式 YYYY-MM-DD */
export function getTodayStr(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** 当前 ISO 周，如 2026-W52。周一为一周的开始。 */
export function getCurrentWeekStr(date: Date = new Date()): string {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber);

  const year = target.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const weekNumber = Math.ceil(
    ((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );

  return `${year}-W${String(weekNumber).padStart(2, '0')}`;
}

/** 当前月份，格式 YYYY-MM */
export function getCurrentMonthStr(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getPeriod(category: Category, date: Date = new Date()): string {
  switch (category) {
    case 'daily':
      return getTodayStr(date);
    case 'weekly':
      return getCurrentWeekStr(date);
    case 'monthly':
    case 'multi':
      return getCurrentMonthStr(date);
  }
}

/** 在当前月份基础上增加若干个月 */
export function calcNextMonth(currentMonth: string, frequencyMonths: number): string {
  const [year, month] = currentMonth.split('-').map(Number);
  const totalMonths = year * 12 + (month - 1) + frequencyMonths;
  const newYear = Math.floor(totalMonths / 12);
  const newMonth = (totalMonths % 12) + 1;
  return `${newYear}-${String(newMonth).padStart(2, '0')}`;
}

/** 生成足够唯一的本地 ID */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
