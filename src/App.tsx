import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabase';
import { useAuth } from './hooks/useAuth';
import AuthScreen from './components/AuthScreen';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import { LogOut } from 'lucide-react';

export default function App() {
  const { user, profile, loading, signOut } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        setShowAuth(true);
        setAppReady(true);
      } else if (!profile) {
        setShowOnboarding(true);
        setAppReady(true);
      } else {
        setShowAuth(false);
        setShowOnboarding(false);
        setAppReady(true);
      }
    }
  }, [user, profile, loading]);

  const handleAuthSuccess = async () => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (currentUser) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();
      if (data) {
        setShowAuth(false);
        setShowOnboarding(false);
      } else {
        setShowAuth(false);
        setShowOnboarding(true);
      }
    }
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };

  if (!appReady || loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full"
        />
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {showAuth && (
        <motion.div
          key="auth"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <AuthScreen onAuthSuccess={handleAuthSuccess} />
        </motion.div>
      )}

      {showOnboarding && (
        <motion.div
          key="onboarding"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Onboarding onComplete={handleOnboardingComplete} />
        </motion.div>
      )}

      {!showAuth && !showOnboarding && profile && (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="relative"
        >
          <Dashboard />
          <button
            onClick={signOut}
            className="fixed bottom-4 right-4 w-10 h-10 rounded-full bg-slate-800/80 backdrop-blur-sm border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors z-50"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
