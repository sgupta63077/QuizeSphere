import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, BookOpen, Clock, Trophy, Sparkles, AlertCircle, ArrowUpRight, BarChart3, Star, CheckCircle, XCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch all quizzes
        const qRes = await api.get('/api/quizzes');
        setQuizzes(qRes.data);

        // Fetch user attempts
        const aRes = await api.get('/api/results/my-attempts');
        setAttempts(aRes.data);

        // Collect all categories dynamically
        const uniqueCats = ['All', ...new Set(qRes.data.map((q) => q.category))];
        setCategories(uniqueCats);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter quizzes based on search query and selected category
  const filteredQuizzes = quizzes.filter((q) => {
    const matchesSearch = q.title.toLowerCase().includes(search.toLowerCase()) || 
                          q.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || q.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate student statistics
  const totalAttempts = attempts.length;
  const passedAttempts = attempts.filter((a) => a.passed).length;
  const averagePercentage = totalAttempts > 0 
    ? (attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts).toFixed(1)
    : 0;

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Card & Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Welcome message */}
        <div className="lg:col-span-6 relative overflow-hidden bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl flex flex-col justify-between min-h-[200px]">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-36 h-36 bg-white/10 rounded-full blur-2xl"></div>
          <div className="space-y-2">
            <div className="px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-full inline-flex text-xs font-bold tracking-wide uppercase">
              Student Dashboard
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight">Welcome, {user?.username}!</h2>
            <p className="text-sm text-violet-100 max-w-sm">
              Let's evaluate your technical knowledge. Pick an active quiz below or check your results history.
            </p>
          </div>
          <div className="flex space-x-2 pt-4">
            <span className="flex items-center text-xs font-semibold px-3 py-1.5 bg-white/15 rounded-xl">
              <Star className="w-3.5 h-3.5 mr-1 text-amber-300 fill-amber-300" /> Standard User
            </span>
          </div>
        </div>

        {/* Aggregate Stats Cards */}
        <div className="lg:col-span-6 grid grid-cols-3 gap-4">
          {/* Stat 1 */}
          <div className="glass-card p-5 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
            <div className="p-3 bg-violet-500/10 text-violet-600 dark:text-indigo-400 rounded-2xl self-start">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-4">{totalAttempts}</p>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Attempts</p>
            </div>
          </div>
          {/* Stat 2 */}
          <div className="glass-card p-5 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl self-start">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-4">{passedAttempts}</p>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Passed Quizzes</p>
            </div>
          </div>
          {/* Stat 3 */}
          <div className="glass-card p-5 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
            <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl self-start">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-4">{averagePercentage}%</p>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Avg Percentage</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Quizzes List Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Available Quizzes list */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <h3 className="text-2xl font-extrabold tracking-tight flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-violet-500 animate-pulse" />
              <span>Available Assessments</span>
            </h3>
            
            {/* Search Input Box */}
            <div className="relative max-w-xs w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none transition"
                placeholder="Search quiz title..."
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-violet-600 text-white dark:bg-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-100 dark:border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Quizzes Grid */}
          {filteredQuizzes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredQuizzes.map((q) => (
                <div
                  key={q._id}
                  className="glass-card glass-card-hover p-6 rounded-3xl flex flex-col justify-between min-h-[220px]"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center flex-wrap gap-1.5">
                      <div className="flex gap-1.5 flex-wrap">
                        <span className="px-2.5 py-1 bg-violet-600/10 text-violet-600 dark:bg-indigo-500/15 dark:text-indigo-400 rounded-full text-[10px] font-extrabold uppercase tracking-wider">
                          {q.category}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          q.difficulty === 'Easy'
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : q.difficulty === 'Hard'
                            ? 'bg-red-500/10 text-red-500'
                            : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {q.difficulty || 'Medium'}
                        </span>
                      </div>
                      {q.negativeMarking && (
                        <span className="px-2 py-0.5 bg-red-500/10 text-red-500 rounded-full text-[9px] font-bold">
                          Negative Marking
                        </span>
                      )}
                    </div>
                    <h4 className="text-lg font-bold line-clamp-1">{q.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {q.description || 'No description provided for this assessment.'}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <div className="flex space-x-3 text-xs text-slate-500 dark:text-slate-400 font-semibold flex-wrap gap-y-1">
                      <span className="flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1" /> {q.duration}m
                      </span>
                      <span className="flex items-center">
                        <Trophy className="w-3.5 h-3.5 mr-1 text-amber-500" /> {q.totalMarks} M
                      </span>
                      <span className="flex items-center">
                        <BookOpen className="w-3.5 h-3.5 mr-1 text-violet-500" /> {q.questions?.length || 0} Qs
                      </span>
                    </div>

                    <button
                      onClick={() => navigate(`/quiz/${q._id}`)}
                      className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-600 text-white rounded-xl text-xs font-bold flex items-center shadow-lg shadow-violet-500/10"
                    >
                      <span>Start Quiz</span>
                      <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-white dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
              <AlertCircle className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No quizzes match your filters.</p>
            </div>
          )}
        </div>

        {/* Previous attempts sidebar list */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-xl font-extrabold tracking-tight">Recent Attempts</h3>
          
          {attempts.length > 0 ? (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {attempts.map((att) => (
                <div
                  key={att._id}
                  onClick={() => navigate(`/result/${att._id}`)}
                  className="glass-card p-4 rounded-2xl border border-slate-100 dark:border-slate-850 cursor-pointer hover:border-violet-500/40 transition-all space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-bold text-sm line-clamp-1">{att.quizId?.title || 'Deleted Quiz'}</h5>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                        {new Date(att.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {att.passed ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    )}
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">Score</span>
                    <span className={`font-bold ${att.passed ? 'text-emerald-500' : 'text-red-500'}`}>
                      {att.score}/{att.quizId?.totalMarks || 0} ({att.percentage}%)
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${att.passed ? 'bg-emerald-500' : 'bg-red-500'}`}
                      style={{ width: `${att.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 bg-white dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500">You haven't attempted any quizzes yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
