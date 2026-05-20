import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Zap, Loader2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';

export function ChatView() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [chatHistory, setChatHistory] = useState([
    {
      id: 1,
      role: 'assistant',
      content: t('chat.welcome')
    }
  ]);

  useEffect(() => {
    setChatHistory(prev => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ ...prev[0], content: t('chat.welcome') }];
      }
      return prev;
    });
  }, [t]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: userText
    };

    setChatHistory(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/chat', {
        message: userText
      });

      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.data.response || t('chat.fallbackResponse')
      };

      setChatHistory(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error("Error communicating with AI Assistant:", error);

      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: error.response?.status === 401
          ? t('chat.errorLogin')
          : t('chat.errorGeneric')
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-[var(--bg-primary)]">
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 scrollbar-thin">
        <div className="max-w-3xl mx-auto space-y-8">
          {chatHistory.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="shrink-0">
                {msg.role === 'assistant' ? (
                  <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center shadow-md shadow-blue-500/20">
                    <Zap size={14} className="text-white" fill="currentColor" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] flex items-center justify-center">
                    <User size={14} className="text-[var(--text-secondary)]" />
                  </div>
                )}
              </div>

              <div className={`max-w-[85%] ${msg.role === 'user' ? 'flex flex-col items-end' : ''}`}>
                <div className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                  ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-color)]'
                  : 'text-[var(--text-primary)] shadow-sm'
                  }`}>
                  <div className="markdown-body prose dark:prose-invert max-w-none">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="shrink-0">
                <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center shadow-md shadow-blue-500/20">
                  <Zap size={14} className="text-white" fill="currentColor" />
                </div>
              </div>
              <div className="max-w-[85%]">
                <div className="px-5 py-3.5 rounded-2xl text-sm leading-relaxed text-[var(--text-primary)] flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-[var(--accent)]" />
                  <span className="text-[var(--text-secondary)]">{t('chat.consulting')}</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-[var(--border-color)] bg-[var(--bg-primary)] pt-4 pb-6 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex items-end bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl shadow-lg shadow-black/5 overflow-hidden focus-within:ring-1 focus-within:ring-[var(--accent)] focus-within:border-[var(--accent)] transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('chat.placeholder')}
              className="w-full max-h-32 min-h-[56px] bg-transparent resize-none pl-4 pr-12 py-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none scrollbar-hide"
              rows={1}
              disabled={isLoading}
            />
            <div className="absolute right-2 bottom-2">
              <button
                onClick={handleSend}
                className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white p-2 rounded-xl transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                disabled={!input.trim() || isLoading}
              >
                <Send size={16} />
              </button>
            </div>
          </div>
          <div className="text-center mt-3">
            <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest opacity-50">
              {t('chat.footerLabel')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}