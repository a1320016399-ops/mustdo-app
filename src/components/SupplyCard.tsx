import type { SupplyItem } from '../data/types';
import { formatMonth } from '../utils/format';
import { ChevronRightIcon } from './Icons';

interface SupplyCardProps {
  item: SupplyItem;
  currentMonth: string;
  onConfirm: (id: string) => void;
  onEdit?: (item: SupplyItem) => void;
  onDelete?: (id: string) => void;
}

export function SupplyCard({
  item,
  currentMonth,
  onConfirm,
  onEdit,
  onDelete,
}: SupplyCardProps) {
  const isDue = item.nextMonth <= currentMonth;
  const isOverdue = item.nextMonth < currentMonth;
  const dueLabel = isOverdue ? '已逾期' : '待更换';

  const content = (
    <>
      <span className="supply-head">
        <span className="supply-name">{item.name}</span>
        {isDue ? <span className="due-badge">{dueLabel}</span> : null}
        {onEdit ? (
          <span className="supply-edit-hint" aria-hidden="true">
            <ChevronRightIcon size={16} />
          </span>
        ) : null}
      </span>
      <span className="supply-meta">
        每 {item.frequencyMonths} 个月 · 下次 {formatMonth(item.nextMonth)}
      </span>
      {item.lastReplaced ? (
        <span className="supply-last">上次更换 {formatMonth(item.lastReplaced)}</span>
      ) : null}
    </>
  );

  return (
    <article className={`supply-card ${isDue ? 'is-due' : ''}`}>
      {onEdit ? (
        <button
          type="button"
          className="supply-main is-clickable"
          onClick={() => onEdit(item)}
          aria-label={`编辑物资：${item.name}`}
        >
          {content}
        </button>
      ) : (
        <div className="supply-main">{content}</div>
      )}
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
            aria-label={`删除物资：${item.name}`}
          >
            删除
          </button>
        ) : null}
      </div>
    </article>
  );
}
