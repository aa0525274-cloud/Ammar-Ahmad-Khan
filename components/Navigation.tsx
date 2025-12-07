import React from 'react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: ViewState.HOME, label: 'Explore', icon: '🌍' },
    { id: ViewState.PLANNER, label: 'Plan Trip', icon: '✨' },
    { id: ViewState.ADVISOR, label: 'Live Advisor', icon: '💬' },
  ];

  return (
    <nav className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex items-center gap-2 p-2 bg-voyager-800/80 backdrop-blur-xl border border-white/10 rounded-full shadow-2xl shadow-indigo-500/20">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`
              flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300
              ${currentView === item.id 
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg scale-105' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'}
            `}
          >
            <span className="text-xl">{item.icon}</span>
            <span className={`font-medium ${currentView === item.id ? 'block' : 'hidden sm:block'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;