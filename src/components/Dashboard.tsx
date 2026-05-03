import { motion } from 'motion/react';
import { 
  Lightbulb,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useMemo } from 'react';
import { AppState } from '../types';

interface DashboardProps {
  state: AppState;
  onToggleTask: (id: string) => void;
}

export default function Dashboard({ state, onToggleTask }: DashboardProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const focusTasks = state.tasks.filter(t => !t.completed);
    
  const completionRate = state.tasks.length > 0 
    ? (state.tasks.filter(t => t.completed).length / state.tasks.length) * 100 
    : 0;

  const affirmations = [
    "You don't have to be perfect to be productive.",
    "Starting is the hardest part — you already did it.",
    "Your brain works differently, not wrongly.",
    "Small progress is still progress.",
    "Be gentle with yourself today.",
    "Done is better than perfect.",
    "You are doing your best, and that is enough."
  ];

  const dailyAffirmation = useMemo(() => affirmations[new Date().getDate() % affirmations.length], []);

  const adhdHacks = [
    "Try the 2-minute rule: if it takes less than 2 minutes, do it now.",
    "Body doubling: work alongside someone else (even virtually) to stay focused.",
    "Temptation bundling: only listen to your favorite podcast while folding laundry.",
    "The 'ugly first draft': just get words down, don't worry about quality yet.",
    "The 5-second rule: count 5-4-3-2-1 and launch into action before you can overthink it.",
    "Time boxing: set a timer for 15 minutes and see how much you can finish.",
    "Don't put it down, put it away. Say it out loud as you do it.",
    "Use a 'waiting task' list: things to do while the microwave runs or coffee brews.",
    "Visual cues: put your meds on top of your phone or your workout shoes by the door.",
    "The 'No-Zero' day: doing just one tiny thing counts as a victory.",
    "Noise-canceling headphones: use them even without music to signal focus time."
  ];
  
  const dailyHack = useMemo(() => adhdHacks[new Date().getDate() % adhdHacks.length], []);

  return (
    <div className="space-y-6 pb-20">
      {/* Greeting Section */}
      <section className="overflow-hidden">
        <h1 className="text-3xl font-black text-slate-800 tracking-tight break-words">
          {getGreeting()}, {state.userName} 🌿
        </h1>
        <p className="text-slate-500 mt-2 font-black italic opacity-80 break-words line-clamp-2">
          "{dailyAffirmation}"
        </p>
      </section>

      {/* ADHD Hack Card */}
      <section className="bg-sage/10 rounded-[2.5rem] p-6 relative overflow-hidden group shadow-sm border border-sage/5">
        <Sparkles className="absolute right-[-10px] top-[-10px] w-24 h-24 text-sage/10 -rotate-12 group-hover:scale-110 transition-transform" />
        <div className="relative z-10">
          <h3 className="text-sage font-black text-[10px] uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <Lightbulb className="w-3.5 h-3.5" /> Your Daily Hack
          </h3>
          <p className="text-slate-700 text-base leading-snug font-black break-words">
            {dailyHack}
          </p>
        </div>
      </section>

      {/* Progress Ring & Stats */}
      <div className="grid grid-cols-2 gap-4">
        <section className="bg-sage/10 rounded-[2rem] p-6 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="text-sage font-black text-4xl group-hover:scale-110 transition-transform">{Math.round(completionRate)}%</div>
          <div className="text-sage/70 text-[10px] font-black uppercase tracking-widest mt-1">Done Today</div>
          <motion.div 
            className="absolute bottom-0 left-0 h-1.5 bg-sage" 
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </section>
        
        <section className="bg-sage/10 rounded-[2rem] p-6 flex flex-col justify-center items-center">
          <div className="text-sage font-black text-3xl">
            {state.tasks.filter(t => !t.completed).length}
          </div>
          <div className="text-sage/70 text-[10px] font-black uppercase tracking-widest mt-1">Pending</div>
        </section>
      </div>

      {/* Today's Focus List */}
      <section>
        <div className="flex justify-between items-center mb-4 px-2">
          <h2 className="text-xl font-black text-slate-800">Everyday Focus</h2>
          {focusTasks.length > 0 && (
            <span className="text-[10px] font-black text-sage bg-sage/10 px-3 py-1 rounded-full uppercase tracking-wider">
              {focusTasks.length} Active
            </span>
          )}
        </div>
        
        <div className="space-y-3">
          {focusTasks.length === 0 ? (
            <div className="bg-white rounded-[2.5rem] p-10 border-2 border-dashed border-sage/20 flex flex-col items-center text-center">
              <div className="p-4 bg-sage/5 rounded-full mb-3">
                <CheckCircle2 className="w-10 h-10 text-sage/40" />
              </div>
              <h4 className="text-slate-400 font-black mb-1">Clear Horizons!</h4>
              <p className="text-slate-400 font-bold text-sm break-words italic">Add a task when you're ready to start.</p>
            </div>
          ) : (
            focusTasks.map(task => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-5 rounded-[2.2rem] shadow-soft border border-slate-50 flex items-center gap-4 group overflow-hidden active:bg-sage/5 transition-all text-left"
              >
                <button 
                  onClick={() => onToggleTask(task.id)}
                  className="w-8 h-8 rounded-full border-2 border-sage flex items-center justify-center shrink-0 group-hover:bg-sage/10 active:bg-sage active:border-sage transition-all shadow-sm"
                >
                  {task.completed && <div className="w-4 h-4 bg-white rounded-full shadow-inner" />}
                </button>
                <div className="flex-1 min-w-0">
                  <span className={`block text-slate-800 font-black break-words leading-tight ${task.completed ? 'text-slate-300 line-through' : ''}`}>
                    {task.text}
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    {task.estimatedTime && (
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                        ⏱ {task.estimatedTime}
                      </span>
                    )}
                    {task.priority === 'urgent' && (
                      <span className="text-[9px] font-black text-sage uppercase tracking-widest flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" /> High Priority
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

