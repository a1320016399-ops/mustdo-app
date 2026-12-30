import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { Category, TemplateItem } from '../data/types';
import {
  addTemplate,
  deleteTemplate,
  getTemplates,
  initializeData,
  moveTemplate,
  resetTemplateCount,
  updateTemplate,
} from '../data/storage';
import { CATEGORY_OPTIONS, unitFor } from '../utils/labels';
import { SegmentedControl } from '../components/SegmentedControl';
import { Sheet } from '../components/Sheet';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import {
  AlertIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  TemplateIcon,
  TrashIcon,
} from '../components/Icons';
import { useConfirm } from '../components/ConfirmProvider';

export function TemplatesPage() {
  const confirm = useConfirm();
  const [activeCategory, setActiveCategory] = useState<Category>('weekly');
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<TemplateItem | null>(null);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('');
  const [completedCount, setCompletedCount] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const unit = unitFor(activeCategory);
  const categoryLabel =
    CATEGORY_OPTIONS.find((option) => option.value === activeCategory)?.label ?? '';
  const isMulti = activeCategory === 'multi';
  const showCountField = frequency.trim() !== '';
  const emptyDescription = isMulti
    ? '添加一件需要隔几个月做一次的事。可以设置成每几个月一次，留空表示每次多月清单都会包含。'
    : `添加一件需要每${unit}坚持的事。频率可以留空，也可以设置成每几${unit}做一次。`;
  const frequencyPlaceholder = isMulti
    ? '例如 3，表示每 3 个月一次'
    : `例如 2，表示每 2 ${unit}一次`;
  const frequencyHelp = isMulti
    ? '留空表示每次多月清单都会包含；填数字表示每几个月做一次。'
    : `留空表示每${unit}都要做；填数字表示每几${unit}做一次。`;
  const blankFrequencyText = isMulti ? '每次多月清单都做' : `每${unit}必做`;

  const loadTemplates = useCallback(async (category: Category): Promise<TemplateItem[]> => {
    await initializeData();
    const all = await getTemplates();
    return all.filter((template) => template.category === category);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    loadTemplates(activeCategory)
      .then((items) => {
        if (cancelled) return;
        setTemplates(items);
        setLoading(false);
      })
      .catch((error: unknown) => {
        console.error('加载模板失败', error);
        if (cancelled) return;
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCategory, loadTemplates, retryCount]);

  const reload = useCallback(async () => {
    const items = await loadTemplates(activeCategory);
    setTemplates(items);
  }, [activeCategory, loadTemplates]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setFrequency('');
    setCompletedCount('');
    setFormError('');
    setSheetOpen(true);
  };

  const openEdit = (item: TemplateItem) => {
    setEditing(item);
    setName(item.text);
    setFrequency(item.frequency ? String(item.frequency) : '');
    setCompletedCount(item.frequency ? String(item.completedCount || 0) : '');
    setFormError('');
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setFormError('');
    setEditing(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const text = name.trim();
    if (!text) {
      setFormError('请输入项目名称。');
      return;
    }

    let parsedFrequency: number | undefined;
    if (frequency.trim()) {
      const value = Number(frequency.trim());
      if (!Number.isInteger(value) || value < 1 || value > 999) {
        setFormError('周期频率请输入 1 到 999 之间的整数。');
        return;
      }
      parsedFrequency = value;
    }

    let parsedCount = 0;
    if (parsedFrequency != null && completedCount.trim()) {
      const value = Number(completedCount.trim());
      if (!Number.isInteger(value) || value < 0 || value > 99999) {
        setFormError('已完成次数请输入 0 以上的整数。');
        return;
      }
      parsedCount = value;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await updateTemplate(editing.id, {
          text,
          frequency: parsedFrequency,
          completedCount: parsedCount,
        });
      } else {
        const created = await addTemplate({
          text,
          category: activeCategory,
          frequency: parsedFrequency,
        });
        if (parsedCount > 0) {
          await updateTemplate(created.id, { completedCount: parsedCount });
        }
      }
      setSheetOpen(false);
      setEditing(null);
      await reload();
    } catch (error) {
      console.error('保存模板失败', error);
      setFormError('保存失败，请稍后重试。');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing) return;
    const confirmed = await confirm({
      title: '删除模板',
      message: `确认删除「${editing.text}」？已生成的本期任务不受影响。`,
      confirmText: '删除',
      tone: 'danger',
    });
    if (!confirmed) return;

    await deleteTemplate(editing.id);
    setSheetOpen(false);
    setEditing(null);
    await reload();
  };

  const handleResetCount = async (item: TemplateItem) => {
    const confirmed = await confirm({
      title: '清零完成次数',
      message: `将「${item.text}」的累计完成次数清零？`,
      confirmText: '清零',
      tone: 'danger',
    });
    if (!confirmed) return;

    await resetTemplateCount(item.id);
    await reload();
  };

  const handleMove = async (id: string, direction: 'up' | 'down') => {
    await moveTemplate(id, direction);
    await reload();
  };

  const listDescription = useMemo(() => {
    if (loading || loadError) return '';
    return templates.length > 0
      ? `共 ${templates.length} 项 · 点名称编辑，左侧箭头排序`
      : '';
  }, [loading, loadError, templates.length]);

  if (loading) {
    return <LoadingState />;
  }

  if (loadError) {
    return (
      <div className="page">
        <EmptyState
          icon={<AlertIcon size={28} />}
          title="读取模板失败"
          description="请重试。如果正在使用无痕浏览，关闭后重新打开页面即可。"
          actionLabel="重试"
          onAction={() => setRetryCount((count) => count + 1)}
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="control-row">
        <SegmentedControl
          options={CATEGORY_OPTIONS}
          value={activeCategory}
          onChange={setActiveCategory}
          ariaLabel="选择模板周期"
        />
        <button
          type="button"
          className="icon-button primary"
          onClick={openAdd}
          aria-label="添加模板"
          title="添加模板"
        >
          <PlusIcon size={20} />
        </button>
      </div>

      {templates.length > 0 ? <p className="list-meta">{listDescription}</p> : null}

      {templates.length === 0 ? (
        <EmptyState
          icon={<TemplateIcon size={30} />}
          title={`还没有${categoryLabel}模板`}
          description={emptyDescription}
          actionLabel="添加模板"
          onAction={openAdd}
        />
      ) : (
        <div className="template-list">
          {templates.map((item, index) => {
            const freq = item.frequency;
            const count = item.completedCount || 0;
            return (
              <div key={item.id} className="template-card">
                <div className="sort-controls">
                  <button
                    type="button"
                    className="sort-button"
                    disabled={index === 0}
                    onClick={() => void handleMove(item.id, 'up')}
                    aria-label={`上移：${item.text}`}
                  >
                    <ChevronUpIcon size={18} />
                  </button>
                  <button
                    type="button"
                    className="sort-button"
                    disabled={index === templates.length - 1}
                    onClick={() => void handleMove(item.id, 'down')}
                    aria-label={`下移：${item.text}`}
                  >
                    <ChevronDownIcon size={18} />
                  </button>
                </div>

                <button
                  type="button"
                  className="template-main"
                  onClick={() => openEdit(item)}
                  aria-label={`编辑模板：${item.text}`}
                >
                  <span className="template-title">{item.text}</span>
                  <span className="template-sub">
                    {freq
                      ? `每${freq}${unit} · 已完成 ${count} 次`
                      : blankFrequencyText}
                  </span>
                </button>

                <div className="template-side">
                  {freq != null ? (
                    <span className="count-badge">
                      {count}/{freq}
                    </span>
                  ) : null}
                  {count > 0 ? (
                    <button
                      type="button"
                      className="reset-button"
                      onClick={() => void handleResetCount(item)}
                      aria-label={`清零完成次数：${item.text}`}
                    >
                      清零
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Sheet
        open={sheetOpen}
        title={editing ? '编辑模板' : '添加模板'}
        onClose={closeSheet}
      >
        <form className="form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="field">
            <label className="field-label" htmlFor="template-name">
              项目名称
            </label>
            <input
              id="template-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="例如：毛巾清洗"
              maxLength={80}
              autoComplete="off"
              enterKeyHint="done"
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="template-frequency">
              周期频率 <span className="field-optional">可选</span>
            </label>
            <input
              id="template-frequency"
              className="input"
              value={frequency}
              onChange={(event) => setFrequency(event.target.value)}
              placeholder={frequencyPlaceholder}
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              enterKeyHint="done"
            />
            <p className="field-help">{frequencyHelp}</p>
          </div>

          {showCountField ? (
            <div className="field">
              <label className="field-label" htmlFor="template-count">
                已完成次数
              </label>
              <input
                id="template-count"
                className="input"
                value={completedCount}
                onChange={(event) => setCompletedCount(event.target.value)}
                placeholder="0"
                inputMode="numeric"
                autoComplete="off"
                maxLength={5}
                enterKeyHint="done"
              />
              <p className="field-help">完成一次会自动加 1，也可以在这里手动调整。</p>
            </div>
          ) : null}

          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="form-actions">
            {editing ? (
              <button
                type="button"
                className="btn-text-danger"
                onClick={() => void handleDelete()}
              >
                <TrashIcon size={16} />
                删除模板
              </button>
            ) : null}
            <span className="form-actions-spacer" />
            <button type="button" className="btn btn-secondary" onClick={closeSheet}>
              取消
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? '保存中…' : '保存'}
            </button>
          </div>
        </form>
      </Sheet>
    </div>
  );
}
