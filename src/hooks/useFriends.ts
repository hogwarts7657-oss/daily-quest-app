import { useState, useEffect, useCallback } from 'react';
import { supabase, type Friend } from '../lib/supabase';

export function useFriends(userId: string | undefined) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFriends = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('friends')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    setFriends(data || []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  const meetFriend = async (friendId: string) => {
    const memory = `Met ${friends.find(f => f.id === friendId)?.name} today`;
    const { error } = await supabase
      .from('friends')
      .update({
        last_met: new Date().toISOString(),
        friendship_level: friends.find(f => f.id === friendId)?.friendship_level || 1 + 1,
        memories: [...(friends.find(f => f.id === friendId)?.memories || []), memory],
      })
      .eq('id', friendId);

    if (!error) {
      await fetchFriends();
    }
    return !error;
  };

  const addFriend = async (name: string, nickname: string) => {
    if (!userId) return;
    await supabase.from('friends').insert({
      user_id: userId,
      name,
      nickname: nickname || null,
    });
    await fetchFriends();
  };

  return { friends, loading, meetFriend, addFriend, refreshFriends: fetchFriends };
}
