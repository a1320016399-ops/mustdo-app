import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Category, SupplyItem, TaskInstance, TemplateItem } from '../data/types';
import {
  completeTask,
  confirmSupplyReplacement,
  getSupplies,
  getTasksForCategory,
  getTemplates,
  initializeData,
  refreshTasksForCategory,
} from '../data/storage';
import {
  calcNextMonth,
  getCurrentMonthStr,
} from '../utils/period';
import { formatMonth, formatToday } from '../utils/format';
import { CATEGORY_OPTIONS, unitFor } from '../utils/labels';
import { SegmentedControl } from '../components/SegmentedControl';
import { SupplyCard } from '../components/SupplyCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { AlertIcon, CheckIcon, ChecklistIcon, RefreshIcon } from '../components/Icons';
import { useConfirm } from '../components/ConfirmProvider';

interface HomePageProps {
  onOpenTemplates: () => void;
}

interface LoadedData {
  tasks: TaskInstance[];
  templates: TemplateItem[];
  supplies: SupplyItem[];
}

function toTemplateMap(templates: TemplateItem[]): Record<string, TemplateItem> {
  const map: Record<string, TemplateItem> = {};
  for (const template of templates) map[template.id] = template;
  return map;
}

export function HomePage({ onOpenTemplates }: HomePageProps) {
  const confirm = useConfirm();
  const [activeCategory, setActiveCategory] = useState<Category>('weekly');
  const [allTasks, setAllTasks] = useState<TaskInstance[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [supplies, setSupplies] = useState<SupplyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const currentMonth = getCurrentMonthStr();
  const today = formatToday();

  const fetchData = useCallback(async (category: Category): Promise<LoadedData> => {
    await initializeData();
    const [tasks, nextTemplates, nextSupplies] = await Promise.all([
      getTasksForCategory(category),
      getTemplates(),
      getSupplies(),
    ]);
    return { tasks, templates: nextTemplates, supplies: nextSupplies };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    fetchData(activeCategory)
      .then((data) => {
        if (cancelled) return;
        setAllTasks(data.tasks);
        setTemplates(data.templates);
        setSupplies(data.supplies);
        setLoading(false);
      })
      .catch((error: unknown) => {
        console.error('加载必做清单失败', error);
        if (cancelled) return;
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCategory, fetchData, retryCount]);

  const templateMap = useMemo(() => toTemplateMap(templates), [templates]);
  const remainingTasks = useMemo(
    () => allTasks.filter((task) => !task.completed),
    [allTasks],
  );
  const completedCount = allTasks.length - remainingTasks.length;
  const hasGenerated = allTasks.length > 0;
  const categoryTemplateCount = useMemo(
    () => templates.filter((template) => template.category === activeCategory).length,
    [templates, activeCategory],
  );
  const categoryLabel =
    CATEGORY_OPTIONS.find((option) => option.value === activeCategory)?.label ?? '';
  const unit = unitFor(activeCategory);

  const dueSupplies = useMemo(
    () =>
      supplies
        .filter((supply) => supply.nextMonth <= currentMonth)
        .sort((a, b) => a.nextMonth.localeCompare(b.nextMonth)),
    [supplies, currentMonth],
  );

  const generateTasks = async () => {
    const newTasks = await refreshTasksForCategory(activeCategory);
    const nextTemplates = await getTemplates();
    setAllTasks(newTasks);
    setTemplates(nextTemplates);
  };

  const handleRefresh = async () => {
    if (hasGenerated) {
      const confirmed = await confirm({
        title: '刷新清单',
        message: '将清除当前清单的所有任务进度，并按最新模板重新生成，确认继续？',
        confirmText: '清除并刷新',
        tone: 'danger',
      });
      if (!confirmed) return;
    }
    await generateTasks();
  };

  const handleEmptyGenerate = async () => {
    await generateTasks();
  };

  const handleComplete = async (taskId: string) => {
    const task = allTasks.find((item) => item.id === taskId);
    if (!task) return;

    const confirmed = await confirm({
      title: '完成任务',
      message: `确认完成「${task.text}」？`,
      confirmText: '完成',
    });
    if (!confirmed) return;

    await completeTask(taskId);
    const [nextTasks, nextTemplates] = await Promise.all([
      getTasksForCategory(activeCategory),
      getTemplates(),
    ]);
    setAllTasks(nextTasks);
    setTemplates(nextTemplates);
  };

  const handleSupplyConfirm = async (id: string) => {
    const supply = supplies.find((item) => item.id === id);
    if (!supply) return;

    const nextMonth = calcNextMonth(currentMonth, supply.frequencyMonths);
    const confirmed = await confirm({
      title: '确认更换',
      message: `确认已更换「${supply.name}」？\n下次更换时间将更新为 ${formatMonth(nextMonth)}。`,
      confirmText: '已更换',
    });
    if (!confirmed) return;

    const updated = await confirmSupplyReplacement(id);
    setSupplies(updated);
  };

  if (loading) {
    return <LoadingState />;
  }

  if (loadError) {
    return (
      <div className="page">
        <EmptyState
          icon={<AlertIcon size={28} />}
          title="读取数据失败"
          description="请重试。如果正在使用无痕浏览，关闭后重新打开页面即可。"
          actionLabel="重试"
          onAction={() => setRetryCount((count) => count + 1)}
        />
      </div>
    );
  }

  const progressPercent =
    allTasks.length === 0 ? 0 : Math.round((completedCount / allTasks.length) * 100);
  const allDone = hasGenerated && remainingTasks.length === 0;

  return (
    <div className="page">
      <div className="control-row">
        <SegmentedControl
          options={CATEGORY_OPTIONS}
          value={activeCategory}
          onChange={setActiveCategory}
          ariaLabel="选择清单周期"
        />
        <button
          type="button"
          className="icon-button"
          onClick={() => void handleRefresh()}
          aria-label="按模板刷新当前清单"
          title="刷新清单"
        >
          <RefreshIcon size={20} />
        </button>
      </div>

      {hasGenerated ? (
        <section className={`progress-card ${allDone ? 'is-complete' : ''}`}>
          <div className="progress-head">
            <div>
              <p className="eyebrow">当前清单 · {categoryLabel}</p>
              <h2>{allDone ? '当前清单全部完成' : `还剩 ${remainingTasks.length} 项`}</h2>
            </div>
            <div className="progress-count" aria-label={`已完成 ${completedCount} 项，共 ${allTasks.length} 项`}>
              <strong>{completedCount}</strong>
              <span>/{allTasks.length} 已完成</span>
            </div>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={allTasks.length}
            aria-valuenow={completedCount}
            aria-label="当前清单完成进度"
          >
            <span className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          {allDone ? (
            <p className="complete-hint">点右上角刷新按钮，可按最新模板重新生成当前清单。</p>
          ) : activeCategory === 'weekly' || activeCategory === 'monthly' ? (
            <p className="persist-hint">
              {activeCategory === 'weekly'
                ? '每周清单不会在周一自动清空；点右上角刷新才会重建。'
                : '每月清单不会在月初自动清空；点右上角刷新才会重建。'}
            </p>
          ) : null}
        </section>
      ) : null}

      {!hasGenerated ? (
        <EmptyState
          icon={<ChecklistIcon size={30} />}
          title="当前还没有清单"
          description={
            categoryTemplateCount > 0
              ? '按当前模板生成清单，做完一项就勾选一项。'
              : `还没有${categoryLabel}模板，先添加要长期坚持的事项吧。`
          }
          actionLabel={categoryTemplateCount > 0 ? '生成清单' : '去添加模板'}
          onAction={categoryTemplateCount > 0 ? () => void handleEmptyGenerate() : onOpenTemplates}
        />
      ) : remainingTasks.length > 0 ? (
        <div className="task-list">
          {remainingTasks.map((task) => {
            const template = templateMap[task.templateId];
            const badge =
              template?.frequency != null
                ? `${template.completedCount || 0}/${template.frequency}${unit}`
                : undefined;

            return (
              <button
                key={task.id}
                type="button"
                className="task-card"
                onClick={() => void handleComplete(task.id)}
                aria-label={`完成任务：${task.text}`}
              >
                <span className="task-check" aria-hidden="true">
                  <CheckIcon size={15} strokeWidth={2.8} />
                </span>
                <span className="task-text">{task.text}</span>
                {badge ? <span className="task-badge">{badge}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {dueSupplies.length > 0 ? (
        <section className="due-section">
          <div className="section-title-row">
            <h2>待更换物资</h2>
            <span className="section-count">{dueSupplies.length} 项</span>
          </div>
          <div className="card-list">
            {dueSupplies.map((supply) => (
              <SupplyCard
                key={supply.id}
                item={supply}
                currentMonth={currentMonth}
                onConfirm={(id) => void handleSupplyConfirm(id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      <p className="page-footnote">数据只保存在这台设备的浏览器中 · {today}</p>
    </div>
  );
}
