import React, { useState } from 'react';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Planner from './components/Planner';
import ChatAdvisor from './components/ChatAdvisor';
import { ViewState } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);

  const renderView = () => {
    switch (currentView) {
      case ViewState.HOME:
        return <Hero onStartPlanning={() => setCurrentView(ViewState.PLANNER)} />;
      case ViewState.PLANNER:
        return <Planner />;
      case ViewState.ADVISOR:
        return <ChatAdvisor />;
      default:
        return <Hero onStartPlanning={() => setCurrentView(ViewState.PLANNER)} />;
    }
  };

  return (
    <div className="relative min-h-screen font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Global decorative background blobs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
         <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[100px] opacity-40"></div>
         <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[100px] opacity-40"></div>
      </div>

      <header className="fixed top-0 w-full z-40 px-6 py-4 flex justify-between items-center bg-gradient-to-b from-voyager-900/90 to-transparent backdrop-blur-[2px]">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView(ViewState.HOME)}>
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">V</span>
          </div>
          <span className="font-display font-bold text-xl tracking-wide text-white">VOYA<span className="text-indigo-500">.AI</span></span>
        </div>
      </header>

      <main className="min-h-screen">
        {renderView()}
      </main>

      <Navigation currentView={currentView} setView={setCurrentView} />
    </div>
  );
};

export default App;