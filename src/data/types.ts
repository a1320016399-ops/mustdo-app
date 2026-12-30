export type Category = 'daily' | 'weekly' | 'monthly';

export interface TemplateItem {
  id: string;
  text: string;
  category: Category;
  /** 每 X 个周期做一次；为空表示每个周期都要做 */
  frequency?: number;
  /** 累计完成次数 */
  completedCount: number;
}

export interface TaskInstance {
  id: string;
  templateId: string;
  text: string;
  category: Category;
  completed: boolean;
  /** 2026-12-28 / 2026-W52 / 2026-12 */
  period: string;
}

/** 多月更换事项：由原“物资”模块迁移而来 */
export interface MultiItem {
  id: string;
  name: string;
  frequencyMonths: number;
  /** 下次更换月份，格式 YYYY-MM */
  nextMonth: string;
  /** 上次更换月份，格式 YYYY-MM */
  lastReplaced?: string;
}
