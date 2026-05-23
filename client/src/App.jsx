import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import QuizPlayer from './pages/QuizPlayer';
import ResultDetail from './pages/ResultDetail';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/AdminDashboard';
import ManageQuiz from './pages/ManageQuiz';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F19] text-slate-800 dark:text-[#F3F4F6] transition-colors duration-200">
        <Navbar />
        
        {/* Core Routed Body Content */}
        <main className="flex-grow">
          <ErrorBoundary>
            <Routes>
            {/* Public Access Paths */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Student Protected Access Paths */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/quiz/:id"
              element={<QuizPlayer />}
            />
            <Route
              path="/result/:id"
              element={<ResultDetail />}
            />
            <Route
              path="/leaderboard"
              element={
                <ProtectedRoute>
                  <Leaderboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leaderboard/:quizId"
              element={<Leaderboard />}
            />

            {/* Administrative Access Protected Paths */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/quiz/new"
              element={
                <ProtectedRoute adminOnly={true}>
                  <ManageQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/quiz/edit/:id"
              element={
                <ProtectedRoute adminOnly={true}>
                  <ManageQuiz />
                </ProtectedRoute>
              }
            />

            {/* Catch-all unmatched fallback redirects */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </main>
      </div>
    </Router>
  );
}

export default App;
