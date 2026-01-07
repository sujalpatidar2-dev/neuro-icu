
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  user: string | null;
  onLogout: () => void;
  onGoHome: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onGoHome }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-10">
      <header className="mb-8 text-center sticky top-0 z-50 py-4 glass-panel rounded-2xl shadow-lg mb-6">
        <h1 
          className="text-xl md:text-3xl font-extrabold text-blue-900 tracking-tight cursor-pointer px-4"
          onClick={onGoHome}
        >
          NEURO ICU (PHYSIO) - DR. SUJAL
        </h1>
        {user && (
          <div className="flex justify-between items-center px-6 mt-4 border-t border-blue-100 pt-3">
            <span className="text-sm font-medium text-blue-700">Dr. {user}</span>
            <button 
              onClick={onLogout}
              className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full font-semibold hover:bg-red-100 transition"
            >
              Sign Out
            </button>
          </div>
        )}
      </header>
      <main>
        {children}
      </main>
    </div>
  );
};
