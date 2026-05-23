import mongoose from 'mongoose';

const ResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Optional to support public guest plays
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    playerName: {
      type: String,
      required: [true, 'Please provide the player name'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: false,
    },
    score: {
      type: Number,
      required: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    correctAnswers: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
    },
    passed: {
      type: Boolean,
      required: true,
    },
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Question',
          required: true,
        },
        selectedOption: {
          type: Number, // 0 to 3, or -1 if skipped
          default: -1,
        },
        isCorrect: {
          type: Boolean,
          default: false,
        },
      },
    ],
    timeTaken: {
      type: Number, // in seconds
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Result = mongoose.model('Result', ResultSchema);
export default Result;
