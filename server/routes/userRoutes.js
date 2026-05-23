import express from 'express';
import { getAllUsers, deleteUser } from '../controllers/userController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, adminOnly, getAllUsers);

router.route('/:id')
  .delete(protect, adminOnly, deleteUser);

export default router;
