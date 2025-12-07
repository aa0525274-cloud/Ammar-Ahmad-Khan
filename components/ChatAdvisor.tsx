import React, { useState, useRef, useEffect } from 'react';
import { streamChatResponse } from '../services/geminiService';
import { ChatMessage, GroundingChunk } from '../types';

const ChatAdvisor: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Hello! I am your real-time travel companion. I can look up flights, check the weather, find restaurants near you, or suggest current events. Where are we going?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Get location if possible
      let location: { lat: number; lng: number } | undefined;
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = { lat: position.coords.latitude, lng: position.coords.longitude };
      } catch (err) {
        // Continue without location
      }

      const response = await streamChatResponse(messages, userMsg.text, location);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        groundingSources: response.groundingChunks
      };
      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting to the travel network right now." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 container mx-auto max-w-4xl">
      <div className="flex flex-col h-[80vh] bg-voyager-800/40 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 bg-voyager-900/50">
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
            Live Travel Advisor
          </h2>
          <p className="text-xs text-gray-500 mt-1">Connected to Google Search & Maps</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-2xl p-4 ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-br-none' 
                  : 'bg-white/5 border border-white/10 text-gray-200 rounded-bl-none'
              }`}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                
                {/* Grounding Sources */}
                {msg.groundingSources && msg.groundingSources.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Sources</p>
                    <div className="flex flex-wrap gap-2">
                      {msg.groundingSources.map((source, idx) => {
                        if (source.web) {
                          return (
                            <a 
                              key={idx} 
                              href={source.web.uri} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-xs px-3 py-1 bg-voyager-900 rounded-full text-indigo-400 hover:text-white hover:bg-indigo-900 transition-colors border border-white/5 flex items-center gap-1 truncate max-w-[200px]"
                            >
                              🔗 {source.web.title}
                            </a>
                          );
                        }
                        if (source.maps) {
                           return (
                            <a 
                              key={idx} 
                              href={source.maps.uri} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-xs px-3 py-1 bg-voyager-900 rounded-full text-green-400 hover:text-white hover:bg-green-900 transition-colors border border-white/5 flex items-center gap-1 truncate max-w-[200px]"
                            >
                              🗺️ {source.maps.title}
                            </a>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 rounded-bl-none flex gap-1">
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-voyager-900/50 border-t border-white/5">
          <form onSubmit={handleSend} className="relative flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about flights, weather, or places nearby..."
              className="flex-1 bg-voyager-800 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 placeholder-gray-600"
            />
            <button 
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatAdvisor;