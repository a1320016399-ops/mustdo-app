import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { SupplyItem } from '../data/types';
import {
  addSupply,
  confirmSupplyReplacement,
  deleteSupply,
  getSupplies,
  initializeData,
  updateSupply,
} from '../data/storage';
import {
  calcNextMonth,
  getCurrentMonthStr,
} from '../utils/period';
import { formatMonth, MONTH_PATTERN } from '../utils/format';
import { Sheet } from '../components/Sheet';
import { SupplyCard } from '../components/SupplyCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingState } from '../components/LoadingState';
import { AlertIcon, PlusIcon, SupplyIcon } from '../components/Icons';
import { useConfirm } from '../components/ConfirmProvider';

function sortSupplies(items: SupplyItem[], currentMonth: string): SupplyItem[] {
  return [...items].sort((a, b) => {
    const aDue = a.nextMonth <= currentMonth;
    const bDue = b.nextMonth <= currentMonth;
    if (aDue !== bDue) return aDue ? -1 : 1;
    return a.nextMonth.localeCompare(b.nextMonth);
  });
}

export function SuppliesPage() {
  const confirm = useConfirm();
  const currentMonth = getCurrentMonthStr();
  const [supplies, setSupplies] = useState<SupplyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<SupplyItem | null>(null);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('12');
  const [nextMonth, setNextMonth] = useState(currentMonth);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadSupplies = useCallback(async (): Promise<SupplyItem[]> => {
    await initializeData();
    return getSupplies();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    loadSupplies()
      .then((items) => {
        if (cancelled) return;
        setSupplies(sortSupplies(items, currentMonth));
        setLoading(false);
      })
      .catch((error: unknown) => {
        console.error('加载物资失败', error);
        if (cancelled) return;
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadSupplies, currentMonth, retryCount]);

  const reload = useCallback(async () => {
    const items = await getSupplies();
    setSupplies(sortSupplies(items, currentMonth));
  }, [currentMonth]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setFrequency('12');
    setNextMonth(currentMonth);
    setFormError('');
    setSheetOpen(true);
  };

  const openEdit = (item: SupplyItem) => {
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
      setFormError('请输入物资名称。');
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
        await updateSupply(editing.id, {
          name: trimmedName,
          frequencyMonths: parsedFrequency,
          nextMonth,
        });
      } else {
        await addSupply({
          name: trimmedName,
          frequencyMonths: parsedFrequency,
          nextMonth,
        });
      }
      setSheetOpen(false);
      setEditing(null);
      await reload();
    } catch (error) {
      console.error('保存物资失败', error);
      setFormError('保存失败，请稍后重试。');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async (id: string) => {
    const item = supplies.find((supply) => supply.id === id);
    if (!item) return;

    const next = calcNextMonth(currentMonth, item.frequencyMonths);
    const confirmed = await confirm({
      title: '确认更换',
      message: `确认已更换「${item.name}」？\n下次更换时间将更新为 ${formatMonth(next)}。`,
      confirmText: '已更换',
    });
    if (!confirmed) return;

    const updated = await confirmSupplyReplacement(id);
    setSupplies(sortSupplies(updated, currentMonth));
  };

  const handleDelete = async (id: string) => {
    const item = supplies.find((supply) => supply.id === id);
    if (!item) return;

    const confirmed = await confirm({
      title: '删除物资',
      message: `确认删除「${item.name}」？删除后无法恢复。`,
      confirmText: '删除',
      tone: 'danger',
    });
    if (!confirmed) return;

    await deleteSupply(id);
    await reload();
  };

  if (loading) {
    return <LoadingState />;
  }

  if (loadError) {
    return (
      <div className="page">
        <EmptyState
          icon={<AlertIcon size={28} />}
          title="读取物资失败"
          description="请重试。如果正在使用无痕浏览，关闭后重新打开页面即可。"
          actionLabel="重试"
          onAction={() => setRetryCount((count) => count + 1)}
        />
      </div>
    );
  }

  const dueCount = supplies.filter((item) => item.nextMonth <= currentMonth).length;

  return (
    <div className="page">
      <section className="stats-card" aria-label="物资统计">
        <div className="stat">
          <span>全部物资</span>
          <strong>{supplies.length}</strong>
        </div>
        <span className="stat-divider" aria-hidden="true" />
        <div className={`stat ${dueCount > 0 ? 'is-warning' : ''}`}>
          <span>待更换</span>
          <strong>{dueCount}</strong>
        </div>
        <button type="button" className="add-pill" onClick={openAdd} aria-label="添加物资">
          <PlusIcon size={16} />
          添加
        </button>
      </section>

      {supplies.length > 0 ? (
        <p className="list-meta">按下次更换时间排序 · 点卡片可编辑</p>
      ) : null}

      {supplies.length === 0 ? (
        <EmptyState
          icon={<SupplyIcon size={30} />}
          title="还没有物资记录"
          description="把需要定期更换的小物记录下来，到期时首页会自动提醒你。"
          actionLabel="添加物资"
          onAction={openAdd}
        />
      ) : (
        <div className="card-list">
          {supplies.map((item) => (
            <SupplyCard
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
        title={editing ? '编辑物资' : '添加物资'}
        onClose={closeSheet}
      >
        <form className="form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="field">
            <label className="field-label" htmlFor="supply-name">
              物资名称
            </label>
            <input
              id="supply-name"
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
            <label className="field-label" htmlFor="supply-frequency">
              更换频率（月）
            </label>
            <input
              id="supply-frequency"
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
            <label className="field-label" htmlFor="supply-next-month">
              下次更换月份
            </label>
            <input
              id="supply-next-month"
              className="input"
              type="month"
              value={nextMonth}
              onChange={(event) => setNextMonth(event.target.value)}
            />
            <p className="field-help">到期后会出现在首页的待更换提醒中。</p>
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
    </div>
  );
}
