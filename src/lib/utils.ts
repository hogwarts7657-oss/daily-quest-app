import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const LEVELS = [
  { level: 1, name: 'Beginner', minXp: 0 },
  { level: 2, name: 'Explorer', minXp: 100 },
  { level: 3, name: 'Active Human', minXp: 300 },
  { level: 4, name: 'Productivity Master', minXp: 600 },
  { level: 5, name: 'Life Champion', minXp: 1000 },
  { level: 6, name: 'Legend', minXp: 1500 },
];

export function getLevelInfo(xp: number) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) {
      const nextLevel = LEVELS[i + 1];
      return {
        current: LEVELS[i],
        next: nextLevel || null,
        progress: nextLevel
          ? ((xp - LEVELS[i].minXp) / (nextLevel.minXp - LEVELS[i].minXp)) * 100
          : 100,
      };
    }
  }
  return { current: LEVELS[0], next: LEVELS[1], progress: 0 };
}

export const BADGE_DEFINITIONS = [
  { key: 'streak_7', name: '7 Day Streak', icon: 'flame', description: 'Completed tasks 7 days in a row' },
  { key: 'fitness_starter', name: 'Fitness Starter', icon: 'dumbbell', description: 'Completed 5 health tasks' },
  { key: 'good_friend', name: 'Good Friend', icon: 'heart', description: 'Met 3 different friends' },
  { key: 'learner', name: 'Learner', icon: 'book-open', description: 'Completed 5 productivity tasks' },
  { key: 'explorer', name: 'Explorer', icon: 'globe', description: 'Tried 3 random quests' },
  { key: 'task_master', name: 'Task Master', icon: 'trophy', description: 'Completed 50 total tasks' },
];

export const PERSONALITIES = [
  { key: 'lazy', label: 'I am lazy and don\'t go outside much', color: 'bg-amber-500' },
  { key: 'busy', label: 'I am a busy person with lots of work', color: 'bg-red-500' },
  { key: 'improver', label: 'I want to improve myself', color: 'bg-emerald-500' },
  { key: 'active', label: 'I love being active', color: 'bg-blue-500' },
  { key: 'social', label: 'I want a better social life', color: 'bg-pink-500' },
  { key: 'balanced', label: 'I want a balanced lifestyle', color: 'bg-violet-500' },
];

export const TASK_TEMPLATES: Record<string, Array<{ title: string; category: string; points: number }>> = {
  lazy: [
    { title: 'Walk 5 minutes', category: 'health', points: 10 },
    { title: 'Clean one thing', category: 'productivity', points: 10 },
    { title: 'Drink a glass of water', category: 'health', points: 10 },
    { title: 'Go outside for 10 minutes', category: 'health', points: 15 },
    { title: 'Stretch for 2 minutes', category: 'health', points: 10 },
    { title: 'Reply to one message', category: 'social', points: 10 },
    { title: 'No phone for 30 minutes', category: 'personal', points: 20 },
  ],
  busy: [
    { title: '5 minute meditation', category: 'personal', points: 15 },
    { title: 'Reply to all messages', category: 'social', points: 20 },
    { title: 'Organize tomorrow\'s tasks', category: 'productivity', points: 20 },
    { title: 'Drink water', category: 'health', points: 10 },
    { title: 'Take a 10-minute break', category: 'personal', points: 15 },
    { title: 'Quick workout', category: 'health', points: 25 },
  ],
  improver: [
    { title: 'Read 10 pages', category: 'productivity', points: 30 },
    { title: 'Learn something new', category: 'productivity', points: 40 },
    { title: 'Meditation', category: 'personal', points: 20 },
    { title: 'Journal writing', category: 'personal', points: 25 },
    { title: 'Walk 20 minutes', category: 'health', points: 20 },
    { title: 'Call a friend', category: 'social', points: 20 },
  ],
  active: [
    { title: 'Workout', category: 'health', points: 50 },
    { title: 'Running', category: 'health', points: 50 },
    { title: 'Long walk', category: 'health', points: 35 },
    { title: 'Try a new sport', category: 'health', points: 60 },
    { title: 'Hiking', category: 'health', points: 70 },
    { title: 'Bike ride', category: 'health', points: 45 },
  ],
  social: [
    { title: 'Meet a friend', category: 'social', points: 40 },
    { title: 'Call a friend', category: 'social', points: 20 },
    { title: 'Make someone happy', category: 'social', points: 25 },
    { title: 'Spend time with family', category: 'social', points: 30 },
    { title: 'Send a thoughtful message', category: 'social', points: 15 },
    { title: 'Plan a gathering', category: 'social', points: 35 },
  ],
  balanced: [
    { title: 'Walk 20 minutes', category: 'health', points: 20 },
    { title: 'Read a book', category: 'productivity', points: 30 },
    { title: 'Meditation', category: 'personal', points: 20 },
    { title: 'Meet a friend', category: 'social', points: 40 },
    { title: 'Clean your room', category: 'productivity', points: 20 },
    { title: 'Sleep on time', category: 'health', points: 30 },
  ],
};

export const RANDOM_QUESTS = [
  'Watch the sunset',
  'Try a new food',
  'Talk to someone new',
  'Take a photo of your day',
  'Help someone',
  'Explore a new place',
  'Write a letter to your future self',
  'Dance to your favorite song',
  'Cook a new recipe',
  'Stargaze for 10 minutes',
  'Compliment a stranger',
  'Visit a local park',
  'Draw or doodle something',
  'Listen to a new podcast',
  'Plant something',
  'Watch a documentary',
  'Learn 5 words in a new language',
  'Do a random act of kindness',
  'Reorganize a small space',
  'Write down 3 things you are grateful for',
];

export const MOTIVATIONAL_MESSAGES = [
  'You are doing amazing!',
  'Small steps lead to big changes!',
  'Your future self will thank you!',
  'Keep that momentum going!',
  'You are leveling up in life!',
  'Every task completed is a victory!',
  'You are building a better you!',
  'Progress, not perfection!',
];
