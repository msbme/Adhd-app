import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Coffee, 
  Moon, 
  Sun,
  ChevronRight,
  CheckCircle2,
  Bell,
  Clock,
  Sparkles
} from 'lucide-react';
import { AppState, Routine, RoutineStep } from '../types';

interface TimeViewProps {
  state: AppState;
}

export default function TimeView({ state }: TimeViewProps) {
  const [mode, setMode] = useState<'timer' | 'routine'>('timer');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [activeRoutine, setActiveRoutine] = useState<Routine | null>(null);
  const [routineStepIndex, setRoutineStepIndex] = useState(0);

  // Timer logic
  useEffect(() => {
    let interval: any;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Soft notification sound would go here
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startRoutine = (routine: Routine) => {
    setActiveRoutine(routine);
    setRoutineStepIndex(0);
    setMode('routine');
  };

  const nextStep = () => {
    if (activeRoutine && routineStepIndex < activeRoutine.steps.length - 1) {
      setRoutineStepIndex(prev => prev + 1);
    } else {
      setActiveRoutine(null);
      setMode('timer');
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex bg-slate-100 p-1.5 rounded-2xl">
        <button
          onClick={() => setMode('timer')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all font-bold ${mode === 'timer' ? 'bg-white shadow-soft text-sage' : 'text-slate-400 active:text-sage/40'}`}
        >
          <Clock className={`w-4 h-4 ${mode === 'timer' ? 'text-sage' : 'text-slate-400'}`} /> Timer
        </button>
        <button
          onClick={() => setMode('routine')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all font-bold ${mode === 'routine' ? 'bg-white shadow-soft text-sage' : 'text-slate-400 active:text-sage/40'}`}
        >
          <RotateCcw className={`w-4 h-4 ${mode === 'routine' ? 'text-sage' : 'text-slate-400'}`} /> Routines
        </button>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'timer' ? (
          <motion.div
            key="timer"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="flex flex-col items-center justify-center space-y-12 py-10"
          >
            <div className="relative w-64 h-64 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-slate-100"
                />
                <motion.circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 120}
                  animate={{ strokeDashoffset: (2 * Math.PI * 120) * (1 - timeLeft / (25 * 60)) }}
                  className="text-sage transition-all"
                />
              </svg>
              <div className="text-6xl font-black text-slate-700 tracking-tighter tabular-nums drop-shadow-sm">
                {formatTime(timeLeft)}
              </div>
            </div>

            <div className="flex items-center gap-6">
              <button
                onClick={() => {
                  setTimeLeft(25 * 60);
                  setIsActive(false);
                }}
                className="p-4 bg-slate-100 text-slate-400 rounded-2xl active:bg-slate-200 transition-colors"
                title="Reset"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
              <button
                onClick={() => setIsActive(!isActive)}
                className="w-20 h-20 bg-sage active:bg-sage-600 text-white rounded-3xl shadow-lg flex items-center justify-center transition-colors"
              >
                {isActive ? <Pause className="w-10 h-10" fill="currentColor" /> : <Play className="w-10 h-10 ml-1" fill="currentColor" />}
              </button>
              <button 
                className="p-4 bg-sage/10 text-sage rounded-2xl active:bg-sage/20 transition-colors"
                title="Break"
              >
                <Coffee className="w-6 h-6" />
              </button>
            </div>

            <div className="flex gap-2">
              {[15, 25, 45].map(mins => (
                <button
                  key={mins}
                  onClick={() => {
                    setTimeLeft(mins * 60);
                    setIsActive(false);
                  }}
                  className={`px-6 py-2 rounded-full font-bold text-xs transition-all ${timeLeft === mins * 60 ? 'bg-sage text-white shadow-md' : 'bg-slate-100 text-slate-400 active:bg-sage/10 active:text-sage'}`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="routine"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-6 overflow-hidden"
          >
            {activeRoutine ? (
              <div className="bg-white rounded-[2.5rem] p-8 shadow-soft border border-slate-50 space-y-8 flex flex-col items-center min-h-[400px] overflow-hidden">
                <div className="w-full flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-widest px-2">
                  <span className="truncate mr-2 max-w-[60%]">{activeRoutine.name}</span>
                  <span className="flex-shrink-0">{routineStepIndex + 1} of {activeRoutine.steps.length}</span>
                </div>
                
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 w-full px-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={routineStepIndex}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4 w-full"
                    >
                      <h3 className="text-3xl font-black text-slate-800 leading-tight break-words">
                        {activeRoutine.steps[routineStepIndex].text}
                      </h3>
                      <div className="flex items-center justify-center gap-2 text-sage font-bold text-sm bg-sage/5 py-2 px-4 rounded-full mx-auto w-fit">
                        <Clock className="w-4 h-4" />
                        {activeRoutine.steps[routineStepIndex].estimatedMinutes} min
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <button
                  onClick={nextStep}
                  className="w-full bg-sage active:bg-sage-600 text-white py-5 rounded-3xl font-black text-lg shadow-lg flex items-center justify-center gap-3 transition-colors"
                >
                  {routineStepIndex === activeRoutine.steps.length - 1 ? 'Finish Routine 🎉' : 'Next Step'}
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {state.routines.map(routine => (
                  <button
                    key={routine.id}
                    onClick={() => startRoutine(routine)}
                    className="w-full bg-white p-6 rounded-[2rem] shadow-soft border border-slate-50 flex items-center justify-between group overflow-hidden"
                  >
                    <div className="flex items-center gap-4 text-left min-w-0">
                      <div className={`p-4 rounded-2xl flex-shrink-0 transition-colors ${routine.id === 'morning' ? 'bg-sage/10 text-sage group-active:bg-sage group-active:text-white' : 'bg-sage/10 text-sage group-active:bg-sage group-active:text-white'}`}>
                        {routine.id === 'morning' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-700 truncate">{routine.name}</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{routine.steps.length} steps • ~{routine.steps.reduce((acc, s) => acc + s.estimatedMinutes, 0)} min</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-sage transition-all group-hover:translate-x-1" />
                  </button>
                ))}
              </div>
            )}

            <div className="bg-sage/10 rounded-3xl p-6 flex gap-4 items-start shadow-sm border border-sage/5">
              <Sparkles className="w-6 h-6 text-sage flex-shrink-0" />
              <p className="text-[11px] text-sage-600 font-bold leading-relaxed break-words italic">
                Routines help lower executive load by making common sequences automatic. Perfect for those "stuck" moments.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
