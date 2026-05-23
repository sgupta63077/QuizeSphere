import React from 'react';

const LoadingSpinner = ({ size = 'medium' }) => {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-12 h-12 border-4',
    large: 'w-16 h-16 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        {/* Outer glowing halo */}
        <div className={`rounded-full absolute top-0 left-0 animate-pulse-slow bg-violet-500/25 blur-lg ${
          size === 'small' ? 'w-8 h-8' : size === 'medium' ? 'w-16 h-16' : 'w-24 h-24'
        }`}></div>
        
        {/* Spinning Ring */}
        <div className={`animate-spin rounded-full border-t-violet-600 border-r-transparent border-b-indigo-500 border-l-transparent ${sizeClasses[size]}`}></div>
      </div>
      <p className="text-sm font-medium tracking-wide text-slate-400 dark:text-slate-500 animate-pulse-slow">
        Loading...
      </p>
    </div>
  );
};

export default LoadingSpinner;
