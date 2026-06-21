import { useState, useEffect, useCallback } from 'react';
import { supabase, type DailyTask } from '../lib/supabase';
import { TASK_TEMPLATES } from '../lib/utils';

export function useDailyTasks(userId: string | undefined) {
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    if (!userId) return;
    const today = new Date().toISOString().split('T')[0];
    const { data } = await supabase
      .from('daily_tasks')
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .order('created_at', { ascending: true });
    setTasks(data || []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const generateTasks = async (personality: string) => {
    if (!userId) return;
    const today = new Date().toISOString().split('T')[0];

    const { data: existing } = await supabase
      .from('daily_tasks')
      .select('id')
      .eq('user_id', userId)
      .eq('date', today);

    if (existing && existing.length > 0) return;

    const templates = TASK_TEMPLATES[personality] || TASK_TEMPLATES.balanced;
    const shuffled = [...templates].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 5);

    const tasksToInsert = selected.map(t => ({
      user_id: userId,
      title: t.title,
      category: t.category,
      points: t.points,
      date: today,
    }));

    await supabase.from('daily_tasks').insert(tasksToInsert);
    await fetchTasks();
  };

  const toggleTask = async (taskId: string, completed: boolean) => {
    const { error } = await supabase
      .from('daily_tasks')
      .update({
        completed: !completed,
        completed_at: !completed ? new Date().toISOString() : null,
      })
      .eq('id', taskId);

    if (!error) {
      await fetchTasks();
    }
  };

  const addRandomQuest = async (title: string, points: number) => {
    if (!userId) return;
    const today = new Date().toISOString().split('T')[0];
    await supabase.from('daily_tasks').insert({
      user_id: userId,
      title,
      category: 'random',
      points,
      date: today,
    });
    await fetchTasks();
  };

  return { tasks, loading, generateTasks, toggleTask, addRandomQuest, refreshTasks: fetchTasks };
}
