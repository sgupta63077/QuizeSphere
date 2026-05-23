import User from '../models/User.js';
import Result from '../models/Result.js';

// @desc    Get all users (Admin view)
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user and their quiz attempts
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Do not allow deleting own admin account
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot delete your own admin account');
    }

    // Delete all results of this user
    await Result.deleteMany({ userId: user._id });

    // Delete user
    await user.deleteOne();

    res.json({ message: 'User and all their attempt records deleted successfully' });
  } catch (error) {
    next(error);
  }
};
