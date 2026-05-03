/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'chill' | 'soon' | 'urgent';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  estimatedTime?: string;
  tag?: string;
  createdAt: number;
}

export interface BrainDump {
  id: string;
  text: string;
  createdAt: number;
}

export interface MoodEntry {
  timestamp: number;
  mood: 1 | 2 | 3 | 4 | 5; // 1 terrible, 5 great
}

export interface RoutineStep {
  id: string;
  text: string;
  estimatedMinutes: number;
}

export interface Routine {
  id: string;
  name: string;
  steps: RoutineStep[];
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export type NoteType = 'text' | 'list';

export interface Note {
  id: string;
  title: string;
  content: string; // For text or serialized JSON for lists
  type: NoteType;
  tags: string[];
  icon?: string;
  isPinned?: boolean;
  createdAt: number;
}

export interface AppState {
  userName: string;
  tasks: Task[];
  brainDumps: BrainDump[];
  moods: MoodEntry[];
  routines: Routine[];
  notes: Note[];
  chatSessions: ChatSession[];
  onboarded: boolean;
  accentColor: string;
  overwhelmShield: boolean;
  softMode: boolean;
}

export type View = 'home' | 'tasks' | 'time' | 'notes' | 'ai';
