import { useState, useEffect } from 'react';
import { AppState, Task, BrainDump, MoodEntry, Routine, Note, Priority, ChatSession } from './types.ts';

const STORAGE_KEY = 'focusnest_state';

const DEFAULT_STATE: AppState = {
  userName: '',
  tasks: [],
  brainDumps: [],
  moods: [],
  routines: [
    {
      id: 'morning',
      name: 'Morning Routine',
      steps: [
        { id: '1', text: 'Drink water', estimatedMinutes: 1 },
        { id: '2', text: 'Take meds', estimatedMinutes: 1 },
        { id: '3', text: '5 min stretch', estimatedMinutes: 5 }
      ]
    }
  ],
  notes: [],
  chatSessions: [],
  onboarded: false,
  accentColor: 'sage',
  overwhelmShield: false,
  softMode: false
};

export const useAppState = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure new fields exist for legacy sessions
      return {
        ...DEFAULT_STATE,
        ...parsed,
        chatSessions: parsed.chatSessions || []
      };
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateState = (updates: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const addTask = (text: string, priority: Priority = 'chill', estimatedTime?: string) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      priority,
      estimatedTime,
      createdAt: Date.now()
    };
    updateState({ tasks: [newTask, ...state.tasks] });
  };

  const toggleTask = (id: string) => {
    updateState({
      tasks: state.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    });
  };

  const addBrainDump = (text: string) => {
    const newDump: BrainDump = {
      id: crypto.randomUUID(),
      text,
      createdAt: Date.now()
    };
    updateState({ brainDumps: [newDump, ...state.brainDumps] });
  };

  const logMood = (mood: MoodEntry['mood']) => {
    const newEntry: MoodEntry = {
      timestamp: Date.now(),
      mood
    };
    updateState({ moods: [...state.moods, newEntry] });
  };

  const addNote = (note: Partial<Note>) => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: note.title || 'Untitled',
      content: note.content || '',
      type: note.type || 'text',
      tags: note.tags || [],
      createdAt: Date.now(),
      ...note
    } as Note;
    updateState({ notes: [newNote, ...state.notes] });
  };

  const saveChatSession = (session: ChatSession) => {
    updateState({
      chatSessions: [session, ...state.chatSessions.filter(s => s.id !== session.id)].slice(0, 50)
    });
  };

  return {
    state,
    updateState,
    addTask,
    toggleTask,
    addBrainDump,
    logMood,
    addNote,
    saveChatSession
  };
};
