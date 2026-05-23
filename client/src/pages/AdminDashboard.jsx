import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Users, BookOpen, Trophy, Plus, ShieldAlert, BarChart3, Trash2, Edit, CheckCircle, Search, Mail, Settings, Copy } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell } from 'recharts';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, quizzes, users

  const [userSearch, setUserSearch] = useState('');
  const [quizSearch, setQuizSearch] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const uRes = await api.get('/api/users');
      setUsers(uRes.data);

      const qRes = await api.get('/api/quizzes');
      setQuizzes(qRes.data);

      const rRes = await api.get('/api/results/all');
      setResults(rRes.data);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete user "${name}"? This will recursively purge all their quiz attempts!`)) return;
    try {
      await api.delete(`/api/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      // Re-fetch history to update charts
      const rRes = await api.get('/api/results/all');
      setResults(rRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleDeleteQuiz = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete quiz "${title}"? This will recursively purge all its questions and submissions!`)) return;
    try {
      await api.delete(`/api/quizzes/${id}`);
      setQuizzes((prev) => prev.filter((q) => q._id !== id));
      // Re-fetch history to update charts
      const rRes = await api.get('/api/results/all');
      setResults(rRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete quiz');
    }
  };

  const handleTogglePublished = async (quizId, currentStatus) => {
    try {
      await api.put(`/api/quizzes/${quizId}`, { published: !currentStatus });
      setQuizzes((prev) =>
        prev.map((q) => (q._id === quizId ? { ...q, published: !currentStatus } : q))
      );
    } catch (err) {
      console.error('Failed to toggle published status:', err);
      alert('Failed to update published status');
    }
  };

  const getAttemptsCount = (quizId) => {
    return results.filter((r) => r.quizId?._id === quizId || r.quizId === quizId).length;
  };

  const handleCopyLink = (quizId) => {
    const shareUrl = `${window.location.origin}/quiz/${quizId}`;
    navigator.clipboard.writeText(shareUrl);
    alert('Quiz share link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Calculate statistics
  const totalQuizzesCount = quizzes.length;
  const totalUsersCount = users.length;
  const totalAttemptsCount = results.length;
  const averagePercentage = totalAttemptsCount > 0
    ? (results.reduce((sum, r) => sum + r.percentage, 0) / totalAttemptsCount).toFixed(1)
    : 0;

  // Render Charts Data
  // Chart 1: Completed attempts over time (grouped by date)
  const completionsByDate = {};
  results.slice().reverse().forEach((r) => {
    const date = new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    completionsByDate[date] = (completionsByDate[date] || 0) + 1;
  });
  const dateChartData = Object.keys(completionsByDate).map((date) => ({
    date,
    Completions: completionsByDate[date],
  })).slice(-10); // Last 10 days

  // Chart 2: Category Average Score %
  const categoryStats = {};
  results.forEach((r) => {
    const category = r.quizId?.category || 'General';
    if (!categoryStats[category]) {
      categoryStats[category] = { totalPercentage: 0, count: 0 };
    }
    categoryStats[category].totalPercentage += r.percentage;
    categoryStats[category].count += 1;
  });
  const categoryChartData = Object.keys(categoryStats).map((cat) => ({
    category: cat,
    Average: parseFloat((categoryStats[cat].totalPercentage / categoryStats[cat].count).toFixed(1)),
  }));

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredQuizzes = quizzes.filter((q) =>
    q.title.toLowerCase().includes(quizSearch.toLowerCase()) ||
    q.category.toLowerCase().includes(quizSearch.toLowerCase())
  );

  const colorsList = ['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#3B82F6', '#8B5CF6'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center">
            <ShieldAlert className="w-8 h-8 mr-2.5 text-violet-600 dark:text-indigo-400" />
            <span>Administrative Panel</span>
          </h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Monitor quiz analytics, manage user listings, and build custom skills assessments.
          </p>
        </div>

        <button
          onClick={() => navigate('/admin/quiz/new')}
          className="px-5 py-3 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-600 text-white rounded-2xl text-sm font-bold flex items-center shadow-lg shadow-violet-500/10 self-start sm:self-auto"
        >
          <Plus className="w-5 h-5 mr-1.5" />
          <span>Create New Quiz</span>
        </button>
      </div>

      {/* Metric summary grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800/80 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">Total Quizzes</p>
            <p className="text-3xl font-black">{totalQuizzesCount}</p>
          </div>
          <div className="p-4 bg-violet-600/15 text-violet-600 dark:text-indigo-400 rounded-2xl">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>
        {/* Metric 2 */}
        <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800/80 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">Registered Users</p>
            <p className="text-3xl font-black">{totalUsersCount}</p>
          </div>
          <div className="p-4 bg-emerald-500/15 text-emerald-500 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
        </div>
        {/* Metric 3 */}
        <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800/80 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">Completions</p>
            <p className="text-3xl font-black">{totalAttemptsCount}</p>
          </div>
          <div className="p-4 bg-amber-500/15 text-amber-500 rounded-2xl">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>
        {/* Metric 4 */}
        <div className="glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800/80 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-slate-400 uppercase tracking-wider">Class Average</p>
            <p className="text-3xl font-black">{averagePercentage}%</p>
          </div>
          <div className="p-4 bg-indigo-500/15 text-indigo-500 rounded-2xl">
            <BarChart3 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 dark:border-slate-850 gap-2">
        {['overview', 'quizzes', 'users'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-3 border-b-2 font-bold text-sm transition capitalize ${
              activeTab === tab
                ? 'border-violet-600 text-violet-600 dark:border-indigo-500 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Attempt activity chart */}
          <div className="lg:col-span-7 glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800 h-[380px] flex flex-col justify-between shadow-lg">
            <div>
              <h4 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 mb-1">Assessment Completion Trends</h4>
              <p className="text-[10px] font-bold text-slate-450 mb-4">Total completions logged in chronological batches</p>
            </div>
            
            <div className="w-full h-full">
              {dateChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={dateChartData}>
                    <defs>
                      <linearGradient id="colorCompletions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="Completions" stroke="#6366F1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCompletions)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs font-bold text-slate-400">No attempts logged yet.</div>
              )}
            </div>
          </div>

          {/* Category chart */}
          <div className="lg:col-span-5 glass-card p-6 rounded-3xl border border-slate-100 dark:border-slate-800 h-[380px] flex flex-col justify-between shadow-lg">
            <div>
              <h4 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 mb-1">Category Average Scores</h4>
              <p className="text-[10px] font-bold text-slate-450 mb-4">Performance average % distributions across fields</p>
            </div>

            <div className="w-full h-full">
              {categoryChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={categoryChartData}>
                    <XAxis dataKey="category" stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="Average" radius={[8, 8, 0, 0]}>
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colorsList[index % colorsList.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs font-bold text-slate-400">No categoric scores to display.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab Panels: Quizzes */}
      {activeTab === 'quizzes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <h3 className="text-xl font-extrabold tracking-tight">Active Quizzes</h3>

            {/* Quiz search */}
            <div className="relative max-w-xs w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={quizSearch}
                onChange={(e) => setQuizSearch(e.target.value)}
                className="w-full pl-9.5 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-2xl text-xs font-semibold focus:ring-2 focus:ring-violet-500 outline-none transition"
                placeholder="Search by title/category..."
              />
            </div>
          </div>

          {/* Quizzes Table List */}
          {filteredQuizzes.length > 0 ? (
            <div className="glass-card rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/85 bg-slate-100/50 dark:bg-slate-850/20 text-xs font-extrabold uppercase tracking-widest text-slate-400">
                      <th className="py-4.5 px-6">Quiz Title</th>
                      <th className="py-4.5 px-6">Category</th>
                      <th className="py-4.5 px-6 text-center">Duration</th>
                      <th className="py-4.5 px-6 text-center">Questions</th>
                      <th className="py-4.5 px-6 text-center">Total Marks</th>
                      <th className="py-4.5 px-6 text-center">Attempts</th>
                      <th className="py-4.5 px-6 text-center">Status</th>
                      <th className="py-4.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-semibold">
                    {filteredQuizzes.map((q) => (
                      <tr key={q._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                        <td className="py-4.5 px-6 font-bold">{q.title}</td>
                        <td className="py-4.5 px-6">
                          <span className="px-2.5 py-0.5 bg-violet-600/10 text-violet-600 dark:bg-indigo-500/10 dark:text-indigo-400 rounded-full text-[10px] font-bold uppercase">
                            {q.category}
                          </span>
                        </td>
                        <td className="py-4.5 px-6 text-center text-slate-500 dark:text-slate-400">{q.duration}m</td>
                        <td className="py-4.5 px-6 text-center text-slate-500 dark:text-slate-400">{q.questions.length}</td>
                        <td className="py-4.5 px-6 text-center text-slate-500 dark:text-slate-400">{q.totalMarks}</td>
                        <td className="py-4.5 px-6 text-center font-bold text-violet-650 dark:text-indigo-400">
                          {getAttemptsCount(q._id)}
                        </td>
                        <td className="py-4.5 px-6 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePublished(q._id, q.published)}
                            className={`px-3 py-1 rounded-xl text-[10px] font-extrabold uppercase transition ${
                              q.published
                                ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                                : 'bg-slate-500/10 text-slate-500 hover:bg-slate-500/20'
                            }`}
                          >
                            {q.published ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="py-4.5 px-6 text-right">
                          <div className="flex items-center justify-end space-x-2.5">
                            <button
                              onClick={() => navigate(`/leaderboard/${q._id}`)}
                              className="p-2 rounded-xl text-slate-450 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                              title="View Leaderboard"
                            >
                              <Trophy className="w-4.5 h-4.5" />
                            </button>
                            <button
                              onClick={() => handleCopyLink(q._id)}
                              className="p-2 rounded-xl text-slate-450 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                              title="Copy unique share link"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => navigate(`/admin/quiz/edit/${q._id}`)}
                              className="p-2 rounded-xl text-slate-450 hover:text-violet-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                              title="Edit Quiz details and questions list"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteQuiz(q._id, q.title)}
                              className="p-2 rounded-xl text-slate-450 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                              title="Delete quiz recursively"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center p-12 bg-white dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-650" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No quizzes matched your search.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab Panels: Users */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <h3 className="text-xl font-extrabold tracking-tight">Active Users</h3>

            {/* User search */}
            <div className="relative max-w-xs w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-9.5 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-2xl text-xs font-semibold focus:ring-2 focus:ring-violet-500 outline-none transition"
                placeholder="Search by username/email..."
              />
            </div>
          </div>

          {/* Users Table List */}
          {filteredUsers.length > 0 ? (
            <div className="glass-card rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/85 bg-slate-100/50 dark:bg-slate-850/20 text-xs font-extrabold uppercase tracking-widest text-slate-400">
                      <th className="py-4.5 px-6">User Details</th>
                      <th className="py-4.5 px-6">Email Address</th>
                      <th className="py-4.5 px-6 text-center">Account Role</th>
                      <th className="py-4.5 px-6 text-center">Registered Date</th>
                      <th className="py-4.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-semibold">
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                        <td className="py-4.5 px-6">
                          <div className="flex items-center space-x-3.5">
                            <div className="w-8.5 h-8.5 rounded-full bg-gradient-to-tr from-violet-600/15 to-indigo-500/15 text-violet-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                              {u.username.substring(0, 2).toUpperCase()}
                            </div>
                            <span className="font-extrabold">{u.username}</span>
                          </div>
                        </td>
                        <td className="py-4.5 px-6 text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center"><Mail className="w-4 h-4 mr-1.5 text-slate-400" /> {u.email}</span>
                        </td>
                        <td className="py-4.5 px-6 text-center text-slate-500 dark:text-slate-400 capitalize">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            u.role === 'admin' ? 'bg-red-500/10 text-red-500' : 'bg-slate-500/10 text-slate-500'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4.5 px-6 text-center text-slate-500 dark:text-slate-400">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4.5 px-6 text-right">
                          <button
                            onClick={() => handleDeleteUser(u._id, u.username)}
                            className="p-2 rounded-xl text-slate-450 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                            title="Delete user account and all attempts history"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center p-12 bg-white dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
              <Users className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-650" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No users matched your search query.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
