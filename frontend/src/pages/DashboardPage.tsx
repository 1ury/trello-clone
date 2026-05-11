import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { boardApi } from '../services/api';
import { BoardSummary, BOARD_BACKGROUNDS } from '../types';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBg, setNewBg] = useState(BOARD_BACKGROUNDS[0]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    try {
      const res = await boardApi.getAll();
      setBoards(res.data.boards);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const res = await boardApi.create({ title: newTitle, background: newBg });
      navigate(`/board/${res.data.board._id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, boardId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Deletar este board?')) return;
    try {
      await boardApi.delete(boardId);
      setBoards(prev => prev.filter(b => b._id !== boardId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLogo}>
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#4f6ef7"/>
            <rect x="6" y="6" width="8" height="20" rx="2" fill="white"/>
            <rect x="18" y="6" width="8" height="12" rx="2" fill="white" fillOpacity="0.7"/>
          </svg>
          <span>Kanban</span>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <span>{user?.name}</span>
          </div>
          <button className="btn btn-ghost" onClick={logout}>Sair</button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.pageHeader}>
            <h1>Meus Boards</h1>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Novo Board
            </button>
          </div>

          {loading ? (
            <div className={styles.loading}>
              {[1,2,3].map(i => <div key={i} className={styles.skeleton} />)}
            </div>
          ) : (
            <div className={styles.grid}>
              {boards.map(board => (
                <Link key={board._id} to={`/board/${board._id}`} className={styles.boardCard}>
                  <div className={styles.boardBg} style={{ background: board.background }} />
                  <div className={styles.boardContent}>
                    <h3>{board.title}</h3>
                    {board.description && <p>{board.description}</p>}
                    <button
                      className={styles.deleteBtn}
                      onClick={(e) => handleDelete(e, board._id)}
                      title="Deletar board"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2 3.5h10M5.5 3.5V2.5h3v1M5.5 6v5M8.5 6v5M3 3.5l.5 8h7l.5-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>
                </Link>
              ))}

              <button className={styles.createCard} onClick={() => setShowCreate(true)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span>Criar Board</span>
              </button>
            </div>
          )}
        </div>
      </main>

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: '20px', fontSize: '18px', fontWeight: 700 }}>Novo Board</h2>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Título</label>
              <input
                className="input-field"
                placeholder="Nome do board"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                autoFocus
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Cor de fundo</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {BOARD_BACKGROUNDS.map(bg => (
                  <button
                    key={bg}
                    onClick={() => setNewBg(bg)}
                    style={{
                      width: '36px', height: '36px',
                      background: bg,
                      borderRadius: '6px',
                      border: newBg === bg ? '2px solid white' : '2px solid transparent',
                      cursor: 'pointer',
                      boxShadow: newBg === bg ? '0 0 0 2px var(--accent)' : 'none',
                      transition: 'all 0.15s',
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={creating || !newTitle.trim()}>
                {creating ? 'Criando...' : 'Criar Board'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
