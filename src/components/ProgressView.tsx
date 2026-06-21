import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, TrendingUp, ChevronLeft, Flame, Target, BarChart3, Zap, Trophy, ArrowUpRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { DailyReflection, DailyTask } from '../lib/supabase';

interface ProgressViewProps {
  userId: string;
  darkMode: boolean;
  onBack: () => void;
}

interface DayData {
  day: string;
  tasks: number;
  points: number;
}

export default function ProgressView({ userId, darkMode, onBack }: ProgressViewProps) {
  const [reflections, setReflections] = useState<DailyReflection[]>([]);
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth] = useState(new Date());
  const [weeklyData, setWeeklyData] = useState<DayData[]>([]);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, [userId]);

  const fetchData = async () => {
    const { data: reflData } = await supabase
      .from('daily_reflections')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true });

    const { data: taskData } = await supabase
      .from('daily_tasks')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true });

    setReflections(reflData || []);
    setTasks(taskData || []);

    // Build real weekly data from tasks
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weekData: DayData[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayTasks = (taskData || []).filter((t: DailyTask) => t.date === dateStr && t.completed);
      const dayPoints = dayTasks.reduce((sum, t) => sum + t.points, 0);
      weekData.push({
        day: days[d.getDay()],
        tasks: dayTasks.length,
        points: dayPoints,
      });
    }
    setWeeklyData(weekData);
    setLoading(false);
  };

  const getDaysInMonth = () => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { days, firstDay };
  };

  const getDayStatus = (day: number) => {
    const dateStr = `${selectedMonth.getFullYear()}-${String(selectedMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTasks = tasks.filter(t => t.date === dateStr && t.completed);
    const reflection = reflections.find(r => r.date === dateStr);

    if (dayTasks.length >= 4) return 'great';
    if (dayTasks.length >= 2) return 'good';
    if (dayTasks.length > 0) return 'some';
    if (reflection) return 'reflected';
    return 'none';
  };

  const { days, firstDay } = getDaysInMonth();
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const moodColors: Record<string, string> = {
    amazing: 'bg-emerald-500',
    good: 'bg-blue-500',
    normal: 'bg-amber-500',
    bad: 'bg-red-500',
  };

  const maxPoints = Math.max(...weeklyData.map(d => d.points), 1);
  const totalWeekPoints = weeklyData.reduce((sum, d) => sum + d.points, 0);
  const totalWeekTasks = weeklyData.reduce((sum, d) => sum + d.tasks, 0);
  const bestDay = weeklyData.reduce((best, d) => d.points > best.points ? d : best, weeklyData[0] || { day: '-', points: 0, tasks: 0 });

  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} flex items-center justify-center`}>
        <div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <div className={`sticky top-0 z-40 ${darkMode ? 'bg-slate-900/80' : 'bg-white/80'} backdrop-blur-xl border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={onBack} className={`${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}>
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-slate-900'}`}>Your Progress</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4 space-y-4 overflow-y-auto max-h-[calc(100vh-60px)] scrollbar-hide">
        {/* Weekly Activity - Redesigned */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-5 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className={`w-9 h-9 rounded-xl ${darkMode ? 'bg-amber-500/20' : 'bg-amber-100'} flex items-center justify-center`}>
                <BarChart3 className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h2 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>This Week</h2>
                <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{totalWeekTasks} tasks, {totalWeekPoints} XP</p>
              </div>
            </div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg ${darkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'} text-xs font-medium`}>
              <ArrowUpRight className="w-3 h-3" />
              +{totalWeekPoints}
            </div>
          </div>

          {/* Chart */}
          <div className="flex items-end gap-2 h-44 mb-2">
            {weeklyData.map((data, i) => {
              const heightPercent = maxPoints > 0 ? (data.points / maxPoints) * 100 : 0;
              const isBest = data.day === bestDay.day && data.points > 0;
              const isHovered = hoveredBar === i;

              return (
                <div
                  key={data.day}
                  className="flex-1 flex flex-col items-center gap-2 relative"
                  onMouseEnter={() => setHoveredBar(i)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {/* Tooltip */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className={`absolute -top-10 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap z-10 ${
                          darkMode ? 'bg-slate-700 text-white' : 'bg-slate-800 text-white'
                        }`}
                      >
                        {data.points} XP
                        <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 ${darkMode ? 'bg-slate-700' : 'bg-slate-800'}`} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Bar */}
                  <div className="w-full flex flex-col justify-end h-32 relative">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(heightPercent, 4)}%` }}
                      transition={{ delay: i * 0.08, duration: 0.6, ease: 'easeOut' }}
                      className={`w-full rounded-t-xl relative overflow-hidden ${
                        isBest
                          ? 'bg-gradient-to-t from-amber-500 to-orange-400'
                          : data.points > 0
                            ? 'bg-gradient-to-t from-amber-500/70 to-amber-400/50'
                            : darkMode ? 'bg-slate-700' : 'bg-slate-200'
                      }`}
                    >
                      {isBest && (
                        <motion.div
                          animate={{ y: [0, -3, 0] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="absolute top-1 left-1/2 -translate-x-1/2"
                        >
                          <Trophy className="w-3.5 h-3.5 text-white/80" />
                        </motion.div>
                      )}
                    </motion.div>
                  </div>

                  {/* Day label */}
                  <span className={`text-xs font-medium ${
                    data.points > 0
                      ? isBest ? 'text-amber-500' : darkMode ? 'text-slate-300' : 'text-slate-600'
                      : darkMode ? 'text-slate-600' : 'text-slate-400'
                  }`}>
                    {data.day}
                  </span>

                  {/* Task count dot */}
                  {data.tasks > 0 && (
                    <div className={`w-1.5 h-1.5 rounded-full ${isBest ? 'bg-amber-500' : 'bg-slate-400'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Mini stats row */}
          <div className={`grid grid-cols-3 gap-2 mt-4 pt-4 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'}`}>
            <div className="text-center">
              <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{totalWeekTasks}</p>
              <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Tasks</p>
            </div>
            <div className="text-center">
              <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{totalWeekPoints}</p>
              <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>XP Earned</p>
            </div>
            <div className="text-center">
              <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{bestDay.day}</p>
              <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>Best Day</p>
            </div>
          </div>
        </motion.div>

        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}
        >
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-amber-500" />
            <h2 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Activity Calendar</h2>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {weekDays.map(day => (
              <div key={day} className={`text-center text-xs font-medium ${darkMode ? 'text-slate-500' : 'text-slate-400'} py-1`}>
                {day}
              </div>
            ))}
            {Array.from({ length: firstDay }, (_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const day = i + 1;
              const status = getDayStatus(day);
              const statusColors: Record<string, string> = {
                great: 'bg-emerald-500',
                good: 'bg-blue-500',
                some: 'bg-amber-500',
                reflected: 'bg-violet-500',
                none: darkMode ? 'bg-slate-700' : 'bg-slate-100',
              };

              return (
                <motion.div
                  key={day}
                  whileHover={{ scale: 1.1 }}
                  className={`aspect-square rounded-lg ${statusColors[status] || statusColors.none} flex items-center justify-center text-xs font-medium ${
                    status !== 'none' ? 'text-white' : darkMode ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {day}
                </motion.div>
              );
            })}
          </div>

          <div className="flex gap-3 mt-3 flex-wrap">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Great</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-blue-500" />
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Good</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-amber-500" />
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Some</span>
            </div>
          </div>
        </motion.div>

        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className={`p-4 rounded-2xl ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}>
            <Target className="w-5 h-5 text-blue-400 mb-2" />
            <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{tasks.filter(t => t.completed).length}</p>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Total Tasks Done</p>
          </div>
          <div className={`p-4 rounded-2xl ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}>
            <Flame className="w-5 h-5 text-orange-400 mb-2" />
            <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{reflections.length}</p>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Days Reflected</p>
          </div>
        </motion.div>

        {/* Recent Reflections */}
        {reflections.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}
          >
            <h2 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'} mb-3`}>Recent Reflections</h2>
            <div className="space-y-2">
              {reflections.slice(-5).reverse().map(refl => (
                <div key={refl.id} className={`flex items-center gap-3 p-2 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                  <div className={`w-2 h-8 rounded-full ${moodColors[refl.mood] || 'bg-slate-400'}`} />
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {new Date(refl.date).toLocaleDateString()}
                    </p>
                    <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {refl.tasks_completed} tasks, {refl.points_earned} points
                    </p>
                  </div>
                  <span className={`text-xs capitalize ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{refl.mood}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
