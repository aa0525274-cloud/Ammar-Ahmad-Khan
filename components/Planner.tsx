import React, { useState } from 'react';
import { generateItinerary } from '../services/geminiService';
import { Itinerary } from '../types';

const Planner: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [formData, setFormData] = useState({
    destination: '',
    days: 3,
    budget: 'Moderate',
    interests: ''
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setItinerary(null);
    try {
      const result = await generateItinerary(
        formData.destination,
        formData.days,
        formData.interests,
        formData.budget
      );
      setItinerary(result);
    } catch (error) {
      alert("Failed to generate itinerary. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 container mx-auto max-w-6xl">
      
      {!itinerary && (
        <div className="max-w-xl mx-auto">
          <h2 className="text-4xl font-display font-bold text-white mb-2 text-center">Design Your Journey</h2>
          <p className="text-gray-400 text-center mb-10">Let AI craft your perfect schedule.</p>
          
          <form onSubmit={handleGenerate} className="space-y-6 bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Destination</label>
              <input 
                type="text" 
                required
                className="w-full bg-voyager-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="e.g. Tokyo, Japan"
                value={formData.destination}
                onChange={e => setFormData({...formData, destination: e.target.value})}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Duration (Days)</label>
                <input 
                  type="number" 
                  min="1" max="14"
                  required
                  className="w-full bg-voyager-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                  value={formData.days}
                  onChange={e => setFormData({...formData, days: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Budget</label>
                <select 
                  className="w-full bg-voyager-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                  value={formData.budget}
                  onChange={e => setFormData({...formData, budget: e.target.value})}
                >
                  <option value="Budget">Budget Friendly</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Luxury">Luxury</option>
                  <option value="Ultra High End">Ultra High End</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Interests (Optional)</label>
              <textarea 
                className="w-full bg-voyager-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 h-24 resize-none"
                placeholder="e.g. History, Sushi, Anime, Hiking..."
                value={formData.interests}
                onChange={e => setFormData({...formData, interests: e.target.value})}
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                loading 
                  ? 'bg-gray-700 cursor-wait text-gray-400' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Thinking...
                </span>
              ) : 'Generate Itinerary'}
            </button>
          </form>
        </div>
      )}

      {itinerary && (
        <div className="animate-fade-in-up">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-indigo-300">
                {itinerary.tripName}
              </h1>
              <p className="text-indigo-400 mt-2 text-lg">Exploring {itinerary.destination}</p>
            </div>
            <button 
              onClick={() => setItinerary(null)}
              className="text-sm text-gray-500 hover:text-white underline"
            >
              Start Over
            </button>
          </div>

          <div className="grid gap-8">
            {itinerary.days.map((day) => (
              <div key={day.day} className="bg-voyager-800/40 backdrop-blur-md rounded-3xl p-6 border border-white/5 hover:border-indigo-500/30 transition-all duration-300">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-12 w-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/20">
                    Day {day.day}
                  </div>
                  <h3 className="text-2xl font-medium text-white">{day.theme}</h3>
                </div>

                <div className="relative border-l-2 border-white/10 ml-6 space-y-8 py-2">
                  {day.activities.map((activity, idx) => (
                    <div key={idx} className="relative pl-8 group">
                      <div className="absolute -left-[9px] top-2 h-4 w-4 rounded-full bg-voyager-900 border-2 border-indigo-500 group-hover:scale-125 transition-transform" />
                      
                      <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-1">
                        <span className="text-indigo-400 font-mono text-sm">{activity.time}</span>
                        <h4 className="text-lg font-semibold text-white">{activity.activity}</h4>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 uppercase tracking-wide">
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">{activity.type}</span>
                        <span className="flex items-center gap-1">
                          📍 {activity.location}
                        </span>
                      </div>
                      
                      <p className="text-gray-400 text-sm leading-relaxed max-w-2xl">
                        {activity.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Planner;