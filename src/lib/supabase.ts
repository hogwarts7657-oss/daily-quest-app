import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  name: string | null;
  age: number | null;
  personality: string | null;
  level: number;
  xp: number;
  streak: number;
  best_streak: number;
  total_tasks_completed: number;
  total_friends_met: number;
  mood: string | null;
  created_at: string;
  updated_at: string;
};

export type Friend = {
  id: string;
  user_id: string;
  name: string;
  nickname: string | null;
  avatar_url: string | null;
  friendship_level: number;
  last_met: string | null;
  memories: string[];
  created_at: string;
};

export type DailyTask = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  points: number;
  completed: boolean;
  completed_at: string | null;
  date: string;
  created_at: string;
};

export type Badge = {
  id: string;
  user_id: string;
  badge_key: string;
  name: string;
  icon: string;
  description: string;
  earned_at: string;
};

export type DailyReflection = {
  id: string;
  user_id: string;
  date: string;
  mood: string;
  tasks_completed: number;
  points_earned: number;
  friends_met: number;
  notes: string | null;
  created_at: string;
};
