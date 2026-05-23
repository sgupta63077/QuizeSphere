import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';

// @desc    Get all quizzes with optional search/category filter
// @route   GET /api/quizzes
// @access  Private
export const getQuizzes = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    let query = {};

    // Search filter
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Only admin can see unpublished quizzes
    if (req.user && req.user.role !== 'admin') {
      query.published = true;
    }

    // Find quizzes and populate questions count
    const quizzes = await Quiz.find(query)
      .populate('creator', 'username')
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single quiz details
// @route   GET /api/quizzes/:id
// @access  Private
export const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('creator', 'username')
      .populate('questions');

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

// @desc    Get quiz questions for starting a quiz (Excludes correct answers to prevent cheating)
// @route   GET /api/quizzes/:id/start
// @access  Private
export const getQuizQuestions = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Fetch questions and select only safe fields
    const questions = await Question.find({ quizId: quiz._id })
      .select('questionText options marks');

    // Randomize/shuffle questions if needed
    // Let's implement question shuffling
    const shuffledQuestions = questions.sort(() => 0.5 - Math.random());

    res.json({
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        duration: quiz.duration,
        totalMarks: quiz.totalMarks,
        negativeMarking: quiz.negativeMarking,
        negativeMarksPerQuestion: quiz.negativeMarksPerQuestion,
      },
      questions: shuffledQuestions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new quiz (with inline questions)
// @route   POST /api/quizzes/create
// @access  Private/Admin
export const createQuiz = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      duration,
      totalMarks,
      passingMarks,
      negativeMarking,
      negativeMarksPerQuestion,
      thumbnail,
      published,
      questions,
    } = req.body;

    const quiz = await Quiz.create({
      title,
      description,
      category,
      difficulty: difficulty || 'Medium',
      duration,
      totalMarks: totalMarks || 0,
      passingMarks: passingMarks || 0,
      negativeMarking,
      negativeMarksPerQuestion: negativeMarksPerQuestion || 0,
      thumbnail: thumbnail || '',
      published: published !== undefined ? published : true,
      creator: req.user._id,
      questions: [],
    });

    let questionIds = [];
    let calculatedTotalMarks = 0;

    if (questions && questions.length > 0) {
      const questionsWithQuizId = questions.map((q) => {
        calculatedTotalMarks += parseInt(q.marks || 1);
        return {
          quizId: quiz._id,
          questionText: q.questionText,
          options: q.options,
          correctOption: parseInt(q.correctOption),
          marks: parseInt(q.marks || 1),
          explanation: q.explanation || '',
        };
      });

      const createdQuestions = await Question.insertMany(questionsWithQuizId);
      questionIds = createdQuestions.map((q) => q._id);
    }

    quiz.questions = questionIds;
    quiz.totalMarks = calculatedTotalMarks || quiz.totalMarks || 0;
    if (quiz.passingMarks === 0) {
      quiz.passingMarks = Math.round(quiz.totalMarks * 0.4);
    }

    const updatedQuiz = await quiz.save();
    const populatedQuiz = await Quiz.findById(updatedQuiz._id).populate('questions');
    res.status(201).json(populatedQuiz);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a quiz and its questions
// @route   PUT /api/quizzes/:id
// @access  Private/Admin
export const updateQuiz = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      duration,
      totalMarks,
      passingMarks,
      negativeMarking,
      negativeMarksPerQuestion,
      thumbnail,
      published,
      questions,
    } = req.body;

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    quiz.title = title !== undefined ? title : quiz.title;
    quiz.description = description !== undefined ? description : quiz.description;
    quiz.category = category !== undefined ? category : quiz.category;
    quiz.difficulty = difficulty !== undefined ? difficulty : quiz.difficulty;
    quiz.duration = duration !== undefined ? duration : quiz.duration;
    quiz.passingMarks = passingMarks !== undefined ? passingMarks : quiz.passingMarks;
    quiz.negativeMarking = negativeMarking !== undefined ? negativeMarking : quiz.negativeMarking;
    quiz.negativeMarksPerQuestion =
      negativeMarksPerQuestion !== undefined ? negativeMarksPerQuestion : quiz.negativeMarksPerQuestion;
    quiz.thumbnail = thumbnail !== undefined ? thumbnail : quiz.thumbnail;
    quiz.published = published !== undefined ? published : quiz.published;

    if (questions !== undefined) {
      // Delete existing questions
      await Question.deleteMany({ quizId: quiz._id });

      let questionIds = [];
      let calculatedTotalMarks = 0;

      if (questions.length > 0) {
        const questionsWithQuizId = questions.map((q) => {
          calculatedTotalMarks += parseInt(q.marks || 1);
          return {
            quizId: quiz._id,
            questionText: q.questionText,
            options: q.options,
            correctOption: parseInt(q.correctOption),
            marks: parseInt(q.marks || 1),
            explanation: q.explanation || '',
          };
        });

        const createdQuestions = await Question.insertMany(questionsWithQuizId);
        questionIds = createdQuestions.map((q) => q._id);
      }

      quiz.questions = questionIds;
      quiz.totalMarks = calculatedTotalMarks;
    }

    const updatedQuiz = await quiz.save();
    const populatedQuiz = await Quiz.findById(updatedQuiz._id).populate('questions');
    res.json(populatedQuiz);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a quiz & all associated questions
// @route   DELETE /api/quizzes/:id
// @access  Private/Admin
export const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Delete all questions associated with this quiz
    await Question.deleteMany({ quizId: quiz._id });

    // Delete all attempt results / leaderboard entries associated with this quiz
    await Result.deleteMany({ quizId: quiz._id });

    // Delete the quiz itself
    await quiz.deleteOne();

    res.json({ message: 'Quiz, questions, and attempt results recursively deleted successfully' });
  } catch (error) {
    next(error);
  }
};
