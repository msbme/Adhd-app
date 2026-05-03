import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Sparkles, 
  ChevronRight, 
  Brain, 
  CheckCircle2, 
  Heart,
  RotateCcw,
  History,
  Plus,
  MessageCircle,
  X,
  Search,
  Trash2,
  Share2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getCleoResponse } from '../services/geminiService';
import { AppState, Priority, ChatSession, Message as AppMessage, Message } from '../types';

interface AIChatProps {
  state: AppState;
  onAddTask: (text: string, priority: Priority) => void;
  onAddBrainDump: (text: string) => void;
  onSaveSession: (session: ChatSession) => void;
  onUpdateState: (updates: Partial<AppState>) => void;
}

interface InternalMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export default function AIChat({ state, onAddTask, onAddBrainDump, onSaveSession, onUpdateState }: AIChatProps) {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<InternalMessage[]>([
    { 
      role: 'model', 
      parts: [{ text: `Hi ${state.userName}! I'm Cleo. I'm here to help you unload your brain and find some focus. What's on your mind? 🌿` }] 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const activeSession = state.chatSessions.find(s => s.id === activeSessionId);

  useEffect(() => {
    if (activeSession) {
      const internalMessages: InternalMessage[] = activeSession.messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));
      setMessages(internalMessages);
    }
  }, [activeSessionId]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: InternalMessage = { role: 'user', parts: [{ text: input }] };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    const responseText = await getCleoResponse(newMessages);
    
    // Process auto-tasks and reminders
    const taskRegex = /\[TASK:\s*(.*?)\]/gi;
    const remindRegex = /\[REMIND:\s*(.*?)\]/gi;
    
    let match;
    while ((match = taskRegex.exec(responseText)) !== null) {
      if (match[1]) onAddTask(match[1].trim(), 'chill');
    }
    while ((match = remindRegex.exec(responseText)) !== null) {
      if (match[1]) onAddBrainDump(match[1].trim());
    }

    const assistantMessage: InternalMessage = { role: 'model', parts: [{ text: responseText }] };
    const finalMessages = [...newMessages, assistantMessage];
    setMessages(finalMessages);
    setIsTyping(false);

    // Save session
    const sessionId = activeSessionId || crypto.randomUUID();
    if (!activeSessionId) setActiveSessionId(sessionId);

    const sessionMessages: AppMessage[] = finalMessages.map((m, i) => ({
      id: crypto.randomUUID(),
      role: m.role === 'model' ? 'assistant' : 'user',
      content: m.parts[0].text,
      timestamp: Date.now() + i
    }));

    onSaveSession({
      id: sessionId,
      title: activeSession?.title || input.slice(0, 30) + (input.length > 30 ? '...' : ''),
      messages: sessionMessages,
      createdAt: activeSession?.createdAt || Date.now()
    });
  };

  const deleteSession = (id: string) => {
    onUpdateState({
      chatSessions: state.chatSessions.filter(s => s.id !== id)
    });
    if (activeSessionId === id) startNewChat();
  };

  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([
      { 
        role: 'model', 
        parts: [{ text: `Hi ${state.userName}! Ready for a fresh start. What's on your mind? 🌿` }] 
      }
    ]);
    setShowHistory(false);
  };

  const quickActions = [
    { label: "Help me start", icon: CheckCircle2 },
    { label: "Sort brain dump", icon: Brain },
    { label: "ADHD hack", icon: Sparkles },
    { label: "I'm overwhelmed", icon: Heart }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] overflow-hidden relative">
      {/* History Drawer Overlay */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-navy/20 backdrop-blur-sm z-40"
            onClick={() => setShowHistory(false)}
          />
        )}
      </AnimatePresence>

      {/* History Drawer */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: showHistory ? 0 : '-100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="absolute inset-y-0 left-0 w-[85%] bg-white z-50 p-6 shadow-2xl flex flex-col"
      >
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-black text-slate-800">History</h2>
          <button onClick={() => setShowHistory(false)} className="p-2 text-slate-300">
            <X className="w-6 h-6" />
          </button>
        </div>

        <button 
          onClick={startNewChat}
          className="w-full bg-sage/10 text-sage p-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 mb-6"
        >
          <Plus className="w-5 h-5" /> New Chat
        </button>

        <div className="flex-1 overflow-y-auto space-y-2 no-scrollbar">
          {state.chatSessions.map(session => (
            <div 
              key={session.id}
              className={`group relative w-full flex items-center transition-all ${activeSessionId === session.id ? 'scale-[1.02]' : ''}`}
            >
              <button
                onClick={() => {
                  setActiveSessionId(session.id);
                  setShowHistory(false);
                }}
                className={`flex-1 text-left p-4 rounded-2xl flex items-center justify-between transition-all
                  ${activeSessionId === session.id ? 'bg-sage text-white shadow-lg' : 'bg-slate-50 text-slate-600 active:bg-slate-100'}`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-4">
                  <MessageCircle className={`w-4 h-4 flex-shrink-0 ${activeSessionId === session.id ? 'text-white' : 'text-slate-300'}`} />
                  <span className="truncate font-bold text-xs">{session.title}</span>
                </div>
              </button>
              <button 
                onClick={() => deleteSession(session.id)}
                className={`absolute right-4 p-1 rounded-lg transition-opacity duration-200 
                  ${activeSessionId === session.id ? 'text-white/40 hover:text-white' : 'text-slate-200 hover:text-red-400 opacity-0 group-hover:opacity-100'}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {state.chatSessions.length === 0 && (
            <div className="text-center py-10 text-slate-300 font-bold text-xs uppercase tracking-widest">
              No history yet
            </div>
          )}
        </div>
      </motion.div>

      {/* Header bar within AI View */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0 px-2">
        <button 
          onClick={() => setShowHistory(true)}
          className="p-3 bg-white shadow-soft rounded-xl text-sage active:scale-95 transition-all"
        >
          <History className="w-5 h-5" />
        </button>
        <div className="text-center flex-1">
          <h2 className="text-sm font-black text-slate-800 tracking-tight">
            {activeSession ? activeSession.title : 'Chat with Cleo'}
          </h2>
          <span className="text-[10px] font-bold text-sage-600 block">ADHD Companion</span>
        </div>
        <button 
          onClick={startNewChat}
          className="p-3 bg-white shadow-soft rounded-xl text-sage active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scroll-smooth min-h-0 no-scrollbar" ref={scrollRef}>
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] px-5 py-3 rounded-2xl font-bold shadow-sm leading-relaxed text-sm break-words
              ${m.role === 'user' ? 'bg-navy text-white rounded-br-none' : 'bg-white text-slate-700 rounded-bl-none border border-slate-50'}`}
            >
              {m.role === 'user' ? (
                <span>{m.parts[0].text}</span>
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown>{m.parts[0].text.replace(/\[TASK:\s*.*?\]/gi, '').replace(/\[REMIND:\s*.*?\]/gi, '').trim()}</ReactMarkdown>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white px-5 py-3 rounded-2xl rounded-bl-none border border-slate-50 flex gap-1 shadow-sm">
              <span className="w-1.5 h-1.5 bg-sage rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-sage rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-sage rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 space-y-4 flex-shrink-0">
        {!isTyping && (
          <div className="flex flex-wrap gap-2">
            {quickActions.map(action => (
              <button
                key={action.label}
                onClick={() => setInput(action.label)}
                className="px-4 py-2 bg-sage/5 border border-sage/10 rounded-full text-[10px] font-black text-sage-600 active:bg-sage/20 transition-all flex items-center gap-1.5"
              >
                <action.icon className="w-3.5 h-3.5 text-sage" />
                {action.label}
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <input
            type="text"
            placeholder="Talk to Cleo..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="w-full bg-white rounded-3xl py-4 pl-5 pr-14 shadow-soft border-none focus:ring-2 focus:ring-sage/20 text-slate-700 font-bold"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-2 w-10 h-10 bg-sage active:bg-sage-600 text-white rounded-2xl flex items-center justify-center shadow-soft disabled:opacity-50 transition-colors"
          >
            <Send className="w-5 h-5 transition-transform group-active:scale-90" />
          </button>
        </div>
      </div>
    </div>
  );
}
