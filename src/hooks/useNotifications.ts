import { useEffect, useState } from 'react';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      setEnabled(Notification.permission === 'granted');
    }
  }, []);

  const requestPermission = async () => {
    if (!('Notification' in window)) return false;
    const result = await Notification.requestPermission();
    setPermission(result);
    const granted = result === 'granted';
    if (granted) {
      setEnabled(true);
      sendNotification('Daily Quest', 'Reminders enabled! You will get notifications at 9 AM, 2 PM, and 8 PM.');
      scheduleReminders();
    }
    return granted;
  };

  const sendNotification = (title: string, body: string) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
      });
    } catch {
      // Some browsers block notifications in iframes
    }
  };

  const scheduleReminders = () => {
    const now = new Date();
    const reminders = [
      { hour: 9, title: 'Morning Quest', body: 'Start your day with a quest! Check your daily tasks.' },
      { hour: 14, title: 'Midday Check', body: 'How is your day going? Complete a few quests!' },
      { hour: 20, title: 'Evening Reflection', body: 'Time to reflect on your day and earn XP!' },
    ];

    reminders.forEach(reminder => {
      const reminderTime = new Date();
      reminderTime.setHours(reminder.hour, 0, 0, 0);
      if (reminderTime <= now) {
        reminderTime.setDate(reminderTime.getDate() + 1);
      }
      const delay = reminderTime.getTime() - now.getTime();
      setTimeout(() => {
        sendNotification(reminder.title, reminder.body);
      }, delay);
    });
  };

  return { permission, enabled, requestPermission, sendNotification, scheduleReminders };
}
