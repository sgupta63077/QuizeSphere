import mongoose from 'mongoose';

const QuestionSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    questionText: {
      type: String,
      required: [true, 'Please add a question text'],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, 'Please add options'],
      validate: {
        validator: function (val) {
          return val.length === 4;
        },
        message: 'A question must have exactly 4 options',
      },
    },
    correctOption: {
      type: Number,
      required: [true, 'Please specify the correct option index (0-3)'],
      min: [0, 'Correct option index cannot be less than 0'],
      max: [3, 'Correct option index cannot be greater than 3'],
    },
    marks: {
      type: Number,
      default: 1,
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Question = mongoose.model('Question', QuestionSchema);
export default Question;
