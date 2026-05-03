import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Brain,
  Filter,
  MoreVertical,
  Calendar,
  Clock,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { AppState, Priority, Task } from '../types';

interface TasksViewProps {
  state: AppState;
  onAddTask: (text: string, priority: Priority, time?: string) => void;
  onToggleTask: (id: string) => void;
  onAddBrainDump: (text: string) => void;
}

export default function TasksView({ state, onAddTask, onToggleTask, onAddBrainDump }: TasksViewProps) {
  const [activeTab, setActiveTab] = useState<'todo' | 'braindump'>('todo');
  const [taskInput, setTaskInput] = useState('');
  const [priority, setPriority] = useState<Priority>('chill');
  const [time, setTime] = useState('');

  const priorities: { id: Priority; label: string; color: string; activeColor: string }[] = [
    { id: 'chill', label: '🌿 Chill', color: 'bg-sage/5 text-sage-600', activeColor: 'bg-sage text-white' },
    { id: 'soon', label: '🌤 Soon', color: 'bg-sage/10 text-sage-600', activeColor: 'bg-sage text-white' },
    { id: 'urgent', label: '🔥 Urgent', color: 'bg-sage/20 text-sage-600', activeColor: 'bg-sage text-white' },
  ];

  const handleAddTask = () => {
    if (!taskInput.trim()) return;
    onAddTask(taskInput, priority, time);
    setTaskInput('');
    setTime('');
    setPriority('chill');
  };

  return (
    <div className="space-y-6 pb-20 overflow-hidden">
      <div className="flex bg-slate-100 p-1.5 rounded-2xl">
        <button
          onClick={() => setActiveTab('todo')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all font-bold ${activeTab === 'todo' ? 'bg-white shadow-soft text-sage' : 'text-slate-400 active:text-sage/40'}`}
        >
          <CheckCircle2 className={`w-4 h-4 ${activeTab === 'todo' ? 'text-sage' : 'text-slate-400'}`} /> Focus List
        </button>
        <button
          onClick={() => setActiveTab('braindump')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all font-bold ${activeTab === 'braindump' ? 'bg-white shadow-soft text-sage' : 'text-slate-400 active:text-sage/40'}`}
        >
          <Brain className={`w-4 h-4 ${activeTab === 'braindump' ? 'text-sage' : 'text-slate-400'}`} /> Brain Dump
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'todo' ? (
          <motion.div
            key="todo"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6 min-h-0"
          >
            {/* Task Add Card */}
            <div className="bg-white rounded-3xl p-5 shadow-soft border border-slate-50 space-y-4">
              <input
                type="text"
                placeholder="What needs to happen?"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                className="w-full text-lg font-bold placeholder:text-slate-200 border-none focus:ring-0 p-0 text-slate-700"
              />
              
              <div className="flex flex-wrap gap-2">
                {priorities.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setPriority(p.id)}
                    className={`px-4 py-2 rounded-full text-[10px] font-bold transition-all border-2 flex items-center justify-center
                      ${priority === p.id ? `bg-sage text-white border-sage shadow-md` : `${p.color} border-transparent active:border-sage/20`}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-xl">
                  <Clock className="w-4 h-4 text-sage/30" />
                  <input 
                    type="text" 
                    placeholder="Time (e.g. 5m)" 
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="bg-transparent text-sm w-full border-none focus:ring-0 text-slate-600 placeholder:text-slate-300 font-bold"
                  />
                </div>
                <button 
                  onClick={handleAddTask}
                  className="bg-sage active:bg-sage-600 text-white p-3 rounded-xl shadow-soft transition-colors"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Task List */}
            <div className="space-y-3 pb-4">
              {state.tasks.filter(t => !t.completed).length > 0 ? (
                state.tasks.filter(t => !t.completed).map(task => (
                  <TaskCard key={task.id} task={task} onToggle={onToggleTask} />
                ))
              ) : (
                <div className="text-center py-12 space-y-4">
                  <div className="inline-block bg-sage/10 p-4 rounded-full">
                    <CheckCircle2 className="w-8 h-8 text-sage" />
                  </div>
                  <p className="text-slate-400 font-bold break-words px-4">Focus list is clear! ☁️</p>
                  <button className="text-sage font-bold text-xs bg-sage/5 px-6 py-3 rounded-full active:bg-sage active:text-white transition-all">
                    Done for today ✨
                  </button>
                </div>
              )}

              {state.tasks.some(t => t.completed) && (
                <div className="pt-8">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 ml-2">Accomplished</h3>
                  <div className="space-y-2 opacity-60">
                    {state.tasks.filter(t => t.completed).map(task => (
                      <TaskCard key={task.id} task={task} onToggle={onToggleTask} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="braindump"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-3xl p-6 shadow-soft min-h-[300px] flex flex-col overflow-hidden border border-slate-50">
              <textarea
                className="flex-1 w-full border-none focus:ring-0 resize-none text-slate-600 leading-relaxed font-bold placeholder:text-slate-200"
                placeholder="Unload everything here... 🌿"
                onBlur={(e) => {
                  if (e.target.value.trim()) {
                    onAddBrainDump(e.target.value);
                    e.target.value = '';
                  }
                }}
              />
              <div className="pt-4 flex justify-between items-center text-slate-300">
                <button 
                  onClick={() => {/* AI sort logic */}}
                  className="flex items-center gap-2 text-[10px] font-bold text-sage bg-sage/10 px-4 py-2 rounded-xl active:bg-sage active:text-white transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Help me sort
                </button>
                <span className="text-[9px] font-bold uppercase tracking-wide">Auto-saved</span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Recent Notes</h3>
              {state.brainDumps.slice(0, 5).map(dump => (
                <div key={dump.id} className="bg-white/50 p-4 rounded-2xl border border-slate-100 flex gap-3 overflow-hidden group">
                  <div className="h-2 w-2 rounded-full bg-sage/30 mt-2 flex-shrink-0 group-hover:bg-sage transition-colors" />
                  <p className="text-sm text-slate-500 line-clamp-2 italic break-words">{dump.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface TaskCardProps {
  key?: string;
  task: Task;
  onToggle: (id: string) => void;
}

function TaskCard({ task, onToggle }: TaskCardProps) {
  return (
    <motion.div
      layout
      className={`bg-white p-4 rounded-2xl shadow-soft border-l-4 border-sage/20 flex items-center gap-4 group overflow-hidden active:bg-sage/5 transition-all`}
    >
      <button 
        onClick={() => onToggle(task.id)}
        className={`w-7 h-7 rounded-xl border-2 shrink-0 transition-all flex items-center justify-center
          ${task.completed ? 'bg-sage border-sage shadow-glow shadow-sage/40' : 'border-slate-100 active:border-sage group-hover:border-sage/40 bg-white'}`}
      >
        {task.completed && <CheckCircle2 className="w-5 h-5 text-white" />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`font-black transition-all break-words leading-tight ${task.completed ? 'text-slate-300 line-through decoration-sage/40' : 'text-slate-800'}`}>
          {task.text}
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-1.5">
          {task.estimatedTime && (
            <span className="text-[9px] bg-sage/10 text-sage-600 font-black px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-tighter shadow-sm">
              <Clock className="w-2.5 h-2.5" /> {task.estimatedTime}
            </span>
          )}
          {task.priority === 'urgent' && !task.completed && (
            <span className="text-[9px] text-white bg-sage px-2 py-0.5 rounded-full font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
              <Sparkles className="w-2.5 h-2.5" /> Vital
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
