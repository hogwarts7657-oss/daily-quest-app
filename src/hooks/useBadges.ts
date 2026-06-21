import { useState, useEffect, useCallback } from 'react';
import { supabase, type Badge } from '../lib/supabase';

export function useBadges(userId: string | undefined) {
  const [badges, setBadges] = useState<Badge[]>([]);

  const fetchBadges = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('badges')
      .select('*')
      .eq('user_id', userId)
      .order('earned_at', { ascending: false });
    setBadges(data || []);
  }, [userId]);

  useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);

  const awardBadge = async (badgeKey: string, name: string, icon: string, description: string) => {
    if (!userId) return;
    const existing = badges.find(b => b.badge_key === badgeKey);
    if (existing) return;

    await supabase.from('badges').insert({
      user_id: userId,
      badge_key: badgeKey,
      name,
      icon,
      description,
    });
    await fetchBadges();
  };

  return { badges, awardBadge, refreshBadges: fetchBadges };
}
