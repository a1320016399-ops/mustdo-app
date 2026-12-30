import type { MultiItem } from '../data/types';
import { formatMonth } from '../utils/format';
import { ChevronRightIcon } from './Icons';

interface MultiItemCardProps {
  item: MultiItem;
  currentMonth: string;
  onConfirm: (id: string) => void;
  onEdit: (item: MultiItem) => void;
  onDelete?: (id: string) => void;
}

export function MultiItemCard({
  item,
  currentMonth,
  onConfirm,
  onEdit,
  onDelete,
}: MultiItemCardProps) {
  const isDue = item.nextMonth <= currentMonth;
  const isOverdue = item.nextMonth < currentMonth;
  const dueLabel = isOverdue ? '已逾期' : '待更换';

  return (
    <article className={`supply-card ${isDue ? 'is-due' : ''}`}>
      <button
        type="button"
        className="supply-main is-clickable"
        onClick={() => onEdit(item)}
        aria-label={`编辑事项：${item.name}`}
      >
        <span className="supply-head">
          <span className="supply-name">{item.name}</span>
          {isDue ? <span className="due-badge">{dueLabel}</span> : null}
          <span className="supply-edit-hint" aria-hidden="true">
            <ChevronRightIcon size={16} />
          </span>
        </span>
        <span className="supply-meta">
          每 {item.frequencyMonths} 个月 · 下次 {formatMonth(item.nextMonth)}
        </span>
        {item.lastReplaced ? (
          <span className="supply-last">上次更换 {formatMonth(item.lastReplaced)}</span>
        ) : null}
      </button>
      <div className="supply-actions">
        <button
          type="button"
          className="replace-button"
          onClick={() => onConfirm(item.id)}
          aria-label={`确认已更换：${item.name}`}
        >
          已更换
        </button>
        {onDelete ? (
          <button
            type="button"
            className="delete-button"
            onClick={() => onDelete(item.id)}
            aria-label={`删除事项：${item.name}`}
          >
            删除
          </button>
        ) : null}
      </div>
    </article>
  );
}
