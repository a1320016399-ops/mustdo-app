import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Category, TaskInstance, TemplateItem } from '../data/types';
import {
  completeTask,
  getTasksForCategory,
  getTemplates,
  initializeData,
  refreshTasksForCategory,
} from '../data/storage';
import { formatToday } from '../utils/format';
import { HOME_TAB_OPTIONS, unitFor, type HomeTab } from '../utils/labels';
import { SegmentedControl } from '../components/SegmentedControl';
import { MultiMonthPanel } from '../components/MultiMonthPanel';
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
}

function toTemplateMap(templates: TemplateItem[]): Record<string, TemplateItem> {
  const map: Record<string, TemplateItem> = {};
  for (const template of templates) map[template.id] = template;
  return map;
}

export function HomePage({ onOpenTemplates }: HomePageProps) {
  const confirm = useConfirm();
  const [activeCategory, setActiveCategory] = useState<HomeTab>('weekly');
  const [allTasks, setAllTasks] = useState<TaskInstance[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [multiRefreshToken, setMultiRefreshToken] = useState(0);

  const today = formatToday();
  const isMulti = activeCategory === 'multi';
  const taskCategory: Category | null = isMulti ? null : activeCategory;

  const fetchData = useCallback(async (category: Category): Promise<LoadedData> => {
    await initializeData();
    const [tasks, nextTemplates] = await Promise.all([
      getTasksForCategory(category),
      getTemplates(),
    ]);
    return { tasks, templates: nextTemplates };
  }, []);

  useEffect(() => {
    if (activeCategory === 'multi') {
      setLoading(false);
      setLoadError(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    fetchData(activeCategory)
      .then((data) => {
        if (cancelled) return;
        setAllTasks(data.tasks);
        setTemplates(data.templates);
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
    () =>
      taskCategory
        ? templates.filter((template) => template.category === taskCategory).length
        : 0,
    [templates, taskCategory],
  );
  const categoryLabel =
    HOME_TAB_OPTIONS.find((option) => option.value === activeCategory)?.label ?? '';
  const unit = taskCategory ? unitFor(taskCategory) : '';

  const generateTasks = async () => {
    if (!taskCategory) return;
    const newTasks = await refreshTasksForCategory(taskCategory);
    const nextTemplates = await getTemplates();
    setAllTasks(newTasks);
    setTemplates(nextTemplates);
  };

  const handleRefresh = async () => {
    if (isMulti) {
      setMultiRefreshToken((token) => token + 1);
      return;
    }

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
    if (!taskCategory) return;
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
      getTasksForCategory(taskCategory),
      getTemplates(),
    ]);
    setAllTasks(nextTasks);
    setTemplates(nextTemplates);
  };

  if (taskCategory && loading) {
    return <LoadingState />;
  }

  if (taskCategory && loadError) {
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
  const persistHint =
    activeCategory === 'daily'
      ? '每日清单不会在次日自动清空；点右上角刷新才会重建。'
      : activeCategory === 'weekly'
        ? '每周清单不会在周一自动清空；点右上角刷新才会重建。'
        : activeCategory === 'monthly'
          ? '每月清单不会在月初自动清空；点右上角刷新才会重建。'
          : '';

  return (
    <div className="page">
      <div className="control-row">
        <SegmentedControl
          options={HOME_TAB_OPTIONS}
          value={activeCategory}
          onChange={setActiveCategory}
          ariaLabel="选择清单分类"
        />
        <button
          type="button"
          className="icon-button"
          onClick={() => void handleRefresh()}
          aria-label={isMulti ? '刷新多月列表' : '按模板刷新当前清单'}
          title={isMulti ? '刷新多月列表' : '刷新清单'}
        >
          <RefreshIcon size={20} />
        </button>
      </div>

      {isMulti ? (
        <MultiMonthPanel refreshToken={multiRefreshToken} />
      ) : (
        <>
          {hasGenerated ? (
            <section className={`progress-card ${allDone ? 'is-complete' : ''}`}>
              <div className="progress-head">
                <div>
                  <p className="eyebrow">当前清单 · {categoryLabel}</p>
                  <h2>{allDone ? '当前清单全部完成' : `还剩 ${remainingTasks.length} 项`}</h2>
                </div>
                <div
                  className="progress-count"
                  aria-label={`已完成 ${completedCount} 项，共 ${allTasks.length} 项`}
                >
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
                <p className="complete-hint">
                  点右上角刷新按钮，可按最新模板重新生成当前清单。
                </p>
              ) : persistHint ? (
                <p className="persist-hint">{persistHint}</p>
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
              onAction={
                categoryTemplateCount > 0 ? () => void handleEmptyGenerate() : onOpenTemplates
              }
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
        </>
      )}

      <p className="page-footnote">数据只保存在这台设备的浏览器中 · {today}</p>
    </div>
  );
}
