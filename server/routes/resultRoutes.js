import express from 'express';
import {
  submitQuiz,
  getMyAttempts,
  getLeaderboard,
  getAllResults,
  getResultById,
  getQuizLeaderboard,
} from '../controllers/resultController.js';
import { protect, optionalProtect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/submit', optionalProtect, submitQuiz);
router.get('/my-attempts', protect, getMyAttempts);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/leaderboard/:quizId', getQuizLeaderboard);
router.get('/all', protect, adminOnly, getAllResults);
router.get('/:id', optionalProtect, getResultById);

export default router;
