import type { LegacyMultiItem, TemplateItem } from './types';

// 默认数据与原 Android 应用保持一致，首次打开时写入本机存储。

export const defaultWeeklyTemplates: TemplateItem[] = [
  { id: 'w_1', text: '搓澡', category: 'weekly', frequency: 4, completedCount: 0 },
  { id: 'w_2', text: '手指甲', category: 'weekly', frequency: 2, completedCount: 0 },
  { id: 'w_3', text: '大麦', category: 'weekly', completedCount: 0 },
  { id: 'w_4', text: '约课', category: 'weekly', completedCount: 0 },
  { id: 'w_5', text: '订餐', category: 'weekly', completedCount: 0 },
  { id: 'w_6', text: '药盒', category: 'weekly', completedCount: 0 },
  { id: 'w_7', text: '毛巾清洗', category: 'weekly', completedCount: 0 },
  { id: 'w_8', text: '牛奶酸奶面包', category: 'weekly', completedCount: 0 },
  { id: 'w_9', text: '买水', category: 'weekly', completedCount: 0 },
  { id: 'w_10', text: '小红书', category: 'weekly', completedCount: 0 },
];

export const defaultMonthlyTemplates: TemplateItem[] = [
  { id: 'm_11', text: '带回换洗衣物拖鞋', category: 'monthly', frequency: 3, completedCount: 0 },
  {
    id: 'm_12',
    text: '清扫（镜子洗手台/墙壁拉门/马桶外瓷砖马桶内）',
    category: 'monthly',
    frequency: 3,
    completedCount: 0,
  },
  { id: 'm_13', text: '提取公积金', category: 'monthly', frequency: 3, completedCount: 0 },
  { id: 'm_14', text: '通话', category: 'monthly', completedCount: 0 },
  { id: 'm_15', text: '修改密码（房间）', category: 'monthly', completedCount: 0 },
  { id: 'm_16', text: '脚指甲鼻毛采耳', category: 'monthly', completedCount: 0 },
  { id: 'm_17', text: '日历-生日节日体检', category: 'monthly', completedCount: 0 },
  { id: 'm_18', text: '扫地', category: 'monthly', completedCount: 0 },
  { id: 'm_19', text: '拖地', category: 'monthly', completedCount: 0 },
  { id: 'm_20', text: '下水道', category: 'monthly', completedCount: 0 },
  { id: 'm_21', text: '拖鞋（浴室、日常）清洗', category: 'monthly', completedCount: 0 },
  { id: 'm_22', text: '床单枕套被子清洗', category: 'monthly', completedCount: 0 },
  { id: 'm_23', text: '搓澡巾清洗', category: 'monthly', completedCount: 0 },
  { id: 'm_24', text: '泳裤泳帽清洗', category: 'monthly', completedCount: 0 },
  { id: 'm_25', text: '洗衣机自洁', category: 'monthly', completedCount: 0 },
  { id: 'm_26', text: '水费 话费', category: 'monthly', completedCount: 0 },
];

export const defaultDailyTemplates: TemplateItem[] = [];

export const defaultTemplates: TemplateItem[] = [
  ...defaultDailyTemplates,
  ...defaultWeeklyTemplates,
  ...defaultMonthlyTemplates,
];

// 按下次更换月份升序
export const defaultMultiItems: LegacyMultiItem[] = [
  { id: 's_1', name: '采耳勺', frequencyMonths: 3, nextMonth: '2026-08' },
  { id: 's_2', name: '眼镜布', frequencyMonths: 3, nextMonth: '2026-08' },
  { id: 's_3', name: '牙刷', frequencyMonths: 3, nextMonth: '2026-08' },
  { id: 's_4', name: '毛巾', frequencyMonths: 3, nextMonth: '2026-08' },
  { id: 's_5', name: '鼻毛头', frequencyMonths: 3, nextMonth: '2026-08' },
  { id: 's_6', name: '手胶', frequencyMonths: 3, nextMonth: '2026-08' },
  { id: 's_7', name: '胶皮手套', frequencyMonths: 3, nextMonth: '2026-08' },
  { id: 's_8', name: '插座', frequencyMonths: 12, nextMonth: '2026-09' },
  { id: 's_9', name: '靠枕', frequencyMonths: 6, nextMonth: '2026-09' },
  { id: 's_10', name: '牙具桶', frequencyMonths: 6, nextMonth: '2026-11' },
  { id: 's_11', name: '肝肾血尿肾彩超', frequencyMonths: 6, nextMonth: '2026-11' },
  { id: 's_12', name: '家用保温杯', frequencyMonths: 12, nextMonth: '2027-01' },
  { id: 's_13', name: '公司保温杯', frequencyMonths: 12, nextMonth: '2027-05' },
  { id: 's_14', name: '基金调整', frequencyMonths: 12, nextMonth: '2027-05' },
  { id: 's_15', name: '洗牙视力', frequencyMonths: 12, nextMonth: '2027-05' },
];
