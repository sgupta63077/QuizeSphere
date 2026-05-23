import express from 'express';
import { getQuizLeaderboard } from '../controllers/resultController.js';

const router = express.Router();

router.get('/:quizId', getQuizLeaderboard);

export default router;
