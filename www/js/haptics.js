(function (reg) {
  'use strict';

/**
 * Haptics Manager - Capacitor Native Haptics with Web Vibration API Fallback
 */
class HapticsEngine {
  constructor() {
    this.enabled = true;
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
  }

  get plugin() {
    return window.Capacitor?.Plugins?.Haptics || null;
  }

  // Light tap on selecting tube
  async tap() {
    if (!this.enabled) return;
    try {
      if (this.plugin) {
        await this.plugin.impact({ style: 'LIGHT' });
      } else if (navigator.vibrate) {
        navigator.vibrate(12);
      }
    } catch (e) {
      // Graceful fallback
    }
  }

  // Medium vibration when pouring liquid
  async pour() {
    if (!this.enabled) return;
    try {
      if (this.plugin) {
        await this.plugin.impact({ style: 'MEDIUM' });
      } else if (navigator.vibrate) {
        navigator.vibrate(28);
      }
    } catch (e) {
      // Graceful fallback
    }
  }

  // Success haptic on completed tube or level victory
  async success() {
    if (!this.enabled) return;
    try {
      if (this.plugin) {
        await this.plugin.notification({ type: 'SUCCESS' });
      } else if (navigator.vibrate) {
        navigator.vibrate([40, 50, 80]);
      }
    } catch (e) {
      // Graceful fallback
    }
  }

  // Error buzz on illegal move or full bottle
  async error() {
    if (!this.enabled) return;
    try {
      if (this.plugin) {
        await this.plugin.notification({ type: 'ERROR' });
      } else if (navigator.vibrate) {
        navigator.vibrate([50, 40, 50]);
      }
    } catch (e) {
      // Graceful fallback
    }
  }
}

  if (reg) reg.hapticsEngine = new HapticsEngine();
})(typeof __csmReg !== 'undefined' ? __csmReg : window.__csmReg);

