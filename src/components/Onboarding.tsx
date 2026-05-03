import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ArrowRight, Heart, Brain, Clock, ShieldCheck } from 'lucide-react';

interface OnboardingProps {
  onComplete: (name: string) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');

  const next = () => setStep(prev => prev + 1);

  return (
    <div className="min-h-[100dvh] bg-warm-bg flex flex-col p-8 font-sans">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col justify-center space-y-8"
          >
            <div className="space-y-4">
              <div className="bg-sage/20 w-16 h-16 rounded-3xl flex items-center justify-center">
                <Heart className="w-8 h-8 text-sage" />
              </div>
              <h1 className="text-4xl font-bold text-slate-800 tracking-tight leading-tight">
                Welcome to your <span className="text-sage">FocusNest</span>
              </h1>
              <p className="text-slate-500 font-medium text-lg leading-relaxed">
                I'm here to help you manage your beautiful, busy brain without the overwhelm.
              </p>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">What should I call you?</label>
              <input
                autoFocus
                type="text"
                placeholder="Your name"
                className="w-full bg-white rounded-2xl p-5 text-xl font-bold text-slate-700 shadow-soft border-none focus:ring-2 focus:ring-sage/20 placeholder:text-slate-200"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <button
              onClick={next}
              disabled={!name.trim()}
              className="bg-sage text-white p-5 rounded-2xl font-bold text-xl shadow-lg flex items-center justify-center gap-3 disabled:opacity-50 transition-all hover:scale-[1.02]"
            >
              Get Started <ArrowRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col justify-center space-y-10"
          >
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-slate-800">Your core tools</h2>
              <p className="text-slate-400 font-medium">Everything in one place, nothing overwhelming.</p>
            </div>

            <div className="space-y-4">
              {[
                { icon: Brain, title: "Brain Dump", desc: "Empty your thoughts instantly.", color: "bg-sky/20 text-sky" },
                { icon: Clock, title: "Time Wisdom", desc: "Gentle routines for time blindness.", color: "bg-sand/40 text-sand-700" },
                { icon: ShieldCheck, title: "Overwhelm Shield", desc: "One tap to hide everything but the now.", color: "bg-sage/20 text-sage" }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-center bg-white p-5 rounded-3xl shadow-soft border border-slate-50">
                  <div className={`p-3 rounded-2xl ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-700">{item.title}</h3>
                    <p className="text-sm text-slate-400 font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={next}
              className="bg-navy text-white p-5 rounded-2xl font-bold text-xl shadow-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
            >
              Continue <ArrowRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col justify-center space-y-10"
          >
            <div className="text-center space-y-4">
              <div className="inline-block bg-sage/10 p-6 rounded-[2.5rem] relative">
                <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-sage animate-pulse" />
                <img 
                  src="https://api.dicebear.com/7.x/bottts-neutral/svg?seed=Cleo&backgroundColor=b4c6a6" 
                  alt="Cleo" 
                  className="w-24 h-24 rounded-full"
                />
              </div>
              <h2 className="text-3xl font-bold text-slate-800">Meet Cleo</h2>
              <p className="text-slate-500 font-medium px-6">
                I'm your warm, non-judgmental AI companion. I'll help you sort your brain and celebrate your wins. 🌿
              </p>
            </div>

            <div className="space-y-3 bg-white p-6 rounded-3xl shadow-soft border border-slate-50 italic text-slate-400 text-sm">
              <p>"I'm overwhelmed..."</p>
              <p className="text-sage font-bold">"Take a breath with me. Let's find one tiny first step. ✨"</p>
            </div>

            <button
              onClick={() => onComplete(name)}
              className="bg-sage text-white p-5 rounded-2xl font-bold text-xl shadow-lg flex items-center justify-center gap-3"
            >
              Enter FocusNest
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
