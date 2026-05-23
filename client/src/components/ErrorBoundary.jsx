import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0F19] p-4 text-slate-800 dark:text-[#F3F4F6]">
          <div className="max-w-md w-full space-y-6 glass-card p-8 rounded-3xl border border-red-500/25 bg-red-500/5 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-red-500/10 rounded-full blur-xl animate-pulse"></div>
            
            <AlertTriangle className="w-16 h-16 mx-auto text-red-500 animate-bounce" />
            
            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight">Something went wrong</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                An unexpected error occurred in the application. Please try reloading or returning home.
              </p>
              {this.state.error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-left max-h-32 overflow-y-auto text-[10px] font-mono text-red-650 dark:text-red-400">
                  {this.state.error.toString()}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition"
              >
                <RotateCcw className="w-4.5 h-4.5" />
                <span>Reload Page</span>
              </button>
              <button
                onClick={this.handleReset}
                className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-750 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition shadow-lg"
              >
                <Home className="w-4.5 h-4.5" />
                <span>Go to Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
