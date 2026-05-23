import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Trophy, Clock, Award, CheckCircle2, XCircle, ChevronDown, ChevronUp, AlertCircle, ArrowLeft, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const ResultDetail = () => {
  const { id } = useParams(); // result ID
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  useEffect(() => {
    const fetchResultAndLeaderboard = async () => {
      try {
        setLoading(true);
        setError('');
        // Fetch Result details
        const { data } = await api.get(`/api/results/${id}`);
        setResult(data);

        // Spray confetti if passed
        if (data.passed) {
          triggerConfetti();
        }

        // Fetch Quiz-specific Leaderboard
        if (data.quizId?._id) {
          setLeaderboardLoading(true);
          const lbRes = await api.get(`/api/results/leaderboard/${data.quizId._id}`);
          setLeaderboard(lbRes.data);
        }
      } catch (err) {
        console.error('Failed to load result details:', err);
        setError(err.response?.data?.message || 'Failed to load attempt details.');
      } finally {
        setLoading(false);
        setLeaderboardLoading(false);
      }
    };

    fetchResultAndLeaderboard();
  }, [id]);

  const triggerConfetti = () => {
    const duration = 2.5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  const toggleExpandQuestion = (idx) => {
    setExpandedQuestion((prev) => (prev === idx ? null : idx));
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
        <AlertCircle className="w-12 h-12 mx-auto text-red-500" />
        <h3 className="text-xl font-bold">Failed to Load Details</h3>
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

  // Calculate statistics
  const totalQuestions = result.answers.length;
  const correctCount = result.answers.filter((a) => a.isCorrect).length;
  const skippedCount = result.answers.filter((a) => a.selectedOption === -1).length;
  const incorrectCount = totalQuestions - correctCount - skippedCount;

  // Chart data
  const chartData = [
    { name: 'Correct', value: correctCount, color: '#10B981' },
    { name: 'Incorrect', value: incorrectCount, color: '#EF4444' },
    { name: 'Skipped', value: skippedCount, color: '#6B7280' },
  ].filter((item) => item.value > 0);

  // Time conversion: seconds to MM:SS or Mm Ss
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}m ${remainingSecs}s`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center space-x-2 text-sm font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </button>

      {/* Main Score Glass Header Card */}
      <div className={`glass-card p-8 rounded-3xl border relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 ${
        result.passed
          ? 'border-emerald-500/25 bg-emerald-500/5 dark:border-emerald-500/20'
          : 'border-red-500/25 bg-red-500/5 dark:border-red-500/20'
      }`}>
        <div className="space-y-4 text-center md:text-left relative z-10">
          <div className={`px-4 py-1.5 rounded-full inline-flex text-xs font-black uppercase tracking-wider ${
            result.passed
              ? 'bg-emerald-500/10 text-emerald-500'
              : 'bg-red-500/10 text-red-500'
          }`}>
            {result.passed ? 'Passed Assessment' : 'Failed Assessment'}
          </div>
          
          <h2 className="text-3xl font-black tracking-tight">{result.quizId?.title || 'Quiz Attempt'}</h2>
          
          <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold">
            Player: <span className="text-slate-800 dark:text-slate-100 font-bold">{result.playerName}</span> {result.email && `(${result.email})`} • Completed: {new Date(result.createdAt).toLocaleString()}
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2">
            <span className="flex items-center text-sm font-semibold text-slate-500">
              <Clock className="w-4.5 h-4.5 mr-1.5 text-slate-400" />
              Time taken: {formatTime(result.timeTaken)}
            </span>
            <span className="flex items-center text-sm font-semibold text-slate-500">
              <Award className="w-4.5 h-4.5 mr-1.5 text-amber-500" />
              Passing limit: {result.quizId?.passingMarks} Marks
            </span>
          </div>
        </div>

        {/* Ring score dashboard */}
        <div className="relative flex items-center justify-center flex-shrink-0">
          <svg className="w-36 h-36">
            <circle
              className="text-slate-200 dark:text-slate-800"
              strokeWidth="10"
              stroke="currentColor"
              fill="transparent"
              r="60"
              cx="72"
              cy="72"
            />
            <circle
              className={`${result.passed ? 'text-emerald-500' : 'text-red-500'}`}
              strokeWidth="10"
              strokeDasharray={2 * Math.PI * 60}
              strokeDashoffset={2 * Math.PI * 60 * (1 - result.percentage / 100)}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="60"
              cx="72"
              cy="72"
              style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-3xl font-black block leading-none">{result.percentage}%</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase mt-1 block">
              {result.score}/{result.quizId?.totalMarks} Marks
            </span>
          </div>
        </div>
      </div>

      {/* Grid: Charts & Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Recharts Pie Chart panel */}
        <div className="md:col-span-7 glass-card p-6 rounded-3xl border border-slate-105 dark:border-slate-800 flex flex-col justify-between h-[300px]">
          <h4 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 mb-4">Response Distribution</h4>
          
          <div className="w-full h-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Breakdown counters */}
        <div className="md:col-span-5 grid grid-cols-1 gap-4">
          {/* Correct card */}
          <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Correct Options</p>
              <p className="text-2xl font-black text-emerald-500 mt-1">{correctCount} / {totalQuestions}</p>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          {/* Incorrect card */}
          <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Incorrect Options</p>
              <p className="text-2xl font-black text-red-500 mt-1">{incorrectCount} / {totalQuestions}</p>
            </div>
            <div className="p-3 bg-red-500/10 text-red-500 rounded-xl">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          {/* Skipped card */}
          <div className="glass-card p-5 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Skipped Questions</p>
              <p className="text-2xl font-black text-slate-500 mt-1">{skippedCount} / {totalQuestions}</p>
            </div>
            <div className="p-3 bg-slate-500/10 text-slate-500 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* QUIZ LEADERBOARD BOARD (TOP 10) */}
      <div className="space-y-4">
        <h3 className="text-xl font-extrabold tracking-tight flex items-center">
          <Trophy className="w-5.5 h-5.5 mr-2 text-violet-500" />
          <span>Top 10 Quiz Standing</span>
        </h3>

        {leaderboardLoading ? (
          <div className="p-12 flex justify-center bg-white dark:bg-slate-800/10 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <LoadingSpinner size="medium" />
          </div>
        ) : leaderboard.length > 0 ? (
          <div className="glass-card rounded-3xl border border-slate-100 dark:border-slate-800/80 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-100/50 dark:bg-slate-850/20 text-xs font-extrabold uppercase tracking-widest text-slate-400">
                    <th className="py-4 px-6 text-center w-20">Rank</th>
                    <th className="py-4 px-6">Player Name</th>
                    <th className="py-4 px-6 text-center">Score</th>
                    <th className="py-4 px-6 text-center">Correct Answers</th>
                    <th className="py-4 px-6 text-center">Time Taken</th>
                    <th className="py-4 px-6 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-semibold">
                  {leaderboard.map((item, idx) => {
                    const rank = idx + 1;
                    const isSelf = item._id === id; // Highlights the row matching the current player's submission ID!
                    
                    let medal = <span className="font-extrabold text-slate-400 dark:text-slate-500">#{rank}</span>;
                    if (rank === 1) medal = <span className="text-xl" title="First Place Gold">🥇</span>;
                    if (rank === 2) medal = <span className="text-xl" title="Second Place Silver">🥈</span>;
                    if (rank === 3) medal = <span className="text-xl" title="Third Place Bronze">🥉</span>;

                    return (
                      <tr
                        key={item._id}
                        className={`transition-colors ${
                          isSelf
                            ? 'bg-violet-600/10 dark:bg-indigo-500/15 border-l-4 border-violet-600 dark:border-indigo-500 hover:bg-violet-600/15 dark:hover:bg-indigo-500/20'
                            : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/10'
                        }`}
                      >
                        {/* Rank */}
                        <td className="py-4 px-6 text-center font-extrabold">
                          {medal}
                        </td>

                        {/* Player Name */}
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                              isSelf
                                ? 'bg-violet-600 text-white dark:bg-indigo-500'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            }`}>
                              {item.playerName?.substring(0, 2).toUpperCase() || 'GP'}
                            </div>
                            <div>
                              <span className="font-extrabold block">{item.playerName || 'Guest Player'}</span>
                              {isSelf && (
                                <span className="px-1.5 py-0.5 bg-violet-600/20 text-violet-600 dark:bg-indigo-500/25 dark:text-indigo-400 rounded-md text-[8px] font-black uppercase tracking-wider mt-0.5 inline-block">
                                  Your Attempt
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Score percentage */}
                        <td className="py-4 px-6 text-center font-bold text-base text-violet-600 dark:text-indigo-400">
                          {((item.score / (result.quizId?.totalMarks || 1)) * 100).toFixed(0)}%
                        </td>

                        {/* Correct Answers */}
                        <td className="py-4 px-6 text-center text-slate-500 dark:text-slate-400">
                          {item.correctAnswers} / {item.totalQuestions}
                        </td>

                        {/* Time Taken */}
                        <td className="py-4 px-6 text-center text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center"><Clock className="w-3.5 h-3.5 mr-1 text-slate-400" /> {formatTime(item.timeTaken)}</span>
                        </td>

                        {/* Submission Date */}
                        <td className="py-4 px-6 text-right text-slate-400 dark:text-slate-500 text-xs">
                          <span className="inline-flex items-center"><Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-450" /> {new Date(item.createdAt).toLocaleDateString()}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center p-8 bg-white dark:bg-slate-800/15 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
            <p className="text-xs font-bold text-slate-400">No attempts have been logged yet for this assessment. Complete your test to be the first!</p>
          </div>
        )}
      </div>

      {/* Questions Detailed Review Panel */}
      <div className="space-y-4">
        <h3 className="text-xl font-extrabold tracking-tight">Question Review Checklist</h3>

        <div className="space-y-4">
          {result.answers.map((ans, idx) => {
            const q = ans.questionId;
            if (!q) return null;

            const isExpanded = expandedQuestion === idx;
            const isUserCorrect = ans.isCorrect;
            const isUserSkipped = ans.selectedOption === -1;

            return (
              <div
                key={idx}
                className={`glass-card rounded-2xl border transition overflow-hidden ${
                  isUserSkipped
                    ? 'border-slate-200 dark:border-slate-800'
                    : isUserCorrect
                    ? 'border-emerald-500/20 dark:border-emerald-500/10'
                    : 'border-red-500/20 dark:border-red-500/10'
                }`}
              >
                <div
                  onClick={() => toggleExpandQuestion(idx)}
                  className="p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/10 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    {isUserSkipped ? (
                      <Clock className="w-5 h-5 text-slate-400 flex-shrink-0" />
                    ) : isUserCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    )}
                    <span className="font-bold text-sm leading-tight text-left">
                      Question {idx + 1}: <span className="line-clamp-1 font-semibold">{q.questionText}</span>
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <span className="text-xs font-bold mr-1">
                      {isUserCorrect ? `+${q.marks}` : isUserSkipped ? '0' : result.quizId?.negativeMarking ? `-${result.quizId?.negativeMarksPerQuestion}` : '0'} Mark{q.marks > 1 ? 's' : ''}
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-6 border-t border-slate-100 dark:border-slate-800/80 bg-slate-100/30 dark:bg-slate-900/10 space-y-6">
                    <h5 className="font-bold text-base leading-relaxed text-slate-800 dark:text-slate-100">
                      {q.questionText}
                    </h5>

                    <div className="grid grid-cols-1 gap-3">
                      {q.options.map((opt, optIdx) => {
                        const isCorrectOption = optIdx === q.correctOption;
                        const isUserSelection = optIdx === ans.selectedOption;

                        let optionStyle = 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-850/45';
                        let icon = null;

                        if (isCorrectOption) {
                          optionStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold';
                          icon = <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />;
                        } else if (isUserSelection && !isUserCorrect) {
                          optionStyle = 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-300 font-bold';
                          icon = <XCircle className="w-4.5 h-4.5 text-red-500 flex-shrink-0" />;
                        }

                        return (
                          <div
                            key={optIdx}
                            className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-3 ${optionStyle}`}
                          >
                            <span className="flex items-center space-x-3.5">
                              <div className={`w-5 h-5 rounded-md flex items-center justify-center font-extrabold text-[9px] ${
                                isCorrectOption
                                  ? 'bg-emerald-500 text-white'
                                  : isUserSelection
                                  ? 'bg-red-50 text-white'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                              }`}>
                                {String.fromCharCode(65 + optIdx)}
                              </div>
                              <span>{opt}</span>
                            </span>
                            {icon}
                          </div>
                        );
                      })}
                    </div>

                    {isUserSkipped && (
                      <div className="p-3.5 bg-slate-500/10 border border-slate-500/20 text-slate-650 dark:text-slate-400 rounded-xl text-xs font-semibold flex items-center">
                        <AlertCircle className="w-4.5 h-4.5 mr-2" />
                        <span>You skipped this question during the exam.</span>
                      </div>
                    )}

                    {q.explanation && (
                      <div className="p-5 bg-violet-600/5 dark:bg-indigo-500/5 border border-violet-500/10 dark:border-indigo-500/10 rounded-2xl space-y-2">
                        <h6 className="text-xs font-extrabold uppercase tracking-widest text-violet-600 dark:text-indigo-400">
                          Textbook Explanation
                        </h6>
                        <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-semibold">
                          {q.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8 border-t border-slate-100 dark:border-slate-800/80">
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-3.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl text-sm font-bold flex items-center justify-center space-x-1.5 transition"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
          <span>Back to Home</span>
        </button>
        {result.quizId?._id && (
          <button
            onClick={() => navigate(`/quiz/${result.quizId._id}`)}
            className="px-6 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-650 text-white rounded-2xl text-sm font-black shadow-lg shadow-violet-500/10 flex items-center justify-center space-x-1.5 transition"
          >
            <Trophy className="w-4.5 h-4.5" />
            <span>Play Again</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ResultDetail;
