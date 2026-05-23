import Result from '../models/Result.js';
import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

// @desc    Submit quiz answers and calculate results
// @route   POST /api/results/submit
// @access  Public (Optionally Authenticated)
export const submitQuiz = async (req, res, next) => {
  try {
    const { quizId, playerName, email, answers, timeTaken } = req.body;

    // Fetch quiz details
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Fetch all correct answers for this quiz
    const questions = await Question.find({ quizId: quiz._id });

    let calculatedScore = 0;
    let correctCount = 0;
    const gradedAnswers = [];

    // Loop through all questions in this quiz to verify responses
    for (const q of questions) {
      const qIdStr = q._id.toString();
      // Find user response for this question
      const userAns = answers.find((ans) => ans.questionId === qIdStr);
      const selectedOption = userAns ? userAns.selectedOption : -1;

      let isCorrect = false;

      if (selectedOption === q.correctOption) {
        isCorrect = true;
        calculatedScore += q.marks;
        correctCount += 1;
      } else if (selectedOption !== -1) {
        // Incorrect answer (not skipped) -> Check negative marking
        isCorrect = false;
        if (quiz.negativeMarking) {
          calculatedScore -= quiz.negativeMarksPerQuestion;
        }
      } else {
        // Skipped
        isCorrect = false;
      }

      gradedAnswers.push({
        questionId: q._id,
        selectedOption,
        isCorrect,
      });
    }

    // Keep score non-negative
    if (calculatedScore < 0) {
      calculatedScore = 0;
    }

    // Calculate percentage
    const maxMarks = quiz.totalMarks || 1;
    const percentage = parseFloat(((calculatedScore / maxMarks) * 100).toFixed(2));
    const passed = calculatedScore >= quiz.passingMarks;

    // Fallback configurations for names
    const resolvedName = playerName || (req.user ? req.user.username : 'Guest Player');
    const resolvedEmail = email || (req.user ? req.user.email : undefined);

    // Save result to DB
    const result = await Result.create({
      userId: req.user ? req.user._id : undefined,
      quizId: quiz._id,
      playerName: resolvedName,
      email: resolvedEmail,
      score: calculatedScore,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      percentage,
      passed,
      answers: gradedAnswers,
      timeTaken,
    });

    // Return the graded outcome, including full question details (correct answers & explanations) for post-quiz review
    const populatedResult = await Result.findById(result._id)
      .populate('quizId', 'title category duration totalMarks passingMarks negativeMarking negativeMarksPerQuestion')
      .populate({
        path: 'answers.questionId',
        select: 'questionText options correctOption marks explanation',
      });

    res.status(201).json(populatedResult);
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's quiz attempts
// @route   GET /api/results/my-attempts
// @access  Private
export const getMyAttempts = async (req, res, next) => {
  try {
    const attempts = await Result.find({ userId: req.user._id })
      .populate('quizId', 'title category duration totalMarks passingMarks')
      .sort({ createdAt: -1 });

    res.json(attempts);
  } catch (error) {
    next(error);
  }
};

// @desc    Get global leaderboard (Calculated using Mongoose Aggregation)
// @route   GET /api/results/leaderboard
// @access  Private
export const getLeaderboard = async (req, res, next) => {
  try {
    // Pipeline:
    // 1. Group by userId
    // 2. Sum the scores, calculate avg percentage, count completed quizzes
    // 3. Sort by highest overall score and average percentage
    // 4. Lookup user profile info
    const leaderboard = await Result.aggregate([
      {
        $group: {
          _id: '$userId',
          totalQuizzes: { $sum: 1 },
          highestScore: { $max: '$score' },
          totalScore: { $sum: '$score' },
          averagePercentage: { $avg: '$percentage' },
          passedQuizzes: {
            $sum: { $cond: [{ $eq: ['$passed', true] }, 1, 0] },
          },
        },
      },
      {
        $sort: { averagePercentage: -1, totalScore: -1 },
      },
      {
        $limit: 20, // Top 20
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          _id: 1,
          totalQuizzes: 1,
          highestScore: 1,
          totalScore: 1,
          averagePercentage: { $round: ['$averagePercentage', 2] },
          passedQuizzes: 1,
          'user.username': 1,
          'user.email': 1,
        },
      },
    ]);

    res.json(leaderboard);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all quiz results (Admin only - for statistics/charts)
// @route   GET /api/results/all
// @access  Private/Admin
export const getAllResults = async (req, res, next) => {
  try {
    const results = await Result.find()
      .populate('userId', 'username email')
      .populate('quizId', 'title category totalMarks')
      .sort({ createdAt: -1 });

    res.json(results);
  } catch (error) {
    next(error);
  }
};

// @desc    Get result by ID
// @route   GET /api/results/:id
// @access  Public (Optionally Authenticated)
export const getResultById = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('quizId', 'title category duration totalMarks passingMarks negativeMarking negativeMarksPerQuestion')
      .populate({
        path: 'answers.questionId',
        select: 'questionText options correctOption marks explanation',
      });

    if (!result) {
      res.status(404);
      throw new Error('Result not found');
    }

    // Security: Only validate if the attempt has a registered user linked to it.
    if (result.userId && (!req.user || (result.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin'))) {
      res.status(403);
      throw new Error('Not authorized to view this result card');
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaderboard for a specific quiz (Sorted by highest score, then by fastest time)
// @route   GET /api/results/leaderboard/:quizId
// @access  Public
export const getQuizLeaderboard = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    
    const leaderboard = await Result.find({ quizId })
      .select('playerName email score totalQuestions correctAnswers timeTaken createdAt')
      .sort({ score: -1, timeTaken: 1 })
      .limit(10);

    res.json(leaderboard);
  } catch (error) {
    next(error);
  }
};
