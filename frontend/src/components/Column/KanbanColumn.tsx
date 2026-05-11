import { useState, useRef, useEffect } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Column, Card } from '../../types';
import KanbanCard from '../Card/KanbanCard';
import styles from './KanbanColumn.module.css';

interface Props {
  column: Column;
  onAddCard: (columnId: string, title: string) => void;
  onUpdateColumn: (columnId: string, title: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onCardClick: (card: Card) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
}

export default function KanbanColumn({ column, onAddCard, onUpdateColumn, onDeleteColumn, onCardClick, onDeleteCard }: Props) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column._id,
    data: { type: 'column', column },
  });

  useEffect(() => {
    if (isEditingTitle) titleRef.current?.focus();
  }, [isEditingTitle]);

  const handleTitleSave = () => {
    if (title.trim() && title !== column.title) {
      onUpdateColumn(column._id, title.trim());
    } else {
      setTitle(column.title);
    }
    setIsEditingTitle(false);
  };

  const handleAddCard = () => {
    if (!newCardTitle.trim()) return;
    onAddCard(column._id, newCardTitle.trim());
    setNewCardTitle('');
    setShowAddCard(false);
  };

  const cardIds = column.cards.map(c => c._id);

  return (
    <div className={`${styles.column} ${isOver ? styles.over : ''}`}>
      <div className={styles.header}>
        {isEditingTitle ? (
          <input
            ref={titleRef}
            className={styles.titleInput}
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={e => { if (e.key === 'Enter') handleTitleSave(); if (e.key === 'Escape') { setTitle(column.title); setIsEditingTitle(false); } }}
          />
        ) : (
          <button className={styles.titleBtn} onClick={() => setIsEditingTitle(true)}>
            {column.title}
            <span className={styles.count}>{column.cards.length}</span>
          </button>
        )}
        <div className={styles.menuWrapper}>
          <button className={styles.menuBtn} onClick={() => setShowMenu(!showMenu)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="2" r="1.2" fill="currentColor"/>
              <circle cx="7" cy="7" r="1.2" fill="currentColor"/>
              <circle cx="7" cy="12" r="1.2" fill="currentColor"/>
            </svg>
          </button>
          {showMenu && (
            <>
              <div className={styles.menuOverlay} onClick={() => setShowMenu(false)} />
              <div className={styles.menu}>
                <button onClick={() => { setIsEditingTitle(true); setShowMenu(false); }}>Renomear</button>
                <button className={styles.menuDanger} onClick={() => { onDeleteColumn(column._id); setShowMenu(false); }}>Deletar coluna</button>
              </div>
            </>
          )}
        </div>
      </div>

      <div ref={setNodeRef} className={styles.cardList}>
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {column.cards
            .sort((a, b) => a.position - b.position)
            .map(card => (
              <KanbanCard
                key={card._id}
                card={card}
                columnId={column._id}
                onClick={() => onCardClick(card)}
                onDelete={() => onDeleteCard(column._id, card._id)}
              />
            ))}
        </SortableContext>

        {column.cards.length === 0 && !showAddCard && (
          <div className={styles.emptyState}>
            Solte cards aqui
          </div>
        )}
      </div>

      <div className={styles.footer}>
        {showAddCard ? (
          <div className={styles.addCardForm}>
            <textarea
              className={styles.cardInput}
              placeholder="Título do card"
              value={newCardTitle}
              onChange={e => setNewCardTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddCard(); } if (e.key === 'Escape') setShowAddCard(false); }}
              autoFocus
              rows={2}
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button className="btn btn-primary" onClick={handleAddCard} style={{ flex: 1, justifyContent: 'center', fontSize: '12px', padding: '6px 12px' }}>
                Adicionar
              </button>
              <button className="btn btn-ghost" onClick={() => setShowAddCard(false)} style={{ fontSize: '12px', padding: '6px 10px' }}>✕</button>
            </div>
          </div>
        ) : (
          <button className={styles.addCardBtn} onClick={() => setShowAddCard(true)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Adicionar card
          </button>
        )}
      </div>
    </div>
  );
}
