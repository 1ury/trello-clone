import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { boardApi } from '../services/api';
import { Board, Column, Card } from '../types';
import { useAuth } from '../contexts/AuthContext';
import KanbanColumn from '../components/Column/KanbanColumn';
import KanbanCard from '../components/Card/KanbanCard';
import CardModal from '../components/Card/CardModal';
import styles from './BoardPage.module.css';

export default function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Drag state
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [activeCardColumnId, setActiveCardColumnId] = useState<string | null>(null);

  // Card modal
  const [selectedCard, setSelectedCard] = useState<{ card: Card; columnId: string } | null>(null);

  // Add column
  const [showAddCol, setShowAddCol] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (id) fetchBoard();
  }, [id]);

  const fetchBoard = async () => {
    try {
      const res = await boardApi.getById(id!);
      setBoard(res.data.board);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar board');
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.type === 'card') {
      setActiveCard(active.data.current.card);
      setActiveCardColumnId(active.data.current.columnId);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    setActiveCardColumnId(null);

    if (!over || !board) return;

    if (active.data.current?.type === 'card') {
      const sourceColumnId = active.data.current.columnId;
      const destColumnId = over.data.current?.columnId || over.data.current?.column?._id || sourceColumnId;
      const activeCardId = active.id as string;
      const overId = over.id as string;

      const sourceCol = board.columns.find(c => c._id === sourceColumnId);
      const destCol = board.columns.find(c => c._id === destColumnId);
      if (!sourceCol || !destCol) return;

      const sourceIndex = sourceCol.cards.findIndex(c => c._id === activeCardId);
      let destIndex = destCol.cards.findIndex(c => c._id === overId);
      if (destIndex === -1) destIndex = destCol.cards.length;

      if (sourceColumnId === destColumnId && sourceIndex === destIndex) return;

      // Optimistic update
      setBoard(prev => {
        if (!prev) return prev;
        const newColumns = prev.columns.map(col => ({ ...col, cards: [...col.cards] }));
        const srcCol = newColumns.find(c => c._id === sourceColumnId)!;
        const dstCol = newColumns.find(c => c._id === destColumnId)!;
        const [moved] = srcCol.cards.splice(sourceIndex, 1);
        dstCol.cards.splice(destIndex, 0, moved);
        return { ...prev, columns: newColumns };
      });

      try {
        await boardApi.moveCard(id!, { sourceColumnId, destinationColumnId: destColumnId, sourceIndex, destinationIndex: destIndex });
      } catch {
        fetchBoard(); // revert
      }
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || !board) return;
    if (active.data.current?.type !== 'card') return;

    const sourceColumnId = active.data.current.columnId;
    const destColumnId = over.data.current?.columnId || sourceColumnId;

    if (sourceColumnId === destColumnId) return;

    setBoard(prev => {
      if (!prev) return prev;
      const newColumns = prev.columns.map(col => ({ ...col, cards: [...col.cards] }));
      const srcCol = newColumns.find(c => c._id === sourceColumnId)!;
      const dstCol = newColumns.find(c => c._id === destColumnId)!;
      if (!srcCol || !dstCol) return prev;

      const cardIdx = srcCol.cards.findIndex(c => c._id === active.id);
      if (cardIdx === -1) return prev;

      const [moved] = srcCol.cards.splice(cardIdx, 1);
      dstCol.cards.push(moved);
      return { ...prev, columns: newColumns };
    });
  };

  const handleAddCard = async (columnId: string, title: string) => {
    try {
      const res = await boardApi.addCard(id!, columnId, { title });
      setBoard(res.data.board);
    } catch (err) { console.error(err); }
  };

  const handleUpdateCard = async (columnId: string, cardId: string, data: Partial<Card>) => {
    try {
      const res = await boardApi.updateCard(id!, columnId, cardId, data as any);
      setBoard(res.data.board);
      // update selected card too
      const col = res.data.board.columns.find((c: Column) => c._id === columnId);
      const card = col?.cards.find((c: Card) => c._id === cardId);
      if (card) setSelectedCard({ card, columnId });
    } catch (err) { console.error(err); }
  };

  const handleDeleteCard = async (columnId: string, cardId: string) => {
    try {
      const res = await boardApi.deleteCard(id!, columnId, cardId);
      setBoard(res.data.board);
      setSelectedCard(null);
    } catch (err) { console.error(err); }
  };

  const handleAddColumn = async () => {
    if (!newColTitle.trim()) return;
    try {
      const res = await boardApi.addColumn(id!, { title: newColTitle });
      setBoard(res.data.board);
      setNewColTitle('');
      setShowAddCol(false);
    } catch (err) { console.error(err); }
  };

  const handleUpdateColumn = async (columnId: string, title: string) => {
    try {
      const res = await boardApi.updateColumn(id!, columnId, { title });
      setBoard(res.data.board);
    } catch (err) { console.error(err); }
  };

  const handleDeleteColumn = async (columnId: string) => {
    if (!confirm('Deletar esta coluna e todos os cards?')) return;
    try {
      const res = await boardApi.deleteColumn(id!, columnId);
      setBoard(res.data.board);
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className={styles.loadingScreen}>
      <div className={styles.spinner} />
    </div>
  );

  if (error) return (
    <div className={styles.errorScreen}>
      <p>{error}</p>
      <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Voltar</button>
    </div>
  );

  if (!board) return null;

  return (
    <div className={styles.page} style={{ '--board-bg': board.background } as any}>
      <div className={styles.boardBgLayer} style={{ background: board.background }} />

      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to="/dashboard" className={styles.backBtn}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          <h1 className={styles.boardTitle}>{board.title}</h1>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.avatar} title={user?.name}>{user?.name?.[0]?.toUpperCase()}</div>
          <button className={styles.logoutBtn} onClick={logout}>Sair</button>
        </div>
      </header>

      <div className={styles.board}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className={styles.columns}>
            {board.columns
              .sort((a, b) => a.position - b.position)
              .map(column => (
                <KanbanColumn
                  key={column._id}
                  column={column}
                  onAddCard={handleAddCard}
                  onUpdateColumn={handleUpdateColumn}
                  onDeleteColumn={handleDeleteColumn}
                  onCardClick={(card) => setSelectedCard({ card, columnId: column._id })}
                  onDeleteCard={handleDeleteCard}
                />
              ))}

            <div className={styles.addColumnWrapper}>
              {showAddCol ? (
                <div className={styles.addColumnForm}>
                  <input
                    className="input-field"
                    placeholder="Título da coluna"
                    value={newColTitle}
                    onChange={e => setNewColTitle(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddColumn(); if (e.key === 'Escape') setShowAddCol(false); }}
                    autoFocus
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button className="btn btn-primary" onClick={handleAddColumn} style={{ flex: 1, justifyContent: 'center' }}>Adicionar</button>
                    <button className="btn btn-ghost" onClick={() => setShowAddCol(false)}>✕</button>
                  </div>
                </div>
              ) : (
                <button className={styles.addColumnBtn} onClick={() => setShowAddCol(true)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Adicionar coluna
                </button>
              )}
            </div>
          </div>

          <DragOverlay>
            {activeCard && (
              <div style={{ transform: 'rotate(3deg)', opacity: 0.9 }}>
                <KanbanCard card={activeCard} columnId={activeCardColumnId || ''} isDragging />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {selectedCard && (
        <CardModal
          card={selectedCard.card}
          columnId={selectedCard.columnId}
          onClose={() => setSelectedCard(null)}
          onUpdate={handleUpdateCard}
          onDelete={handleDeleteCard}
        />
      )}
    </div>
  );
}
