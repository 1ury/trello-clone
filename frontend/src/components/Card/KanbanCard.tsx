import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, LABEL_COLORS } from '../../types';
import styles from './KanbanCard.module.css';

interface Props {
  card: Card;
  columnId: string;
  onClick?: () => void;
  onDelete?: () => void;
  isDragging?: boolean;
}

export default function KanbanCard({ card, columnId, onClick, onDelete, isDragging }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({
    id: card._id,
    data: { type: 'card', card, columnId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.3 : 1,
  };

  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date();
  const dueDateStr = card.dueDate ? new Date(card.dueDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${styles.card} ${isDragging ? styles.dragging : ''}`}
      {...attributes}
      {...listeners}
      onClick={onClick}
    >
      {card.labels.length > 0 && (
        <div className={styles.labels}>
          {card.labels.map(label => (
            <span
              key={label}
              className={styles.label}
              style={{ background: LABEL_COLORS[label] || '#ccc' }}
            />
          ))}
        </div>
      )}

      <p className={styles.title}>{card.title}</p>

      <div className={styles.meta}>
        {card.description && (
          <span className={styles.metaItem} title="Tem descrição">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 2h10M1 5h7M1 8h8M1 11h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          </span>
        )}
        {dueDateStr && (
          <span className={`${styles.dueDate} ${isOverdue ? styles.overdue : ''}`}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M5 3v2.5l1.5 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            {dueDateStr}
          </span>
        )}
        {onDelete && (
          <button
            className={styles.deleteBtn}
            onClick={e => { e.stopPropagation(); onDelete(); }}
            title="Deletar card"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
