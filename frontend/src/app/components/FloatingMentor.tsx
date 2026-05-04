// frontend/src/app/components/FloatingMentor.tsx
// Floating AI Mentor button — shown on all pages, opens mini chat popup

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Sparkles, User, Minimize2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export function FloatingMentor() {
  const { user, skills, domains } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: `Hi${user?.name ? ` ${user.name.split(' ')[0]}` : ''}! Quick career question? I'm here. 💼` },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userDomain = domains[0]?.name || '';
  const userSkills = skills.map((s) => s.name);

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      const token = localStorage.getItem('upnexis_token');
      if (!token) {
        throw new Error('Not logged in. Please sign in to use the AI Mentor.');
      }

      // Send history WITHOUT the new message appended — backend receives it via `message` field
      const history = messages.slice(-6).map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('http://localhost:8000/ai/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: text, history, user_domain: userDomain, user_skills: userSkills }),
      });

      setIsTyping(false);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error ${res.status}`);
      }
      const data = await res.json();

      const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: data.response };
      setMessages((prev) => [...prev, botMsg]);
      if (!isOpen) setUnreadCount((n) => n + 1);
    } catch (err: any) {
      setIsTyping(false);
      const msg = err?.message?.includes('Not logged in')
        ? 'Please log in first to use the AI Mentor. 🔐'
        : err?.message || 'Backend not reachable. Make sure the server is running.';
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(), role: 'assistant',
        content: msg,
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <>
      {/* Chat Popup */}
      {isOpen && (
        <div className={`fixed bottom-24 right-6 z-50 w-80 bg-white rounded-2xl shadow-2xl border border-indigo-100 flex flex-col transition-all duration-300 ${isMinimized ? 'h-14' : 'h-96'}`}>
          {/* Header */}
          <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-t-2xl">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-semibold leading-none">AI Mentor</p>
              <p className="text-white/70 text-xs">{userDomain || 'Any domain'}</p>
            </div>
            <button onClick={() => setIsMinimized(!isMinimized)} className="text-white/70 hover:text-white p-1 transition-colors">
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white p-1 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Messages */}
          {!isMinimized && (
            <>
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${msg.role === 'assistant' ? 'bg-gradient-to-br from-indigo-500 to-purple-600' : 'bg-gray-200'}`}>
                      {msg.role === 'assistant' ? <Sparkles className="w-3 h-3 text-white" /> : <User className="w-3 h-3 text-gray-600" />}
                    </div>
                    <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed ${msg.role === 'assistant' ? 'bg-indigo-50 text-gray-800 border border-indigo-100' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex gap-2">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <Sparkles className="w-3 h-3 text-white" />
                    </div>
                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-2">
                      <div className="flex gap-1 items-center h-3">
                        {[0, 150, 300].map((d) => (
                          <div key={d} className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="px-3 pb-3 pt-2 border-t border-gray-100">
                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Ask about ${userDomain || 'your career'}...`}
                    disabled={isLoading}
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white disabled:opacity-50"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!input.trim() || isLoading}
                    className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => { setIsOpen(!isOpen); setUnreadCount(0); }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-xl shadow-indigo-500/40 flex items-center justify-center hover:scale-110 hover:shadow-2xl transition-all duration-300"
        title="Open AI Mentor"
      >
        {isOpen ? <X className="w-6 h-6 text-white" /> : <Bot className="w-6 h-6 text-white" />}
        {!isOpen && unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </button>
    </>
  );
}