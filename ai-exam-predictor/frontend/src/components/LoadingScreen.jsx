import React from 'react';
import { Brain, Loader2 } from 'lucide-react';

const LoadingScreen = ({ message = 'Processing...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-4">
      <div className="relative">
        <div className="w-16 h-16 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
          <Brain size={32} className="text-[var(--primary)] animate-pulse-slow" />
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[var(--success)] border-2 border-white flex items-center justify-center">
          <Loader2 size={10} className="text-white animate-spin" />
        </div>
      </div>
      <p className="text-lg font-semibold text-[var(--dark)]">{message}</p>
      <p className="text-sm text-[var(--gray)]">This may take a moment depending on file size</p>
    </div>
  );
};

export default LoadingScreen;
