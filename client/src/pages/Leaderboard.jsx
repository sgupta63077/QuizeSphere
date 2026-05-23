import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Trophy, Award, Search, User, Clock, Calendar, ArrowLeft, BookOpen } from 'lucide-react';

const Leaderboard = () => {
  const { quizId } = useParams(); // If present, we display a specific quiz's leaderboard
  const navigate = useNavigate();
  const isQuizSpecific = !!quizId;

  const [leaderboard, setLeaderboard] = useState([]);
  const [quizInfo, setQuizInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchLeaderboardData = async () => {
      try {
        setLoading(true);
        if (isQuizSpecific) {
          // Fetch specific quiz leaderboard
          const { data } = await api.get(`/api/results/leaderboard/${quizId}`);
          setLeaderboard(data);

          // Optionally fetch quiz details to show title
          try {
            const qRes = await api.get(`/api/quizzes/${quizId}`);
            setQuizInfo(qRes.data);
          } catch (e) {
            console.error('Failed to load quiz metadata:', e);
          }
        } else {
          // Fetch global aggregated leaderboard
          const { data } = await api.get('/api/results/leaderboard');
          setLeaderboard(data);
        }
      } catch (error) {
        console.error('Failed to load leaderboard standings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboardData();
  }, [quizId, isQuizSpecific]);

  const filteredLeaderboard = leaderboard.filter((item) => {
    const name = isQuizSpecific ? item.playerName : item.user?.username;
    return name?.toLowerCase().includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Split top three and remaining users
  const topThree = leaderboard.slice(0, 3);
  const remaining = filteredLeaderboard.slice(3);

  // Podium sorting orders: [Second Place, First Place, Third Place]
  const sortedPodium = [];
  if (topThree[1]) sortedPodium.push({ ...topThree[1], rank: 2, trophyColor: 'text-slate-400', podiumHeight: 'h-36 sm:h-44' });
  if (topThree[0]) sortedPodium.push({ ...topThree[0], rank: 1, trophyColor: 'text-amber-400 animate-float', podiumHeight: 'h-44 sm:h-52' });
  if (topThree[2]) sortedPodium.push({ ...topThree[2], rank: 3, trophyColor: 'text-orange-500', podiumHeight: 'h-28 sm:h-36' });

  // Time conversion: seconds to MM:SS or Mm Ss
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}m ${remainingSecs}s`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Top back button for quiz-specific board */}
      {isQuizSpecific && (
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-2 text-sm font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      )}

      {/* Page header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex p-3 bg-violet-600/10 dark:bg-indigo-500/10 text-violet-600 dark:text-indigo-400 rounded-3xl animate-float">
          <Trophy className="w-8 h-8" />
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          {isQuizSpecific ? `${quizInfo?.title || 'Quiz'} Leaderboard` : 'Global Highscore Standing'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
          {isQuizSpecific
            ? `Top performers for "${quizInfo?.title}". Completed attempts are sorted by highest score and fastest speeds.`
            : 'Evaluate your performance standing against the brightest developers. Standings recalculate live as tests complete.'}
        </p>
      </div>

      {/* Podium Representation (Top 3) */}
      {topThree.length > 0 ? (
        <div className="flex flex-col sm:flex-row items-end justify-center gap-6 sm:gap-2 pt-8">
          {sortedPodium.map((spot, idx) => {
            const displayName = isQuizSpecific ? spot.playerName : spot.user?.username;
            const percentageScore = isQuizSpecific 
              ? ((spot.score / (quizInfo?.totalMarks || 1)) * 100).toFixed(0)
              : spot.averagePercentage;
              
            return (
              <div
                key={idx}
                className={`w-full sm:w-56 flex flex-col items-center relative ${
                  spot.rank === 1 ? 'order-1 sm:order-2 z-10 -translate-y-2' : spot.rank === 2 ? 'order-2 sm:order-1' : 'order-3'
                }`}
              >
                {/* Floating Rank Crown Badge */}
                <div className="absolute top-0 -mt-7 flex flex-col items-center">
                  <div className={`p-2 bg-slate-900/90 backdrop-blur border text-white rounded-full flex items-center justify-center w-9 h-9 shadow font-extrabold text-sm ${
                    spot.rank === 1 ? 'border-amber-400 ring-4 ring-amber-400/20' : spot.rank === 2 ? 'border-slate-400' : 'border-orange-500'
                  }`}>
                    {spot.rank}
                  </div>
                </div>

                {/* Podium Block Card */}
                <div className={`w-full glass-card rounded-3xl border p-6 flex flex-col items-center justify-between shadow-2xl relative ${spot.podiumHeight}`}>
                  <div className="absolute top-0 right-0 -mr-4 -mt-4 w-20 h-20 bg-white/5 rounded-full blur-xl"></div>
                  
                  <div className="text-center space-y-2 mt-2">
                    <div className={`w-14 h-14 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 text-white flex items-center justify-center font-black text-lg shadow-lg mx-auto ${
                      spot.rank === 1 ? 'ring-4 ring-violet-500/20 border-2 border-amber-300' : ''
                    }`}>
                      {displayName?.substring(0, 2).toUpperCase()}
                    </div>

                    <div>
                      <h4 className="font-extrabold text-sm line-clamp-1">{displayName}</h4>
                      <p className="text-[10px] text-slate-450 font-bold tracking-wider uppercase">
                        {spot.rank === 1 ? 'Quiz Champion' : spot.rank === 2 ? 'Elite Competitor' : 'Grand Scholar'}
                      </p>
                    </div>
                  </div>

                  {/* Score details */}
                  <div className="w-full text-center border-t border-slate-100 dark:border-slate-800/80 pt-3 mt-3">
                    <span className="text-base font-black block leading-none">{percentageScore}%</span>
                    <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1 block tracking-wider">
                      {isQuizSpecific 
                        ? `${spot.correctAnswers} / ${spot.totalQuestions} Qs` 
                        : `${spot.passedQuizzes} / ${spot.totalQuizzes} Passed`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center p-12 bg-white dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl max-w-md mx-auto space-y-3">
          <Trophy className="w-10 h-10 mx-auto text-slate-400" />
          <p className="text-sm font-semibold text-slate-500">No attempts have been logged yet for this assessment.</p>
        </div>
      )}

      {/* Standings list and search filter */}
      {leaderboard.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <h3 className="text-xl font-extrabold tracking-tight">Full Standings Registry</h3>

            {/* Search filter */}
            <div className="relative max-w-xs w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9.5 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-2xl text-xs font-semibold focus:ring-2 focus:ring-violet-500 outline-none transition"
                placeholder="Search player by name..."
              />
            </div>
          </div>

          {/* Table rankings */}
          {remaining.length > 0 || (filteredLeaderboard.length > 3 && search === '') ? (
            <div className="glass-card rounded-3xl border border-slate-100 dark:border-slate-800/80 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-100/50 dark:bg-slate-850/20 text-xs font-extrabold uppercase tracking-widest text-slate-400">
                      <th className="py-4.5 px-6 w-20">Rank</th>
                      <th className="py-4.5 px-6">Player</th>
                      <th className="py-4.5 px-6 text-center">{isQuizSpecific ? 'Correct Answers' : 'Quizzes Completed'}</th>
                      <th className="py-4.5 px-6 text-center">{isQuizSpecific ? 'Speed Time' : 'Trophies Passed'}</th>
                      <th className="py-4.5 px-6 text-right">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-semibold">
                    {remaining.map((item, idx) => {
                      const overallRank = idx + 4;
                      const displayName = isQuizSpecific ? item.playerName : item.user?.username;
                      const percentageScore = isQuizSpecific 
                        ? ((item.score / (quizInfo?.totalMarks || 1)) * 100).toFixed(0)
                        : item.averagePercentage;

                      return (
                        <tr
                          key={item._id}
                          className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors"
                        >
                          {/* Rank index */}
                          <td className="py-4 px-6 font-extrabold text-slate-400 dark:text-slate-500">
                            #{overallRank}
                          </td>
                          
                          {/* Player identity card */}
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600/15 to-indigo-500/15 text-violet-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                                {displayName?.substring(0, 2).toUpperCase()}
                              </div>
                              <span className="font-bold text-slate-800 dark:text-slate-100">{displayName}</span>
                            </div>
                          </td>

                          {/* Stat 1 */}
                          <td className="py-4 px-6 text-center text-slate-500 dark:text-slate-400">
                            {isQuizSpecific ? (
                              <span>{item.correctAnswers} / {item.totalQuestions} Qs</span>
                            ) : (
                              <span className="inline-flex items-center"><BookOpen className="w-3.5 h-3.5 mr-1 text-slate-450" /> {item.totalQuizzes}</span>
                            )}
                          </td>

                          {/* Stat 2 */}
                          <td className="py-4 px-6 text-center text-slate-500 dark:text-slate-400">
                            {isQuizSpecific ? (
                              <span className="inline-flex items-center"><Clock className="w-3.5 h-3.5 mr-1 text-slate-450" /> {formatTime(item.timeTaken)}</span>
                            ) : (
                              <span className="inline-flex items-center"><Award className="w-3.5 h-3.5 mr-1 text-emerald-500" /> {item.passedQuizzes} / {item.totalQuizzes}</span>
                            )}
                          </td>

                          {/* Percentage score */}
                          <td className="py-4 px-6 text-right font-black text-violet-600 dark:text-indigo-400 text-base">
                            {percentageScore}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : search !== '' && remaining.length === 0 ? (
            <div className="text-center p-12 bg-white dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
              <Search className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-650" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-450">No rankings match your query.</p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
