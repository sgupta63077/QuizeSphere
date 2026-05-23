import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { Clock, AlertTriangle, ChevronLeft, ChevronRight, HelpCircle, Send, CheckSquare, User, Mail, Play } from 'lucide-react';

const QuizPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Player Entry Screen state
  const [playerName, setPlayerName] = useState('');
  const [playerEmail, setPlayerEmail] = useState('');
  const [hasEnteredInfo, setHasEnteredInfo] = useState(false);
  const [entryError, setEntryError] = useState('');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // Stores answers as { [questionId]: selectedOptionIndex }
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [submitting, setSubmitting] = useState(false);

  const timerRef = useRef(null);

  // Pre-fill user profile info if logged in
  useEffect(() => {
    if (user) {
      setPlayerName(user.username);
      setPlayerEmail(user.email);
    }
  }, [user]);

  // Fetch quiz questions
  useEffect(() => {
    const startQuiz = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/api/quizzes/${id}/start`);
        setQuiz(data.quiz);
        setQuestions(data.questions);
        setTimeLeft(data.quiz.duration * 60); // minutes to seconds
      } catch (err) {
        console.error('Failed to start quiz:', err);
        setError(err.response?.data?.message || 'Failed to start quiz. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    startQuiz();
  }, [id]);

  // Handle countdown timer (Only active AFTER entering info)
  useEffect(() => {
    if (loading || error || timeLeft <= 0 || !hasEnteredInfo) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [loading, error, timeLeft, hasEnteredInfo]);

  const handleSelectOption = (questionId, optionIdx) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  // Build answers list in required backend structure
  const buildAnswersPayload = () => {
    return questions.map((q) => ({
      questionId: q._id,
      selectedOption: answers[q._id] !== undefined ? answers[q._id] : -1,
    }));
  };

  const handleStartQuiz = (e) => {
    e.preventDefault();
    setEntryError('');

    if (!playerName.trim()) {
      setEntryError('Full Name is required to start this assessment.');
      return;
    }

    setHasEnteredInfo(true);
  };

  const handleAutoSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const payload = {
        quizId: id,
        playerName: playerName.trim(),
        email: playerEmail.trim() || undefined,
        answers: buildAnswersPayload(),
        timeTaken: quiz.duration * 60 - timeLeft,
      };

      const { data } = await api.post('/api/results/submit', payload);
      navigate(`/result/${data._id}`);
    } catch (err) {
      console.error('Failed to auto-submit quiz:', err);
      alert('Time expired! Quiz was auto-submitted but could not save. Redirecting to dashboard.');
      navigate('/dashboard');
    }
  };

  const handleSubmitQuiz = async () => {
    const unansweredCount = questions.length - Object.keys(answers).length;
    let confirmMsg = 'Are you sure you want to submit your quiz?';
    
    if (unansweredCount > 0) {
      confirmMsg = `You have ${unansweredCount} unanswered questions. Are you sure you want to submit?`;
    }

    if (!window.confirm(confirmMsg)) return;

    if (submitting) return;
    setSubmitting(true);

    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const payload = {
        quizId: id,
        playerName: playerName.trim(),
        email: playerEmail.trim() || undefined,
        answers: buildAnswersPayload(),
        timeTaken: quiz.duration * 60 - timeLeft,
      };

      const { data } = await api.post('/api/results/submit', payload);
      navigate(`/result/${data._id}`);
    } catch (err) {
      console.error('Failed to submit quiz:', err);
      alert('An error occurred during submission. Please try again.');
      setSubmitting(false);
    }
  };

  // Formatting utility: seconds to MM:SS
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-16 p-8 glass-card rounded-3xl border border-red-500/20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 mx-auto text-red-500 animate-bounce" />
        <h3 className="text-xl font-bold">Quiz Loading Error</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold shadow-lg"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  // 1. RENDER PLAYER INFORMATION SCREEN
  if (!hasEnteredInfo) {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-violet-600/10 dark:bg-violet-600/15 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-indigo-600/10 dark:bg-indigo-600/15 blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>

        <div className="max-w-md w-full space-y-8 glass-card p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl relative">
          <div className="text-center space-y-3">
            <span className="px-2.5 py-1 bg-violet-600/10 text-violet-600 dark:bg-indigo-500/15 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider">
              Assessment Entry Portal
            </span>
            <h2 className="text-2xl font-black tracking-tight">{quiz.title}</h2>
            <p className="text-sm text-slate-550 dark:text-slate-405 leading-relaxed font-semibold">
              {quiz.description || 'Welcome! Please fill in your player information below to initiate your timer controlled assessment.'}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-center space-x-6 text-xs text-slate-500 font-bold">
            <span className="flex items-center"><Clock className="w-4 h-4 mr-1 text-slate-400" /> {quiz.duration} Minutes</span>
            <span className="flex items-center text-amber-500"><AlertTriangle className="w-4 h-4 mr-1 animate-pulse" /> Negative marks: {quiz.negativeMarking ? `Yes (-${quiz.negativeMarksPerQuestion})` : 'No'}</span>
          </div>

          {entryError && (
            <div className="flex items-center space-x-2 p-3.5 bg-red-500/10 border border-red-500/30 text-red-650 dark:text-red-400 rounded-2xl text-xs font-bold">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span>{entryError}</span>
            </div>
          )}

          <form onSubmit={handleStartQuiz} className="space-y-4">
            {/* Player Name */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                Full Name (Required)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-450">
                  <User className="w-4.5 h-4.5" />
                </div>
                <input
                  type="text"
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                  placeholder="e.g. John Doe"
                />
              </div>
            </div>

            {/* Player Email */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 pl-1">
                Email Address (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-450">
                  <Mail className="w-4.5 h-4.5" />
                </div>
                <input
                  type="email"
                  value={playerEmail}
                  onChange={(e) => setPlayerEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center py-3.5 px-4 text-sm font-extrabold text-white bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-750 rounded-2xl shadow-xl shadow-violet-500/10 inline-flex items-center space-x-1.5 transition"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Assessment</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. RENDER ACTIVE QUESTIONS SHEET
  const currentQuestion = questions[currentIdx];
  const selectedOption = answers[currentQuestion._id];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Panel */}
      <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-tight">{quiz.title}</h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span className="text-slate-450">Player: <span className="text-slate-850 dark:text-slate-200 font-bold">{playerName}</span></span>
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            <span className="flex items-center text-amber-500">
              <AlertTriangle className="w-4 h-4 mr-1 animate-pulse" />
              Negative marking: {quiz.negativeMarking ? `Yes (-${quiz.negativeMarksPerQuestion} per wrong answer)` : 'No'}
            </span>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center space-x-3 px-5 py-3 bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 rounded-2xl self-start md:self-auto shadow-md">
          <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
          <div>
            <p className="text-[10px] uppercase tracking-wider font-extrabold text-red-400">Time Remaining</p>
            <p className="text-xl font-black font-mono leading-none mt-0.5">{formatTime(timeLeft)}</p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
        <div
          className="bg-gradient-to-r from-violet-600 to-indigo-500 h-full rounded-full transition-all duration-300"
          style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        ></div>
      </div>

      {/* Main Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Question List Index */}
        <div className="lg:col-span-3 glass-card p-5 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
          <h4 className="text-sm font-extrabold uppercase tracking-widest text-slate-400">Questions</h4>
          
          <div className="grid grid-cols-5 gap-2.5">
            {questions.map((q, idx) => {
              const isAnswered = answers[q._id] !== undefined;
              const isActive = idx === currentIdx;
              
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-10 h-10 rounded-xl font-extrabold text-xs transition flex items-center justify-center border ${
                    isActive
                      ? 'border-violet-600 bg-violet-600 text-white dark:border-indigo-500 dark:bg-indigo-600'
                      : isAnswered
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-slate-200 dark:border-slate-850 bg-slate-100 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col space-y-2 text-[10px] font-bold text-slate-500">
            <div className="flex items-center"><div className="w-3.5 h-3.5 border border-violet-600 bg-violet-600 rounded mr-2"></div> Active Question</div>
            <div className="flex items-center"><div className="w-3.5 h-3.5 border border-emerald-500/30 bg-emerald-500/10 rounded mr-2"></div> Answered</div>
            <div className="flex items-center"><div className="w-3.5 h-3.5 border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 rounded mr-2"></div> Unanswered</div>
          </div>
        </div>

        {/* Right Side: Active Question MCQ Card */}
        <div className="lg:col-span-9 space-y-6">
          <div className="glass-card p-8 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-8 relative">
            <div className="flex justify-between items-center">
              <span className="flex items-center text-xs font-bold text-slate-400">
                <HelpCircle className="w-4 h-4 mr-1" /> Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="px-2.5 py-1 bg-violet-600/10 text-violet-600 dark:bg-indigo-500/10 dark:text-indigo-400 rounded-lg text-xs font-bold">
                {currentQuestion.marks} Mark{currentQuestion.marks > 1 ? 's' : ''}
              </span>
            </div>

            {/* Question Text */}
            <h3 className="text-xl font-bold leading-relaxed">{currentQuestion.questionText}</h3>

            {/* Option Choices */}
            <div className="grid grid-cols-1 gap-4">
              {currentQuestion.options.map((opt, optIdx) => {
                const isSelected = selectedOption === optIdx;
                
                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(currentQuestion._id, optIdx)}
                    className={`w-full text-left p-5 rounded-2xl border text-sm font-semibold transition flex items-center space-x-3.5 ${
                      isSelected
                        ? 'border-violet-600 bg-violet-600/5 text-violet-700 dark:border-indigo-500 dark:bg-indigo-500/5 dark:text-indigo-300 shadow-md ring-1 ring-violet-600 dark:ring-indigo-500'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {/* Alphabet index */}
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-extrabold text-[10px] transition ${
                      isSelected
                        ? 'bg-violet-600 text-white dark:bg-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </div>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center gap-4">
            <button
              onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
              disabled={currentIdx === 0}
              className="px-5 py-3.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl text-sm font-bold flex items-center space-x-1.5 transition disabled:opacity-40"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Previous</span>
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx((p) => Math.min(questions.length - 1, p + 1))}
                className="px-5 py-3.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold flex items-center space-x-1.5 transition"
              >
                <span>Next Question</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                disabled={submitting}
                className="px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white rounded-2xl text-sm font-black shadow-lg shadow-emerald-500/10 flex items-center space-x-1.5 transition disabled:opacity-50"
              >
                <CheckSquare className="w-4.5 h-4.5" />
                <span>{submitting ? 'Submitting...' : 'Submit Assessment'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizPlayer;
