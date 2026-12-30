import type { Category, LegacyMultiItem, TaskInstance, TemplateItem } from './types';
import { defaultMultiItems, defaultTemplates } from './templates';
import { generateId, getPeriod } from '../utils/period';

const KEYS = {
  TEMPLATES: 'mustdo_templates',
  TASKS: 'mustdo_tasks',
  INITIALIZED: 'mustdo_initialized',
  /** 1.1.0 及以前的“物资”数据，保留不删除，供迁移使用 */
  LEGACY_SUPPLIES: 'mustdo_supplies',
  /** 1.2.0 的“多月更换”数据，保留不删除，供迁移使用 */
  LEGACY_MULTI_ITEMS: 'mustdo_multi_items',
  /** 旧物资/多月数据已转换为多月模板的标记 */
  MULTI_TEMPLATES_MIGRATED: 'mustdo_multi_templates_migrated',
} as const;

/** 所有清单都跨周期保留，只有手动刷新才切换。 */
function activePeriodKey(category: Category): string {
  return `mustdo_active_${category}`;
}

// Safari 无痕模式或存储空间受限时，localStorage 可能不可用。
// 此时退回内存存储，至少保证当前页面可以继续使用。
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  // 当前页面内以内存中的最新写入为准，避免 localStorage 写入失败时读到旧值。
  if (memory.has(key)) return memory.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // 已写入内存备用存储，不打断用户操作。
  }
}

function readList<T>(key: string): T[] {
  const raw = readRaw(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, value: T[]): void {
  writeRaw(key, JSON.stringify(value));
}

let initialization: Promise<void> | null = null;

/** 优先读取 1.2.0 的旧“多月”数据，其次读取 1.1.0 的“物资”数据 */
function readLegacyMultiItems(): LegacyMultiItem[] {
  for (const key of [KEYS.LEGACY_MULTI_ITEMS, KEYS.LEGACY_SUPPLIES]) {
    const raw = readRaw(key);
    if (raw == null) continue;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as LegacyMultiItem[];
    } catch {
      // 当前旧 key 无法解析时继续尝试下一个。
    }
  }
  return defaultMultiItems;
}

async function initializeDataInternal(): Promise<void> {
  const hadExistingData = Boolean(readRaw(KEYS.INITIALIZED));

  if (!hadExistingData) {
    // 不覆盖已经存在的用户数据，只补齐缺失的部分。
    if (readRaw(KEYS.TEMPLATES) == null) {
      writeRaw(KEYS.TEMPLATES, JSON.stringify(defaultTemplates));
    }
    writeRaw(KEYS.INITIALIZED, 'true');
  }

  // 1.3.0：旧“物资/多月更换”记录转换为“多月”模板。
  // 旧 mustdo_supplies / mustdo_multi_items 原样保留，不删除。
  if (readRaw(KEYS.MULTI_TEMPLATES_MIGRATED) !== '1') {
    const templates = readList<TemplateItem>(KEYS.TEMPLATES);
    const hasMultiTemplates = templates.some((template) => template.category === 'multi');

    let migratedTemplates: TemplateItem[] = [];
    if (!hasMultiTemplates) {
      migratedTemplates = readLegacyMultiItems().map((item) => ({
        id: `multi_${item.id}`,
        text: item.name,
        category: 'multi',
        frequency:
          Number.isFinite(item.frequencyMonths) && item.frequencyMonths > 0
            ? item.frequencyMonths
            : undefined,
        completedCount: 0,
      }));
      if (migratedTemplates.length > 0) {
        writeList(KEYS.TEMPLATES, [...templates, ...migratedTemplates]);
      }
    }

    // 已有旧数据的用户升级时，直接给多月生成第一份清单；
    // 全新安装的用户只得到模板，和每月一样需要点击“生成清单”。
    if (hadExistingData && !hasMultiTemplates) {
      const period = getPeriod('multi');
      const existingTasks = readList<TaskInstance>(KEYS.TASKS);
      const remaining = existingTasks.filter(
        (task) => !(task.category === 'multi' && task.period === period),
      );
      const migratedTasks: TaskInstance[] = migratedTemplates.map((template) => ({
        id: generateId(),
        templateId: template.id,
        text: template.text,
        category: 'multi',
        completed: false,
        period,
      }));
      writeList(KEYS.TASKS, [...remaining, ...migratedTasks]);
      writeRaw(activePeriodKey('multi'), period);
    }

    writeRaw(KEYS.MULTI_TEMPLATES_MIGRATED, '1');
  }
}

export function initializeData(): Promise<void> {
  if (!initialization) {
    initialization = initializeDataInternal().catch((error) => {
      initialization = null;
      throw error;
    });
  }
  return initialization;
}

// ========== 模板 ==========

export async function getTemplates(): Promise<TemplateItem[]> {
  return readList<TemplateItem>(KEYS.TEMPLATES);
}

export async function saveTemplates(templates: TemplateItem[]): Promise<void> {
  writeList(KEYS.TEMPLATES, templates);
}

export async function addTemplate(
  item: Omit<TemplateItem, 'id' | 'completedCount'>,
): Promise<TemplateItem> {
  const templates = await getTemplates();
  const newItem: TemplateItem = { ...item, id: generateId(), completedCount: 0 };
  templates.push(newItem);
  await saveTemplates(templates);
  return newItem;
}

export async function updateTemplate(
  id: string,
  updates: Partial<TemplateItem>,
): Promise<void> {
  const templates = await getTemplates();
  const index = templates.findIndex((template) => template.id === id);
  if (index < 0) return;
  templates[index] = { ...templates[index], ...updates };
  await saveTemplates(templates);
}

export async function deleteTemplate(id: string): Promise<void> {
  const templates = await getTemplates();
  await saveTemplates(templates.filter((template) => template.id !== id));
}

export async function resetTemplateCount(id: string): Promise<void> {
  await updateTemplate(id, { completedCount: 0 });
}

/** 在同一个周期分类内上移/下移模板 */
export async function moveTemplate(id: string, direction: 'up' | 'down'): Promise<void> {
  const templates = await getTemplates();
  const index = templates.findIndex((template) => template.id === id);
  if (index < 0) return;

  const item = templates[index];
  if (direction === 'up') {
    for (let i = index - 1; i >= 0; i -= 1) {
      if (templates[i].category === item.category) {
        templates.splice(index, 1);
        templates.splice(i, 0, item);
        break;
      }
    }
  } else {
    for (let i = index + 1; i < templates.length; i += 1) {
      if (templates[i].category === item.category) {
        templates.splice(index, 1);
        templates.splice(i, 0, item);
        break;
      }
    }
  }
  await saveTemplates(templates);
}

// ========== 任务实例 ==========

async function getAllTasks(): Promise<TaskInstance[]> {
  return readList<TaskInstance>(KEYS.TASKS);
}

async function saveTasks(tasks: TaskInstance[]): Promise<void> {
  writeList(KEYS.TASKS, tasks);
}

export async function getTasksForCategory(category: Category): Promise<TaskInstance[]> {
  const allTasks = await getAllTasks();
  const categoryTasks = allTasks.filter((task) => task.category === category);

  // 所有清单都使用最后一次手动刷新时记录的清单周期，
  // 因此跨越次日、周一或月初后仍然显示原来的任务和进度。
  const activePeriod = readRaw(activePeriodKey(category));
  if (activePeriod) {
    return categoryTasks.filter((task) => task.period === activePeriod);
  }

  // 旧版本数据没有 activePeriod 标记时，优先沿用当前周期；
  // 如果当前周期没有清单（例如刚跨过周期边界），则回退到最近生成的那一批。
  const currentPeriod = getPeriod(category);
  const currentTasks = categoryTasks.filter((task) => task.period === currentPeriod);
  if (currentTasks.length > 0) {
    writeRaw(activePeriodKey(category), currentPeriod);
    return currentTasks;
  }

  const latestPeriod = categoryTasks[categoryTasks.length - 1]?.period;
  if (latestPeriod) {
    writeRaw(activePeriodKey(category), latestPeriod);
    return categoryTasks.filter((task) => task.period === latestPeriod);
  }

  return [];
}

/** 清除当前周期的任务，并按最新模板重新生成；所有分类只由手动刷新切换。 */
export async function refreshTasksForCategory(category: Category): Promise<TaskInstance[]> {
  const period = getPeriod(category);
  const allTasks = await getAllTasks();
  const remaining = allTasks.filter(
    (task) => !(task.category === category && task.period === period),
  );

  const templates = await getTemplates();
  const newTasks: TaskInstance[] = templates
    .filter((template) => template.category === category)
    .map((template) => ({
      id: generateId(),
      templateId: template.id,
      text: template.text,
      category,
      completed: false,
      period,
    }));

  await saveTasks([...remaining, ...newTasks]);
  writeRaw(activePeriodKey(category), period);
  return newTasks;
}

/** 完成任务，并让对应模板的累计完成次数 +1 */
export async function completeTask(taskId: string): Promise<TaskInstance | null> {
  const allTasks = await getAllTasks();
  const index = allTasks.findIndex((task) => task.id === taskId);
  if (index < 0) return null;

  if (allTasks[index].completed) return allTasks[index];

  const task = { ...allTasks[index], completed: true };
  allTasks[index] = task;
  await saveTasks(allTasks);

  const templates = await getTemplates();
  const templateIndex = templates.findIndex((template) => template.id === task.templateId);
  if (templateIndex >= 0) {
    templates[templateIndex] = {
      ...templates[templateIndex],
      completedCount: (templates[templateIndex].completedCount || 0) + 1,
    };
    await saveTemplates(templates);
  }

  return task;
}


