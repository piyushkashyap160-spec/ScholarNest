import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';

const ChatWidget = () => {
  const { t, lang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        sender: 'bot',
        text: t('chatbot.welcome'),
        source: t('chatbot.title'),
        suggestions: [t('chatbot.s1'), t('chatbot.s2'), t('chatbot.s3'), t('chatbot.s4')]
      }
    ]);
  }, [lang]);

  useEffect(() => {
    if (isOpen) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const res = await axiosClient.post('/chatbot/message', { message: query, lang });
      if (res.data.success) {
        setMessages((prev) => [
          ...prev,
          { sender: 'bot', text: res.data.reply, source: res.data.source, suggestions: res.data.suggestions || [] }
        ]);
      }
    } catch {
      setMessages((prev) => [...prev, { sender: 'bot', text: t('chatbot.error') }]);
    } finally {
      setLoading(false);
    }
  };

  const renderText = (text = '') =>
    text.split('\n').map((line, i) => (
      <div key={i} className={line.trim() === '' ? 'h-1.5' : ''}>
        {line.split(/(\*\*.*?\*\*)/g).map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={j}>{part.slice(2, -2)}</strong>
          ) : (
            <span key={j}>{part}</span>
          )
        )}
      </div>
    ));

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="w-[330px] sm:w-[370px] h-[480px] max-h-[80vh] card-sn overflow-hidden flex flex-col shadow-2xl border-stone-300 dark:border-slate-700">
          <div className="bg-[#0F766E] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <div>
                <p className="font-heading font-bold text-sm leading-tight">{t('chatbot.title')}</p>
                <p className="text-[11px] text-tealbrand-100">{t('chatbot.subtitle')}</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} aria-label="Close" className="p-1.5 rounded-lg hover:bg-white/15">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAF7F2] dark:bg-slate-950">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-end gap-2 max-w-[90%] ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'user' ? 'bg-[#F97360] text-white' : 'bg-tealbrand-100 dark:bg-tealbrand-900/50 text-[#0F766E]'}`}>
                    {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${msg.sender === 'user' ? 'bg-[#0F766E] text-white rounded-br-sm' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-stone-200 dark:border-slate-800 rounded-bl-sm'}`}>
                    {renderText(msg.text)}
                  </div>
                </div>
                {msg.source && msg.sender === 'bot' && (
                  <span className="text-[10px] text-slate-400 mt-1 ml-8">{t('chatbot.sourceLabel')}: {msg.source}</span>
                )}
                {msg.suggestions?.length > 0 && idx === messages.length - 1 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 ml-8">
                    {msg.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => sendMessage(s)}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-tealbrand-200 dark:border-tealbrand-800 text-[#0F766E] dark:text-tealbrand-300 hover:bg-tealbrand-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="p-2.5 bg-white dark:bg-slate-900 border-t border-stone-200 dark:border-slate-800 flex gap-2">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('chatbot.placeholder')} className="input-sn py-2 text-xs flex-1" />
            <button type="submit" disabled={!input.trim() || loading} className="btn-primary py-2 px-3">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          aria-label={t('chatbot.button')}
          title={t('chatbot.button')}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-[#0F766E] hover:bg-[#115E59] text-white shadow-lift transition-transform hover:scale-105"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default ChatWidget;
