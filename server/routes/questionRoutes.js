import express from 'express';
import {
  getQuestionsByQuiz,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from '../controllers/questionController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, adminOnly, createQuestion);

router.route('/:id')
  .put(protect, adminOnly, updateQuestion)
  .delete(protect, adminOnly, deleteQuestion);

router.route('/quiz/:quizId')
  .get(protect, adminOnly, getQuestionsByQuiz);

export default router;
