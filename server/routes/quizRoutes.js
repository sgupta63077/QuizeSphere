import express from 'express';
import {
  getQuizzes,
  getQuizById,
  getQuizQuestions,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from '../controllers/quizController.js';
import { protect, optionalProtect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(optionalProtect, getQuizzes)
  .post(protect, adminOnly, createQuiz);

router.post('/create', protect, adminOnly, createQuiz);

router.route('/:id')
  .get(optionalProtect, getQuizById)
  .put(protect, adminOnly, updateQuiz)
  .delete(protect, adminOnly, deleteQuiz);

router.route('/:id/start')
  .get(optionalProtect, getQuizQuestions);

export default router;
