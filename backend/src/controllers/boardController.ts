import { Response } from 'express';
import mongoose from 'mongoose';
import { Board } from '../models/Board';
import { AuthRequest } from '../types';

export const getBoards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const boards = await Board.find({
      $or: [{ owner: req.userId }, { members: req.userId }],
    })
      .select('-columns')
      .sort({ updatedAt: -1 });
    res.json({ boards });
  } catch {
    res.status(500).json({ message: 'Erro ao buscar boards' });
  }
};

export const getBoardById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const board = await Board.findById(req.params.id).populate('owner', 'name email').populate('members', 'name email');

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const isOwner = board.owner._id.toString() === req.userId;
    const isMember = board.members.some((m: any) => m._id.toString() === req.userId);

    if (!isOwner && !isMember && !board.isPublic) {
      res.status(403).json({ message: 'Acesso negado' });
      return;
    }

    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao buscar board' });
  }
};

export const createBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, background, isPublic } = req.body;

    if (!title) {
      res.status(400).json({ message: 'Título é obrigatório' });
      return;
    }

    const board = new Board({
      title,
      description,
      background: background || '#0079BF',
      owner: req.userId,
      isPublic: isPublic || false,
      columns: [
        { title: 'A Fazer', position: 0, cards: [] },
        { title: 'Em Progresso', position: 1, cards: [] },
        { title: 'Concluído', position: 2, cards: [] },
      ],
    });

    await board.save();
    res.status(201).json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao criar board' });
  }
};

export const updateBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, background, isPublic } = req.body;
    const board = await Board.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      { title, description, background, isPublic },
      { new: true, runValidators: true }
    );

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado ou sem permissão' });
      return;
    }

    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao atualizar board' });
  }
};

export const deleteBoard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const board = await Board.findOneAndDelete({ _id: req.params.id, owner: req.userId });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado ou sem permissão' });
      return;
    }

    res.json({ message: 'Board deletado com sucesso' });
  } catch {
    res.status(500).json({ message: 'Erro ao deletar board' });
  }
};

// ── Columns ──────────────────────────────────────────────────────────────────

export const addColumn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title } = req.body;
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const position = board.columns.length;
    board.columns.push({ _id: new mongoose.Types.ObjectId(), title, position, cards: [], createdAt: new Date() });
    await board.save();

    res.status(201).json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao adicionar coluna' });
  }
};

export const updateColumn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title } = req.body;
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const column = board.columns.id(req.params.columnId);
    if (!column) {
      res.status(404).json({ message: 'Coluna não encontrada' });
      return;
    }

    column.title = title;
    await board.save();
    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao atualizar coluna' });
  }
};

export const deleteColumn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    board.columns = board.columns.filter((c) => c._id.toString() !== req.params.columnId) as typeof board.columns;
    await board.save();
    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao deletar coluna' });
  }
};

// ── Cards ─────────────────────────────────────────────────────────────────────

export const addCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, labels, dueDate } = req.body;
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const column = board.columns.id(req.params.columnId);
    if (!column) {
      res.status(404).json({ message: 'Coluna não encontrada' });
      return;
    }

    const position = column.cards.length;
    column.cards.push({
      _id: new mongoose.Types.ObjectId(),
      title,
      description,
      position,
      labels: labels || [],
      dueDate,
      createdAt: new Date(),
    });

    await board.save();
    res.status(201).json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao adicionar card' });
  }
};

export const updateCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, labels, dueDate } = req.body;
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const column = board.columns.id(req.params.columnId);
    if (!column) {
      res.status(404).json({ message: 'Coluna não encontrada' });
      return;
    }

    const card = column.cards.id(req.params.cardId);
    if (!card) {
      res.status(404).json({ message: 'Card não encontrado' });
      return;
    }

    if (title !== undefined) card.title = title;
    if (description !== undefined) card.description = description;
    if (labels !== undefined) card.labels = labels;
    if (dueDate !== undefined) card.dueDate = dueDate;

    await board.save();
    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao atualizar card' });
  }
};

export const deleteCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const column = board.columns.id(req.params.columnId);
    if (!column) {
      res.status(404).json({ message: 'Coluna não encontrada' });
      return;
    }

    column.cards = column.cards.filter((c) => c._id.toString() !== req.params.cardId) as typeof column.cards;
    await board.save();
    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao deletar card' });
  }
};

export const moveCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { sourceColumnId, destinationColumnId, sourceIndex, destinationIndex } = req.body;
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const sourceColumn = board.columns.id(sourceColumnId);
    const destColumn = board.columns.id(destinationColumnId);

    if (!sourceColumn || !destColumn) {
      res.status(404).json({ message: 'Coluna não encontrada' });
      return;
    }

    const [movedCard] = sourceColumn.cards.splice(sourceIndex, 1);
    destColumn.cards.splice(destinationIndex, 0, movedCard);

    // Update positions
    sourceColumn.cards.forEach((c, i) => (c.position = i));
    destColumn.cards.forEach((c, i) => (c.position = i));

    await board.save();
    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao mover card' });
  }
};

export const moveColumn = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { sourceIndex, destinationIndex } = req.body;
    const board = await Board.findOne({ _id: req.params.id, $or: [{ owner: req.userId }, { members: req.userId }] });

    if (!board) {
      res.status(404).json({ message: 'Board não encontrado' });
      return;
    }

    const [movedColumn] = board.columns.splice(sourceIndex, 1);
    board.columns.splice(destinationIndex, 0, movedColumn);
    board.columns.forEach((c, i) => (c.position = i));

    await board.save();
    res.json({ board });
  } catch {
    res.status(500).json({ message: 'Erro ao mover coluna' });
  }
};
