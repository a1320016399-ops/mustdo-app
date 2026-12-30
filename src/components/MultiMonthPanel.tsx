import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { MultiItem } from '../data/types';
import {
  addMultiItem,
  confirmMultiReplacement,
  deleteMultiItem,
  getMultiItems,
  initializeData,
  updateMultiItem,
} from '../data/storage';
import { calcNextMonth, getCurrentMonthStr } from '../utils/period';
import { formatMonth, MONTH_PATTERN } from '../utils/format';
import { Sheet } from './Sheet';
import { MultiItemCard } from './MultiItemCard';
import { EmptyState } from './EmptyState';
import { AlertIcon, PlusIcon, SupplyIcon } from './Icons';
import { useConfirm } from './ConfirmProvider';

function sortItems(items: MultiItem[], currentMonth: string): MultiItem[] {
  return [...items].sort((a, b) => {
    const aDue = a.nextMonth <= currentMonth;
    const bDue = b.nextMonth <= currentMonth;
    if (aDue !== bDue) return aDue ? -1 : 1;
    return a.nextMonth.localeCompare(b.nextMonth);
  });
}

interface MultiMonthPanelProps {
  refreshToken: number;
}

export function MultiMonthPanel({ refreshToken }: MultiMonthPanelProps) {
  const confirm = useConfirm();
  const currentMonth = getCurrentMonthStr();
  const [items, setItems] = useState<MultiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<MultiItem | null>(null);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('12');
  const [nextMonth, setNextMonth] = useState(currentMonth);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async (): Promise<MultiItem[]> => {
    await initializeData();
    return getMultiItems();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    loadItems()
      .then((loaded) => {
        if (cancelled) return;
        setItems(sortItems(loaded, currentMonth));
        setLoading(false);
      })
      .catch((error: unknown) => {
        console.error('加载多月事项失败', error);
        if (cancelled) return;
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadItems, currentMonth, retryCount, refreshToken]);

  const reload = useCallback(async () => {
    const loaded = await getMultiItems();
    setItems(sortItems(loaded, currentMonth));
  }, [currentMonth]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setFrequency('12');
    setNextMonth(currentMonth);
    setFormError('');
    setSheetOpen(true);
  };

  const openEdit = (item: MultiItem) => {
    setEditing(item);
    setName(item.name);
    setFrequency(String(item.frequencyMonths));
    setNextMonth(item.nextMonth);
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

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('请输入事项名称。');
      return;
    }

    const parsedFrequency = Number(frequency.trim());
    if (
      !Number.isInteger(parsedFrequency) ||
      parsedFrequency < 1 ||
      parsedFrequency > 999
    ) {
      setFormError('更换频率请输入 1 到 999 之间的整数（月）。');
      return;
    }

    if (!MONTH_PATTERN.test(nextMonth)) {
      setFormError('请选择正确的下次更换月份。');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await updateMultiItem(editing.id, {
          name: trimmedName,
          frequencyMonths: parsedFrequency,
          nextMonth,
        });
      } else {
        await addMultiItem({
          name: trimmedName,
          frequencyMonths: parsedFrequency,
          nextMonth,
        });
      }
      setSheetOpen(false);
      setEditing(null);
      await reload();
    } catch (error) {
      console.error('保存多月事项失败', error);
      setFormError('保存失败，请稍后重试。');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async (id: string) => {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;

    const next = calcNextMonth(currentMonth, item.frequencyMonths);
    const confirmed = await confirm({
      title: '确认更换',
      message: `确认已更换「${item.name}」？\n下次更换时间将更新为 ${formatMonth(next)}。`,
      confirmText: '已更换',
    });
    if (!confirmed) return;

    const updated = await confirmMultiReplacement(id);
    setItems(sortItems(updated, currentMonth));
  };

  const handleDelete = async (id: string) => {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;

    const confirmed = await confirm({
      title: '删除多月事项',
      message: `确认删除「${item.name}」？删除后无法恢复。`,
      confirmText: '删除',
      tone: 'danger',
    });
    if (!confirmed) return;

    await deleteMultiItem(id);
    await reload();
  };

  if (loading) {
    return (
      <div className="multi-loading" role="status" aria-label="正在加载多月事项">
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-row" />
        <div className="skeleton skeleton-row short" />
      </div>
    );
  }

  if (loadError) {
    return (
      <EmptyState
        icon={<AlertIcon size={28} />}
        title="读取多月事项失败"
        description="请重试。如果正在使用无痕浏览，关闭后重新打开页面即可。"
        actionLabel="重试"
        onAction={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  const dueCount = items.filter((item) => item.nextMonth <= currentMonth).length;

  return (
    <>
      <section className="stats-card" aria-label="多月事项统计">
        <div className="stat">
          <span>全部事项</span>
          <strong>{items.length}</strong>
        </div>
        <span className="stat-divider" aria-hidden="true" />
        <div className={`stat ${dueCount > 0 ? 'is-warning' : ''}`}>
          <span>待更换</span>
          <strong>{dueCount}</strong>
        </div>
        <button type="button" className="add-pill" onClick={openAdd} aria-label="添加多月事项">
          <PlusIcon size={16} />
          添加
        </button>
      </section>

      {items.length > 0 ? (
        <p className="list-meta">按下次更换时间排序 · 点卡片可编辑</p>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          icon={<SupplyIcon size={30} />}
          title="还没有多月更换事项"
          description="把需要隔几个月更换的物品记在这里，到期后会排在列表前面。"
          actionLabel="添加事项"
          onAction={openAdd}
        />
      ) : (
        <div className="card-list">
          {items.map((item) => (
            <MultiItemCard
              key={item.id}
              item={item}
              currentMonth={currentMonth}
              onEdit={openEdit}
              onDelete={(id) => void handleDelete(id)}
              onConfirm={(id) => void handleConfirm(id)}
            />
          ))}
        </div>
      )}

      <Sheet
        open={sheetOpen}
        title={editing ? '编辑多月事项' : '添加多月事项'}
        onClose={closeSheet}
      >
        <form className="form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="field">
            <label className="field-label" htmlFor="multi-name">
              事项名称
            </label>
            <input
              id="multi-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="例如：牙刷"
              maxLength={80}
              autoComplete="off"
              enterKeyHint="done"
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="multi-frequency">
              更换频率（月）
            </label>
            <input
              id="multi-frequency"
              className="input"
              value={frequency}
              onChange={(event) => setFrequency(event.target.value)}
              placeholder="12"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              enterKeyHint="done"
            />
            <p className="field-help">
              每次确认更换后，会从更换时的月份自动推算下一次时间。
            </p>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="multi-next-month">
              下次更换月份
            </label>
            <input
              id="multi-next-month"
              className="input"
              type="month"
              value={nextMonth}
              onChange={(event) => setNextMonth(event.target.value)}
            />
            <p className="field-help">到期后会排在多月列表前面，并标记为待更换。</p>
          </div>

          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="form-actions">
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
    </>
  );
}
