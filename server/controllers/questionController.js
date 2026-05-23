import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';

// Helper function to update Quiz total marks based on its questions
const updateQuizTotalMarks = async (quizId) => {
  const questions = await Question.find({ quizId });
  const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 0), 0);
  
  // Also dynamically update passing marks if it's currently 0 or more than total
  const quiz = await Quiz.findById(quizId);
  if (quiz) {
    quiz.totalMarks = totalMarks;
    if (quiz.passingMarks === 0 || quiz.passingMarks > totalMarks) {
      quiz.passingMarks = Math.round(totalMarks * 0.4); // Default passing is 40%
    }
    await quiz.save();
  }
};

// @desc    Get all questions for a quiz (Admin view)
// @route   GET /api/questions/quiz/:quizId
// @access  Private/Admin
export const getQuestionsByQuiz = async (req, res, next) => {
  try {
    const questions = await Question.find({ quizId: req.params.quizId });
    res.json(questions);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a question to a quiz
// @route   POST /api/questions
// @access  Private/Admin
export const createQuestion = async (req, res, next) => {
  try {
    const { quizId, questionText, options, correctOption, marks, explanation } = req.body;

    // Check if quiz exists
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    // Create question
    const question = await Question.create({
      quizId,
      questionText,
      options,
      correctOption,
      marks: marks || 1,
      explanation,
    });

    // Add reference to Quiz questions array
    quiz.questions.push(question._id);
    await quiz.save();

    // Recalculate Quiz Total Marks
    await updateQuizTotalMarks(quizId);

    res.status(201).json(question);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a question
// @route   PUT /api/questions/:id
// @access  Private/Admin
export const updateQuestion = async (req, res, next) => {
  try {
    const { questionText, options, correctOption, marks, explanation } = req.body;

    const question = await Question.findById(req.params.id);

    if (!question) {
      res.status(404);
      throw new Error('Question not found');
    }

    question.questionText = questionText || question.questionText;
    question.options = options || question.options;
    question.correctOption = correctOption !== undefined ? correctOption : question.correctOption;
    question.marks = marks !== undefined ? marks : question.marks;
    question.explanation = explanation !== undefined ? explanation : question.explanation;

    const updatedQuestion = await question.save();

    // Recalculate Quiz Total Marks
    await updateQuizTotalMarks(question.quizId);

    res.json(updatedQuestion);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a question
// @route   DELETE /api/questions/:id
// @access  Private/Admin
export const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      res.status(404);
      throw new Error('Question not found');
    }

    const quizId = question.quizId;

    // Remove reference from Quiz
    await Quiz.findByIdAndUpdate(quizId, {
      $pull: { questions: question._id },
    });

    // Delete question
    await question.deleteOne();

    // Recalculate Quiz Total Marks
    await updateQuizTotalMarks(quizId);

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
};
