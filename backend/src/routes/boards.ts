import { Router } from 'express';
import {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
  addColumn,
  updateColumn,
  deleteColumn,
  addCard,
  updateCard,
  deleteCard,
  moveCard,
  moveColumn,
} from '../controllers/boardController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', getBoards);
router.post('/', createBoard);
router.get('/:id', getBoardById);
router.put('/:id', updateBoard);
router.delete('/:id', deleteBoard);

router.post('/:id/columns', addColumn);
router.put('/:id/columns/:columnId', updateColumn);
router.delete('/:id/columns/:columnId', deleteColumn);
router.post('/:id/columns/move', moveColumn);

router.post('/:id/columns/:columnId/cards', addCard);
router.put('/:id/columns/:columnId/cards/:cardId', updateCard);
router.delete('/:id/columns/:columnId/cards/:cardId', deleteCard);
router.post('/:id/cards/move', moveCard);

export default router;
