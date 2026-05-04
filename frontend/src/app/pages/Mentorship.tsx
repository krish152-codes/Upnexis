// frontend/src/app/pages/Mentorship.tsx
// Universal AI Mentor — adapts to any user domain and skills

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, RefreshCw, Lightbulb, Globe } from 'lucide-react';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

function getSuggestions(domain: string): string[] {
  const d = domain.toLowerCase();
  if (d.includes('medical') || d.includes('health') || d.includes('nurse') || d.includes('doctor')) {
    return [
      `What are the top career paths in ${domain}?`,
      'How do I prepare for medical licensing exams?',
      'What specializations are most in demand?',
      'How to build a strong medical CV?',
      'What research skills should I develop?',
      'How to balance clinical work and academics?',
    ];
  }
  if (d.includes('law') || d.includes('legal')) {
    return [
      'What are the highest-paying legal specializations?',
      `How do I break into ${domain}?`,
      'How to crack bar exam / judiciary exams?',
      'What skills do top law firms look for?',
      'Corporate law vs litigation — which is better?',
      'How to build a legal career from scratch?',
    ];
  }
  if (d.includes('mechanical') || d.includes('civil') || d.includes('electrical') || d.includes('engineer')) {
    return [
      `What are the career paths in ${domain}?`,
      'How do I prepare for GATE exam?',
      'CAD vs simulation — which skill is more valuable?',
      'How to get into core engineering companies?',
      'Should I go for M.Tech or an MBA?',
      'How to build a portfolio as an engineer?',
    ];
  }
  if (d.includes('business') || d.includes('mba') || d.includes('finance') || d.includes('account')) {
    return [
      'How do I crack CAT / GMAT for MBA?',
      `Top career options in ${domain}?`,
      'CA vs MBA — what should I choose?',
      'How to break into investment banking?',
      'What financial certifications are worth it?',
      'How to transition from engineering to finance?',
    ];
  }
  if (d.includes('upsc') || d.includes('ssc') || d.includes('government') || d.includes('civil')) {
    return [
      'How to start UPSC preparation from scratch?',
      'Best strategy for UPSC Prelims?',
      'How many hours to study for UPSC daily?',
      'UPSC vs State PSC — what to choose?',
      'Which optional subject is best for UPSC?',
      'How to improve answer writing for Mains?',
    ];
  }
  if (d.includes('design') || d.includes('creative') || d.includes('art') || d.includes('content')) {
    return [
      `How to build a portfolio for ${domain}?`,
      'Figma vs Adobe — which to learn first?',
      'How to get freelance design clients?',
      'UI/UX vs Graphic Design — key differences?',
      'How to price creative services?',
      'Best platforms to showcase creative work?',
    ];
  }
  // Default: IT / Software
  return [
    `How do I start a career in ${domain || 'software development'}?`,
    'What skills should I learn in 2025?',
    'How to prepare for technical interviews?',
    `Build a career roadmap for ${domain || 'a developer'}`,
    'What projects should I build for my portfolio?',
    'How to improve my resume for tech jobs?',
  ];
}

export function Mentorship() {
  const { user, skills, domains } = useApp();
  const userDomain = domains[0]?.name || '';
  const userSkills = skills.map((s) => s.name);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: userDomain
        ? `Hi${user?.name ? ` ${user.name.split(' ')[0]}` : ''}! I'm your AI career mentor. I see you're in **${userDomain}** — I'm fully equipped to guide you in this field. Ask me anything about career paths, skills, projects, interviews, exams, or growth strategies. What would you like to explore?`
        : `Hi${user?.name ? ` ${user.name.split(' ')[0]}` : ''}! I'm your AI career mentor. I guide professionals in **any field** — IT, Engineering, Medical, Law, Business, Creative Arts, Government Exams, and more. What's your domain and how can I help today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const suggestions = getSuggestions(userDomain);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const callMentorAPI = async (userMessage: string): Promise<string> => {
    const token = localStorage.getItem('upnexis_token');
    const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    history.push({ role: 'user', content: userMessage });

    const response = await fetch('http://localhost:8000/ai/mentor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        message: userMessage,
        history,
        user_domain: userDomain,
        user_skills: userSkills,
      }),
    });

    if (!response.ok) throw new Error('Failed to get mentor response');
    const data = await response.json();
    return data.response;
  };

  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    setMessages((prev) => [...prev, {
      id: Date.now().toString(), role: 'user', content: messageText, timestamp: new Date(),
    }]);
    setInput('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      const responseText = await callMentorAPI(messageText);
      setIsTyping(false);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(), role: 'assistant', content: responseText, timestamp: new Date(),
      }]);
    } catch {
      setIsTyping(false);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(), role: 'assistant',
        content: 'Sorry, I encountered an error. Ensure the backend is running and your OpenAI key is set in `.env`.',
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => {
    setMessages([{
      id: '1', role: 'assistant',
      content: 'Chat cleared! What career question can I help you with today?',
      timestamp: new Date(),
    }]);
  };

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30 dark:from-gray-950 dark:to-indigo-950/20">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 animate-slideInFromLeft">
          <h1 className="flex items-center gap-3">
            <Bot className="w-8 h-8 text-primary" />
            AI Mentor
          </h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            Universal career coach — specialized for{' '}
            <span className="font-medium text-indigo-600">{userDomain || 'any field'}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Suggestions */}
          <div className="lg:col-span-1">
            <Card gradient className="animate-fadeIn">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold">Quick Questions</h3>
              </div>
              {userDomain && (
                <p className="text-xs text-indigo-500 font-medium mb-3 px-1">For: {userDomain}</p>
              )}
              <div className="space-y-2">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(s)}
                    disabled={isLoading}
                    className="w-full text-left text-xs p-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors border border-indigo-100 hover:border-indigo-300 disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Chat */}
          <div className="lg:col-span-3">
            <Card gradient className="flex flex-col h-[600px] animate-fadeIn">
              {/* Chat Header */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-indigo-100/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Upnexis AI Mentor</p>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <p className="text-xs text-muted-foreground">
                        {userDomain ? `Expert in ${userDomain}` : 'Universal — any domain'}
                      </p>
                    </div>
                  </div>
                </div>
                <button onClick={clearChat} className="p-2 rounded-lg hover:bg-indigo-50 text-gray-500 hover:text-indigo-600 transition-colors" title="Clear chat">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                {messages.map((message) => (
                  <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${message.role === 'assistant' ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg' : 'bg-gradient-to-br from-gray-100 to-gray-200'}`}>
                      {message.role === 'assistant' ? <Sparkles className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-gray-600" />}
                    </div>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${message.role === 'assistant' ? 'bg-white border border-indigo-100 text-gray-800 shadow-sm' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg'}`}>
                      {message.content}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-white border border-indigo-100 rounded-2xl px-4 py-3 shadow-sm">
                      <div className="flex gap-1.5 items-center h-4">
                        {[0, 150, 300].map((delay) => (
                          <div key={delay} className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${delay}ms` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="mt-4 pt-4 border-t border-indigo-100/50">
                <div className="flex gap-3 items-end">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Ask about ${userDomain || 'your career'}...`}
                    disabled={isLoading}
                    rows={1}
                    className="flex-1 px-4 py-3 rounded-xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none bg-white text-sm disabled:opacity-50"
                    style={{ minHeight: '44px', maxHeight: '120px' }}
                  />
                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isLoading}
                    className="w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 flex-shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">Enter to send · Shift+Enter for new line</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
