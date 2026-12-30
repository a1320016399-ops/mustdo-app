import type { Category } from '../data/types';

export interface CategoryOption {
  value: Category;
  label: string;
  unit: string;
}

export const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: 'daily', label: '每日', unit: '天' },
  { value: 'weekly', label: '每周', unit: '周' },
  { value: 'monthly', label: '每月', unit: '月' },
  { value: 'multi', label: '多月', unit: '月' },
];

export const CATEGORY_UNIT: Record<Category, string> = {
  daily: '天',
  weekly: '周',
  monthly: '月',
  multi: '月',
};

export function unitFor(category: Category): string {
  return CATEGORY_UNIT[category];
}
