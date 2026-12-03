/**
 * Color Sort Master: Tube Puzzle
 * Hardened Rewarded Video Ads Manager (Google AdMob via Capacitor + Browser Simulator)
 *
 * Security & Anti-Cheat:
 * - Private closure & WeakMap state (no window.adManager exposure)
 * - Single-use ad session verification nonces + minimum watch duration & cooldown checks
 * - XSS-safe toast text rendering (textContent, never innerHTML with dynamic input)
 */

(function (reg) {
  'use strict';

  // Google AdMob Official Android Rewarded Test Ad Unit ID
  const ANDROID_REWARDED_AD_TEST_ID = 'ca-app-pub-3940256099942544/5224354917';
  const MIN_SIM_WATCH_MS = 2400;
  const REWARD_COOLDOWN_MS = 2500;

  const _priv = new WeakMap();

  function generateNonce() {
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const buf = new Uint8Array(12);
      window.crypto.getRandomValues(buf);
      return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  class AdManager {
    constructor() {
      _priv.set(this, {
        rewardedAdId: ANDROID_REWARDED_AD_TEST_ID,
        isAdLoaded: false,
        isLoading: false,
        isShowingAd: false,
        currentRewardCallback: null,
        currentErrorCallback: null,
        rewardEarnedNonce: null,
        activeSessionNonce: null,
        sessionStartedAt: 0,
        lastRewardGrantedAt: 0,
        simulatorTimer: null,
        simulatorCountdown: 3
      });

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.init());
      } else {
        this.init();
      }
    }

    isNativePlatform() {
      return !!(
        typeof window !== 'undefined' &&
        window.Capacitor &&
        typeof window.Capacitor.isNativePlatform === 'function' &&
        window.Capacitor.isNativePlatform()
      );
    }

    getAdMobPlugin() {
      if (typeof window === 'undefined') return null;
      return window.Capacitor?.Plugins?.AdMob || window.AdMob || null;
    }

    async init() {
      if (!this.isNativePlatform()) {
        console.log('[AdManager] Web browser environment detected: Using sleek 3s Rewarded Ad Simulator.');
        this._ensureSimulatorDOM();
        return;
      }

      const AdMob = this.getAdMobPlugin();
      if (!AdMob) {
        console.warn('[AdManager] Native platform detected, but @capacitor-community/admob plugin is not installed yet. Using simulator fallback.');
        this._ensureSimulatorDOM();
        return;
      }

      try {
        console.log('[AdManager] Initializing Capacitor AdMob...');
        await AdMob.initialize({
          testingDevices: [],
          initializeForTesting: true,
        });

        this._setupNativeEventListeners(AdMob);
        await this.preloadRewardedAd();
        console.log('[AdManager] Capacitor AdMob initialized successfully.');
      } catch (err) {
        console.error('[AdManager] AdMob initialization error:', err);
        this._ensureSimulatorDOM();
      }
    }

    _setupNativeEventListeners(AdMob) {
      const state = _priv.get(this);
      try {
        AdMob.addListener('onRewardedVideoAdLoaded', (info) => {
          console.log('[AdManager] Rewarded ad loaded:', info);
          state.isAdLoaded = true;
          state.isLoading = false;
        });

        AdMob.addListener('onRewardedVideoAdFailedToLoad', (error) => {
          console.warn('[AdManager] Rewarded ad failed to load:', error);
          state.isAdLoaded = false;
          state.isLoading = false;
        });

        AdMob.addListener('onRewardedVideoAdReward', (reward) => {
          console.log('[AdManager] Reward earned:', reward);
          if (state.isShowingAd && state.activeSessionNonce) {
            state.rewardEarnedNonce = state.activeSessionNonce;
          }
        });

        AdMob.addListener('onRewardedVideoAdDismissed', () => {
          console.log('[AdManager] Rewarded ad dismissed.');
          const rewardCb = state.currentRewardCallback;
          const cancelCb = state.currentErrorCallback;
          const earned = Boolean(
            state.activeSessionNonce &&
            state.rewardEarnedNonce &&
            state.rewardEarnedNonce === state.activeSessionNonce
          );

          state.isShowingAd = false;
          state.isAdLoaded = false;
          state.currentRewardCallback = null;
          state.currentErrorCallback = null;
          state.rewardEarnedNonce = null;
          state.activeSessionNonce = null;

          const now = Date.now();
          if (earned && typeof rewardCb === 'function' && (now - state.lastRewardGrantedAt >= REWARD_COOLDOWN_MS)) {
            state.lastRewardGrantedAt = now;
            rewardCb();
            this.showToast('Reward granted! Enjoy your coins.');
          } else if (typeof cancelCb === 'function') {
            cancelCb(new Error(earned ? 'Reward cooldown active' : 'Ad dismissed before reward'));
          }

          setTimeout(() => this.preloadRewardedAd(), 1000);
        });
      } catch (e) {
        console.warn('[AdManager] Error setting up AdMob listeners:', e);
      }
    }

    async preloadRewardedAd() {
      const state = _priv.get(this);
      if (!this.isNativePlatform()) return;
      const AdMob = this.getAdMobPlugin();
      if (!AdMob || state.isLoading || state.isAdLoaded) return;

      state.isLoading = true;
      try {
        await AdMob.prepareRewardVideoAd({
          adId: state.rewardedAdId
        });
        state.isAdLoaded = true;
        state.isLoading = false;
        console.log('[AdManager] Preloaded rewarded ad successfully.');
      } catch (err) {
        state.isAdLoaded = false;
        state.isLoading = false;
        console.warn('[AdManager] Failed to preload rewarded ad:', err);
      }
    }

    async showRewardedAd(onRewardEarned, onError) {
      const state = _priv.get(this);
      if (state.isShowingAd) {
        console.log('[AdManager] Ad already showing, ignoring click.');
        return;
      }

      const now = Date.now();
      if (now - state.lastRewardGrantedAt < REWARD_COOLDOWN_MS) {
        this.showToast('Please wait a moment before next ad...');
        if (typeof onError === 'function') onError(new Error('Reward cooldown active'));
        return;
      }

      if (!this.isNativePlatform() || !this.getAdMobPlugin()) {
        this.showBrowserSimulator(onRewardEarned, onError);
        return;
      }

      const AdMob = this.getAdMobPlugin();
      const nonce = generateNonce();
      state.isShowingAd = true;
      state.activeSessionNonce = nonce;
      state.rewardEarnedNonce = null;
      state.sessionStartedAt = now;
      state.currentRewardCallback = typeof onRewardEarned === 'function' ? onRewardEarned : null;
      state.currentErrorCallback = typeof onError === 'function' ? onError : null;

      try {
        if (!state.isAdLoaded) {
          this.showToast('Preparing rewarded video...');
          await AdMob.prepareRewardVideoAd({ adId: state.rewardedAdId });
          state.isAdLoaded = true;
        }
        await AdMob.showRewardVideoAd();
      } catch (err) {
        console.error('[AdManager] Failed to show native rewarded ad:', err);
        state.isShowingAd = false;
        state.isAdLoaded = false;
        state.currentRewardCallback = null;
        state.currentErrorCallback = null;
        state.activeSessionNonce = null;
        state.rewardEarnedNonce = null;
        this.showToast('Ad not available right now. Showing test simulation...');
        this.showBrowserSimulator(onRewardEarned, onError);
        this.preloadRewardedAd();
      }
    }

    showBrowserSimulator(onRewardEarned, onCancel) {
      const state = _priv.get(this);
      this._ensureSimulatorDOM();
      const overlay = document.getElementById('admob-simulator-overlay');
      if (!overlay) {
        if (typeof onCancel === 'function') onCancel(new Error('Simulator unavailable'));
        return;
      }

      const sessionNonce = generateNonce();
      state.isShowingAd = true;
      state.activeSessionNonce = sessionNonce;
      state.rewardEarnedNonce = null;
      state.sessionStartedAt = Date.now();
      state.simulatorCountdown = 3;

      const countEl = document.getElementById('admob-sim-timer-num');
      const fillEl = document.getElementById('admob-sim-progress-fill');
      const statusEl = document.getElementById('admob-sim-status-text');
      const closeBtn = document.getElementById('admob-sim-close-btn');

      if (countEl) countEl.textContent = '3';
      if (statusEl) statusEl.textContent = 'Simulating Rewarded Ad playback...';
      if (fillEl) {
        fillEl.style.transition = 'none';
        fillEl.style.width = '0%';
        void fillEl.offsetWidth;
        fillEl.style.transition = 'width 3s linear';
        fillEl.style.width = '100%';
      }

      overlay.classList.add('active');

      if (state.simulatorTimer) clearInterval(state.simulatorTimer);

      state.simulatorTimer = setInterval(() => {
        state.simulatorCountdown--;
        if (countEl) countEl.textContent = String(Math.max(0, state.simulatorCountdown));

        if (state.simulatorCountdown <= 0) {
          clearInterval(state.simulatorTimer);
          state.simulatorTimer = null;

          if (state.activeSessionNonce !== sessionNonce) return;
          state.rewardEarnedNonce = sessionNonce;

          if (statusEl) statusEl.textContent = 'Reward Earned! ✓';
          if (countEl) countEl.textContent = '✓';

          const snd = reg && reg.soundEngine;
          if (snd && typeof snd.playCoin === 'function') {
            snd.playCoin();
          }

          setTimeout(() => {
            const elapsed = Date.now() - state.sessionStartedAt;
            const now = Date.now();
            const isValidSession = (
              state.activeSessionNonce === sessionNonce &&
              state.rewardEarnedNonce === sessionNonce &&
              elapsed >= MIN_SIM_WATCH_MS &&
              (now - state.lastRewardGrantedAt >= REWARD_COOLDOWN_MS)
            );

            this.closeBrowserSimulator();
            state.activeSessionNonce = null;
            state.rewardEarnedNonce = null;

            if (isValidSession) {
              state.lastRewardGrantedAt = now;
              if (typeof onRewardEarned === 'function') {
                onRewardEarned();
              }
              this.showToast('Reward granted! (+Coins added)');
            } else if (typeof onCancel === 'function') {
              onCancel(new Error('Invalid ad session'));
            }
          }, 450);
        }
      }, 1000);

      if (closeBtn) {
        closeBtn.onclick = () => {
          clearInterval(state.simulatorTimer);
          state.simulatorTimer = null;
          state.activeSessionNonce = null;
          state.rewardEarnedNonce = null;
          this.closeBrowserSimulator();
          this.showToast('Ad closed — no reward earned.');
          if (typeof onCancel === 'function') onCancel(new Error('Ad closed by user'));
        };
      }
    }

    closeBrowserSimulator() {
      const state = _priv.get(this);
      state.isShowingAd = false;
      const overlay = document.getElementById('admob-simulator-overlay');
      if (overlay) {
        overlay.classList.remove('active');
      }
    }

    _ensureSimulatorDOM() {
      if (document.getElementById('admob-simulator-overlay')) return;

      const div = document.createElement('div');
      div.id = 'admob-simulator-overlay';
      div.className = 'admob-sim-overlay';
      div.innerHTML = `
        <div class="admob-sim-card">
          <button id="admob-sim-close-btn" class="admob-sim-close" title="Close without reward">✕</button>
          <div class="admob-sim-badge">
            <span class="admob-logo-chip">AdMob</span>
            <span class="admob-test-label">Test Rewarded Ad</span>
          </div>
          <div class="admob-sim-screen">
            <div class="admob-sim-waves"></div>
            <div class="admob-sim-center-content">
              <div class="admob-sim-timer-ring">
                <span id="admob-sim-timer-num" class="admob-sim-timer-digit">3</span>
              </div>
              <h3 class="admob-sim-title">Color Sort Master</h3>
              <p id="admob-sim-status-text" class="admob-sim-subtitle">Simulating Rewarded Ad playback...</p>
            </div>
            <div class="admob-sim-progress-track">
              <div id="admob-sim-progress-fill" class="admob-sim-progress-fill"></div>
            </div>
          </div>
          <div class="admob-sim-footer">
            <span>Watch till end to receive your reward</span>
          </div>
        </div>
      `;
      document.body.appendChild(div);
    }

    showToast(message, variantClass) {
      let container = document.getElementById('admob-toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'admob-toast-container';
        container.className = 'admob-toast-container';
        document.body.appendChild(container);
      }

      const toast = document.createElement('div');
      toast.className = variantClass ? `admob-toast-pill ${variantClass}` : 'admob-toast-pill';

      const iconSpan = document.createElement('span');
      iconSpan.className = 'admob-toast-icon';
      iconSpan.textContent = variantClass === 'road-toast-pill' ? '🔒' : '✨';

      const textSpan = document.createElement('span');
      textSpan.className = 'admob-toast-text';
      textSpan.textContent = String(message ?? '');

      toast.appendChild(iconSpan);
      toast.appendChild(textSpan);
      container.appendChild(toast);

      const raf = (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function')
        ? (cb) => window.requestAnimationFrame(cb)
        : setTimeout;
      raf(() => {
        toast.classList.add('visible');
      });

      setTimeout(() => {
        toast.classList.remove('visible');
        setTimeout(() => {
          if (typeof toast.remove === 'function') {
            toast.remove();
          } else if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        }, 400);
      }, 2400);
    }
  }

  Object.freeze(AdManager.prototype);
  if (reg) reg.adManager = Object.freeze(new AdManager());
})(typeof __csmReg !== 'undefined' ? __csmReg : window.__csmReg);
