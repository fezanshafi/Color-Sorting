(function (reg) {
  'use strict';

  const storageManager = reg && reg.storageManager;
  const soundEngine = reg && reg.soundEngine;
  const hapticsEngine = reg && reg.hapticsEngine;
  const levelManager = reg && reg.levelManager;
  const adManager = reg && reg.adManager;
  const notificationsManager = reg && reg.notificationsManager;
  const getLiquidColorById = reg && reg.getLiquidColorById;

  // Sever temporary boot registry from window so DevTools cannot access internal services
  try {
    if (typeof window !== 'undefined' && '__csmReg' in window) {
      delete window.__csmReg;
    }
  } catch (_) {}

/**
 * Color Sort Master: Tube Puzzle
 * High-Production Golden Neon Glassmorphism UI
 * Continuous Glowing Roadmap Light, In-Game Slide-Down Settings & Exact Tactile Physics
 */

class ColorSortGameEngine {
  constructor() {
    this.currentScreen = 'LEVELS'; // 'LEVELS' or 'GAME'
    this.tubes = [];
    this.selectedTubeIndex = null;
    this.isBusy = false;
    this.undoStack = [];
    this.moveCount = 0;
    this.currentLevel = 1;
    this.maxCapacity = 4;
    this.tubeCapacities = [];
    this.giantIndices = [];
    this.extraTubeAdded = false;
    this.extraTubesAddedCount = 0;
    this.maxExtraTubes = 2;
    this.hasClaimed2X = false;
    this.baseRewardCoins = 25;
    this.hintUsedWithCoins = false;
    this.extraTubeUsedWithCoins = false;
    this._levelSessionToken = null;
    this._winHandledForSession = false;
    this._lastComingSoonToastAt = 0;
    this._lastModalChangeAt = 0;
    this._lastBottlePointerAt = 0;
    this._lastBottlePointerIdx = -1;

    // DOM Elements Cache
    this.screens = {};
    this.hud = {};
    this.modals = {};
    this.confettiCanvas = null;
    this.confettiCtx = null;
    this.confettiParticles = [];
    this.confettiAnimId = null;
    this.fireworkTimers = [];
    this.screenFlashAlpha = 0;
    this._fireworkSessionId = 0;
    this._activeFireworkTimers = 0;
  }

  getTubeCapacity(tubeIndex) {
    if (this.tubeCapacities && typeof this.tubeCapacities[tubeIndex] === 'number') {
      return this.tubeCapacities[tubeIndex];
    }
    return this.maxCapacity || 4;
  }

  isGiantTube(tubeIndex) {
    return this.getTubeCapacity(tubeIndex) > 4;
  }

  init() {
    this._cacheDOM();
    this._bindEvents();
    this._initConfetti();

    // Start soothing lofi ambient BGM if enabled
    if (storageManager.isBgmEnabled()) {
      soundEngine.startBgm();
    }

    // Initialize Levels Road Map & Coins underneath splash
    this.renderRoadMap();
    this.updateCoinsDisplay();
    this.showScreen('LEVELS');

    // Run initial splash loading sequence before revealing level roadmap
    this._runLoadingSplash();

    // Reschedule local inactivity notifications cleanly when app opens / returns to foreground
    if (notificationsManager) {
      notificationsManager.rescheduleNotifications();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          notificationsManager.rescheduleNotifications();
        }
      });
    }
  }

  _runLoadingSplash() {
    const splash = document.getElementById('screen-loading');
    const fill = document.getElementById('loading-progress-fill');
    const bar = document.getElementById('loading-progressbar');
    if (!splash) return;

    let startTime = null;
    const duration = 2350;
    const step = (now) => {
      if (startTime === null) startTime = now;
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth ease-out curve with brief crisp finish at 100%
      const eased = 1 - Math.pow(1 - t, 2.2);
      const pct = Math.round(eased * 100);
      if (fill) fill.style.width = `${pct}%`;
      if (bar) bar.setAttribute('aria-valuenow', String(pct));

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          splash.classList.add('fade-out');
          setTimeout(() => {
            splash.style.display = 'none';
            if (notificationsManager) {
              notificationsManager.shouldShowLaunchPrompt().then((shouldShow) => {
                if (shouldShow && this.modals.notificationsPrompt) {
                  this.openModal(this.modals.notificationsPrompt);
                }
              });
            }
          }, 480);
        }, 180);
      }
    };
    requestAnimationFrame(step);
  }

  _cacheDOM() {
    this.screens = {
      levels: document.getElementById('screen-levels'),
      game: document.getElementById('screen-game')
    };

    this.hud = {
      coinsHeader: document.getElementById('header-coins-text'),
      coinsGame: document.getElementById('game-coins-text'),
      levelText: document.getElementById('game-sub-level-text'),
      bottlesContainer: document.getElementById('bottles-grid'),
      pourFxCanvas: document.getElementById('pour-fx-canvas'),
      pourStream: document.getElementById('vertical-pour-stream'),
      pourSplash: document.getElementById('pour-stream-splash'),
      pourWaterfallSvg: document.getElementById('pour-waterfall-svg'),
      waterfallOuterPath: document.getElementById('waterfall-outer-path'),
      waterfallInnerStream: document.getElementById('waterfall-inner-stream'),
      btnRestart: document.getElementById('btn-restart'),
      btnHint: document.getElementById('btn-hint'),
      btnExtraTube: document.getElementById('btn-extra-tube'),
      ingameSettings: document.getElementById('modal-ingame-settings')
    };

    this.modals = {
      win: document.getElementById('modal-win'),
      stuck: document.getElementById('modal-stuck'),
      freeCoins: document.getElementById('modal-free-coins'),
      mainSettings: document.getElementById('modal-main-settings'),
      legal: document.getElementById('modal-legal'),
      notificationsPrompt: document.getElementById('modal-notifications-prompt')
    };
  }

  _bindFastTap(el, handler, fastKey) {
    if (!el || typeof handler !== 'function') return;
    let lastFastAt = 0;
    const isBottle = typeof fastKey === 'number';
    const invokeFast = (e) => {
      if (el.disabled) return;
      const now = performance.now();
      lastFastAt = now;
      if (isBottle) {
        this._lastBottlePointerAt = now;
        this._lastBottlePointerIdx = fastKey;
      }
      handler(e);
    };
    if (typeof window !== 'undefined' && 'PointerEvent' in window) {
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        invokeFast(e);
      }, { passive: true });
    } else {
      el.addEventListener('touchstart', (e) => {
        invokeFast(e);
      }, { passive: true });
    }
    el.addEventListener('click', (e) => {
      if (el.disabled) return;
      const now = performance.now();
      if (now - lastFastAt < 550) return;
      if (isBottle && this._lastBottlePointerIdx === fastKey && (now - this._lastBottlePointerAt < 550)) {
        return;
      }
      handler(e);
    });
  }

  _bindScrollSafeTap(el, handler) {
    if (!el || typeof handler !== 'function') return;
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let lastFastAt = 0;

    if (typeof window !== 'undefined' && 'PointerEvent' in window) {
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        startX = e.clientX;
        startY = e.clientY;
        tracking = true;
      }, { passive: true });

      el.addEventListener('pointercancel', () => {
        tracking = false;
      }, { passive: true });

      el.addEventListener('pointerup', (e) => {
        if (!tracking) return;
        tracking = false;
        if (Math.abs(e.clientX - startX) < 10 && Math.abs(e.clientY - startY) < 10) {
          lastFastAt = performance.now();
          handler(e);
        }
      });
    }

    el.addEventListener('click', (e) => {
      if (performance.now() - lastFastAt < 550) return;
      handler(e);
    });
  }

  _bindEvents() {
    // Roadmap Screen Header Settings Button
    this._bindFastTap(document.getElementById('btn-open-roadmap-settings'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.openMainSettingsModal();
    });

    // In-Game Top Bar Settings Button (Slide-Down Menu)
    this._bindFastTap(document.getElementById('btn-game-settings'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.toggleInGameSettings();
    });

    // In-Game Settings: Close Button
    this._bindFastTap(document.getElementById('btn-ingame-close'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.closeInGameSettings();
    });

    // In-Game Settings: Tap Outside Backdrop to close
    document.getElementById('modal-ingame-settings')?.addEventListener('click', (e) => {
      if (performance.now() - this._lastModalChangeAt < 400) return;
      if (e.target.id === 'modal-ingame-settings') {
        soundEngine.playTap();
        hapticsEngine.tap();
        this.closeInGameSettings();
      }
    });

    // Main Settings: Tap Outside Backdrop to close
    document.getElementById('modal-main-settings')?.addEventListener('click', (e) => {
      if (performance.now() - this._lastModalChangeAt < 400) return;
      if (e.target.id === 'modal-main-settings') {
        soundEngine.playTap();
        hapticsEngine.tap();
        this.closeModal(this.modals.mainSettings);
      }
    });

    // In-Game Settings: Back to Map Button
    this._bindFastTap(document.getElementById('btn-ingame-leave'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.closeInGameSettings();
      this.showScreen('LEVELS');
    });

    // In-Game Settings: Sound & Music Switches
    document.getElementById('switch-ingame-music')?.addEventListener('change', (e) => {
      storageManager.setBgmEnabled(e.target.checked);
      soundEngine.setBgmEnabled(e.target.checked);
      this._syncSettingsControls();
    });

    document.getElementById('switch-ingame-sound')?.addEventListener('change', (e) => {
      storageManager.setSfxEnabled(e.target.checked);
      soundEngine.setSfxEnabled(e.target.checked);
      soundEngine.playTap();
      this._syncSettingsControls();
    });

    // Player Name: Edit ONLY via pencil button, readonly on click
    const playerNameInput = document.getElementById('input-player-name');
    const btnEditPlayerName = document.getElementById('btn-focus-player-name');

    btnEditPlayerName?.addEventListener('click', () => {
      if (playerNameInput) {
        playerNameInput.removeAttribute('readonly');
        playerNameInput.classList.add('editing');
        playerNameInput.focus();
        playerNameInput.select();
      }
    });

    if (playerNameInput) {
      playerNameInput.addEventListener('blur', () => {
        playerNameInput.setAttribute('readonly', 'true');
        playerNameInput.classList.remove('editing');
        const cleanName = playerNameInput.value.trim() || 'Player 1';
        playerNameInput.value = cleanName;
        storageManager.setPlayerName(cleanName);
      });

      playerNameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          playerNameInput.blur();
        }
      });
    }

    // Roadmap Scroll Sync for continuous beam alignment
    const roadViewport = document.getElementById('road-scroll-viewport');
    if (roadViewport) {
      roadViewport.addEventListener('scroll', () => {
        if (!this._beamScrollTimer) {
          this._beamScrollTimer = setTimeout(() => {
            this.drawRoadLightBeam();
            this._beamScrollTimer = null;
          }, 60);
        }
      }, { passive: true });
    }

    let lastResizeW = window.innerWidth;
    let lastResizeH = window.innerHeight;
    let resizeRafTimer = null;
    const onViewportResize = () => {
      if (resizeRafTimer) clearTimeout(resizeRafTimer);
      resizeRafTimer = setTimeout(() => {
        resizeRafTimer = null;
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (Math.abs(w - lastResizeW) < 2 && Math.abs(h - lastResizeH) < 2) return;
        lastResizeW = w;
        lastResizeH = h;
        if (this.currentScreen === 'LEVELS') {
          this.drawRoadLightBeam();
        } else if (this.currentScreen === 'GAME' && !this.isBusy && this.tubes.length > 0) {
          this._renderBottles();
        }
      }, 90);
    };
    window.addEventListener('resize', onViewportResize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onViewportResize, { passive: true });
    }

    // Main Settings: Close Button
    this._bindFastTap(document.getElementById('btn-close-main-settings'), () => {
      this._saveSettingsFromForm();
      this.closeModal(this.modals.mainSettings);
      soundEngine.playTap();
      hapticsEngine.tap();
    });

    // Main Settings: Music & Sound Switches
    document.getElementById('switch-main-music')?.addEventListener('change', (e) => {
      storageManager.setBgmEnabled(e.target.checked);
      soundEngine.setBgmEnabled(e.target.checked);
      this._syncSettingsControls();
    });

    document.getElementById('switch-main-sound')?.addEventListener('change', (e) => {
      storageManager.setSfxEnabled(e.target.checked);
      soundEngine.setSfxEnabled(e.target.checked);
      soundEngine.playTap();
      this._syncSettingsControls();
    });

    // Legal & Support Buttons (Terms, Privacy, Support)
    this._bindFastTap(document.getElementById('btn-terms'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.showLegalModal(
        "Terms of Service",
        `<div class="legal-content">
          <p><strong>Welcome to Color Sort Master: Tube Puzzle!</strong></p>
          <p>• <strong>Personal Entertainment:</strong> This game is designed and provided strictly for personal amusement and puzzle enjoyment.</p>
          <p>• <strong>Virtual Game Items:</strong> In-game coins and tube perks are virtual items designed to assist gameplay with no real monetary equivalent.</p>
          <p>• <strong>Intellectual Property:</strong> All game logic, custom artworks, graphics, audio tracks, and animations are protected.</p>
          <p>• <strong>Fair Play:</strong> We encourage relaxing, fair problem-solving across all 25 levels.</p>
          <p style="margin-top: 14px;">Contact support for inquiries: <br/><strong style="color: #00f2fe;">colorsortmaster.support@gmail.com</strong></p>
        </div>`
      );
    });

    this._bindFastTap(document.getElementById('btn-privacy'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.showLegalModal(
        "Privacy Policy",
        `<div class="legal-content">
          <p><strong>Your privacy is our utmost priority.</strong></p>
          <p>• <strong>Local Data Storage:</strong> All game data—including your completed levels, coin balance, player name, and audio preferences—is stored exclusively on your device via standard local storage.</p>
          <p>• <strong>No Data Collection:</strong> We do not collect, track, share, or sell any personal identifying information or contact details.</p>
          <p>• <strong>No Third-Party Brokers:</strong> Your device state stays on your device.</p>
          <p style="margin-top: 14px;">If you have any questions regarding privacy, please contact our support team at: <br/><strong style="color: #00f2fe;">colorsortmaster.support@gmail.com</strong></p>
        </div>`
      );
    });

    document.getElementById('btn-support')?.addEventListener('click', () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      // Directly trigger user's default email client with support email
      window.location.href = 'mailto:colorsortmaster.support@gmail.com?subject=Color%20Sort%20Master%20Support';
      // Also display support dialog with active email button
      this.showLegalModal(
        "Help & Support",
        `<div class="legal-content">
          <p>Need assistance, found an issue, or want to share feedback?</p>
          <p style="margin: 10px 0;">Our dedicated support team is available 24/7 to help you:</p>
          <a href="mailto:colorsortmaster.support@gmail.com?subject=Color%20Sort%20Master%20Support" class="support-email-pill" title="Tap to send email">
            ✉️ colorsortmaster.support@gmail.com
          </a>
          <p style="margin-top: 12px; font-size: 0.85rem; color: #94a3b8;">
            Tapping the button above opens your email app with our support address ready.
          </p>
        </div>`
      );
    });

    this._bindFastTap(document.getElementById('btn-close-legal'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.closeModal(this.modals.legal);
    });

    // Open Free Coins (+50 Coins via Ad) Modal when clicking Coins capsule (+)
    const openFreeCoinsDialog = () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.openModal(this.modals.freeCoins);
    };

    this._bindFastTap(document.getElementById('btn-header-coins-pill'), openFreeCoinsDialog);
    this._bindFastTap(document.getElementById('btn-game-coins-pill'), openFreeCoinsDialog);

    // Free Coins Modal: Close Button
    this._bindFastTap(document.getElementById('btn-close-free-coins'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.closeModal(this.modals.freeCoins);
    });

    // Free Coins Modal: Tap Backdrop to Close
    document.getElementById('modal-free-coins')?.addEventListener('click', (e) => {
      if (performance.now() - this._lastModalChangeAt < 400) return;
      if (e.target.id === 'modal-free-coins') {
        soundEngine.playTap();
        hapticsEngine.tap();
        this.closeModal(this.modals.freeCoins);
      }
    });

    // Free Coins Modal: Watch Ad Button -> awards +50 coins
    this._bindFastTap(document.getElementById('btn-watch-ad-free-coins'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      if (!adManager) return;
      adManager.showRewardedAd(() => {
        this.closeModal(this.modals.freeCoins);
        storageManager.addCoins(50);
        this.updateCoinsDisplay();
        soundEngine.playCoin();
        hapticsEngine.success();
        this.animateCoinPop();
      });
    });

    // Floating Play Button on Levels Screen
    this._bindFastTap(document.getElementById('btn-floating-play-level'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      const targetLvl = storageManager.getLevel();
      this.playLevel(targetLvl);
    });

    // In-Game Bottom Action Buttons (Replay, Hint, + Tube)
    this._bindFastTap(this.hud.btnRestart, () => {
      if (this.isInGameSettingsOpen()) return;
      this.restartLevel();
    });
    this._bindFastTap(this.hud.btnHint, () => {
      if (this.isInGameSettingsOpen()) return;
      this.triggerHint();
    });
    this._bindFastTap(this.hud.btnExtraTube, () => {
      if (this.isInGameSettingsOpen()) return;
      this.addExtraTube();
    });

    // Win Modal Action Buttons (Single Row: Replay & Next Level)
    this._bindFastTap(document.getElementById('btn-win-next'), () => {
      this.closeModal(this.modals.win);
      this.stopConfetti();
      soundEngine.playTap();
      hapticsEngine.tap();
      const nextLvl = storageManager.getLevel();
      this.playLevel(nextLvl);
    });

    this._bindFastTap(document.getElementById('btn-win-replay'), () => {
      this.closeModal(this.modals.win);
      this.stopConfetti();
      soundEngine.playTap();
      hapticsEngine.tap();
      this.restartLevel();
    });

    // Watch Ad to Double Coins (2X) Button
    this._bindFastTap(document.getElementById('btn-win-double-ad'), () => {
      if (this.hasClaimed2X) return;
      this.claimDoubleCoinsReward();
    });

    // Stuck Modal Buttons
    this._bindFastTap(document.getElementById('btn-stuck-add-tube'), () => {
      this.closeModal(this.modals.stuck);
      this.addExtraTube(true);
    });

    this._bindFastTap(document.getElementById('btn-stuck-restart'), () => {
      this.closeModal(this.modals.stuck);
      this.restartLevel();
    });

    // First-Launch Notification Permission Modal
    this._bindFastTap(document.getElementById('btn-notif-allow'), async () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.closeModal(this.modals.notificationsPrompt);
      if (notificationsManager) {
        await notificationsManager.acceptNotificationsFromPrompt();
      }
    });

    this._bindFastTap(document.getElementById('btn-notif-not-now'), () => {
      soundEngine.playTap();
      hapticsEngine.tap();
      this.closeModal(this.modals.notificationsPrompt);
      if (notificationsManager) {
        notificationsManager.declinePromptForNow();
      }
    });
  }

  showScreen(screenName) {
    this.currentScreen = screenName;
    if (screenName === 'LEVELS') {
      this.screens.levels.classList.add('active');
      this.screens.game.classList.remove('active');
      this.closeInGameSettings();
      this.renderRoadMap();
      this.updateCoinsDisplay();

      // Scroll road map to active level
      setTimeout(() => this.scrollRoadToActiveLevel(), 140);
    } else if (screenName === 'GAME') {
      this.screens.levels.classList.remove('active');
      this.screens.game.classList.add('active');
      this.closeInGameSettings();
      this.updateCoinsDisplay();
    }
  }

  updateCoinsDisplay() {
    const coins = storageManager.getCoins();
    const formatted = coins.toLocaleString();
    if (this.hud.coinsHeader) this.hud.coinsHeader.textContent = formatted;
    if (this.hud.coinsGame) this.hud.coinsGame.textContent = formatted;
    this._updatePowerUpButtonsState();
  }

  animateCoinPop() {
    const targets = [
      this.hud.coinsHeader,
      this.hud.coinsGame,
      document.getElementById('win-reward-text')
    ];
    targets.forEach(el => {
      if (el) {
        el.classList.remove('coin-pop');
        void el.offsetWidth;
        el.classList.add('coin-pop');
        setTimeout(() => el.classList.remove('coin-pop'), 600);
      }
    });
  }

  _updatePowerUpButtonsState() {
    const coins = storageManager.getCoins();

    // 1. Hint Button Cost Badge: 1st use via 50 coins; Subsequent OR < 50 coins => Glowing Green "Free (Ad)"
    if (this.hud.btnHint) {
      const isAdMode = this.hintUsedWithCoins || (coins < 50);
      const badge = this.hud.btnHint.querySelector('.pod-cost-badge');
      if (badge) {
        if (isAdMode) {
          badge.className = 'pod-cost-badge ad-badge-glow';
          badge.innerHTML = `
            <svg viewBox="0 0 24 24" class="badge-ad-play-svg">
              <polygon points="7,5 19,12 7,19" fill="#ffffff"/>
            </svg>
            <span class="cost-ad-label">Free (Ad)</span>
          `;
        } else {
          badge.className = 'pod-cost-badge';
          badge.innerHTML = `
            <span class="coin-dollar-sym">$</span>
            <span class="cost-num">50</span>
          `;
        }
      }
    }

    // 2. Extra Tube Button Cost Badge: 1st use via 100 coins; Subsequent OR < 100 coins => Glowing Green "Free (Ad)"
    if (this.hud.btnExtraTube) {
      const isMaxReached = (this.extraTubesAddedCount >= 3) || (this.tubes.length >= 17);
      this.hud.btnExtraTube.disabled = isMaxReached;
      const isAdMode = this.extraTubeUsedWithCoins || (coins < 100);
      const badge = this.hud.btnExtraTube.querySelector('.pod-cost-badge');
      if (badge) {
        if (isMaxReached) {
          badge.className = 'pod-cost-badge';
          badge.innerHTML = `<span class="cost-ad-label" style="opacity: 0.65;">Max</span>`;
        } else if (isAdMode) {
          badge.className = 'pod-cost-badge ad-badge-glow';
          badge.innerHTML = `
            <svg viewBox="0 0 24 24" class="badge-ad-play-svg">
              <polygon points="7,5 19,12 7,19" fill="#ffffff"/>
            </svg>
            <span class="cost-ad-label">Free (Ad)</span>
          `;
        } else {
          badge.className = 'pod-cost-badge';
          badge.innerHTML = `
            <span class="coin-dollar-sym">$</span>
            <span class="cost-num">100</span>
          `;
        }
      }
    }
  }

  // ================= 1. Candy Crush Road Map & Connected Light Beam =================
  renderRoadMap() {
    const container = document.getElementById('road-nodes-layer');
    if (!container) return;

    container.innerHTML = '';
    const maxUnlocked = storageManager.getMaxUnlockedLevel();
    const currentSelected = storageManager.getLevel();

    // Alternating Zig-Zag Pattern: Level 1 Right -> Level 2 Left -> Level 3 Right -> Level 4 Left ...
    const totalRoadLevels = (levelManager && levelManager.totalLevels) || 50;
    for (let lvl = 1; lvl <= totalRoadLevels; lvl++) {
      const posClass = (lvl % 2 === 1) ? 'pos-right' : 'pos-left';
      const isLocked = lvl > maxUnlocked;
      const isCurrent = lvl === currentSelected;
      const stars = storageManager.getStars(lvl);

      const row = document.createElement('div');
      row.className = `road-step-row ${posClass}`;

      const btn = document.createElement('div');
      btn.className = `level-node-btn ${isLocked ? 'locked' : ''} ${isCurrent ? 'current' : ''}`;
      btn.dataset.level = lvl;

      if (isLocked) {
        // Locked level: Number in the center of the circle, and small lock badge on top rim
        btn.innerHTML = `
          <div class="node-small-lock-badge">🔒</div>
          <span class="node-num num-locked">${lvl}</span>
        `;
      } else {
        const isCompleted = (lvl < currentSelected) || (stars > 0);
        if (isCompleted && !isCurrent) {
          btn.classList.add('completed');
          // Completed level numbering in Shiny Golden Yellow!
          btn.innerHTML = `<span class="node-num num-completed">${lvl}</span>`;
        } else {
          btn.innerHTML = `<span class="node-num">${lvl}</span>`;
        }

        // Render distinct 3D Bobbing Arrow on the Current Active Level
        if (isCurrent) {
          const arrow = document.createElement('div');
          arrow.className = 'node-active-arrow';
          arrow.innerHTML = `<svg viewBox="0 0 24 24" fill="#ffd700"><polygon points="12,20 3,7 21,7"/></svg>`;
          btn.appendChild(arrow);
        }

        // Render 3 shiny golden stars under completed node
        if (stars > 0 && !isCurrent) {
          const starsRow = document.createElement('div');
          starsRow.className = 'node-stars-row';
          starsRow.textContent = '★'.repeat(stars);
          btn.appendChild(starsRow);
        }

        this._bindScrollSafeTap(btn, () => {
          soundEngine.playTap();
          hapticsEngine.tap();
          this.playLevel(lvl);
        });
      }

      row.appendChild(btn);
      container.appendChild(row);
    }

    // Milestone Node After Level 50: Locked "Coming Soon" Node (No level number, large centered padlock)
    const comingSoonStep = totalRoadLevels + 1;
    const csPosClass = (comingSoonStep % 2 === 1) ? 'pos-right' : 'pos-left';
    const csRow = document.createElement('div');
    csRow.className = `road-step-row ${csPosClass}`;

    const csBtn = document.createElement('div');
    csBtn.className = 'level-node-btn locked coming-soon-node';
    csBtn.dataset.level = String(comingSoonStep);
    csBtn.setAttribute('aria-label', 'More levels coming soon');
    csBtn.innerHTML = `
      <svg viewBox="0 0 24 24" class="coming-soon-lock-svg" aria-hidden="true">
        <path d="M7.5 10V7.2a4.5 4.5 0 0 1 9 0V10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M6.5 10h11A2.5 2.5 0 0 1 20 12.5v6.5A2.5 2.5 0 0 1 17.5 21.5h-11A2.5 2.5 0 0 1 4 19v-6.5A2.5 2.5 0 0 1 6.5 10ZM12 13.6a1.75 1.75 0 0 0-.85 3.28v1.72a.85.85 0 0 0 1.7 0v-1.72A1.75 1.75 0 0 0 12 13.6Z" fill="currentColor"/>
      </svg>
    `;

    this._bindScrollSafeTap(csBtn, () => {
      if (soundEngine) soundEngine.playError();
      if (hapticsEngine) hapticsEngine.tap();
      csBtn.classList.remove('node-shake');
      void csBtn.offsetWidth;
      csBtn.classList.add('node-shake');
      const now = Date.now();
      if (now - this._lastComingSoonToastAt >= 900) {
        this._lastComingSoonToastAt = now;
        if (adManager && typeof adManager.showToast === 'function') {
          adManager.showToast('More levels coming soon!', 'road-toast-pill');
        }
      }
    });

    csRow.appendChild(csBtn);
    container.appendChild(csRow);

    // Update floating golden button (Pure text, No Arrow)
    const floatingBtn = document.getElementById('btn-floating-play-level');
    if (floatingBtn) {
      floatingBtn.innerHTML = `<span>PLAY LEVEL ${currentSelected}</span>`;
    }

    // Redraw Continuous Glowing Road Light Beam connecting all levels
    requestAnimationFrame(() => this.drawRoadLightBeam());
    setTimeout(() => this.drawRoadLightBeam(), 120);
    setTimeout(() => this.drawRoadLightBeam(), 300);
  }

  drawRoadLightBeam() {
    const svgGlow = document.getElementById('road-light-glow');
    const svgCore = document.getElementById('road-light-core');
    const svgSpark = document.getElementById('road-light-spark');
    const svgCanvas = document.getElementById('road-svg-canvas');
    const viewport = document.getElementById('road-scroll-viewport');
    const container = document.getElementById('road-nodes-layer');

    if (!svgCore || !container || !svgCanvas || !viewport) return;

    // Sort nodes strictly ascending by level (Level 1 to 25)
    const nodes = Array.from(container.querySelectorAll('.level-node-btn'))
      .sort((a, b) => Number(a.dataset.level) - Number(b.dataset.level));

    if (nodes.length < 2) return;

    const totalHeight = viewport.scrollHeight || container.scrollHeight;
    const totalWidth = viewport.clientWidth || container.offsetWidth || 360;
    svgCanvas.style.width = `${totalWidth}px`;
    svgCanvas.style.height = `${totalHeight}px`;
    svgCanvas.setAttribute('viewBox', `0 0 ${totalWidth} ${totalHeight}`);

    const vRect = viewport.getBoundingClientRect();
    const scrollTop = viewport.scrollTop;
    const points = [];

    nodes.forEach((node) => {
      const nRect = node.getBoundingClientRect();
      const x = (nRect.left - vRect.left) + (nRect.width / 2);
      const y = (nRect.top - vRect.top) + scrollTop + (nRect.height / 2);
      points.push({ x, y, lvl: Number(node.dataset.level) });
    });

    if (points.length < 2) return;

    // Continuous glowing S-curve connecting all levels
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midY = ((p0.y + p1.y) / 2).toFixed(1);
      d += ` C ${p0.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${midY}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    if (svgGlow) svgGlow.setAttribute('d', d);
    svgCore.setAttribute('d', d);
    if (svgSpark) svgSpark.setAttribute('d', d);
  }

  scrollRoadToActiveLevel() {
    const viewport = document.getElementById('road-scroll-viewport');
    const activeNode = document.querySelector('.level-node-btn.current');
    if (viewport && activeNode) {
      const activeRect = activeNode.getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      const targetScroll = viewport.scrollTop + (activeRect.top - viewportRect.top) - (viewport.clientHeight / 2) + (activeRect.height / 2);
      viewport.scrollTo({
        top: Math.max(0, targetScroll),
        behavior: 'auto'
      });
      requestAnimationFrame(() => this.drawRoadLightBeam());
    }
  }

  // ================= 2. Gameplay Controller =================
  playLevel(lvlNumber) {
    this.stopConfetti();
    const maxLvl = (levelManager && levelManager.totalLevels) || 50;
    const requested = Number.isInteger(lvlNumber) ? lvlNumber : storageManager.getLevel();
    const safeLvl = storageManager.isLevelUnlocked(requested) ? requested : storageManager.getLevel();
    this.currentLevel = Math.max(1, Math.min(maxLvl, safeLvl));
    storageManager.setLevel(this.currentLevel);
    this._levelSessionToken = storageManager.beginLevelSession(this.currentLevel);
    this._winHandledForSession = false;

    const data = levelManager.getLevelData(this.currentLevel);
    this.tubes = JSON.parse(JSON.stringify(data.tubes));
    this.tubeCapacities = data.capacities ? [...data.capacities] : this.tubes.map(() => 4);
    this.giantIndices = data.giantIndices ? [...data.giantIndices] : [];
    this.selectedTubeIndex = null;
    this.isBusy = false;
    this.undoStack = [];
    this.moveCount = 0;
    this.extraTubeAdded = false;
    this.extraTubesAddedCount = 0;
    this.hintUsedWithCoins = false;
    this.extraTubeUsedWithCoins = false;

    this.showScreen('GAME');
    requestAnimationFrame(() => this._resizeCanvas());
    if (notificationsManager) {
      notificationsManager.rescheduleNotifications();
    }

    if (this.hud.levelText) {
      this.hud.levelText.innerHTML = `<span class="dot"></span> Level ${this.currentLevel}`;
    }

    this._renderBottles();
    this._updateActionButtons();
    this._updatePowerUpButtonsState();
  }

  restartLevel() {
    soundEngine.playTap();
    hapticsEngine.tap();
    this.playLevel(this.currentLevel);
  }

  _renderBottles() {
    this.hud.bottlesContainer.innerHTML = '';
    const tubeCount = this.tubes.length;
    const hasGiant = this.tubeCapacities && this.tubeCapacities.some(c => c > 4);

    // Levels with Giant Bottles (Levels 26–50)
    // Prominently centered 3X capacity bottles with standard tubes surrounding them
    if (hasGiant) {
      this.hud.bottlesContainer.className = 'bottles-grid giant-grid';
      const row = document.createElement('div');
      row.className = 'bottles-row has-giant';

      // Responsive tube width and spacing so 5 to 11 tubes fit smoothly in mobile viewport
      let tubeWidth = 46;
      let tubeGap = 12;
      if (tubeCount >= 11) {
        tubeWidth = 24;
        tubeGap = 4;
      } else if (tubeCount === 10) {
        tubeWidth = 27;
        tubeGap = 4;
      } else if (tubeCount === 9) {
        tubeWidth = 30;
        tubeGap = 5;
      } else if (tubeCount === 8) {
        tubeWidth = 34;
        tubeGap = 6;
      } else if (tubeCount === 7) {
        tubeWidth = 38;
        tubeGap = 8;
      } else if (tubeCount === 6) {
        tubeWidth = 43;
        tubeGap = 10;
      }
      row.style.setProperty('--tube-w', `${tubeWidth}px`);
      row.style.gap = `${tubeGap}px`;

      this.tubes.forEach((colors, index) => {
        const isSelected = this.selectedTubeIndex === index;
        const isCompleted = this.isTubeComplete(colors, index);
        const isGiant = this.isGiantTube(index);

        const bottle = this._createBottleElement(colors, index, isSelected, isCompleted, isGiant);
        row.appendChild(bottle);
      });

      this.hud.bottlesContainer.appendChild(row);
      return;
    }

    // Standard & Progressive Levels (3 to 15+ bottles, max 5 bottles per row)
    const numRows = Math.max(1, Math.ceil(tubeCount / 5));
    let gridClasses = 'bottles-grid';
    if (numRows === 3) gridClasses += ' three-rows';
    else if (numRows >= 4) gridClasses += ' four-rows';
    this.hud.bottlesContainer.className = gridClasses;

    // Subtle dynamic row & column spacing scaled smoothly by total bottle count
    const spacingByCount = {
      3:  { col: 28, row: 0 },
      4:  { col: 24, row: 0 },
      5:  { col: 20, row: 0 },
      6:  { col: 28, row: 32 },
      7:  { col: 24, row: 30 },
      8:  { col: 22, row: 28 },
      9:  { col: 20, row: 27 },
      10: { col: 19, row: 26 },
      11: { col: 22, row: 24 },
      12: { col: 21, row: 23 },
      13: { col: 19, row: 22 },
      14: { col: 18, row: 21 },
      15: { col: 17, row: 20 },
      16: { col: 18, row: 16 },
      17: { col: 15, row: 15 }
    };
    const preset = spacingByCount[tubeCount] || {
      col: Math.max(12, Math.round(28 - (tubeCount - 3) * 0.9)),
      row: Math.max(14, Math.round(32 - (tubeCount - 6) * 1.4))
    };
    const maxInAnyRow = Math.min(5, Math.ceil(tubeCount / numRows));
    const baseTubeW = numRows >= 4 ? 38 : (numRows === 3 ? 42 : 48);
    const baseTubeH = numRows >= 4 ? 118 : (numRows === 3 ? 146 : 190);
    const arenaWrap = this.hud.bottlesContainer.parentElement;
    const availArenaW = ((arenaWrap && arenaWrap.clientWidth > 0) ? arenaWrap.clientWidth : Math.min(window.innerWidth || 390, 430)) - 20;
    const availArenaH = (arenaWrap && arenaWrap.clientHeight > 0) ? (arenaWrap.clientHeight - 12) : 0;

    const maxSafeColGap = maxInAnyRow > 1
      ? Math.floor((availArenaW - maxInAnyRow * baseTubeW - 14) / (maxInAnyRow - 1))
      : preset.col;
    let colGap = Math.max(8, Math.min(preset.col, maxSafeColGap));
    let rowGap = preset.row;
    let tubeW = baseTubeW;
    let tubeH = baseTubeH;

    // Fit entire bottle grid + selected-tube lift headroom inside any mobile screen height/width
    let topPad = 14;
    if (availArenaH > 0) {
      const liftHeadroom = Math.max(28, Math.min(36, Math.round(baseTubeH * 0.22)));
      const neededH = numRows * baseTubeH + Math.max(0, numRows - 1) * rowGap + liftHeadroom + 8;
      const neededW = maxInAnyRow * baseTubeW + Math.max(0, maxInAnyRow - 1) * colGap + 12;
      const scaleH = availArenaH / neededH;
      const scaleW = availArenaW / neededW;
      const fitScale = Math.min(1, scaleH, scaleW);
      if (fitScale < 1) {
        tubeW = Math.max(26, Math.floor(baseTubeW * fitScale));
        tubeH = Math.max(76, Math.floor(baseTubeH * fitScale));
        rowGap = Math.max(8, Math.floor(rowGap * fitScale));
        colGap = Math.max(6, Math.floor(colGap * fitScale));
      }
      const gridTotalH = numRows * tubeH + Math.max(0, numRows - 1) * rowGap;
      const freeV = availArenaH - gridTotalH;
      const desiredLift = Math.round(28 * Math.min(1, tubeH / 146));
      topPad = Math.max(0, Math.min(20, Math.ceil((desiredLift + 8) - freeV / 2)));
    }

    const liftY = Math.round(-28 * Math.min(1, tubeH / 146));
    this.hud.bottlesContainer.style.paddingTop = topPad > 0 ? `${topPad}px` : '';
    this.hud.bottlesContainer.style.setProperty('--fit-tube-w', `${tubeW}px`);
    this.hud.bottlesContainer.style.setProperty('--fit-tube-h', `${tubeH}px`);
    this.hud.bottlesContainer.style.setProperty('--tube-lift', `${liftY}px`);
    this.hud.bottlesContainer.style.setProperty('--grid-col-gap', `${colGap}px`);
    this.hud.bottlesContainer.style.setProperty('--grid-row-gap', `${rowGap}px`);

    // Distribute bottles balanced across rows with max 5 per row
    let remaining = tubeCount;
    let cursor = 0;
    for (let r = 0; r < numRows; r++) {
      const rowsLeft = numRows - r;
      const countInRow = Math.min(5, Math.ceil(remaining / rowsLeft));
      const rowEl = document.createElement('div');
      rowEl.className = 'bottles-row';

      for (let i = 0; i < countInRow; i++) {
        const index = cursor++;
        const colors = this.tubes[index];
        const isSelected = this.selectedTubeIndex === index;
        const isCompleted = this.isTubeComplete(colors, index);
        const bottle = this._createBottleElement(colors, index, isSelected, isCompleted, false);
        rowEl.appendChild(bottle);
      }

      this.hud.bottlesContainer.appendChild(rowEl);
      remaining -= countInRow;
    }
  }

  _createCompletedAuraElement(isBurst = false) {
    const aura = document.createElement('div');
    aura.className = `tube-sparkles-aura${isBurst ? ' anim-burst' : ''}`;
    const fourPtStar = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0.5 L9.9 6.1 L15.5 8 L9.9 9.9 L8 15.5 L6.1 9.9 L0.5 8 L6.1 6.1 Z" fill="currentColor"/></svg>';
    const fivePtStar = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0.8 L10.1 5.5 L15.2 6.1 L11.4 9.6 L12.5 14.7 L8 12.1 L3.5 14.7 L4.6 9.6 L0.8 6.1 L5.9 5.5 Z" fill="currentColor"/></svg>';
    aura.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      .map(n => `<span class="rising-sparkle sparkle-${n}">${n % 2 === 0 ? fourPtStar : fivePtStar}</span>`)
      .join('');
    return aura;
  }

  _createBottleElement(colors, index, isSelected, isCompleted, isGiant) {
    const bottle = document.createElement('div');
    bottle.className = `glass-milk-bottle ${isGiant ? 'giant-bottle' : ''} ${isSelected ? 'selected' : ''} ${isCompleted ? 'completed' : ''}`;
    bottle.dataset.index = index;

    // 1. When completed: Metallic Golden Collar + Color-Matching Cork Plug Assembly (Matching Logo & Image 1)
    if (isCompleted) {
      const colorId = colors[0];
      const colorData = getLiquidColorById(colorId);
      
      const capAssembly = document.createElement('div');
      capAssembly.className = 'tube-cap-assembly';

      // Color-matching textured cork stopper
      const cork = document.createElement('div');
      cork.className = 'tube-cork-stopper';
      cork.style.background = `linear-gradient(180deg, ${colorData.topColor} 0%, ${colorData.capColor} 55%, ${colorData.capDark || '#2c1810'} 100%)`;
      cork.style.boxShadow = `0 0 14px ${colorData.glow}, inset 0 2px 3px rgba(255, 255, 255, 0.75)`;

      // Metallic golden collar ring wrapping around the top mouth
      const goldCollar = document.createElement('div');
      goldCollar.className = 'tube-gold-collar';

      capAssembly.appendChild(cork);
      capAssembly.appendChild(goldCollar);
      bottle.appendChild(capAssembly);

      bottle.appendChild(this._createCompletedAuraElement(false));
    } else {
      // 2. Open Tube 3D Glass Toroidal Rim Lip with inner mouth opening
      const rim = document.createElement('div');
      rim.className = 'tube-glass-rim';
      bottle.appendChild(rim);
    }

    // 3. Test Tube Straight Glass Cylinder Body (Uniform width from top to bottom)
    const body = document.createElement('div');
    body.className = 'bottle-body-section';

    // Left vertical specular glass reflection streak
    const specularStreak = document.createElement('div');
    specularStreak.className = 'tube-glass-specular';
    body.appendChild(specularStreak);

    // Render liquid blocks from bottom up (proportional height for giant or standard)
    const layerPct = isGiant ? 8.15 : 23.5;

    colors.forEach((colorId, i) => {
      const layer = document.createElement('div');
      const colorData = getLiquidColorById(colorId);
      layer.className = 'liquid-layer';
      layer.style.background = colorData.gradient;
      layer.style.height = `${layerPct}%`;

      // 3D curved meniscus on topmost liquid surface
      if (i === colors.length - 1) {
        const meniscus = document.createElement('div');
        meniscus.className = 'liquid-surface-meniscus';
        meniscus.style.background = colorData.topColor;
        layer.appendChild(meniscus);
      }

      body.appendChild(layer);
    });

    bottle.appendChild(body);
    this._bindFastTap(bottle, () => this.handleBottleClick(index), index);
    return bottle;
  }

  async handleBottleClick(index) {
    if (this.isBusy || this.isInGameSettingsOpen()) return;
    this._clearHints();

    // 1. No bottle selected yet
    if (this.selectedTubeIndex === null) {
      const tube = this.tubes[index];
      if (tube.length === 0) {
        this.shakeBottle(index);
        soundEngine.playError();
        hapticsEngine.error();
        return;
      }
      if (this.isTubeComplete(tube)) {
        soundEngine.playTap();
        return;
      }

      // Lifts upwards by 30px with active golden-cyan glow
      this.selectedTubeIndex = index;
      soundEngine.playLift();
      hapticsEngine.tap();
      this._renderBottles();
      return;
    }

    // 2. Click selected bottle again -> Deselect and drop back
    if (this.selectedTubeIndex === index) {
      this.selectedTubeIndex = null;
      soundEngine.playDrop();
      hapticsEngine.tap();
      this._renderBottles();
      return;
    }

    // 3. Click destination bottle
    const sourceIdx = this.selectedTubeIndex;
    const destIdx = index;

    if (this.canPour(sourceIdx, destIdx)) {
      this.selectedTubeIndex = null;
      await this.executePour(sourceIdx, destIdx);
    } else {
      this.shakeBottle(destIdx);
      soundEngine.playError();
      hapticsEngine.error();

      const destTube = this.tubes[destIdx];
      if (destTube.length > 0 && !this.isTubeComplete(destTube, destIdx)) {
        this.selectedTubeIndex = destIdx;
        soundEngine.playLift();
      } else {
        this.selectedTubeIndex = null;
      }
      this._renderBottles();
    }
  }

  canPour(sourceIdx, destIdx) {
    if (sourceIdx === destIdx) return false;
    const source = this.tubes[sourceIdx];
    const dest = this.tubes[destIdx];

    if (!source || source.length === 0) return false;
    const destCap = this.getTubeCapacity(destIdx);
    if (!dest || dest.length >= destCap) return false;

    if (dest.length === 0) return true;
    return source[source.length - 1] === dest[dest.length - 1];
  }

  // ================= 3. Pour Execution & Tactile Physics =================
  async executePour(sourceIdx, destIdx) {
    this.isBusy = true;

    const source = this.tubes[sourceIdx];
    const dest = this.tubes[destIdx];
    const colorId = source[source.length - 1];
    const colorData = getLiquidColorById(colorId);

    // Consecutive top matching color units
    let sourceCount = 0;
    for (let i = source.length - 1; i >= 0; i--) {
      if (source[i] === colorId) sourceCount++;
      else break;
    }

    const destCap = this.getTubeCapacity(destIdx);
    const availableSpace = destCap - dest.length;
    const transferCount = Math.min(sourceCount, availableSpace);

    if (transferCount <= 0) {
      this.isBusy = false;
      return;
    }

    // Undo Snapshot
    this.undoStack.push({
      tubes: JSON.parse(JSON.stringify(this.tubes)),
      moveCount: this.moveCount
    });
    this.moveCount++;
    this._updateActionButtons();

    // Trigger exact continuous stream pour animation
    await this.animateTactilePour(sourceIdx, destIdx, colorData, transferCount, dest.length);

    // State update
    for (let i = 0; i < transferCount; i++) {
      source.pop();
      dest.push(colorId);
    }

    const justCompleted = this.isTubeComplete(dest, destIdx);
    this.isBusy = false;
    this._renderBottles();
    this._updateActionButtons();

    // Trigger Cork Cap Drop Animation if bottle just completed
    if (justCompleted) {
      await this.animateBottleCapSeal(destIdx, colorData);
    }

    // Check Win
    if (this.checkWinCondition()) {
      await this.handleLevelComplete();
    } else {
      this.checkDeadlock();
    }
  }

    _splitBezier(p0, p1, p2, p3, t0, t1) {
    function lerp(a, b, t) {
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    const q1 = lerp(p0, p1, t1);
    const q2 = lerp(p1, p2, t1);
    const q3 = lerp(p2, p3, t1);
    const r1 = lerp(q1, q2, t1);
    const r2 = lerp(q2, q3, t1);
    const s1 = lerp(r1, r2, t1);
    if (t0 <= 0) {
      return { p0, p1: q1, p2: r1, p3: s1 };
    }
    const u = Math.min(1, Math.max(0, t0 / Math.max(0.001, t1)));
    const a1 = lerp(p0, q1, u);
    const a2 = lerp(q1, r1, u);
    const a3 = lerp(r1, s1, u);
    const b1 = lerp(a1, a2, u);
    const b2 = lerp(a2, a3, u);
    const c1 = lerp(b1, b2, u);
    return { p0: c1, p1: b2, p2: a3, p3: s1 };
  }

  /* ==========================================================================
     REALISTIC HYDRODYNAMIC POUR ENGINE (Canvas Fluid + Dynamic Bottle Lift)
     - World-horizontal gravity liquid surface inside tilted flask
     - Smooth bottle lift (50° -> 86.5°) pivoted cleanly at pouring rim lip
     - Tapered 3D glowing waterfall stream & internal glass crown splash + bubbles
     ========================================================================== */
  _createSourceFluidCanvas(sBody) {
    if (!sBody || typeof sBody.clientWidth !== 'number' || sBody.clientWidth <= 0) return null;
    const probe = document.createElement('canvas');
    if (typeof probe.getContext !== 'function') return null;

    const W = sBody.clientWidth;
    const H = sBody.clientHeight;
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);

    const canvas = document.createElement('canvas');
    canvas.className = 'source-fluid-canvas';
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sBody.appendChild(canvas);

    return { canvas, ctx, W, H, dpr, surfPoints: [] };
  }

  _drawSourceFluidFrame(fluid, params) {
    if (!fluid || !fluid.ctx) return;
    const { ctx, W, H } = fluid;
    const {
      sourceColors,
      baseCount,
      transferCount,
      pourColorData,
      currentTotalUnits,
      angleDeg,
      tiltFactor,
      isPouringRight,
      isGiant,
      now
    } = params;

    ctx.clearRect(0, 0, W, H);
    const R = W / 2;
    const unitH = H * (isGiant ? 0.0815 : 0.235);
    const theta = (angleDeg * Math.PI) / 180;
    const absTheta = Math.abs(theta);

    ctx.save();
    // Clip to exact interior test-tube shape (straight cylinder + hemispherical bottom)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H - R);
    ctx.arc(W / 2, H - R, R, 0, Math.PI, false);
    ctx.closePath();
    ctx.clip();

    // Natural gravity slant for submerged non-pouring layers (anchored cleanly at the bottom of the bottle)
    const maxSubSlope = (unitH * 0.34) / Math.max(10, W / 2);
    const subSlope = Math.min(maxSubSlope, Math.tan(absTheta * 0.26)) * tiltFactor * (isPouringRight ? 1 : -1);
    const subLeftDy = (W / 2) * subSlope;
    const subRightDy = -(W / 2) * subSlope;

    // 1. Draw submerged non-pouring bottom layers (0 .. baseCount - 1) anchored at the bottom of the tube
    for (let i = 0; i < baseCount; i++) {
      const col = getLiquidColorById(sourceColors[i]);
      const yTopMid = H - (i + 1) * unitH;
      const yBotMid = H - i * unitH + 1;

      const yTopL = yTopMid + subLeftDy;
      const yTopR = yTopMid + subRightDy;
      const yBotL = i === 0 ? H + 4 : yBotMid + subLeftDy;
      const yBotR = i === 0 ? H + 4 : yBotMid + subRightDy;

      const grad = ctx.createLinearGradient(0, Math.min(yTopL, yTopR), 0, Math.max(yBotL, yBotR));
      grad.addColorStop(0, col.topColor);
      grad.addColorStop(0.48, col.midColor || col.streamColor || col.topColor);
      grad.addColorStop(1, col.bottomColor || col.capColor);

      ctx.beginPath();
      ctx.moveTo(0, yTopL);
      ctx.quadraticCurveTo(W / 2, yTopMid - 1.5, W, yTopR);
      ctx.lineTo(W, yBotR);
      ctx.lineTo(0, yBotL);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate inner boundary highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, yTopL);
      ctx.quadraticCurveTo(W / 2, yTopMid - 1.5, W, yTopR);
      ctx.stroke();
    }

    // 2. Draw active pouring layer glued to baseTop at bottom & reaching mouth rim (y=0) with horizontal meniscus
    const totalToPour = Math.max(1, transferCount || (sourceColors.length - baseCount) || 1);
    const currentPourUnits = Math.max(0, currentTotalUnits - baseCount);
    const pourFrac = Math.max(0, Math.min(1, currentPourUnits / totalToPour));

    const baseTopMid = H - baseCount * unitH;
    const emptyBottomSlide = baseCount === 0 ? (1 - Math.pow(Math.max(0, pourFrac), 0.52)) * tiltFactor : 0;
    const emptyBotY = (H - 2) * (1 - emptyBottomSlide) + (unitH * 0.35) * emptyBottomSlide;
    const baseTopL = baseCount === 0 ? emptyBotY : baseTopMid + subLeftDy;
    const baseTopR = baseCount === 0 ? emptyBotY : baseTopMid + subRightDy;
    const baseTopFar = isPouringRight ? baseTopL : baseTopR;
    const baseTopLip = isPouringRight ? baseTopR : baseTopL;

    const fullTopY = H - (baseCount + totalToPour) * unitH;
    const uprightSurfaceY = H - currentTotalUnits * unitH;

    if (pourFrac > 0.004) {
      // At pourFrac = 1.0: surface spans full tube width from (lipX, 0) to (farX, yFarStart) above baseTopFar
      // Phase 1 (pourFrac 1.0 -> 0.45): upper-wall level slides smoothly down from yFarStart to baseTopFar
      // Phase 2 (pourFrac 0.45 -> 0.0): wedge glued to baseTop narrows smoothly toward lower pouring wall (lipX)
      const splitFrac = 0.45;
      const yLip = uprightSurfaceY * (1 - tiltFactor) + (-0.5) * tiltFactor;

      // World-horizontal drop across tube width at start of pour, clamped safely above baseTopFar
      const idealHorizFarY = Math.min(baseTopFar - unitH * 0.32, fullTopY + Math.min(W * Math.tan(absTheta) * 0.72, (baseTopFar - fullTopY) * 0.68));
      const yFarStart = Math.max(fullTopY + 4, idealHorizFarY);

      let spanWidthFrac = 1.0;
      let yFarCurrent = yFarStart;

      if (pourFrac >= splitFrac) {
        const p1 = (pourFrac - splitFrac) / (1 - splitFrac); // 1.0 -> 0.0
        yFarCurrent = baseTopFar - (baseTopFar - yFarStart) * Math.pow(p1, 0.85);
        spanWidthFrac = 1.0;
      } else {
        const p2 = pourFrac / splitFrac; // 1.0 -> 0.0
        yFarCurrent = baseTopFar;
        spanWidthFrac = Math.max(0.10, Math.pow(p2, 0.76));
      }

      const steps = 36;
      const surfPoints = fluid.surfPoints || (fluid.surfPoints = []);
      let minSurfY = Infinity;

      for (let s = 0; s <= steps; s++) {
        const v = s / steps; // 0 at pouring lip wall -> 1 at trailing edge of pouring liquid
        const distFromLip = v * (1 - (1 - spanWidthFrac) * tiltFactor);
        const u = isPouringRight ? (1 - distFromLip) : distFromLip;
        const x = u * W;

        // Bottom of pouring layer stays 100% glued to baseTop (zero gap ever!)
        const quadOffset = baseCount > 0 ? Math.sin(u * Math.PI) * (-1.5) : Math.sin(u * Math.PI) * 3.0;
        const baseAtX = baseTopL + (baseTopR - baseTopL) * u + quadOffset;

        const targetEndY = pourFrac >= splitFrac ? yFarCurrent : baseAtX;
        // Gentle slope at v = 0 (mouth rim) keeps liquid full and thick right into the rim lip without pinching!
        const curveV = 0.34 * v + 0.66 * v * v;
        const meniscusDip = Math.sin(v * Math.PI) * (1.6 * tiltFactor * Math.min(1, pourFrac * 1.4));
        const wave = Math.sin(now * 0.016 + v * 5.0) * 0.6 * tiltFactor;

        const tiltedY = yLip + (targetEndY - yLip) * curveV + meniscusDip + wave;
        const rawY = uprightSurfaceY * (1 - tiltFactor) + tiltedY * tiltFactor;
        const clampedY = Math.min(rawY, baseAtX);
        if (clampedY < minSurfY) minSurfY = clampedY;

        if (surfPoints[s]) {
          surfPoints[s].x = x;
          surfPoints[s].y = clampedY;
          surfPoints[s].baseY = baseAtX;
          surfPoints[s].v = v;
        } else {
          surfPoints.push({ x, y: clampedY, baseY: baseAtX, v });
        }
      }

      const maxBotY = Math.max(baseTopL, baseTopR);
      const pGrad = ctx.createLinearGradient(0, minSurfY, 0, Math.max(minSurfY + 10, maxBotY));
      pGrad.addColorStop(0, pourColorData.topColor);
      pGrad.addColorStop(0.5, pourColorData.midColor || pourColorData.streamColor || pourColorData.topColor);
      pGrad.addColorStop(1, pourColorData.bottomColor || pourColorData.capColor);

      ctx.beginPath();
      ctx.moveTo(surfPoints[0].x, surfPoints[0].y);
      for (let s = 1; s <= steps; s++) {
        ctx.lineTo(surfPoints[s].x, surfPoints[s].y);
      }
      for (let s = steps; s >= 0; s--) {
        ctx.lineTo(surfPoints[s].x, surfPoints[s].baseY);
      }
      ctx.closePath();
      ctx.fillStyle = pGrad;
      ctx.fill();

      // Suspended glowing micro-bubbles drifting inside the pouring liquid toward the mouth
      const bubbleCount = pourFrac > 0.25 ? 4 : 2;
      for (let b = 0; b < bubbleCount; b++) {
        const bv = ((b * 0.27 + (1 - (now * 0.0012) % 1)) % 0.82) * 0.85;
        const idx = Math.min(steps, Math.max(0, Math.round(bv * steps)));
        const sp = surfPoints[idx];
        const colH = sp.baseY - sp.y;
        if (colH > 8) {
          const by = sp.y + colH * (0.35 + (b % 2) * 0.28);
          ctx.beginPath();
          ctx.arc(sp.x, by, 1.2 + (b % 2) * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.fill();
        }
      }

      // Luminous 3D surface meniscus highlight along the active horizontal surface (fast outer glow, 0 shadowBlur)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = pourColorData.glow;
      ctx.lineWidth = 6.4;
      ctx.beginPath();
      ctx.moveTo(surfPoints[0].x, surfPoints[0].y + 0.8);
      for (let i = 1; i <= steps; i++) {
        ctx.lineTo(surfPoints[i].x, surfPoints[i].y + 0.8);
      }
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = pourColorData.topColor;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(surfPoints[0].x, surfPoints[0].y + 0.2);
      for (let i = 1; i <= steps; i++) {
        ctx.lineTo(surfPoints[i].x, surfPoints[i].y + 0.2);
      }
      ctx.stroke();
      ctx.restore();
    } else if (baseCount > 0 && tiltFactor > 0.02) {
      // Returning upright with only base layers left: glowing meniscus on top remaining layer
      const topRemCol = getLiquidColorById(sourceColors[baseCount - 1]);
      ctx.save();
      ctx.strokeStyle = topRemCol ? topRemCol.topColor : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, baseTopL);
      ctx.quadraticCurveTo(W / 2, baseTopMid - 1.5, W, baseTopR);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, baseTopL);
      ctx.quadraticCurveTo(W / 2, baseTopMid - 1.5, W, baseTopR);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Composite 3D Cylindrical Glass Volume Sheen ONLY over painted liquid pixels ('source-atop')
    ctx.globalCompositeOperation = 'source-atop';
    const sheen = ctx.createLinearGradient(0, 0, W, 0);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    sheen.addColorStop(0.16, 'rgba(255, 255, 255, 0.14)');
    sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.02)');
    sheen.addColorStop(0.76, 'rgba(0, 0, 0, 0.05)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.20)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  _setupArenaPourCanvas() {
    const arenaEl = document.querySelector('.game-arena');
    const canvas = this.hud.pourFxCanvas || document.getElementById('pour-fx-canvas');
    if (!arenaEl || !canvas || typeof canvas.getContext !== 'function') return null;

    const W = arenaEl.clientWidth;
    const H = arenaEl.clientHeight;
    if (W <= 0 || H <= 0) return null;

    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    return { canvas, ctx, W, H, arenaEl };
  }

  _drawArenaPourFrame(fxState, params) {
    if (!fxState || !fxState.ctx) return;
    const { ctx, W, H } = fxState;
    const {
      pivotArenaX,
      pivotArenaY,
      theta,
      sWidth,
      isPouringRight,
      dCenterX,
      dInnerHalfW,
      dMouthTopY,
      dBottomY,
      surfaceY,
      colorData,
      emergeT,
      cutoffT,
      splashAlpha,
      widthScale,
      now
    } = params;

    ctx.clearRect(0, 0, W, H);
    if (emergeT <= 0.01 || cutoffT >= 0.99) return;

    const wScaleFactor = widthScale !== undefined ? widthScale : 1;
    const cT = Math.cos(theta);
    const sT = Math.sin(theta);
    function sLocalToArena(lx, ly) {
      return {
        x: pivotArenaX + lx * cT - ly * sT,
        y: pivotArenaY + lx * sT + ly * cT
      };
    }

    // Spout anchors strictly on the true outer pouring edge of the bottle mouth rim (tube-glass-rim)
    const dir = isPouringRight ? 1 : -1;
    const sBodyW = Math.max(20, sWidth - 4);
    const absTheta = Math.abs(theta);

    // bodyCorner is the lower corner at y = 0 of sBody where the interior horizontal meniscus arrives
    const bodyCorner = (typeof params.liveLipX === 'number' && typeof params.liveLipY === 'number')
      ? { x: params.liveLipX, y: params.liveLipY }
      : sLocalToArena(dir * (sBodyW * 0.48), -0.8);

    // rimLip is the true outer pouring lip edge of .tube-glass-rim so liquid pours right off the mouth edge
    const rimLip = (typeof params.liveRimLipX === 'number' && typeof params.liveRimLipY === 'number')
      ? { x: params.liveRimLipX, y: params.liveRimLipY }
      : sLocalToArena(dir * (sBodyW * 0.5 + 3.0), -4.5);

    const plungeHalfW = Math.max(3.2, Math.min(5.2, dInnerHalfW * 0.24)) * (0.45 + 0.55 * wScaleFactor);

    // Inner edge of falling stream peels directly off the very outer edge of rimLip (never behind the rim!)
    const spoutNear = {
      x: rimLip.x - dir * 0.3,
      y: rimLip.y + 0.4
    };
    // Outer edge of stream stays full-bodied right over rimLip cleanly extending the horizontal meniscus
    const mouthThick = Math.max(3.4, 4.8 * Math.max(0.5, wScaleFactor));
    const spoutFar = {
      x: rimLip.x - dir * (1.6 * Math.max(0.45, wScaleFactor)),
      y: Math.min(rimLip.y - mouthThick, bodyCorner.y + 0.4)
    };

    const targetNear = { x: dCenterX - dir * plungeHalfW, y: surfaceY + 3 };
    const targetFar = { x: dCenterX + dir * plungeHalfW, y: surfaceY + 3 };

    const dropH = Math.max(30, surfaceY - rimLip.y);
    const wobble = Math.sin(now * 0.018) * 1.0;

    // Gravity-curved Bézier walls falling straight off the outer rim lip edge into destination center
    const nearP1 = { x: rimLip.x + dir * 1.6, y: rimLip.y + dropH * 0.24 };
    const nearP2 = { x: targetNear.x + wobble * 0.5, y: rimLip.y + dropH * 0.64 };

    const farP1 = {
      x: rimLip.x + dir * (plungeHalfW * 1.55 + 2.2),
      y: spoutFar.y + 1.4
    };
    const farP2 = { x: targetFar.x + wobble, y: rimLip.y + dropH * 0.36 };

    const nearSeg = this._splitBezier(spoutNear, nearP1, nearP2, targetNear, cutoffT, emergeT);
    const farSeg = this._splitBezier(spoutFar, farP1, farP2, targetFar, cutoffT, emergeT);

    // 1. Draw Tapered 3D Glowing Pour Stream Ribbon + Mouth-Throat Collar Bridge (0 shadowBlur for 60fps mobile)
    ctx.save();

    const minStreamX = Math.min(bodyCorner.x - dir * 7, nearSeg.p0.x, nearSeg.p3.x, farSeg.p0.x, farSeg.p3.x);
    const maxStreamX = Math.max(bodyCorner.x - dir * 7, nearSeg.p0.x, nearSeg.p3.x, farSeg.p0.x, farSeg.p3.x);
    const streamGrad = ctx.createLinearGradient(minStreamX, 0, maxStreamX, 0);
    if (isPouringRight) {
      streamGrad.addColorStop(0, colorData.bottomColor || colorData.streamColor);
      streamGrad.addColorStop(0.28, colorData.streamColor || colorData.midColor);
      streamGrad.addColorStop(0.62, colorData.topColor);
      streamGrad.addColorStop(1, colorData.midColor || colorData.streamColor);
    } else {
      streamGrad.addColorStop(0, colorData.midColor || colorData.streamColor);
      streamGrad.addColorStop(0.38, colorData.topColor);
      streamGrad.addColorStop(0.72, colorData.streamColor || colorData.midColor);
      streamGrad.addColorStop(1, colorData.bottomColor || colorData.streamColor);
    }

    // Seamless throat bridge filling the mouth collar between sBody top liquid and outer rimLip
    if (cutoffT < 0.35) {
      const bridgeAlpha = 1 - Math.min(1, cutoffT / 0.35);
      const bodyMeniscusIn = {
        x: bodyCorner.x - dir * (6.5 * Math.max(0.45, wScaleFactor)),
        y: bodyCorner.y + 0.6
      };
      const wallStep = 5.0 * Math.max(0.45, wScaleFactor);
      const bodyWallIn = {
        x: bodyCorner.x - dir * wallStep * Math.sin(absTheta),
        y: bodyCorner.y + wallStep * Math.cos(absTheta) + 1.5
      };

      ctx.save();
      ctx.globalAlpha = bridgeAlpha;
      ctx.beginPath();
      ctx.moveTo(bodyMeniscusIn.x, bodyMeniscusIn.y);
      ctx.quadraticCurveTo((bodyMeniscusIn.x + spoutFar.x) * 0.5, Math.min(bodyMeniscusIn.y, spoutFar.y), spoutFar.x, spoutFar.y);
      ctx.lineTo(spoutNear.x, spoutNear.y);
      ctx.quadraticCurveTo((rimLip.x + bodyCorner.x) * 0.5, (rimLip.y + bodyCorner.y) * 0.5 + 1.0, bodyWallIn.x, bodyWallIn.y);
      ctx.closePath();
      ctx.fillStyle = streamGrad;
      ctx.fill();

      // Meniscus highlight seamlessly linking sBody water surface out onto the rim spout
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bodyMeniscusIn.x, bodyMeniscusIn.y);
      ctx.quadraticCurveTo((bodyMeniscusIn.x + spoutFar.x) * 0.5, Math.min(bodyMeniscusIn.y, spoutFar.y), spoutFar.x, spoutFar.y + 0.3);
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.moveTo(nearSeg.p0.x, nearSeg.p0.y);
    ctx.bezierCurveTo(nearSeg.p1.x, nearSeg.p1.y, nearSeg.p2.x, nearSeg.p2.y, nearSeg.p3.x, nearSeg.p3.y);
    const midHeadX = (nearSeg.p3.x + farSeg.p3.x) / 2;
    const midHeadY = Math.max(nearSeg.p3.y, farSeg.p3.y) + 4;
    ctx.quadraticCurveTo(midHeadX, midHeadY, farSeg.p3.x, farSeg.p3.y);
    ctx.bezierCurveTo(farSeg.p2.x, farSeg.p2.y, farSeg.p1.x, farSeg.p1.y, farSeg.p0.x, farSeg.p0.y);
    ctx.lineTo(nearSeg.p0.x, nearSeg.p0.y);
    ctx.closePath();

    // Soft fast glow stroke around stream without expensive GPU shadowBlur
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = colorData.glow;
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = streamGrad;
    ctx.fill();

    // Subtle soft translucent glossy caustic sheen rushing down inside the liquid column
    ctx.clip();
    const cP0 = { x: nearSeg.p0.x * 0.42 + farSeg.p0.x * 0.58, y: nearSeg.p0.y * 0.42 + farSeg.p0.y * 0.58 };
    const cP1 = { x: nearSeg.p1.x * 0.42 + farSeg.p1.x * 0.58, y: nearSeg.p1.y * 0.42 + farSeg.p1.y * 0.58 };
    const cP2 = { x: nearSeg.p2.x * 0.42 + farSeg.p2.x * 0.58, y: nearSeg.p2.y * 0.42 + farSeg.p2.y * 0.58 };
    const cP3 = { x: nearSeg.p3.x * 0.42 + farSeg.p3.x * 0.58, y: nearSeg.p3.y * 0.42 + farSeg.p3.y * 0.58 };

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = Math.max(1.5, plungeHalfW * 0.44);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cP0.x, cP0.y);
    ctx.bezierCurveTo(cP1.x, cP1.y, cP2.x, cP2.y, cP3.x, cP3.y);
    ctx.stroke();

    // Continuous glowing meniscus highlight curving over the spout arch from spoutFar
    const archGrad = ctx.createLinearGradient(0, farSeg.p0.y, 0, farSeg.p0.y + dropH * 0.55);
    archGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    archGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.45)');
    archGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = archGrad;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(farSeg.p0.x, farSeg.p0.y + 0.3);
    ctx.bezierCurveTo(farSeg.p1.x, farSeg.p1.y, farSeg.p2.x, farSeg.p2.y, farSeg.p3.x, farSeg.p3.y);
    ctx.stroke();
    ctx.restore();

    // 2. Draw Authentic Pic-2 Translucent Frothy Crown Splash, Glassy Droplets & Plunge Bubbles
    if (splashAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = splashAlpha;

      // Clip cleanly inside destination flask glass walls
      const tubeTopY = Math.max(0, dMouthTopY + 6);
      const tubeH = Math.max(40, dBottomY - tubeTopY);
      ctx.beginPath();
      ctx.rect(dCenterX - dInnerHalfW + 1, tubeTopY, (dInnerHalfW - 1) * 2, tubeH);
      ctx.clip();

      // a) Rising underwater plunge micro-bubbles swirling inside receiving layer
      for (let b = 0; b < 9; b++) {
        const phase = ((now * 0.0026 + b * 0.13) % 1);
        const bx = dCenterX + Math.sin(b * 2.1 + now * 0.005) * (dInnerHalfW * 0.62);
        const by = surfaceY + 24 * (1 - phase) + 3;
        if (by < dBottomY - 4) {
          const br = 1.0 + (1 - phase) * 1.3;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      // b) Luminous 3D elliptical impact meniscus on surface (fast layered glow, 0 shadowBlur)
      const pulse = 0.92 + Math.sin(now * 0.024) * 0.1;
      ctx.save();
      ctx.globalAlpha = splashAlpha * 0.38;
      ctx.beginPath();
      ctx.ellipse(dCenterX, surfaceY, dInnerHalfW * 0.96, 5.4 * pulse, 0, 0, Math.PI * 2);
      ctx.fillStyle = colorData.glow;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.ellipse(dCenterX, surfaceY, dInnerHalfW * 0.88, 3.8 * pulse, 0, 0, Math.PI * 2);
      ctx.fillStyle = colorData.topColor;
      ctx.fill();

      // c) Soft multi-lobed frothy water splash swell (rounded organic wave, no pointy horns)
      const wScale = dInnerHalfW;
      const swellH = 5.5 + Math.sin(now * 0.022) * 2.0;
      const swellGrad = ctx.createLinearGradient(0, surfaceY - swellH - 3, 0, surfaceY + 4);
      swellGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      swellGrad.addColorStop(0.55, colorData.topColor);
      swellGrad.addColorStop(1, colorData.streamColor || colorData.topColor);

      ctx.save();
      ctx.globalAlpha = splashAlpha * 0.82;
      ctx.beginPath();
      ctx.moveTo(dCenterX - wScale * 0.92, surfaceY + 2);
      ctx.bezierCurveTo(
        dCenterX - wScale * 0.88, surfaceY - swellH * 1.05,
        dCenterX - wScale * 0.56, surfaceY - swellH * 0.95,
        dCenterX - wScale * 0.40, surfaceY - swellH * 0.35
      );
      ctx.quadraticCurveTo(dCenterX - wScale * 0.25, surfaceY - swellH * 0.78, dCenterX - plungeHalfW * 0.9, surfaceY + 1);
      ctx.quadraticCurveTo(dCenterX, surfaceY + 3, dCenterX + plungeHalfW * 0.9, surfaceY + 1);
      ctx.quadraticCurveTo(dCenterX + wScale * 0.25, surfaceY - swellH * 0.78, dCenterX + wScale * 0.40, surfaceY - swellH * 0.35);
      ctx.bezierCurveTo(
        dCenterX + wScale * 0.56, surfaceY - swellH * 0.95,
        dCenterX + wScale * 0.88, surfaceY - swellH * 1.05,
        dCenterX + wScale * 0.92, surfaceY + 2
      );
      ctx.closePath();
      ctx.fillStyle = swellGrad;
      ctx.fill();

      // Delicate bright frothy rim outline on splash swell
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // d) Spherical glassy micro-droplets arcing above splash
      for (let d = 0; d < 7; d++) {
        const dt = ((now * 0.0022 + d * 0.16) % 1);
        const side = d % 2 === 0 ? -1 : 1;
        const spread = (0.30 + (d % 3) * 0.23) * wScale * side;
        const dx = dCenterX + spread * (0.55 + dt * 0.45);
        const jumpH = (10 + (d % 3) * 5) * (4 * dt * (1 - dt));
        const dy = surfaceY - 4 - jumpH;
        const dr = 1.2 + (1 - dt) * 1.0;

        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fillStyle = colorData.topColor;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dx - dr * 0.28, dy - dr * 0.28, dr * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fill();
      }

      ctx.restore();
    }
  }

  async animateTactilePour(sourceIdx, destIdx, colorData, transferCount, prevDestCount) {
    const sEl = this.hud.bottlesContainer.querySelector(`.glass-milk-bottle[data-index="${sourceIdx}"]`);
    const dEl = this.hud.bottlesContainer.querySelector(`.glass-milk-bottle[data-index="${destIdx}"]`);

    if (!sEl || !dEl) return;

    // Measure live vertical lift (even if mid-transition or dynamically scaled) then read true rest rect
    let startOffsetY = 0;
    const prevTrans = sEl.style.transition;
    const computedTf = window.getComputedStyle(sEl).transform;
    if (computedTf && computedTf !== 'none') {
      const mat = new DOMMatrix(computedTf);
      startOffsetY = mat.m42 || 0;
    }
    sEl.style.transition = 'none';
    sEl.classList.remove('selected');
    sEl.style.transform = 'none';
    void sEl.offsetWidth;

    const sRect = sEl.getBoundingClientRect();
    const dRect = dEl.getBoundingClientRect();
    const isPouringRight = dRect.left >= sRect.left;

    const arenaEl = document.querySelector('.game-arena');
    const arenaRect = arenaEl ? arenaEl.getBoundingClientRect() : this.hud.bottlesContainer.getBoundingClientRect();

    // True rest pivot position of sEl (measured at transform: none so 0 offset error ever)
    const restTop = sRect.top;
    const pivotRestScreenX = sRect.left + sRect.width / 2;
    const pivotRestScreenY = restTop + 8;

    // Restore visual lift immediately before stepTilt starts (zero jump)
    if (Math.abs(startOffsetY) > 0.1) {
      sEl.style.transform = `translate3d(0px, ${startOffsetY}px, 0)`;
      void sEl.offsetWidth;
    }
    sEl.style.transition = prevTrans;

    const dCenterX = (dRect.left - arenaRect.left) + (dRect.width / 2);
    const dMouthTopY = dRect.top - arenaRect.top;
    const dBottomY = dRect.bottom - arenaRect.top;
    const dInnerHalfW = Math.max(8, (dRect.width - 4) / 2);

    const sBody = sEl.querySelector('.bottle-body-section');
    const dBody = dEl.querySelector('.bottle-body-section');
    const sBodyW = (sBody && sBody.clientWidth > 0) ? sBody.clientWidth : (sRect.width - 4);
    const sBodyH = (sBody && sBody.clientHeight > 0) ? sBody.clientHeight : (sRect.height - 10);

    const sourceColors = [...this.tubes[sourceIdx]];
    const sourceTotalLayers = sourceColors.length;
    const baseCount = Math.max(0, sourceTotalLayers - transferCount);
    const sourceCapacity = this.getTubeCapacity(sourceIdx);
    const isGiantSource = this.isGiantTube(sourceIdx);
    const sourceLayerPct = isGiantSource ? 8.15 : 23.5;

    const destCapacity = this.getTubeCapacity(destIdx);
    const bodyHeight = dRect.height - 24;
    const layerHeightPx = bodyHeight / destCapacity;
    const destPct = destCapacity > 4 ? 8.15 : 23.5;

    // Helper: compute physically realistic tilt angle for remaining liquid units
    const self = this;
    function getPourAngleDeg(remainingUnits) {
      const drainedTotal = Math.max(0, sourceTotalLayers - remainingUnits);
      const pourProgress = drainedTotal / Math.max(1, transferCount);
      const emptyRatio = Math.max(0, Math.min(1, (sourceCapacity - remainingUnits) / sourceCapacity));
      const unitH = sBodyH * (isGiantSource ? 0.0815 : 0.235);
      const yUprightSurface = sBodyH - remainingUnits * unitH;
      const physNeededDeg = (Math.atan(Math.max(0, yUprightSurface - 4) / Math.max(18, sBodyW)) * 180) / Math.PI;
      return Math.min(86.5, Math.max(50 + emptyRatio * 34 + pourProgress * 10, physNeededDeg + 4));
    }

    // Anchor the pouring rim lip cleanly above destination mouth center
    const dir = isPouringRight ? 1 : -1;
    const desiredLipArenaX = dCenterX - dir * Math.min(12, dInnerHalfW * 0.55);
    const desiredLipArenaY = dMouthTopY - 24;

    function getPivotTransformForAngle(angleDeg) {
      const theta = (dir * angleDeg * Math.PI) / 180;
      const lipLocalX = dir * sRect.width * 0.43;
      const lipLocalY = 2;
      const lipOffsetX = lipLocalX * Math.cos(theta) - lipLocalY * Math.sin(theta);
      const lipOffsetY = lipLocalX * Math.sin(theta) + lipLocalY * Math.cos(theta);

      const targetPivotScreenX = arenaRect.left + desiredLipArenaX - lipOffsetX;
      const targetPivotScreenY = arenaRect.top + desiredLipArenaY - lipOffsetY;
      return {
        theta,
        deltaX: targetPivotScreenX - pivotRestScreenX,
        deltaY: targetPivotScreenY - pivotRestScreenY,
        pivotArenaX: desiredLipArenaX - lipOffsetX,
        pivotArenaY: desiredLipArenaY - lipOffsetY
      };
    }

    // Initialize interior tilted fluid canvas on sBody (zero flicker)
    const fluidCanvasState = this._createSourceFluidCanvas(sBody);
    const origSourceLayers = sBody ? Array.from(sBody.querySelectorAll('.liquid-layer')) : [];
    const fxState = this._setupArenaPourCanvas();

    const initialAngleDeg = getPourAngleDeg(sourceTotalLayers);
    const initialXf = getPivotTransformForAngle(initialAngleDeg);

    if (fluidCanvasState) {
      this._drawSourceFluidFrame(fluidCanvasState, {
        sourceColors,
        baseCount,
        transferCount,
        pourColorData: colorData,
        currentTotalUnits: sourceTotalLayers,
        angleDeg: dir * initialAngleDeg,
        tiltFactor: 0,
        isPouringRight,
        isGiant: isGiantSource,
        isPouringActive: false,
        tailRecede: 0,
        now: performance.now()
      });
      origSourceLayers.forEach(l => { l.style.visibility = 'hidden'; });
    }

    sEl.style.transformOrigin = '50% 8px';
    sEl.style.transition = 'none';
    sEl.style.zIndex = '60';

    // 1. Smoothly lift and tilt source bottle into pouring fulcrum with horizontal fluid surge
    await new Promise(resolve => {
      const tiltDur = 260;
      const tStart = performance.now();
      function stepTilt(now) {
        const t = Math.min(1, (now - tStart) / tiltDur);
        const ease = t * t * (3 - 2 * t);
        const curDeg = initialAngleDeg * ease;
        const curX = initialXf.deltaX * ease;
        const curY = startOffsetY * (1 - ease) + initialXf.deltaY * ease;

        sEl.style.transform = `translate3d(${curX}px, ${curY}px, 0) rotate(${dir * curDeg}deg)`;

        if (fluidCanvasState) {
          self._drawSourceFluidFrame(fluidCanvasState, {
            sourceColors,
            baseCount,
            transferCount,
            pourColorData: colorData,
            currentTotalUnits: sourceTotalLayers,
            angleDeg: dir * curDeg,
            tiltFactor: ease,
            isPouringRight,
            isGiant: isGiantSource,
            isPouringActive: ease > 0.72,
            tailRecede: 0,
            now
          });
        }

        if (t < 1) requestAnimationFrame(stepTilt);
        else resolve();
      }
      requestAnimationFrame(stepTilt);
    });

    const initialSurfaceY = (dRect.bottom - 12 - (prevDestCount * layerHeightPx)) - arenaRect.top;

    const sRim = sEl.querySelector('.tube-glass-rim');
    const sRimW = (sRim && sRim.offsetWidth > 0) ? sRim.offsetWidth : (sRect.width + 10);
    // Pre-compute exact local offsets relative to transformOrigin (50% 8px) ONCE to eliminate per-frame layout thrashing
    const sBodyLocalTop = (sBody && sBody.offsetTop >= 0) ? (sBody.offsetTop - 8) : -1;
    const sRimLocalCy = (sRim && sRim.offsetHeight > 0) ? (sRim.offsetTop + sRim.offsetHeight * 0.5 - 8) : -3;

    function getLiveLipArena(thetaRad, pivotX, pivotY) {
      const cosT = Math.cos(thetaRad);
      const sinT = Math.sin(thetaRad);
      // Outer corner of sBody mouth rim in rotated arena space
      const bLx = dir * (sBodyW * 0.5 - 0.5);
      const bLy = sBodyLocalTop;
      const liveLipX = pivotX + bLx * cosT - bLy * sinT;
      const liveLipY = pivotY + bLx * sinT + bLy * cosT;

      // Outer edge of flared .tube-glass-rim lip in rotated arena space
      const rLx = dir * (sRimW * 0.5 - 2.0);
      const rLy = sRimLocalCy - 1.2;
      const liveRimLipX = pivotX + rLx * cosT - rLy * sinT;
      const liveRimLipY = pivotY + rLx * sinT + rLy * cosT;
      return { liveLipX, liveLipY, liveRimLipX, liveRimLipY };
    }

    // 2. Stream Emergence Phase (95ms): Fluid stream arcs over glass lip and hits surface
    await new Promise(resolve => {
      const emergeDur = 95;
      const tStart = performance.now();
      function emergeFrame(now) {
        const rawT = Math.min(1, (now - tStart) / emergeDur);
        const headT = 1 - Math.pow(1 - rawT, 2);

        if (fluidCanvasState) {
          self._drawSourceFluidFrame(fluidCanvasState, {
            sourceColors,
            baseCount,
            transferCount,
            pourColorData: colorData,
            currentTotalUnits: sourceTotalLayers,
            angleDeg: dir * initialAngleDeg,
            tiltFactor: 1,
            isPouringRight,
            isGiant: isGiantSource,
            isPouringActive: true,
            tailRecede: 0,
            now
          });
        }
        if (fxState) {
          const liveLip = getLiveLipArena(initialXf.theta, initialXf.pivotArenaX, initialXf.pivotArenaY);
          self._drawArenaPourFrame(fxState, {
            pivotArenaX: initialXf.pivotArenaX,
            pivotArenaY: initialXf.pivotArenaY,
            liveLipX: liveLip.liveLipX,
            liveLipY: liveLip.liveLipY,
            liveRimLipX: liveLip.liveRimLipX,
            liveRimLipY: liveLip.liveRimLipY,
            theta: initialXf.theta,
            sWidth: sRect.width,
            isPouringRight,
            dCenterX,
            dInnerHalfW,
            dMouthTopY,
            dBottomY,
            surfaceY: initialSurfaceY,
            colorData,
            emergeT: Math.max(0.06, headT),
            cutoffT: 0,
            splashAlpha: 0,
            now
          });
        }

        if (rawT < 1) requestAnimationFrame(emergeFrame);
        else resolve();
      }
      requestAnimationFrame(emergeFrame);
    });

    const fillRatio = (prevDestCount + transferCount) / destCapacity;
    soundEngine.playPour(fillRatio, 0.5 + transferCount * 0.15);
    hapticsEngine.pour();

    let finalSurfaceY = initialSurfaceY;
    let lastXf = initialXf;
    let lastAngleDeg = initialAngleDeg;

    // 3. Synchronized Liquid Transfer Phase per Unit
    for (let k = 0; k < transferCount; k++) {
      const startFillCount = prevDestCount + k;
      const endFillCount = prevDestCount + k + 1;
      const startSurfaceY = (dRect.bottom - 12 - (startFillCount * layerHeightPx)) - arenaRect.top;
      const endSurfaceY = (dRect.bottom - 12 - (endFillCount * layerHeightPx)) - arenaRect.top;
      finalSurfaceY = endSurfaceY;

      const sLayer = sBody ? sBody.querySelector('.liquid-layer:last-of-type') || sBody.lastElementChild : null;

      let dLayer = null;
      let dMeniscus = null;
      if (dBody) {
        dBody.querySelectorAll('.liquid-surface-meniscus').forEach(m => m.remove());
        dLayer = document.createElement('div');
        dLayer.className = 'liquid-layer';
        dLayer.style.background = colorData.gradient;
        dLayer.style.height = '0%';
        dLayer.style.transition = 'none';

        dMeniscus = document.createElement('div');
        dMeniscus.className = 'liquid-surface-meniscus rippling';
        dMeniscus.style.background = colorData.topColor;
        dLayer.appendChild(dMeniscus);

        dBody.appendChild(dLayer);
      }

      const unitDuration = 440;
      const startTime = performance.now();

      await new Promise(resolve => {
        function frame(now) {
          const rawT = Math.min(1, (now - startTime) / unitDuration);
          const progress = 0.5 - 0.5 * Math.cos(rawT * Math.PI);

          const currentRemaining = Math.max(baseCount, sourceTotalLayers - (k + progress));
          const currentAngleDeg = getPourAngleDeg(currentRemaining);
          const xf = getPivotTransformForAngle(currentAngleDeg);
          lastXf = xf;
          lastAngleDeg = currentAngleDeg;

          // 1. Dynamically lift bottle steeper while pivoting right at rim lip
          sEl.style.transform = `translate3d(${xf.deltaX}px, ${xf.deltaY}px, 0) rotate(${dir * currentAngleDeg}deg)`;

          // 2. Render world-horizontal liquid draining inside tilted flask
          const isFinalTail = k === transferCount - 1 && progress > 0.86;
          const tailRecede = isFinalTail ? (progress - 0.86) / 0.14 : 0;
          if (fluidCanvasState) {
            self._drawSourceFluidFrame(fluidCanvasState, {
              sourceColors,
              baseCount,
              transferCount,
              pourColorData: colorData,
              currentTotalUnits: currentRemaining,
              angleDeg: dir * currentAngleDeg,
              tiltFactor: 1,
              isPouringRight,
              isGiant: isGiantSource,
              isPouringActive: true,
              tailRecede,
              now
            });
          } else if (sLayer && sLayer.classList && sLayer.classList.contains('liquid-layer')) {
            sLayer.style.height = `${Math.max(0, (1 - progress) * sourceLayerPct)}%`;
          }

          // 3. Synchronized destination layer filling
          if (dLayer) {
            dLayer.style.height = `${(progress * destPct).toFixed(2)}%`;
          }

          // 4. Tapered stream + crown splash + plunge bubbles on arena canvas
          const currentSurfaceY = startSurfaceY + (endSurfaceY - startSurfaceY) * progress;
          if (fxState) {
            const liveLip = getLiveLipArena(xf.theta, xf.pivotArenaX, xf.pivotArenaY);
            self._drawArenaPourFrame(fxState, {
              pivotArenaX: xf.pivotArenaX,
              pivotArenaY: xf.pivotArenaY,
              liveLipX: liveLip.liveLipX,
              liveLipY: liveLip.liveLipY,
              liveRimLipX: liveLip.liveRimLipX,
              liveRimLipY: liveLip.liveRimLipY,
              theta: xf.theta,
              sWidth: sRect.width,
              isPouringRight,
              dCenterX,
              dInnerHalfW,
              dMouthTopY,
              dBottomY,
              surfaceY: currentSurfaceY,
              colorData,
              emergeT: 1,
              cutoffT: 0,
              splashAlpha: 1,
              widthScale: 1 - tailRecede * 0.42,
              now
            });
          }

          if (rawT < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });

      if (sLayer && sLayer.classList && sLayer.classList.contains('liquid-layer') && sLayer.parentNode) {
        sLayer.remove();
      }
      if (dLayer) {
        dLayer.style.height = `${destPct}%`;
      }
      if (dMeniscus) {
        dMeniscus.classList.remove('rippling');
      }
    }

    // 4. Stream Cutoff Phase (85ms): Tail cleanly leaves rim lip and plunges into destination
    await new Promise(resolve => {
      const cutoffDur = 85;
      const tStart = performance.now();
      function cutoffFrame(now) {
        const rawT = Math.min(1, (now - tStart) / cutoffDur);
        const tailT = rawT * rawT;

        if (fluidCanvasState) {
          self._drawSourceFluidFrame(fluidCanvasState, {
            sourceColors,
            baseCount,
            transferCount,
            pourColorData: colorData,
            currentTotalUnits: baseCount,
            angleDeg: dir * lastAngleDeg,
            tiltFactor: 1,
            isPouringRight,
            isGiant: isGiantSource,
            isPouringActive: false,
            tailRecede: 1,
            now
          });
        }
        if (fxState) {
          const liveLip = getLiveLipArena(lastXf.theta, lastXf.pivotArenaX, lastXf.pivotArenaY);
          self._drawArenaPourFrame(fxState, {
            pivotArenaX: lastXf.pivotArenaX,
            pivotArenaY: lastXf.pivotArenaY,
            liveLipX: liveLip.liveLipX,
            liveLipY: liveLip.liveLipY,
            liveRimLipX: liveLip.liveRimLipX,
            liveRimLipY: liveLip.liveRimLipY,
            theta: lastXf.theta,
            sWidth: sRect.width,
            isPouringRight,
            dCenterX,
            dInnerHalfW,
            dMouthTopY,
            dBottomY,
            surfaceY: finalSurfaceY,
            colorData,
            emergeT: 1,
            cutoffT: tailT,
            splashAlpha: 1 - rawT,
            widthScale: 0.58 * (1 - rawT * 0.35),
            now
          });
        }

        if (rawT < 1) requestAnimationFrame(cutoffFrame);
        else resolve();
      }
      requestAnimationFrame(cutoffFrame);
    });

    if (fxState && fxState.ctx) {
      fxState.ctx.clearRect(0, 0, fxState.W, fxState.H);
    }

    // 5. Return source bottle upright cleanly while remaining fluid settles flat
    sEl.style.zIndex = '1';
    await new Promise(resolve => {
      const retDur = 280;
      const tStart = performance.now();
      function retFrame(now) {
        const t = Math.min(1, (now - tStart) / retDur);
        const ease = t * t * (3 - 2 * t);
        const inv = 1 - ease;
        const curDeg = dir * lastAngleDeg * inv;
        const curX = lastXf.deltaX * inv;
        const curY = lastXf.deltaY * inv;

        sEl.style.transform = `translate3d(${curX}px, ${curY}px, 0) rotate(${curDeg}deg)`;

        if (fluidCanvasState) {
          self._drawSourceFluidFrame(fluidCanvasState, {
            sourceColors,
            baseCount,
            transferCount,
            pourColorData: colorData,
            currentTotalUnits: baseCount,
            angleDeg: curDeg,
            tiltFactor: inv,
            isPouringRight,
            isGiant: isGiantSource,
            isPouringActive: false,
            tailRecede: 0,
            now
          });
        }

        if (t < 1) requestAnimationFrame(retFrame);
        else resolve();
      }
      requestAnimationFrame(retFrame);
    });

    if (fluidCanvasState && fluidCanvasState.canvas && fluidCanvasState.canvas.parentNode) {
      fluidCanvasState.canvas.remove();
    }
    origSourceLayers.forEach(l => {
      if (l && l.style) l.style.visibility = '';
    });

    sEl.style.transition = '';
    sEl.style.transform = '';
    sEl.style.transformOrigin = '';
    sEl.style.zIndex = '';
  }

  async animateBottleCapSeal(bottleIdx, colorData) {
    const bottleEl = this.hud.bottlesContainer.querySelector(`.glass-milk-bottle[data-index="${bottleIdx}"]`);
    if (!bottleEl) return;

    soundEngine.playCorkPop();
    soundEngine.playTubeComplete();
    hapticsEngine.success();

    bottleEl.classList.add('completed');
    bottleEl.classList.add('just-completed');

    // Remove open rim if present
    const openRim = bottleEl.querySelector('.tube-glass-rim');
    if (openRim) openRim.remove();

    let capAssembly = bottleEl.querySelector('.tube-cap-assembly');
    if (!capAssembly) {
      capAssembly = document.createElement('div');
      capAssembly.className = 'tube-cap-assembly anim-drop';

      const cork = document.createElement('div');
      cork.className = 'tube-cork-stopper';
      cork.style.background = `linear-gradient(180deg, ${colorData.topColor} 0%, ${colorData.capColor} 55%, ${colorData.capDark || '#2c1810'} 100%)`;
      cork.style.boxShadow = `0 0 16px ${colorData.glow}, inset 0 2px 3px rgba(255, 255, 255, 0.75)`;

      const goldCollar = document.createElement('div');
      goldCollar.className = 'tube-gold-collar';

      capAssembly.appendChild(cork);
      capAssembly.appendChild(goldCollar);
      bottleEl.insertBefore(capAssembly, bottleEl.firstChild);

      bottleEl.appendChild(this._createCompletedAuraElement(true));
    } else {
      capAssembly.classList.remove('anim-drop');
      void capAssembly.offsetWidth;
      capAssembly.classList.add('anim-drop');
    }

    await new Promise(r => setTimeout(r, 520));
    bottleEl.classList.remove('just-completed');
  }

  isTubeComplete(tube, tubeIndex) {
    if (!tube) return false;
    let capacity = 4;
    if (typeof tubeIndex === 'number') {
      capacity = this.getTubeCapacity(tubeIndex);
    } else if (this.tubes) {
      const idx = this.tubes.indexOf(tube);
      if (idx !== -1) capacity = this.getTubeCapacity(idx);
    }
    if (tube.length !== capacity) return false;
    const first = tube[0];
    return tube.every(c => c === first);
  }

  checkWinCondition() {
    for (let i = 0; i < this.tubes.length; i++) {
      const tube = this.tubes[i];
      if (tube.length === 0) continue;
      if (!this.isTubeComplete(tube, i)) return false;
    }
    return true;
  }

  // ================= 4. Level Complete Success Modal =================
  async handleLevelComplete() {
    if (this._winHandledForSession || !this.checkWinCondition()) return;
    this._winHandledForSession = true;

    this.isBusy = true;
    hapticsEngine.success();

    this.hasClaimed2X = false;
    this.baseRewardCoins = 25;

    // Add base 25 coins to player account
    storageManager.addCoins(this.baseRewardCoins);
    storageManager.setStars(this.currentLevel, 3);
    storageManager.unlockNextLevel(this.currentLevel, this._levelSessionToken);
    if (notificationsManager) {
      notificationsManager.rescheduleNotifications();
    }

    // Update Modal Texts
    const title = document.getElementById('win-modal-title');
    if (title) title.textContent = `Level ${this.currentLevel} Completed!`;

    const rewardText = document.getElementById('win-reward-text');
    if (rewardText) rewardText.textContent = `+${this.baseRewardCoins} Coins`;

    // Reset 2X Watch Ad button with clean initial markup
    const adBtn = document.getElementById('btn-win-double-ad');
    if (adBtn) {
      adBtn.disabled = false;
      adBtn.classList.remove('claimed', 'claiming');
      adBtn.style.background = '';
      adBtn.style.borderColor = '';
      adBtn.innerHTML = `
        <div class="ad-btn-icon-wrap">
          <svg viewBox="0 0 24 24" class="ad-play-svg">
            <circle cx="12" cy="12" r="11" fill="#22c55e" opacity="0.95"/>
            <polygon points="9.5,7 17.5,12 9.5,17" fill="#ffffff"/>
          </svg>
        </div>
        <div class="ad-btn-text-wrap">
          <span class="ad-action-title">Watch Ad — 2X Coins</span>
          <span class="ad-action-sub">Double Your Level Reward</span>
        </div>
        <span class="ad-badge-shine">2X</span>
      `;
    }

    // 1. Launch visible full-screen fireworks ("patakhy") celebration over the completed board first
    this.launchFireworksBarrage();

    const coinDelay = setTimeout(() => {
      this.updateCoinsDisplay();
      soundEngine.playCoin();
      this.animateCoinPop();
    }, 850);
    this.fireworkTimers.push(coinDelay);

    // 2. Open the Congratulations card after full-screen patakhy showcase while finale bursts frame the card
    const modalDelay = setTimeout(() => {
      soundEngine.playWin();
      this.openModal(this.modals.win);
      this.isBusy = false;
    }, 2200);
    this.fireworkTimers.push(modalDelay);
  }

  claimDoubleCoinsReward() {
    if (this.hasClaimed2X) return;

    soundEngine.playTap();
    hapticsEngine.tap();

    const adBtn = document.getElementById('btn-win-double-ad');
    if (adBtn) {
      adBtn.disabled = true;
      adBtn.classList.add('claiming');
      adBtn.innerHTML = `
        <div class="ad-btn-icon-wrap">
          <span style="font-size: 1.15rem; color: #ffd700;">⏳</span>
        </div>
        <div class="ad-btn-text-wrap">
          <span class="ad-action-title">Playing Ad...</span>
          <span class="ad-action-sub">Claiming 2X Reward</span>
        </div>
      `;
    }

    const onReward = () => {
      this.hasClaimed2X = true;

      // Add extra 25 coins (doubling base reward from 25 to 50 total level reward)
      storageManager.addCoins(this.baseRewardCoins);
      this.updateCoinsDisplay();
      soundEngine.playCoin();
      hapticsEngine.success();
      this.animateCoinPop();

      const rewardText = document.getElementById('win-reward-text');
      if (rewardText) {
        rewardText.textContent = `+${this.baseRewardCoins * 2} Coins (2X!)`;
        rewardText.classList.add('pulse-gain');
        setTimeout(() => rewardText.classList.remove('pulse-gain'), 800);
      }

      if (adBtn) {
        adBtn.classList.remove('claiming');
        adBtn.classList.add('claimed');
        adBtn.disabled = true;
        adBtn.style.background = 'rgba(34, 197, 94, 0.22)';
        adBtn.style.borderColor = '#22c55e';
        adBtn.innerHTML = `
          <div class="ad-btn-icon-wrap">
            <span style="font-size: 1.25rem; color: #4ade80;">✓</span>
          </div>
          <div class="ad-btn-text-wrap">
            <span class="ad-action-title" style="color: #4ade80;">2X Claimed ✓</span>
            <span class="ad-action-sub">Coins Doubled</span>
          </div>
        `;
      }
    };

    if (!adManager) {
      return;
    }

    adManager.showRewardedAd(
      onReward,
      (err) => {
        if (adBtn) {
          adBtn.disabled = false;
          adBtn.classList.remove('claiming');
          adBtn.innerHTML = `
            <div class="ad-btn-icon-wrap">
              <svg viewBox="0 0 24 24" class="ad-play-svg">
                <circle cx="12" cy="12" r="11" fill="#22c55e" opacity="0.95"/>
                <polygon points="9.5,7 17.5,12 9.5,17" fill="#ffffff"/>
              </svg>
            </div>
            <div class="ad-btn-text-wrap">
              <span class="ad-action-title">Watch Ad — 2X Coins</span>
              <span class="ad-action-sub">Double Your Level Reward</span>
            </div>
            <span class="ad-badge-shine">2X</span>
          `;
        }
      }
    );
  }

  // ================= 5. Deadlock Detection =================
  checkDeadlock() {
    const hasLegal = this._findBestLegalMove() !== null;
    if (!hasLegal && !this.checkWinCondition()) {
      soundEngine.playError();
      hapticsEngine.error();
      setTimeout(() => {
        this.openModal(this.modals.stuck);
      }, 420);
    }
  }

  _findBestLegalMove() {
    for (let s = 0; s < this.tubes.length; s++) {
      const source = this.tubes[s];
      if (source.length === 0 || this.isTubeComplete(source, s)) continue;

      for (let d = 0; d < this.tubes.length; d++) {
        if (s === d) continue;
        const dest = this.tubes[d];
        const destCap = this.getTubeCapacity(d);
        if (dest.length >= destCap) continue;

        if (this.canPour(s, d)) {
          if (dest.length === 0) {
            const isPure = source.every(c => c === source[0]);
            if (isPure) continue;
          }
          return { source: s, target: d };
        }
      }
    }
    return null;
  }

  // ================= 6. Power-ups =================
  triggerHint() {
    if (this.isBusy) return;

    const move = this._findBestLegalMove();
    if (!move) {
      this.checkDeadlock();
      return;
    }

    const coins = storageManager.getCoins();
    const isAdMode = this.hintUsedWithCoins || (coins < 50);

    if (!isAdMode) {
      // First use in this level (via 50 Coins)
      const spent = storageManager.spendCoins(50);
      if (!spent) {
        soundEngine.playError();
        hapticsEngine.error();
        return;
      }
      this.hintUsedWithCoins = true;
      this.updateCoinsDisplay();
      this._executeHint(move);
    } else {
      // Subsequent use OR Insufficient coins: Watch Rewarded Ad
      if (!adManager) {
        return;
      }
      adManager.showRewardedAd(() => {
        this._executeHint(move);
      });
    }
  }

  _executeHint(move) {
    soundEngine.playTap();
    hapticsEngine.tap();

    const sEl = this.hud.bottlesContainer.querySelector(`.glass-milk-bottle[data-index="${move.source}"]`);
    const dEl = this.hud.bottlesContainer.querySelector(`.glass-milk-bottle[data-index="${move.target}"]`);

    if (sEl) sEl.classList.add('selected');
    if (dEl) dEl.classList.add('selected');

    setTimeout(() => this._clearHints(), 2800);
  }

  _clearHints() {
    const hinted = this.hud.bottlesContainer.querySelectorAll('.glass-milk-bottle.selected');
    hinted.forEach(el => el.classList.remove('selected'));
  }

  addExtraTube(isFree = false) {
    const isMaxReached = (this.extraTubesAddedCount >= this.maxExtraTubes) || (this.tubes.length >= 17);
    if (this.isBusy || isMaxReached) return;

    if (isFree) {
      this._executeAddTube();
      return;
    }

    const coins = storageManager.getCoins();
    const isAdMode = this.extraTubeUsedWithCoins || (coins < 100);

    if (!isAdMode) {
      // First use in this level (via 100 Coins)
      const spent = storageManager.spendCoins(100);
      if (!spent) {
        soundEngine.playError();
        hapticsEngine.error();
        return;
      }
      this.extraTubeUsedWithCoins = true;
      this.updateCoinsDisplay();
      this._executeAddTube();
    } else {
      // Subsequent use OR Insufficient coins: Watch Rewarded Ad
      if (!adManager) {
        return;
      }
      adManager.showRewardedAd(() => {
        this._executeAddTube();
      });
    }
  }

  _executeAddTube() {
    soundEngine.playTap();
    hapticsEngine.tap();

    this.tubes.push([]);
    if (this.tubeCapacities) {
      this.tubeCapacities.push(4);
    }
    this.extraTubesAddedCount = (this.extraTubesAddedCount || 0) + 1;
    this.extraTubeAdded = (this.extraTubesAddedCount >= this.maxExtraTubes) || (this.tubes.length >= 17);
    this.selectedTubeIndex = null;
    this._renderBottles();
    this._updateActionButtons();
    this._updatePowerUpButtonsState();
  }

  shakeBottle(index) {
    const b = this.hud.bottlesContainer.querySelector(`.glass-milk-bottle[data-index="${index}"]`);
    if (b) {
      b.classList.remove('shake');
      void b.offsetWidth;
      b.classList.add('shake');
      setTimeout(() => b.classList.remove('shake'), 400);
    }
  }

  _updateActionButtons() {
    if (this.hud.btnExtraTube) {
      const isMaxReached = (this.extraTubesAddedCount >= this.maxExtraTubes) || (this.tubes.length >= 17);
      this.hud.btnExtraTube.disabled = isMaxReached;
    }
  }

  isInGameSettingsOpen() {
    return !!(this.hud.ingameSettings && this.hud.ingameSettings.classList.contains('active'));
  }

  // ================= 7. In-Game Slide-Down Settings & Main Settings =================
  toggleInGameSettings() {
    if (this.hud.ingameSettings) {
      const isActive = this.hud.ingameSettings.classList.contains('active');
      if (isActive) this.closeInGameSettings();
      else this.openInGameSettings();
    }
  }

  openInGameSettings() {
    this._syncSettingsControls();
    if (this.hud.ingameSettings) {
      this.openModal(this.hud.ingameSettings);
    }
  }

  closeInGameSettings() {
    if (this.hud.ingameSettings) {
      this.closeModal(this.hud.ingameSettings);
    }
  }

  openMainSettingsModal() {
    this._syncSettingsControls();
    const nameInput = document.getElementById('input-player-name');
    if (nameInput) {
      nameInput.setAttribute('readonly', 'true');
      nameInput.classList.remove('editing');
      nameInput.value = storageManager.getPlayerName();
    }
    this.openModal(this.modals.mainSettings);
  }

  _saveSettingsFromForm() {
    const nameInput = document.getElementById('input-player-name');
    if (nameInput) storageManager.setPlayerName(nameInput.value);
  }

  _syncSettingsControls() {
    const isBgm = storageManager.isBgmEnabled();
    const isSfx = storageManager.isSfxEnabled();

    // In-game switches
    const inBgm = document.getElementById('switch-ingame-music');
    const inSfx = document.getElementById('switch-ingame-sound');
    if (inBgm) inBgm.checked = isBgm;
    if (inSfx) inSfx.checked = isSfx;

    // Main Settings switches
    const mainBgm = document.getElementById('switch-main-music');
    const mainSfx = document.getElementById('switch-main-sound');
    if (mainBgm) mainBgm.checked = isBgm;
    if (mainSfx) mainSfx.checked = isSfx;
  }

  showLegalModal(title, contentHtml) {
    const t = document.getElementById('legal-modal-title');
    const b = document.getElementById('legal-modal-body');
    if (t) t.textContent = title;
    if (b) b.innerHTML = contentHtml;
    this.openModal(this.modals.legal);
  }

  openModal(modal) {
    if (modal) {
      this._lastModalChangeAt = performance.now();
      modal.classList.add('active');
    }
  }

  closeModal(modal) {
    if (modal) {
      this._lastModalChangeAt = performance.now();
      modal.classList.remove('active');
    }
  }

  // ================= 8. Confetti Particles =================
  _initConfetti() {
    this.confettiCanvas = document.getElementById('confetti-canvas');
    if (this.confettiCanvas) {
      this.confettiCtx = this.confettiCanvas.getContext('2d');
      this._resizeCanvas();
      window.addEventListener('resize', () => this._resizeCanvas());
    }
  }

  _resizeCanvas() {
    if (!this.confettiCanvas) return;
    const container = document.getElementById('app-container');
    const w = Math.max(300, (container ? container.clientWidth : 0) || window.innerWidth || 390);
    const h = Math.max(400, (container ? container.clientHeight : 0) || window.innerHeight || 844);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.confettiLogicalW = w;
    this.confettiLogicalH = h;
    this.confettiCanvas.width = Math.round(w * dpr);
    this.confettiCanvas.height = Math.round(h * dpr);
    if (this.confettiCtx) {
      this.confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.confettiCtx.globalAlpha = 1;
      this.confettiCtx.globalCompositeOperation = 'source-over';
    }
  }

  // ================= 8. Multi-Stage Realistic Fireworks & Glowing Spark Trails =================
  launchFireworksBarrage() {
    if (!this.confettiCanvas || !this.confettiCtx) return;
    this.stopConfetti();
    this._resizeCanvas();
    this.confettiCanvas.style.display = 'block';
    this.confettiCanvas.style.visibility = 'visible';
    this.confettiCanvas.style.opacity = '1';
    this.confettiParticles = [];
    this.screenFlashAlpha = 0;

    if (soundEngine && typeof soundEngine.init === 'function') {
      soundEngine.init();
    }
    const sessionId = this._fireworkSessionId;

    const w = this.confettiLogicalW || this.confettiCanvas.width;
    const h = this.confettiLogicalH || this.confettiCanvas.height;

    const PALETTES = {
      gold:    ['#ffd700', '#fef08a', '#f59e0b', '#ffffff'],
      cyan:    ['#00f2fe', '#38bdf8', '#a5f3fc', '#ffffff'],
      magenta: ['#ff2a85', '#f43f5e', '#fb7185', '#ffffff'],
      emerald: ['#10b981', '#34d399', '#a7f3d0', '#ffffff']
    };

    const spawnBurst = (ox, oy, paletteKey, intensity = 1.0) => {
      const colorPalette = PALETTES[paletteKey] || PALETTES.gold;
      if (soundEngine && soundEngine.playFirecracker) {
        soundEngine.playFirecracker(intensity);
      }

      // Subtle screen luminosity flash + burst center flash
      this.screenFlashAlpha = Math.max(this.screenFlashAlpha, 0.14 * intensity);
      this.confettiParticles.push({
        type: 'flash',
        x: ox,
        y: oy,
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 1,
        color: colorPalette[0],
        size: 36 * intensity,
        life: 1.0,
        decay: 0.10
      });

      // Radial glowing spark trails curving under gravity with fading embers
      const count = Math.round(64 * intensity);
      for (let i = 0; i < count; i++) {
        const baseAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
        const speed = (Math.random() * 6.2 + 3.2) * intensity;
        this.confettiParticles.push({
          type: 'spark',
          x: ox,
          y: oy,
          vx: Math.cos(baseAngle) * speed,
          vy: Math.sin(baseAngle) * speed,
          trail: [{ x: ox, y: oy }],
          color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
          size: Math.random() * 2.4 + 1.8,
          gravity: 0.115,
          drag: 0.955,
          life: 1.0,
          decay: Math.random() * 0.011 + 0.010,
          flicker: Math.random() * Math.PI * 2
        });
      }

      // Inner secondary crackling golden embers
      const emberCount = Math.round(20 * intensity);
      for (let e = 0; e < emberCount; e++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 2.8 + 0.9) * intensity;
        this.confettiParticles.push({
          type: 'ember',
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: colorPalette[e % 2 === 0 ? 1 : 0],
          size: Math.random() * 1.8 + 1.2,
          gravity: 0.075,
          drag: 0.96,
          life: 1.0,
          decay: Math.random() * 0.012 + 0.011,
          flicker: Math.random() * Math.PI * 2
        });
      }
    };

    const launchRocket = (side, targetX, targetY, paletteKey, intensity = 1.0, riseDur = 340) => {
      const startX = side === 'left'
        ? w * (0.06 + Math.random() * 0.09)
        : w * (0.85 + Math.random() * 0.09);
      const startY = h - 4;

      if (soundEngine && soundEngine.playFireworkLaunch) {
        soundEngine.playFireworkLaunch(riseDur / 1000);
      }

      this.confettiParticles.push({
        type: 'rocket',
        startX,
        startY,
        targetX,
        targetY,
        ctrlX: (startX + targetX) * 0.5 + (side === 'left' ? -18 : 18),
        ctrlY: Math.min(startY, targetY) + (startY - targetY) * 0.35,
        x: startX,
        y: startY,
        trail: [{ x: startX, y: startY }],
        paletteKey,
        color: (PALETTES[paletteKey] || PALETTES.gold)[0],
        intensity,
        elapsed: 0,
        duration: riseDur
      });
    };

    // Celebratory fluttering confetti ribbons drifting down across the celebration sky
    const spawnConfettiRain = (count = 55) => {
      const confettiColors = ['#ffd700', '#38bdf8', '#f472b6', '#34d399', '#a78bfa', '#ffffff'];
      for (let i = 0; i < count; i++) {
        this.confettiParticles.push({
          type: 'ribbon',
          x: Math.random() * w,
          y: -14 - Math.random() * 65,
          vx: (Math.random() - 0.5) * 3.8,
          vy: Math.random() * 2.6 + 1.8,
          color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
          size: Math.random() * 6.5 + 4.5,
          rotation: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 11,
          gravity: 0.036,
          drag: 0.992,
          life: 1.0,
          decay: 0.0048
        });
      }
    };

    // Multi-stage barrage launching from bottom-left & bottom-right across completed level & framing card
    const schedule = [
      // Stage 1: Immediate twin sky patakhy salute
      { delay: 0,    side: 'left',  tx: w * 0.25, ty: h * 0.23, color: 'gold',    power: 1.08, rise: 320 },
      { delay: 140,  side: 'right', tx: w * 0.75, ty: h * 0.20, color: 'cyan',    power: 1.08, rise: 320 },
      // Stage 2: Rich multi-color open-sky bursts over the completed bottles
      { delay: 520,  side: 'left',  tx: w * 0.20, ty: h * 0.34, color: 'magenta', power: 0.98, rise: 300 },
      { delay: 740,  side: 'right', tx: w * 0.80, ty: h * 0.32, color: 'emerald', power: 0.98, rise: 300 },
      { delay: 1020, side: 'left',  tx: w * 0.50, ty: h * 0.16, color: 'gold',    power: 1.18, rise: 360 },
      // Stage 3: Mid-sky twin bursts before Victory card opens
      { delay: 1440, side: 'right', tx: w * 0.78, ty: h * 0.42, color: 'cyan',    power: 0.96, rise: 290 },
      { delay: 1680, side: 'left',  tx: w * 0.22, ty: h * 0.44, color: 'emerald', power: 0.96, rise: 290 },
      // Stage 4: Grand finale pair framing the Victory modal perimeter
      { delay: 2050, side: 'left',  tx: w * 0.18, ty: h * 0.15, color: 'magenta', power: 1.05, rise: 330 },
      { delay: 2240, side: 'right', tx: w * 0.82, ty: h * 0.14, color: 'gold',    power: 1.10, rise: 330 }
    ];

    const ribbonTimer1 = setTimeout(() => {
      if (this._fireworkSessionId !== sessionId) return;
      this._activeFireworkTimers = Math.max(0, this._activeFireworkTimers - 1);
      spawnConfettiRain(50);
    }, 380);
    const ribbonTimer2 = setTimeout(() => {
      if (this._fireworkSessionId !== sessionId) return;
      this._activeFireworkTimers = Math.max(0, this._activeFireworkTimers - 1);
      spawnConfettiRain(42);
    }, 1480);
    this._activeFireworkTimers += 2;
    this.fireworkTimers.push(ribbonTimer1, ribbonTimer2);

    schedule.forEach(s => {
      if (s.delay <= 0) {
        launchRocket(s.side, s.tx, s.ty, s.color, s.power, s.rise);
        return;
      }
      this._activeFireworkTimers += 1;
      const tid = setTimeout(() => {
        if (this._fireworkSessionId !== sessionId) return;
        this._activeFireworkTimers = Math.max(0, this._activeFireworkTimers - 1);
        launchRocket(s.side, s.tx, s.ty, s.color, s.power, s.rise);
      }, s.delay);
      this.fireworkTimers.push(tid);
    });

    let lastTime = performance.now();
    const animate = (now) => {
      if (this._fireworkSessionId !== sessionId) return;
      const dt = Math.max(1, Math.min(34, now - lastTime));
      lastTime = now;
      const stepScale = dt / 16.667;

      this.confettiCtx.globalAlpha = 1;
      this.confettiCtx.globalCompositeOperation = 'source-over';
      this.confettiCtx.clearRect(0, 0, w, h);

      // Subtle sky illumination flash on firework detonation
      if (this.screenFlashAlpha > 0.004) {
        this.confettiCtx.save();
        this.confettiCtx.fillStyle = `rgba(255, 245, 200, ${this.screenFlashAlpha.toFixed(3)})`;
        this.confettiCtx.fillRect(0, 0, w, h);
        this.confettiCtx.restore();
        this.screenFlashAlpha *= Math.pow(0.86, stepScale);
      }

      for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
        const p = this.confettiParticles[i];

        if (p.type === 'rocket') {
          p.elapsed += dt;
          const u = Math.min(1, p.elapsed / p.duration);
          const ease = 1 - Math.pow(1 - u, 2);
          const inv = 1 - ease;
          p.x = inv * inv * p.startX + 2 * inv * ease * p.ctrlX + ease * ease * p.targetX;
          p.y = inv * inv * p.startY + 2 * inv * ease * p.ctrlY + ease * ease * p.targetY;
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 9) p.trail.shift();

          // Draw rising rocket tail & glowing head
          this.confettiCtx.save();
          if (p.trail.length > 1) {
            for (let t = 1; t < p.trail.length; t++) {
              const frac = t / p.trail.length;
              this.confettiCtx.strokeStyle = p.color;
              this.confettiCtx.globalAlpha = frac * 0.85;
              this.confettiCtx.lineWidth = 1.2 + frac * 2.2;
              this.confettiCtx.lineCap = 'round';
              this.confettiCtx.beginPath();
              this.confettiCtx.moveTo(p.trail[t - 1].x, p.trail[t - 1].y);
              this.confettiCtx.lineTo(p.trail[t].x, p.trail[t].y);
              this.confettiCtx.stroke();
            }
          }
          this.confettiCtx.globalAlpha = 0.32;
          this.confettiCtx.fillStyle = p.color;
          this.confettiCtx.beginPath();
          this.confettiCtx.arc(p.x, p.y, 6.2, 0, Math.PI * 2);
          this.confettiCtx.fill();
          this.confettiCtx.globalAlpha = 1;
          this.confettiCtx.fillStyle = '#ffffff';
          this.confettiCtx.beginPath();
          this.confettiCtx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
          this.confettiCtx.fill();
          this.confettiCtx.restore();

          if (u >= 1) {
            const ox = p.targetX;
            const oy = p.targetY;
            const pal = p.paletteKey;
            const pwr = p.intensity;
            this.confettiParticles.splice(i, 1);
            spawnBurst(ox, oy, pal, pwr);
          }
          continue;
        }

        p.vx *= Math.pow(p.drag, stepScale);
        p.vy = (p.vy + p.gravity * stepScale) * Math.pow(p.drag, stepScale);
        p.x += p.vx * stepScale;
        p.y += p.vy * stepScale;
        p.life -= p.decay * stepScale;

        if (p.life <= 0 || p.y > h + 30) {
          this.confettiParticles.splice(i, 1);
          continue;
        }

        this.confettiCtx.save();
        if (p.type === 'flash') {
          const flashGrad = this.confettiCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (1.8 - p.life * 0.5));
          flashGrad.addColorStop(0, '#ffffff');
          flashGrad.addColorStop(0.35, p.color);
          flashGrad.addColorStop(1, 'transparent');
          this.confettiCtx.globalAlpha = Math.max(0, p.life * 0.9);
          this.confettiCtx.fillStyle = flashGrad;
          this.confettiCtx.beginPath();
          this.confettiCtx.arc(p.x, p.y, p.size * (1.8 - p.life * 0.5), 0, Math.PI * 2);
          this.confettiCtx.fill();
        } else if (p.type === 'spark') {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 8) p.trail.shift();

          p.flicker += 0.42 * stepScale;
          const flickerBoost = p.life < 0.35 ? (0.45 + 0.55 * Math.abs(Math.sin(p.flicker))) : (0.82 + 0.18 * Math.sin(p.flicker));
          const alpha = Math.max(0, p.life) * flickerBoost;

          // Tapered glowing radial trail
          if (p.trail.length > 1) {
            for (let t = 1; t < p.trail.length; t++) {
              const segFrac = t / p.trail.length;
              this.confettiCtx.strokeStyle = p.color;
              this.confettiCtx.globalAlpha = alpha * segFrac * 0.72;
              this.confettiCtx.lineWidth = Math.max(0.8, p.size * segFrac);
              this.confettiCtx.lineCap = 'round';
              this.confettiCtx.beginPath();
              this.confettiCtx.moveTo(p.trail[t - 1].x, p.trail[t - 1].y);
              this.confettiCtx.lineTo(p.trail[t].x, p.trail[t].y);
              this.confettiCtx.stroke();
            }
          }

          // Hot luminous tip (fast radial halo without shadowBlur)
          const tipR = Math.max(0.9, p.size * 0.65 * Math.min(1, p.life + 0.3));
          this.confettiCtx.globalAlpha = alpha * 0.28;
          this.confettiCtx.fillStyle = p.color;
          this.confettiCtx.beginPath();
          this.confettiCtx.arc(p.x, p.y, tipR * 2.4, 0, Math.PI * 2);
          this.confettiCtx.fill();
          this.confettiCtx.globalAlpha = alpha;
          this.confettiCtx.fillStyle = '#ffffff';
          this.confettiCtx.beginPath();
          this.confettiCtx.arc(p.x, p.y, tipR, 0, Math.PI * 2);
          this.confettiCtx.fill();
        } else if (p.type === 'ribbon') {
          p.rotation += p.rotSpeed * stepScale;
          this.confettiCtx.globalAlpha = Math.min(1, p.life * 1.1);
          this.confettiCtx.fillStyle = p.color;
          this.confettiCtx.translate(p.x, p.y);
          this.confettiCtx.rotate((p.rotation * Math.PI) / 180);
          this.confettiCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          // Slow fading embers with subtle shimmer (0 shadowBlur)
          p.flicker += 0.55 * stepScale;
          const alpha = Math.max(0, p.life) * (0.4 + 0.6 * Math.abs(Math.sin(p.flicker)));
          this.confettiCtx.globalAlpha = alpha * 0.28;
          this.confettiCtx.fillStyle = p.color;
          this.confettiCtx.beginPath();
          this.confettiCtx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
          this.confettiCtx.fill();
          this.confettiCtx.globalAlpha = alpha;
          this.confettiCtx.beginPath();
          this.confettiCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          this.confettiCtx.fill();
        }
        this.confettiCtx.restore();
      }

      const hasPending = (
        this._activeFireworkTimers > 0 ||
        this.confettiParticles.length > 0 ||
        this.screenFlashAlpha > 0.005
      );
      if (hasPending) {
        this.confettiAnimId = requestAnimationFrame(animate);
      } else {
        this.confettiCtx.clearRect(0, 0, w, h);
        this.confettiAnimId = null;
      }
    };

    if (this.confettiAnimId) cancelAnimationFrame(this.confettiAnimId);
    this.confettiAnimId = requestAnimationFrame(animate);
  }

  startConfetti() {
    this.launchFireworksBarrage();
  }

  stopConfetti() {
    this._fireworkSessionId = (this._fireworkSessionId || 0) + 1;
    this._activeFireworkTimers = 0;
    if (this.fireworkTimers && this.fireworkTimers.length) {
      this.fireworkTimers.forEach(t => clearTimeout(t));
      this.fireworkTimers = [];
    }
    if (this.confettiAnimId) {
      cancelAnimationFrame(this.confettiAnimId);
      this.confettiAnimId = null;
    }
    this.confettiParticles = [];
    this.screenFlashAlpha = 0;
    if (this.confettiCtx && this.confettiCanvas) {
      this.confettiCtx.globalAlpha = 1;
      this.confettiCtx.globalCompositeOperation = 'source-over';
      this.confettiCtx.clearRect(0, 0, this.confettiLogicalW || this.confettiCanvas.width, this.confettiLogicalH || this.confettiCanvas.height);
    }
  }
}

const gameEngine = new ColorSortGameEngine();

window.addEventListener('DOMContentLoaded', () => {
  gameEngine.init();
});
})(typeof __csmReg !== 'undefined' ? __csmReg : window.__csmReg);
