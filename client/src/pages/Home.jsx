import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Trophy, ShieldAlert, Sparkles, BookOpen, Clock, ChevronRight, Zap } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const stats = [
    { label: 'Active Quizzes', value: '150+', icon: BookOpen, color: 'from-violet-600 to-indigo-500' },
    { label: 'Completed Tests', value: '12,500+', icon: Sparkles, color: 'from-amber-500 to-orange-500' },
    { label: 'Expert Students', value: '3,800+', icon: Trophy, color: 'from-emerald-500 to-teal-500' },
  ];

  const features = [
    {
      title: 'Time Controlled Exams',
      description: 'Each test runs against a customizable timer with automatic sheet submissions when reaching limits.',
      icon: Clock,
      color: 'text-violet-500 bg-violet-500/10',
    },
    {
      title: 'Realtime Visual Analytics',
      description: 'Review radial progress graphs, correct/incorrect metrics, and aggregate histories with charts.',
      icon: Brain,
      color: 'text-indigo-500 bg-indigo-500/10',
    },
    {
      title: 'Global Highscore Standing',
      description: 'Compete with fellow developers and scholars on the live global podium leaderboard.',
      icon: Trophy,
      color: 'text-amber-500 bg-amber-500/10',
    },
  ];

  return (
    <div className="relative overflow-hidden min-h-[calc(screen-16)]">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 left-1/10 w-72 h-72 rounded-full bg-violet-600/10 dark:bg-violet-600/15 blur-3xl animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 rounded-full bg-indigo-600/10 dark:bg-indigo-600/15 blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative">
        {/* Hero Banner Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Promo Pill */}
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-violet-600/10 text-violet-600 dark:bg-indigo-500/10 dark:text-indigo-400 text-xs font-bold tracking-wide uppercase">
              <Zap className="w-3.5 h-3.5" />
              <span>Next-Gen Quiz Platform</span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none">
              Master Your Skills Through{' '}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-500 dark:from-violet-400 dark:to-indigo-300 bg-clip-text text-transparent">
                Interactive Testing
              </span>
            </h1>

            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              QuizSphere provides an aesthetic, fast, and feature-rich evaluation platform. Test yourself with live MCQ sheets, visual history charts, and climb the leaderboard.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              {user ? (
                <Link
                  to="/dashboard"
                  className="w-full sm:w-auto px-8 py-4 text-base font-extrabold text-white bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-600 rounded-2xl shadow-xl shadow-violet-500/20 hover:shadow-violet-600/30 flex items-center justify-center space-x-2 transition-all"
                >
                  <span>Go to Dashboard</span>
                  <ChevronRight className="w-5 h-5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="w-full sm:w-auto px-8 py-4 text-base font-extrabold text-white bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-600 rounded-2xl shadow-xl shadow-violet-500/20 hover:shadow-violet-600/30 flex items-center justify-center space-x-2 transition-all"
                  >
                    <span>Get Started Free</span>
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/login"
                    className="w-full sm:w-auto px-8 py-4 text-base font-extrabold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg transition-all"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Interactive Floating Graphic Panel */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="w-80 h-80 sm:w-96 sm:h-96 relative">
              {/* Spinning background gradients */}
              <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/20 to-indigo-500/20 rounded-full blur-2xl animate-pulse"></div>
              
              {/* Main Decorative Floating Box */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-76 sm:h-76 bg-white/10 dark:bg-slate-800/20 backdrop-blur-xl border border-white/20 dark:border-slate-700/30 rounded-3xl shadow-2xl flex flex-col justify-between p-6 animate-float">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-violet-600 text-white rounded-2xl shadow-lg">
                    <Brain className="w-6 h-6" />
                  </div>
                  <div className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold">
                    Active
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Active Quiz</p>
                  <h3 className="text-lg sm:text-xl font-bold">Web Technology MCQ</h3>
                  <div className="flex space-x-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" /> 20 Mins</span>
                    <span className="flex items-center"><Sparkles className="w-3.5 h-3.5 mr-1 text-amber-500" /> 10 Marks</span>
                  </div>
                </div>

                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-violet-600 to-indigo-500 h-full rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-24 pb-12">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className="glass-card p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex items-center space-x-4"
              >
                <div className={`p-4 bg-gradient-to-tr ${s.color} text-white rounded-2xl shadow-lg`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-3xl font-extrabold tracking-tight">{s.value}</h3>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Features Showcase */}
        <div className="pt-24 space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold">Engineered for Excellence</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              We provide full flexibility to both students taking the exam and administrators customizing layouts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <div
                  key={idx}
                  className="glass-card glass-card-hover p-8 rounded-3xl flex flex-col justify-between"
                >
                  <div className={`p-4.5 rounded-2xl self-start ${f.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="mt-6 space-y-2">
                    <h3 className="text-xl font-bold">{f.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
