export type Category = 'daily' | 'weekly' | 'monthly' | 'multi';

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

/** 旧版“物资 / 多月更换”记录结构，仅用于迁移到多月模板 */
export interface LegacyMultiItem {
  id: string;
  name: string;
  frequencyMonths: number;
  /** 下次更换月份，格式 YYYY-MM */
  nextMonth: string;
  /** 上次更换月份，格式 YYYY-MM */
  lastReplaced?: string;
}
