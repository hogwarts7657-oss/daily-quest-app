import { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame, Trophy, Star, Zap, Heart, Dumbbell, BookOpen, Users,
  Shuffle, X, Sun, Moon, TrendingUp,
  Calendar as CalendarIcon, Sparkles, Bell
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { useDailyTasks } from '../hooks/useDailyTasks';
import { useFriends } from '../hooks/useFriends';
import { useBadges } from '../hooks/useBadges';
import { useNotifications } from '../hooks/useNotifications';
import { getLevelInfo, RANDOM_QUESTS, MOTIVATIONAL_MESSAGES, BADGE_DEFINITIONS } from '../lib/utils';

const ProgressView = lazy(() => import('./ProgressView'));

const CATEGORY_ICONS: Record<string, any> = {
  health: Dumbbell,
  social: Heart,
  productivity: BookOpen,
  personal: Star,
  random: Shuffle,
};

const CATEGORY_COLORS: Record<string, string> = {
  health: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  social: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  productivity: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  personal: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  random: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

export default function Dashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const { tasks, loading: tasksLoading, generateTasks, toggleTask, addRandomQuest } = useDailyTasks(user?.id);
  const { friends, meetFriend } = useFriends(user?.id);
  const { badges, awardBadge } = useBadges(user?.id);

  const [showRandomQuest, setShowRandomQuest] = useState(false);
  const [randomQuest, setRandomQuest] = useState('');
  const [showReflection, setShowReflection] = useState(false);
  const [reflectionMood, setReflectionMood] = useState('');
  const [completedTaskId, setCompletedTaskId] = useState<string | null>(null);
  const [earnedBadge, setEarnedBadge] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState('quests');
  const [motivation, setMotivation] = useState('');
  const [showProgress, setShowProgress] = useState(false);

  const levelInfo = getLevelInfo(profile?.xp || 0);
  const completedTasks = tasks.filter(t => t.completed);
  const progress = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;

  useEffect(() => {
    setMotivation(MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)]);
  }, []);

  useEffect(() => {
    if (profile?.personality && tasks.length === 0 && !tasksLoading) {
      generateTasks(profile.personality);
    }
  }, [profile, tasks.length, tasksLoading]);

  const handleToggleTask = async (taskId: string, completed: boolean) => {
    if (!completed) {
      setCompletedTaskId(taskId);
      setTimeout(() => setCompletedTaskId(null), 1500);
    }
    await toggleTask(taskId, completed);
    await refreshProfile();
    await checkBadges();
  };

  const checkBadges = async () => {
    if (!profile) return;
    const allTasks = await supabase.from('daily_tasks').select('*').eq('user_id', user.id);
    const allFriends = await supabase.from('friends').select('*').eq('user_id', user.id);

    const totalCompleted = (allTasks.data || []).filter((t: any) => t.completed).length;
    const friendsMet = (allFriends.data || []).filter((f: any) => f.last_met).length;

    if (profile.streak >= 7) await maybeAwardBadge('streak_7');
    if (totalCompleted >= 50) await maybeAwardBadge('task_master');
    if (friendsMet >= 3) await maybeAwardBadge('good_friend');

    const healthTasks = (allTasks.data || []).filter((t: any) => t.category === 'health' && t.completed).length;
    if (healthTasks >= 5) await maybeAwardBadge('fitness_starter');

    const prodTasks = (allTasks.data || []).filter((t: any) => t.category === 'productivity' && t.completed).length;
    if (prodTasks >= 5) await maybeAwardBadge('learner');
  };

  const maybeAwardBadge = async (key: string) => {
    const def = BADGE_DEFINITIONS.find(b => b.key === key);
    if (!def) return;
    const existing = badges.find(b => b.badge_key === key);
    if (!existing) {
      await awardBadge(key, def.name, def.icon, def.description);
      setEarnedBadge(def);
      setTimeout(() => setEarnedBadge(null), 3000);
    }
  };

  const handleRandomQuest = () => {
    const quest = RANDOM_QUESTS[Math.floor(Math.random() * RANDOM_QUESTS.length)];
    setRandomQuest(quest);
    setShowRandomQuest(true);
  };

  const acceptRandomQuest = async () => {
    await addRandomQuest(randomQuest, 25);
    setShowRandomQuest(false);
    await maybeAwardBadge('explorer');
  };

  const handleMeetFriend = async (friendId: string) => {
    const success = await meetFriend(friendId);
    if (success) {
      await refreshProfile();
      await checkBadges();
    }
  };

  const { requestPermission, enabled: notificationsEnabled } = useNotifications();

  const handleReflection = async () => {
    if (!reflectionMood || !user) return;
    const today = new Date().toISOString().split('T')[0];
    await supabase.from('daily_reflections').insert({
      user_id: user.id,
      date: today,
      mood: reflectionMood,
      tasks_completed: completedTasks.length,
      points_earned: completedTasks.reduce((sum, t) => sum + t.points, 0),
      friends_met: friends.filter(f => {
        if (!f.last_met) return false;
        const met = new Date(f.last_met).toISOString().split('T')[0];
        return met === today;
      }).length,
    });
    setShowReflection(false);
  };

  const handleEnableNotifications = async () => {
    await requestPermission();
  };

  if (!profile) return null;

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} transition-colors duration-300`}>
      {/* Header */}
      <div className={`sticky top-0 z-40 ${darkMode ? 'bg-slate-900/80' : 'bg-white/80'} backdrop-blur-xl border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-100'} flex items-center justify-center`}>
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h1 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-slate-900'}`}>{profile.name}</h1>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{levelInfo.current.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProgress(true)}
              className={`w-9 h-9 rounded-lg ${darkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-900'} flex items-center justify-center transition-colors`}
            >
              <TrendingUp className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-9 h-9 rounded-lg ${darkMode ? 'bg-slate-800 text-amber-400' : 'bg-slate-100 text-slate-600'} flex items-center justify-center`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {/* Stats Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-4 ${darkMode ? 'bg-slate-800' : 'bg-white'} border ${darkMode ? 'border-slate-700' : 'border-slate-200'} shadow-sm`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Level {levelInfo.current.level}</span>
            </div>
            <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{profile.xp} XP</span>
          </div>

          <div className={`h-2 rounded-full ${darkMode ? 'bg-slate-700' : 'bg-slate-200'} overflow-hidden mb-3`}>
            <motion.div
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${levelInfo.progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className={`text-center p-2 rounded-xl ${darkMode ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
              <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
              <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{profile.streak}</p>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Streak</p>
            </div>
            <div className={`text-center p-2 rounded-xl ${darkMode ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
              <Zap className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
              <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{completedTasks.length}</p>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Done Today</p>
            </div>
            <div className={`text-center p-2 rounded-xl ${darkMode ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
              <Star className="w-5 h-5 text-violet-500 mx-auto mb-1" />
              <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{badges.length}</p>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Badges</p>
            </div>
          </div>
        </motion.div>

        {/* Motivation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={`text-center py-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'} text-sm`}
        >
          {motivation}
        </motion.div>

        {/* Tabs */}
        <div className={`flex gap-1 p-1 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-white'} border ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          {[
            { key: 'quests', label: 'Quests', icon: Zap },
            { key: 'friends', label: 'Friends', icon: Users },
            { key: 'badges', label: 'Badges', icon: Trophy },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-amber-500 text-white shadow-sm'
                  : darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'quests' && (
            <motion.div
              key="quests"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {/* Progress */}
              <div className={`flex items-center gap-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'} text-sm`}>
                <div className={`flex-1 h-1.5 rounded-full ${darkMode ? 'bg-slate-800' : 'bg-slate-200'} overflow-hidden`}>
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span>{Math.round(progress)}%</span>
              </div>

              {/* Tasks */}
              {tasks.map((task, index) => {
                const Icon = CATEGORY_ICONS[task.category] || Star;
                const colorClass = CATEGORY_COLORS[task.category] || CATEGORY_COLORS.personal;
                const isJustCompleted = completedTaskId === task.id;

                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <button
                      onClick={() => handleToggleTask(task.id, task.completed)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        task.completed
                          ? `${darkMode ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-200'} opacity-60`
                          : `${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} hover:border-amber-500/30`
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                        task.completed
                          ? 'bg-emerald-500 border-emerald-500'
                          : darkMode ? 'border-slate-600' : 'border-slate-300'
                      }`}>
                        {task.completed && (
                          <motion.svg
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-4 h-4 text-white"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </motion.svg>
                        )}
                      </div>

                      <div className={`w-9 h-9 rounded-lg ${colorClass} flex items-center justify-center`}>
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="flex-1 text-left">
                        <p className={`text-sm font-medium ${task.completed ? (darkMode ? 'text-slate-500 line-through' : 'text-slate-400 line-through') : (darkMode ? 'text-white' : 'text-slate-900')}`}>
                          {task.title}
                        </p>
                        <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>{task.category}</p>
                      </div>

                      <div className={`text-sm font-bold ${task.completed ? 'text-emerald-500' : 'text-amber-500'}`}>
                        +{task.points}
                      </div>

                      {isJustCompleted && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1.5, opacity: 0 }}
                          transition={{ duration: 1 }}
                          className="absolute right-8"
                        >
                          <Sparkles className="w-6 h-6 text-amber-500" />
                        </motion.div>
                      )}
                    </button>
                  </motion.div>
                );
              })}

              {/* Random Quest Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleRandomQuest}
                className={`w-full py-3 rounded-xl border-2 border-dashed ${darkMode ? 'border-slate-700 text-slate-400 hover:border-amber-500/50 hover:text-amber-400' : 'border-slate-300 text-slate-500 hover:border-amber-400 hover:text-amber-500'} transition-colors flex items-center justify-center gap-2 font-medium`}
              >
                <Shuffle className="w-4 h-4" />
                Give me a random quest
              </motion.button>

              {/* Reflection Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowReflection(true)}
                className={`w-full py-3 rounded-xl ${darkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-600 hover:bg-slate-50'} border ${darkMode ? 'border-slate-700' : 'border-slate-200'} transition-colors flex items-center justify-center gap-2 font-medium`}
              >
                <CalendarIcon className="w-4 h-4" />
                How was your day?
              </motion.button>

              {/* Enable Notifications */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEnableNotifications}
                disabled={notificationsEnabled}
                className={`w-full py-3 rounded-xl border transition-colors flex items-center justify-center gap-2 font-medium ${
                  notificationsEnabled
                    ? `${darkMode ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-emerald-100 text-emerald-600 border-emerald-200'}`
                    : `${darkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700' : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'}`
                }`}
              >
                <Bell className="w-4 h-4" />
                {notificationsEnabled ? 'Reminders Enabled' : 'Enable Reminders'}
              </motion.button>
            </motion.div>
          )}

          {activeTab === 'friends' && (
            <motion.div
              key="friends"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {friends.map((friend) => (
                <motion.div
                  key={friend.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`p-4 rounded-xl ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full ${darkMode ? 'bg-slate-700' : 'bg-slate-100'} flex items-center justify-center`}>
                      <Users className="w-5 h-5 text-pink-400" />
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{friend.name}</p>
                      {friend.nickname && (
                        <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{friend.nickname}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Level {friend.friendship_level}</p>
                    </div>
                  </div>

                  {friend.last_met && (
                    <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'} mb-2`}>
                      Last met: {new Date(friend.last_met).toLocaleDateString()}
                    </p>
                  )}

                  {friend.memories.length > 0 && (
                    <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} mb-3 p-2 rounded-lg ${darkMode ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                      {friend.memories[friend.memories.length - 1]}
                    </div>
                  )}

                  <button
                    onClick={() => handleMeetFriend(friend.id)}
                    className="w-full py-2 bg-pink-500/20 text-pink-400 rounded-lg text-sm font-medium hover:bg-pink-500/30 transition-colors"
                  >
                    I met {friend.name} today
                  </button>
                </motion.div>
              ))}
            </motion.div>
          )}

          {activeTab === 'badges' && (
            <motion.div
              key="badges"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {badges.length === 0 ? (
                <div className={`text-center py-8 ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                  <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Complete tasks to earn badges!</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {badges.map((badge) => (
                    <motion.div
                      key={badge.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`p-4 rounded-xl ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border text-center`}
                    >
                      <div className="text-3xl mb-2">{badge.icon}</div>
                      <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{badge.name}</p>
                      <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'} mt-1`}>{badge.description}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Random Quest Modal */}
      <AnimatePresence>
        {showRandomQuest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-sm rounded-2xl p-6 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-slate-900'}`}>Random Quest</h3>
                <button onClick={() => setShowRandomQuest(false)} className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-700/50' : 'bg-slate-50'} mb-4`}>
                <p className={`text-center font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{randomQuest}</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleRandomQuest}
                  className={`flex-1 py-2.5 rounded-xl ${darkMode ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'} font-medium`}
                >
                  Another
                </button>
                <button
                  onClick={acceptRandomQuest}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium"
                >
                  Accept (+25)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reflection Modal */}
      <AnimatePresence>
        {showReflection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-sm rounded-2xl p-6 ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border`}
            >
              <h3 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-slate-900'} mb-4`}>How was your day?</h3>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                  { key: 'amazing', label: 'Amazing', color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30' },
                  { key: 'good', label: 'Good', color: 'text-blue-400 bg-blue-500/20 border-blue-500/30' },
                  { key: 'normal', label: 'Normal', color: 'text-amber-400 bg-amber-500/20 border-amber-500/30' },
                  { key: 'bad', label: 'Bad', color: 'text-red-400 bg-red-500/20 border-red-500/30' },
                ].map(mood => (
                  <button
                    key={mood.key}
                    onClick={() => setReflectionMood(mood.key)}
                    className={`p-3 rounded-xl border-2 transition-all text-sm font-medium ${
                      reflectionMood === mood.key
                        ? mood.color
                        : darkMode ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>
              <button
                onClick={handleReflection}
                disabled={!reflectionMood}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium disabled:opacity-50"
              >
                Save Reflection
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Badge Earned Toast */}
      <AnimatePresence>
        {earnedBadge && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
          >
            <div className={`px-6 py-4 rounded-2xl ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border shadow-xl flex items-center gap-3`}>
              <div className="text-2xl">{earnedBadge.icon}</div>
              <div>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>Badge Unlocked!</p>
                <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{earnedBadge.name}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress View */}
      <AnimatePresence>
        {showProgress && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
          >
            <Suspense fallback={
              <div className={`min-h-screen ${darkMode ? 'bg-slate-900' : 'bg-slate-50'} flex items-center justify-center`}>
                <div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
              </div>
            }>
              <ProgressView userId={user?.id} darkMode={darkMode} onBack={() => setShowProgress(false)} />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
