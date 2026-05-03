/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  CheckCircle2, 
  Clock, 
  FileText, 
  MessageCircle, 
  Plus, 
  Menu,
  Sparkles,
  ChevronRight,
  X
} from 'lucide-react';
import { useAppState } from './useAppState';
import { View, Task, Priority } from './types';
import Dashboard from './components/Dashboard';
import TasksView from './components/TasksView';
import TimeView from './components/TimeView';
import NotesView from './components/NotesView';
import AIChat from './components/AIChat';
import Onboarding from './components/Onboarding';

export default function App() {
  const { state, updateState, addTask, toggleTask, logMood, addBrainDump, addNote, saveChatSession } = useAppState();
  const [currentView, setCurrentView] = useState<View>('home');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickInput, setQuickInput] = useState('');

  if (!state.onboarded) {
    return <Onboarding onComplete={(name) => updateState({ userName: name, onboarded: true })} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'home': return <Dashboard state={state} onToggleTask={toggleTask} />;
      case 'tasks': return <TasksView state={state} onAddTask={addTask} onToggleTask={toggleTask} onAddBrainDump={addBrainDump} />;
      case 'time': return <TimeView state={state} />;
      case 'notes': return <NotesView state={state} onUpdateState={updateState} onAddNote={addNote} />;
      case 'ai': return <AIChat state={state} onAddTask={addTask} onAddBrainDump={addBrainDump} onSaveSession={saveChatSession} onUpdateState={updateState} />;
      default: return <Dashboard state={state} onToggleTask={toggleTask} />;
    }
  };

  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'tasks', icon: CheckCircle2, label: 'Tasks' },
    { id: 'time', icon: Clock, label: 'Focus' },
    { id: 'notes', icon: FileText, label: 'Notes' },
    { id: 'ai', icon: MessageCircle, label: 'Cleo' },
  ];

  return (
    <div className="flex flex-col h-[100dvh] max-w-md mx-auto bg-warm-bg overflow-hidden relative shadow-xl font-sans">
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center bg-transparent backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-3">
          {currentView !== 'home' && (
            <button 
              onClick={() => setCurrentView('home')}
              className="p-2 -ml-2 rounded-xl bg-white shadow-soft text-sage active:scale-95 transition-all"
            >
              <Home className="w-5 h-5 font-black" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="bg-sage/20 p-1.5 rounded-xl">
              <Sparkles className="w-5 h-5 text-sage" />
            </div>
            <span className="font-black text-lg text-charcoal tracking-tight">FocusNest</span>
          </div>
        </div>
        <button 
          onClick={() => updateState({ overwhelmShield: !state.overwhelmShield })}
          className={`p-2 rounded-xl transition-all shadow-soft active:scale-95 ${state.overwhelmShield ? 'bg-sage text-white' : 'bg-white text-slate-400'}`}
          title="Overwhelm Shield"
        >
          <Sparkles className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 pb-28 pt-2 min-h-0 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="h-full w-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quick Add Button */}
      {!state.overwhelmShield && currentView !== 'ai' && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowQuickAdd(true)}
          className="fixed bottom-24 right-6 w-14 h-14 bg-sage text-white rounded-2xl shadow-lg flex items-center justify-center z-40 active:bg-sage-600 transition-colors"
        >
          <Plus className="w-8 h-8" />
        </motion.button>
      )}

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto glass border-t border-white/40 px-4 py-3 flex justify-around items-center z-[50] shadow-2xl">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id as View)}
            className={`flex flex-col items-center gap-1 transition-all px-4 py-2 rounded-2xl
              ${currentView === item.id ? 'text-sage bg-sage/10' : 'text-slate-300 active:bg-sage/5 active:text-sage/40'}`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[9px] font-black tracking-widest uppercase">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Quick Add Modal */}
      <AnimatePresence>
        {showQuickAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-navy/40 backdrop-blur-sm z-[100] flex items-end justify-center p-6"
          >
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="bg-white w-full rounded-3xl p-6 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowQuickAdd(false)}
                className="absolute top-4 right-4 p-2 text-slate-300 hover:text-slate-500"
              >
                <X className="w-6 h-6" />
              </button>
              <h3 className="text-xl font-medium text-slate-700 mb-4">Capture a thought</h3>
              <textarea
                autoFocus
                className="w-full h-32 p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-sage/30 placeholder:text-slate-300 resize-none text-slate-700 font-medium"
                placeholder="What's on your mind?"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    if (quickInput.trim()) {
                      addTask(quickInput);
                      setQuickInput('');
                      setShowQuickAdd(false);
                    }
                  }}
                  className="flex-1 bg-sage text-white py-4 rounded-xl font-semibold shadow-soft"
                >
                  Save as Task
                </button>
                <button
                  onClick={() => {
                    if (quickInput.trim()) {
                      addBrainDump(quickInput);
                      setQuickInput('');
                      setShowQuickAdd(false);
                    }
                  }}
                  className="flex-1 bg-sky text-white py-4 rounded-xl font-semibold shadow-soft"
                >
                  Brain Dump
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

