'use client';

import { useState, useEffect, useRef } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { 
  Send, 
  Bot, 
  User, 
  Paperclip, 
  Smile, 
  MoreHorizontal, 
  X, 
  ChevronDown, 
  Home, 
  Flag, 
  Mail, 
  Settings, 
  Zap, 
  BarChart2 
} from 'lucide-react';

export default function ChatPage() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const isLoading = status === 'submitted' || status === 'streaming';

  // keep scroll pinned to bottom so chat feels active
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput('');
  };

  // quick regex to bold text since raw markdown is overkill here
  const parseMessageText = (text: string) => {
    if (!text) return '';
    const parts = [];
    const boldRegex = /\*\*(.*?)\*\*/g;
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="font-bold">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="flex h-screen bg-[#FAF8F5] items-center justify-center p-4 font-sans overflow-y-auto">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl flex flex-col md:flex-row h-auto md:h-[90vh] border border-gray-100 overflow-hidden my-4">
        
        {/* flow diagram simulation on the left */}
        <div className="flex flex-col md:flex-row flex-1 bg-[#FAF8F5] overflow-y-auto md:overflow-hidden">
          {/* dummy sidebar menus just for visual weight */}
          <div className="w-16 bg-[#FFFFFF] border-r border-[#EFEFEF] flex flex-col items-center py-6 justify-between select-none">
            <div className="flex flex-col gap-6 items-center">
              <div className="text-[#F0441C] p-2 bg-[#FFF0EB] rounded-lg cursor-pointer shadow-sm">
                <Zap size={20} />
              </div>
              <div className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <Home size={20} />
              </div>
              <div className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <Flag size={20} />
              </div>
              <div className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <Mail size={20} />
              </div>
              <div className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <Bot size={20} />
              </div>
              <div className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                <BarChart2 size={20} />
              </div>
            </div>
            <div className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
              <Settings size={20} />
            </div>
          </div>

          {/* Main Visualizer Area */}
          <div className="flex-1 p-8 overflow-y-auto flex flex-col justify-between select-none">
            <div>
              {/* Flow Header */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Automation Name</span>
                <div className="flex items-center gap-3 text-gray-400">
                  <MoreHorizontal size={18} className="cursor-pointer" />
                  <X size={18} className="cursor-pointer" />
                </div>
              </div>

              {/* Flow Title */}
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Do you want to request a refund?</h2>
              
              <p className="text-sm font-semibold text-gray-500 mb-4">Refund Assistant responds with the following content:</p>

              {/* Flow Steps Preview Container */}
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Left Step Details */}
                <div className="flex-1 space-y-4">
                  <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-gray-100 shadow-sm text-sm text-gray-600 leading-relaxed font-medium">
                    We offer refunds for products delivered within 30 days. Digital products are strictly non-refundable. Please provide your email to check eligible orders.
                  </div>
                  
                  {/* Selector Badges */}
                  <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full text-xs font-semibold text-gray-600 shadow-sm hover:bg-gray-50 cursor-pointer">
                      Single message <ChevronDown size={14} />
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full text-xs font-semibold text-gray-600 shadow-sm hover:bg-gray-50 cursor-pointer">
                      QA section <ChevronDown size={14} />
                    </button>
                  </div>

                  {/* Choose Elements */}
                  <div className="mt-8">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">Choose elements</span>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-white border border-gray-200 rounded-xl p-3 flex justify-between items-center text-gray-500 font-semibold hover:bg-gray-50 cursor-pointer shadow-sm">
                        <span>Text</span><ChevronDown size={12} />
                      </div>
                      <div className="bg-white border border-gray-200 rounded-xl p-3 flex justify-between items-center text-gray-500 font-semibold hover:bg-gray-50 cursor-pointer shadow-sm">
                        <span>Image</span><ChevronDown size={12} />
                      </div>
                      <div className="bg-white border border-gray-200 rounded-xl p-3 flex justify-between items-center text-gray-500 font-semibold hover:bg-gray-50 cursor-pointer shadow-sm">
                        <span>URL</span><ChevronDown size={12} />
                      </div>
                      <div className="bg-white border border-gray-200 rounded-xl p-3 flex justify-between items-center text-gray-500 font-semibold hover:bg-gray-50 cursor-pointer shadow-sm">
                        <span>Menu</span><ChevronDown size={12} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Step Visualizer Flow */}
                <div className="w-full lg:w-64 space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Chatbot response</span>
                    <div className="bg-[#F0441C] text-white text-xs p-4 rounded-2xl leading-relaxed shadow-sm font-semibold">
                      Check SQLite database for orders associated with email.
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">QA section</span>
                    <div className="bg-[#F0441C] text-white text-xs p-4 rounded-2xl shadow-sm font-semibold">
                      Did I answer this question?
                      <div className="flex gap-2 mt-3">
                        <button className="bg-white/20 hover:bg-white/30 text-white rounded-lg px-3 py-1 font-bold transition-colors cursor-pointer">Yes</button>
                        <button className="bg-white/20 hover:bg-white/30 text-white rounded-lg px-3 py-1 font-bold transition-colors cursor-pointer">No</button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">End of activity</span>
                    <div className="bg-[#FFD3C4] text-[#E03A12] text-xs p-4 rounded-2xl shadow-sm font-bold">
                      May I help you with anything else?
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-[10px] text-gray-400 font-bold mt-6 uppercase tracking-wider">
              Double-pane simulation builder
            </div>
          </div>
        </div>

        {/* actual chat widget */}
        <div className="w-full md:w-[420px] bg-white border-t md:border-t-0 md:border-l border-gray-100 flex flex-col h-[550px] md:h-full rounded-b-3xl md:rounded-b-none md:rounded-r-3xl">
          {/* header styling */}
          <div className="relative border-t-4 border-[#F0441C] px-6 py-4 bg-white flex justify-between items-center shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none">
            <div className="flex items-center gap-3">
              {/* brand logo */}
              <div className="w-12 h-12 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 32 32" className="w-12 h-12">
                  <defs>
                    <linearGradient id="solis-grad-inline-client" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FF6B4A" />
                      <stop offset="100%" stopColor="#F0441C" />
                    </linearGradient>
                  </defs>
                  <circle cx="16" cy="16" r="14" fill="url(#solis-grad-inline-client)" />
                  <path d="M11.5 11.5 C11.5 9, 20.5 9, 20.5 12.5 C20.5 15.5, 11.5 15, 11.5 19 C11.5 22.5, 20.5 22.5, 20.5 20" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-gray-800 text-sm leading-tight">Solis</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Virtual Assistant</span>
              </div>
            </div>
            
            <button className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-50 rounded-full cursor-pointer">
              <MoreHorizontal size={20} />
            </button>
          </div>

          {/* conversation list */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-white flex flex-col scroll-smooth">
            {messages.length === 0 && (
              <div className="text-center text-gray-400 my-auto px-4 space-y-2 select-none">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-[#F0441C]">
                  <Bot size={24} />
                </div>
                <p className="text-sm font-bold text-gray-600 font-sans">Welcome to Refund Support</p>
                <p className="text-xs text-gray-400 leading-relaxed">Please provide your email address to look up your orders and request a refund.</p>
                <p className="text-[10px] bg-gray-50 inline-block px-3 py-1 rounded-full text-gray-500 font-bold border border-gray-100 mt-4">Hint: Try typing &quot;aarav@example.com&quot;</p>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`flex items-start gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {/* Bot Avatar Icon */}
                {m.role !== 'user' && (
                  <div className="w-8 h-8 bg-[#F0441C] rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0 select-none">
                    S
                  </div>
                )}

                <div className={`flex flex-col max-w-[80%] ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] leading-relaxed text-sm ${
                    m.role === 'user'
                      ? 'bg-[#2D2D2D] text-white rounded-2xl rounded-tr-sm font-medium'
                      : 'bg-[#F5F5F3] text-gray-800 rounded-2xl rounded-tl-sm'
                  }`}>
                    {/* mapping text parts safely */}
                    {m.parts?.map((part, partIndex) => {
                      if (part.type === 'text') {
                        return (
                          <div key={partIndex} className="whitespace-pre-wrap text-sm">
                            {parseMessageText(part.text)}
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex items-center gap-2 text-gray-400 text-xs font-bold animate-pulse ml-10">
                <div className="w-1.5 h-1.5 bg-[#F0441C] rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-[#F0441C] rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-[#F0441C] rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* input area */}
          <div className="p-5 bg-white border-t border-gray-100 flex flex-col gap-3">
            <form onSubmit={handleSubmit} className="relative flex items-center bg-[#F7F7F7] border border-gray-200/80 rounded-2xl px-4 py-2 hover:border-gray-300 focus-within:border-[#F0441C] transition-all">
              <input
                className="flex-1 py-2 text-sm text-gray-800 placeholder-gray-400 bg-transparent border-none outline-none focus:ring-0 focus:outline-none"
                value={input}
                placeholder="Your message..."
                onChange={handleInputChange}
                disabled={isLoading}
              />
              <div className="flex items-center gap-2 text-gray-400">
                <button type="button" className="hover:text-gray-600 transition-colors cursor-pointer p-1">
                  <Paperclip size={18} />
                </button>
                <button type="button" className="hover:text-gray-600 transition-colors cursor-pointer p-1">
                  <Smile size={18} />
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="bg-[#F0441C] text-white p-2 rounded-xl hover:bg-[#D83612] disabled:opacity-30 disabled:hover:bg-[#F0441C] transition-all flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
            
            {/* Logo Footer */}
            <div className="text-center text-[10px] text-gray-400 font-bold tracking-wide flex justify-center items-center gap-1 select-none uppercase">
              we run on <span className="text-[#F0441C] font-extrabold">solis</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}