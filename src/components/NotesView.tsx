import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Tag, 
  Plus, 
  Trash2, 
  Clock, 
  ChevronRight,
  StickyNote,
  List,
  Type,
  Smile,
  X,
  CheckCircle2,
  ChevronLeft,
  LayoutGrid,
  Pin,
  Trash,
  Square,
  CheckSquare
} from 'lucide-react';
import { AppState, Note, NoteType } from '../types';

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

interface NotesViewProps {
  state: AppState;
  onUpdateState: (updates: Partial<AppState>) => void;
  onAddNote: (note: Partial<Note>) => void;
}

export default function NotesView({ state, onUpdateState, onAddNote }: NotesViewProps) {
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const [noteType, setNoteType] = useState<NoteType>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [selectedIcon, setSelectedIcon] = useState('📝');

  useEffect(() => {
    if (editingNote && editingNote.type === 'list') {
      try {
        setChecklistItems(JSON.parse(editingNote.content));
      } catch (e) {
        setChecklistItems([{ id: Date.now().toString(), text: editingNote.content, completed: false }]);
      }
    } else if (noteType === 'list' && checklistItems.length === 0) {
      setChecklistItems([{ id: Date.now().toString(), text: '', completed: false }]);
    }
  }, [editingNote, noteType]);

  const handleSaveNote = () => {
    if (noteType === 'text' && !content.trim()) return;
    if (noteType === 'list' && checklistItems.every(i => !i.text.trim())) return;
    
    const finalContent = noteType === 'list' ? JSON.stringify(checklistItems) : content;
    
    const noteData: Partial<Note> = {
      title: title || 'Untitled',
      content: finalContent,
      type: noteType,
      icon: selectedIcon,
      tags: [],
    };

    if (editingNote) {
      onUpdateState({
        notes: state.notes.map(n => n.id === editingNote.id ? { ...editingNote, ...noteData } : n)
      });
    } else {
      onAddNote(noteData);
    }

    resetForm();
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingNote(null);
    setTitle('');
    setContent('');
    setNoteType('text');
    setSelectedIcon('📝');
    setChecklistItems([]);
  };

  const updateChecklistItem = (id: string, updates: Partial<ChecklistItem>) => {
    setChecklistItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const addChecklistItem = (afterId?: string) => {
    const newItem = { id: Date.now().toString(), text: '', completed: false };
    if (afterId) {
      const index = checklistItems.findIndex(i => i.id === afterId);
      const newItems = [...checklistItems];
      newItems.splice(index + 1, 0, newItem);
      setChecklistItems(newItems);
    } else {
      setChecklistItems(prev => [...prev, newItem]);
    }
  };

  const removeChecklistItem = (id: string) => {
    if (checklistItems.length > 1) {
      setChecklistItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateState({
      notes: state.notes.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n)
    });
  };

  const deleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateState({
      notes: state.notes.filter(n => n.id !== id)
    });
  };

  const filteredNotes = state.notes
    .filter(n => 
      n.title.toLowerCase().includes(search.toLowerCase()) || 
      n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.createdAt - a.createdAt;
    });

  const icons = ['📝', '💡', '⚠️', '🌿', '☁️', '🎨', '✨', '🧠'];

  return (
    <div className="space-y-6 pb-20">
      {/* Header Search & Toggle */}
      {!isAdding && !editingNote && (
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-white rounded-2xl shadow-soft border border-slate-50 flex items-center px-4 py-3 gap-3">
            <Search className="w-5 h-5 text-slate-300" />
            <input 
              type="text" 
              placeholder="Search your thoughts..." 
              className="flex-1 bg-transparent border-none focus:ring-0 text-slate-600 font-medium placeholder:text-slate-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="bg-white p-1 rounded-xl shadow-soft border border-slate-50 flex">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-sage/10 text-sage' : 'text-slate-300'}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-sage/10 text-sage' : 'text-slate-300'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {(isAdding || editingNote) ? (
          <motion.div
            key="editor"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-white rounded-[2.5rem] p-6 shadow-soft border border-sage/20 space-y-6 overflow-hidden min-h-[500px] flex flex-col"
          >
            <div className="flex justify-between items-center">
              <button 
                onClick={resetForm}
                className="p-2 -ml-2 rounded-xl text-slate-400 hover:bg-slate-50"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="flex bg-slate-100 p-1 rounded-xl">
                {(['text', 'list'] as NoteType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => setNoteType(type)}
                    className={`p-2 rounded-lg transition-all ${noteType === type ? 'bg-white shadow-sm text-sage' : 'text-slate-400'}`}
                  >
                    {type === 'text' && <Type className="w-4 h-4" />}
                    {type === 'list' && <List className="w-4 h-4" />}
                  </button>
                ))}
              </div>
              <div className="w-8" />
            </div>

            <div className="flex items-center gap-3">
              <button className="text-2xl p-2 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                {selectedIcon}
              </button>
              <input 
                type="text" 
                placeholder="Give it a name..." 
                className="flex-1 text-2xl font-black border-none focus:ring-0 p-0 text-slate-800 placeholder:text-slate-200"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="flex-1 flex flex-col min-h-0">
              {noteType === 'text' && (
                <textarea 
                  autoFocus
                  placeholder="Unload your brain here..." 
                  className="w-full flex-1 border-none focus:ring-0 p-0 resize-none text-slate-600 font-bold leading-relaxed placeholder:text-slate-200"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              )}

              {noteType === 'list' && (
                <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
                  <p className="text-[10px] uppercase font-black text-slate-300 tracking-[0.2em] mb-2">Checklist Mode</p>
                  <div className="space-y-2 pb-10">
                    {checklistItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3">
                        <button 
                          onClick={() => updateChecklistItem(item.id, { completed: !item.completed })}
                          className={`flex-shrink-0 transition-colors ${item.completed ? 'text-sage' : 'text-slate-200 hover:text-slate-300'}`}
                        >
                          {item.completed ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                        </button>
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) => updateChecklistItem(item.id, { text: e.target.value })}
                          className={`flex-1 border-none focus:ring-0 p-0 text-slate-600 font-bold leading-relaxed placeholder:text-slate-200 ${item.completed ? 'line-through text-slate-300' : ''}`}
                          placeholder="What needs doing?"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addChecklistItem(item.id);
                            } else if (e.key === 'Backspace' && !item.text && checklistItems.length > 1) {
                              e.preventDefault();
                              const index = checklistItems.findIndex(i => i.id === item.id);
                              removeChecklistItem(item.id);
                              // Focus previous input if possible would be nice but hard without refs
                            }
                          }}
                        />
                        <button 
                          onClick={() => removeChecklistItem(item.id)}
                          className="p-1 text-slate-100 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => addChecklistItem()}
                      className="flex items-center gap-2 text-sage text-xs font-black uppercase tracking-widest pl-8 py-2 hover:opacity-70 transition-opacity"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Task
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-50">
              <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
                {icons.map(icon => (
                  <button
                    key={icon}
                    onClick={() => setSelectedIcon(icon)}
                    className={`flex-shrink-0 text-lg p-1.5 rounded-lg transition-all ${selectedIcon === icon ? 'bg-sage/10 scale-110 shadow-sm' : 'opacity-40 hover:opacity-100'}`}
                  >
                    {icon}
                  </button>
                ))}
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={resetForm}
                  className="px-6 py-4 rounded-2xl font-black text-slate-400 hover:bg-slate-50 active:scale-95 transition-all"
                >
                  Discard
                </button>
                <button 
                  onClick={handleSaveNote}
                  className="flex-1 bg-sage text-white py-4 rounded-2xl font-black shadow-lg shadow-sage/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" /> Keep Note
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <button
              onClick={() => setIsAdding(true)}
              className="w-full bg-white/50 border-2 border-dashed border-sage/20 p-10 rounded-[2.5rem] flex flex-col items-center gap-3 text-sage/40 hover:border-sage/40 hover:text-sage active:bg-sage/5 transition-all group"
            >
              <div className="p-4 bg-white rounded-2xl shadow-soft group-hover:scale-110 transition-transform">
                <Plus className="w-8 h-8" />
              </div>
              <span className="font-black text-[10px] uppercase tracking-widest">New Capture</span>
            </button>

            <div className={`${viewMode === 'grid' ? 'grid grid-cols-2 gap-4' : 'space-y-3'}`}>
              {filteredNotes.map(note => (
                <motion.div 
                  key={note.id} 
                  layout
                  onClick={() => {
                    setEditingNote(note);
                    setTitle(note.title);
                    setContent(note.content);
                    setNoteType(note.type);
                    setSelectedIcon(note.icon || '📝');
                  }}
                  className={`bg-white group overflow-hidden active:scale-[0.98] transition-all text-left flex flex-col relative cursor-pointer
                    ${viewMode === 'grid' 
                      ? 'p-5 rounded-[2.5rem] shadow-soft border border-slate-50 min-h-[180px]' 
                      : 'p-4 rounded-2xl shadow-sm border border-slate-100 flex-row items-center gap-4'}`}
                >
                  <div className={`flex justify-between items-start ${viewMode === 'list' ? 'order-1' : ''}`}>
                    <span className="text-2xl">{note.icon || '📝'}</span>
                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => togglePin(note.id, e)}
                        className={`p-1.5 rounded-lg transition-all ${note.isPinned ? 'text-sage bg-sage/10' : 'text-slate-300 hover:text-sage hover:bg-sage/5'}`}
                      >
                        <Pin className="w-4 h-4 fill-current" />
                      </button>
                      <button 
                        onClick={(e) => deleteNote(note.id, e)}
                        className="p-1.5 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {note.isPinned && viewMode === 'grid' && (
                    <Pin className="absolute top-4 right-4 w-3.5 h-3.5 text-sage fill-current animate-pulse" />
                  )}

                  <div className={`flex-1 ${viewMode === 'list' ? 'order-2' : ''}`}>
                    <h3 className={`font-black text-slate-800 line-clamp-1 group-hover:text-sage transition-colors break-words ${viewMode === 'list' ? 'text-sm' : ''}`}>
                      {note.title}
                    </h3>
                    
                    {viewMode === 'grid' && (
                      <div className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed font-bold italic break-words mt-1">
                        {note.type === 'list' ? (
                          <div className="space-y-0.5">
                            {(() => {
                              try {
                                const items = JSON.parse(note.content) as ChecklistItem[];
                                return items.slice(0, 3).map(item => (
                                  <div key={item.id} className="flex items-center gap-1.5 truncate">
                                    <div className={`w-2 h-2 rounded-sm border ${item.completed ? 'bg-sage border-sage' : 'border-slate-300'}`} />
                                    <span className={item.completed ? 'line-through text-slate-300' : ''}>{item.text || '...'}</span>
                                  </div>
                                ));
                              } catch (e) {
                                return note.content;
                              }
                            })()}
                          </div>
                        ) : note.content}
                      </div>
                    )}
                    {viewMode === 'list' && (
                      <p className="text-[10px] text-slate-400 font-bold truncate mt-0.5">
                        {note.type === 'list' ? (
                          (() => {
                            try {
                              const items = JSON.parse(note.content) as ChecklistItem[];
                              return `${items.filter(i => i.completed).length}/${items.length} tasks done`;
                            } catch (e) {
                              return 'Checklist';
                            }
                          })()
                        ) : note.content.slice(0, 40)}
                      </p>
                    )}
                  </div>

                  <div className={`mt-auto pt-2 flex justify-between items-center text-[9px] text-slate-400 font-black uppercase tracking-widest ${viewMode === 'list' ? 'hidden' : ''}`}>
                    <span className="flex items-center gap-1 min-w-0 truncate"><Clock className="w-2.5 h-2.5 shrink-0" /> {new Date(note.createdAt).toLocaleDateString()}</span>
                    <ChevronRight className="w-3 h-3 text-slate-200 group-hover:text-sage group-hover:translate-x-1 shrink-0 transition-all" />
                  </div>
                </motion.div>
              ))}
            </div>
            
            {filteredNotes.length === 0 && (
              <div className="text-center py-20 flex flex-col items-center gap-4">
                <div className="p-6 bg-sage/5 rounded-full">
                  <StickyNote className="w-12 h-12 text-sage/20" />
                </div>
                <p className="text-slate-300 font-black text-xs uppercase tracking-widest leading-relaxed">
                  Clear mind,<br/>clear horizons.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
