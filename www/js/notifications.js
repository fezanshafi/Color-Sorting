/**
 * notifications.js - Hardened Local Notifications Scheduler & First-Launch Prompt Manager
 * - Integrates @capacitor/local-notifications with safe zero-error web browser fallback
 * - Encapsulated inside private IIFE closure (never exposed on window)
 * - Cancels and reschedules inactivity notifications cleanly on every open/gameplay session
 */

(function (reg) {
  'use strict';

  const DAILY_STREAK_NOTIF_ID = 1001;
  const LEVEL_CHALLENGE_NOTIF_ID = 1002;
  const CHANNEL_ID = 'csm_reminders';
  const TWENTY_HOURS_MS = 20 * 60 * 60 * 1000;
  const THIRTY_SIX_HOURS_MS = 36 * 60 * 60 * 1000;

  const storageManager = reg && reg.storageManager;

  class NotificationsManager {
    constructor() {
      this._channelReady = false;
      this._scheduleQueue = Promise.resolve();
      this._pendingSchedulePreview = [];
    }

    isNativePlatform() {
      return !!(
        typeof window !== 'undefined' &&
        window.Capacitor &&
        typeof window.Capacitor.isNativePlatform === 'function' &&
        window.Capacitor.isNativePlatform()
      );
    }

    getPlugin() {
      if (typeof window === 'undefined') return null;
      return window.Capacitor?.Plugins?.LocalNotifications || null;
    }

    async shouldShowLaunchPrompt() {
      if (storageManager && storageManager.isNotificationsAccepted()) {
        return false;
      }

      const plugin = this.getPlugin();
      if (this.isNativePlatform() && plugin && typeof plugin.checkPermissions === 'function') {
        try {
          const perm = await plugin.checkPermissions();
          if (perm && perm.display === 'granted') {
            if (storageManager) storageManager.setNotificationsAccepted(true);
            await this.rescheduleNotifications();
            return false;
          }
        } catch (_) {}
      }

      return true;
    }

    async acceptNotificationsFromPrompt() {
      const plugin = this.getPlugin();

      if (this.isNativePlatform() && plugin && typeof plugin.requestPermissions === 'function') {
        try {
          await plugin.requestPermissions();
        } catch (_) {}
      } else if (typeof window !== 'undefined' && 'Notification' in window && typeof window.Notification?.requestPermission === 'function') {
        try {
          if (window.Notification.permission === 'default') {
            await window.Notification.requestPermission();
          }
        } catch (_) {}
      }

      // Save accepted flag so prompt never appears again on future launches
      if (storageManager) {
        storageManager.setNotificationsAccepted(true);
      }

      await this.rescheduleNotifications();
      return true;
    }

    declinePromptForNow() {
      // Explicitly do NOT suppress permanently: will show again on next app open
      return false;
    }

    async _ensureAndroidChannel(plugin) {
      if (this._channelReady || !plugin || typeof plugin.createChannel !== 'function') return;
      try {
        await plugin.createChannel({
          id: CHANNEL_ID,
          name: 'Daily Streak & Level Reminders',
          description: 'Gentle reminders for your daily streak and current level challenge',
          importance: 4,
          visibility: 1
        });
        this._channelReady = true;
      } catch (_) {}
    }

    _buildReminderPayloads() {
      const now = new Date();
      const nowMs = now.getTime();
      const completedToday = storageManager ? storageManager.hasCompletedLevelToday() : false;
      const currentChallengeLevel = storageManager ? storageManager.getMaxUnlockedLevel() : 1;

      // Notification 1: 8:30 PM local time today if no level completed today & before 8:30 PM,
      // otherwise 20 hours of inactivity from now
      const todayAt830Pm = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        20,
        30,
        0,
        0
      );
      const streakTriggerDate = (!completedToday && nowMs < todayAt830Pm.getTime())
        ? todayAt830Pm
        : new Date(nowMs + TWENTY_HOURS_MS);

      // Notification 2: 36 hours of inactivity from now with dynamic {X} current unlocked level
      const challengeTriggerDate = new Date(nowMs + THIRTY_SIX_HOURS_MS);

      return [
        {
          id: DAILY_STREAK_NOTIF_ID,
          title: '⏳ Your daily streak is about to expire!',
          body: 'Jump back into Color Sort Master and solve a quick level before midnight! 🏆',
          schedule: {
            at: streakTriggerDate,
            allowWhileIdle: true
          },
          channelId: CHANNEL_ID,
          smallIcon: 'ic_stat_icon_config_sample'
        },
        {
          id: LEVEL_CHALLENGE_NOTIF_ID,
          title: `🧪 Level ${currentChallengeLevel} is waiting for you!`,
          body: `Can you sort all the colors and beat Level ${currentChallengeLevel} in under 60 seconds? Prove it! 🎯`,
          schedule: {
            at: challengeTriggerDate,
            allowWhileIdle: true
          },
          channelId: CHANNEL_ID,
          smallIcon: 'ic_stat_icon_config_sample'
        }
      ];
    }

    rescheduleNotifications() {
      this._scheduleQueue = this._scheduleQueue
        .then(() => this._performReschedule())
        .catch(() => {});
      return this._scheduleQueue;
    }

    async _performReschedule() {
      const plugin = this.getPlugin();
      let hasPermission = !!(storageManager && storageManager.isNotificationsAccepted());

      if (this.isNativePlatform() && plugin && typeof plugin.checkPermissions === 'function') {
        try {
          const perm = await plugin.checkPermissions();
          if (perm && perm.display === 'granted') {
            hasPermission = true;
            if (storageManager && !storageManager.isNotificationsAccepted()) {
              storageManager.setNotificationsAccepted(true);
            }
          } else if (perm && perm.display === 'denied') {
            hasPermission = false;
          }
        } catch (_) {}
      }

      if (!hasPermission) {
        this._pendingSchedulePreview = [];
        return false;
      }

      const notifications = this._buildReminderPayloads();
      this._pendingSchedulePreview = notifications.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        at: n.schedule.at.toISOString()
      }));

      if (!this.isNativePlatform() || !plugin) {
        return true;
      }

      try {
        await this._ensureAndroidChannel(plugin);

        // Cancel any previously pending notifications cleanly before rescheduling
        const cancelIds = [
          { id: DAILY_STREAK_NOTIF_ID },
          { id: LEVEL_CHALLENGE_NOTIF_ID }
        ];
        if (typeof plugin.getPending === 'function') {
          try {
            const pending = await plugin.getPending();
            if (pending && Array.isArray(pending.notifications) && pending.notifications.length > 0) {
              for (const item of pending.notifications) {
                if (item && typeof item.id === 'number' && !cancelIds.some((c) => c.id === item.id)) {
                  cancelIds.push({ id: item.id });
                }
              }
            }
          } catch (_) {}
        }

        if (typeof plugin.cancel === 'function') {
          try {
            await plugin.cancel({ notifications: cancelIds });
          } catch (_) {}
        }

        if (typeof plugin.schedule === 'function') {
          await plugin.schedule({ notifications });
        }
        return true;
      } catch (_) {
        return false;
      }
    }
  }

  Object.freeze(NotificationsManager.prototype);
  if (reg) reg.notificationsManager = new NotificationsManager();
})(typeof __csmReg !== 'undefined' ? __csmReg : window.__csmReg);

