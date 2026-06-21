import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, User, Calendar, Users, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PERSONALITIES } from '../lib/utils';

interface OnboardingProps {
  onComplete: () => void;
}

interface FriendInput {
  name: string;
  nickname: string;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [friends, setFriends] = useState<FriendInput[]>([{ name: '', nickname: '' }]);
  const [personality, setPersonality] = useState('');
  const [loading, setLoading] = useState(false);

  const steps = [
    { icon: User, title: 'What is your name?' },
    { icon: Calendar, title: 'What is your age?' },
    { icon: Users, title: 'Add your close friends' },
    { icon: Sparkles, title: 'What type of person are you?' },
  ];

  const addFriend = () => {
    setFriends([...friends, { name: '', nickname: '' }]);
  };

  const updateFriend = (index: number, field: keyof FriendInput, value: string) => {
    const updated = [...friends];
    updated[index][field] = value;
    setFriends(updated);
  };

  const removeFriend = (index: number) => {
    if (friends.length > 1) {
      setFriends(friends.filter((_, i) => i !== index));
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0: return name.trim().length > 0;
      case 1: return age.trim().length > 0 && parseInt(age) > 0;
      case 2: return friends.some(f => f.name.trim().length > 0);
      case 3: return personality.length > 0;
      default: return false;
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    await supabase.from('profiles').insert({
      id: user.id,
      name,
      age: parseInt(age),
      personality,
    });

    const validFriends = friends.filter(f => f.name.trim().length > 0);
    if (validFriends.length > 0) {
      await supabase.from('friends').insert(
        validFriends.map(f => ({
          user_id: user.id,
          name: f.name,
          nickname: f.nickname || null,
        }))
      );
    }

    setLoading(false);
    onComplete();
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                placeholder="Your name"
                autoFocus
              />
            </div>
          </motion.div>
        );
      case 1:
        return (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                placeholder="Your age"
                autoFocus
              />
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-3 max-h-80 overflow-y-auto"
          >
            {friends.map((friend, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900/50 border border-slate-700 rounded-xl p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-500 shrink-0" />
                  <input
                    type="text"
                    value={friend.name}
                    onChange={(e) => updateFriend(index, 'name', e.target.value)}
                    className="flex-1 bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm"
                    placeholder="Friend name"
                  />
                  {friends.length > 1 && (
                    <button onClick={() => removeFriend(index)} className="text-slate-500 hover:text-red-400 text-xs">
                      Remove
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 pl-6">
                  <input
                    type="text"
                    value={friend.nickname}
                    onChange={(e) => updateFriend(index, 'nickname', e.target.value)}
                    className="flex-1 bg-transparent text-white placeholder-slate-500 focus:outline-none text-sm"
                    placeholder="Nickname (optional)"
                  />
                </div>
              </motion.div>
            ))}
            <button
              onClick={addFriend}
              className="w-full py-2 border border-dashed border-slate-600 rounded-xl text-slate-400 hover:text-amber-400 hover:border-amber-500/50 transition-colors text-sm"
            >
              + Add another friend
            </button>
          </motion.div>
        );
      case 3:
        return (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-2"
          >
            {PERSONALITIES.map((p) => (
              <motion.button
                key={p.key}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setPersonality(p.key)}
                className={`w-full p-3 rounded-xl text-left transition-all ${
                  personality === p.key
                    ? 'bg-amber-500/20 border-2 border-amber-500 text-amber-300'
                    : 'bg-slate-900/50 border-2 border-slate-700 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="text-sm font-medium">{p.label}</span>
              </motion.button>
            ))}
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring' }}
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center"
            >
              {(() => {
                const Icon = steps[step].icon;
                return <Icon className="w-6 h-6 text-white" />;
              })()}
            </motion.div>
            <div>
              <h2 className="text-xl font-bold text-white">{steps[step].title}</h2>
              <p className="text-sm text-slate-400">Step {step + 1} of {steps.length}</p>
            </div>
          </div>

          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? 'bg-amber-500' : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl p-6 border border-slate-700/50">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>

          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setStep(step - 1)}
                className="px-4 py-3 bg-slate-700 text-white rounded-xl font-medium flex items-center gap-2"
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                if (step < steps.length - 1) {
                  setStep(step + 1);
                } else {
                  handleComplete();
                }
              }}
              disabled={!canProceed() || loading}
              className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : step === steps.length - 1 ? (
                'Start Your Quest'
              ) : (
                <>
                  Next
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
