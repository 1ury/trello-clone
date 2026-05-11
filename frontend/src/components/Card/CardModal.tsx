import { useState, useEffect } from 'react';
import { Card, LABEL_COLORS } from '../../types';
import styles from './CardModal.module.css';

interface Props {
  card: Card;
  columnId: string;
  onClose: () => void;
  onUpdate: (columnId: string, cardId: string, data: Partial<Card>) => void;
  onDelete: (columnId: string, cardId: string) => void;
}

export default function CardModal({ card, columnId, onClose, onUpdate, onDelete }: Props) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');
  const [labels, setLabels] = useState<string[]>(card.labels || []);
  const [dueDate, setDueDate] = useState(card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : '');
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    setTitle(card.title);
    setDescription(card.description || '');
    setLabels(card.labels || []);
    setDueDate(card.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : '');
    setIsDirty(false);
  }, [card]);

  const handleSave = () => {
    if (!title.trim()) return;
    onUpdate(columnId, card._id, {
      title: title.trim(),
      description: description.trim() || undefined,
      labels,
      dueDate: dueDate || undefined,
    });
    setIsDirty(false);
  };

  const toggleLabel = (label: string) => {
    const newLabels = labels.includes(label)
      ? labels.filter(l => l !== label)
      : [...labels, label];
    setLabels(newLabels);
    setIsDirty(true);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.titleSection}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
              <rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M4 5h8M4 8h6M4 11h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              className={styles.titleInput}
              value={title}
              onChange={e => { setTitle(e.target.value); setIsDirty(true); }}
              onBlur={() => isDirty && handleSave()}
            />
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.main}>
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Descrição</h4>
              <textarea
                className={styles.descInput}
                placeholder="Adicione uma descrição mais detalhada..."
                value={description}
                onChange={e => { setDescription(e.target.value); setIsDirty(true); }}
                rows={4}
              />
            </section>
          </div>

          <div className={styles.sidebar}>
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Etiquetas</h4>
              <div className={styles.labelGrid}>
                {Object.entries(LABEL_COLORS).map(([name, color]) => (
                  <button
                    key={name}
                    className={`${styles.labelBtn} ${labels.includes(name) ? styles.labelActive : ''}`}
                    style={{ background: color }}
                    onClick={() => toggleLabel(name)}
                    title={name}
                  >
                    {labels.includes(name) && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </button>
                ))}
              </div>
              {labels.length > 0 && (
                <div className={styles.activeLabelNames}>
                  {labels.map(l => (
                    <span key={l} className={styles.labelTag} style={{ background: LABEL_COLORS[l] }}>
                      {l}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Data limite</h4>
              <input
                type="date"
                className="input-field"
                value={dueDate}
                onChange={e => { setDueDate(e.target.value); setIsDirty(true); }}
              />
            </section>

            <div className={styles.actions}>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={!isDirty || !title.trim()}
              >
                Salvar
              </button>
              <button
                className="btn btn-danger"
                onClick={() => onDelete(columnId, card._id)}
              >
                Deletar card
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
