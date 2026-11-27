const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');

console.log('Reading files...');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let gameJs = fs.readFileSync(gamePath, 'utf8');

// =========================================================================
// 1. FIX 2X REWARD IN GAME.JS (from +100 to +50 Coins)
// =========================================================================
console.log('1. Fixing 2X reward text in game.js...');
gameJs = gameJs.replace(
  /rewardText\.textContent\s*=\s*`\+100 Coins \(2X!\)`;/,
  'rewardText.textContent = `+${this.baseRewardCoins * 2} Coins (2X!)`;'
);

// =========================================================================
// 2. UPGRADE DEADLOCK / STUCK MODAL IN INDEX.HTML
// =========================================================================
console.log('2. Redesigning stuck modal in index.html...');
const oldStuckModalRegex = /<!-- ==========================================\s*MODAL: Deadlock \/ No Moves Left[\s\S]*?<div id="modal-stuck"[\s\S]*?<\/div>\s*<\/div>/;

const newStuckModalHtml = `<!-- ==========================================
         MODAL: Deadlock / No Moves Left (Visual Perfection)
         Double Golden Glow Border, 3D Warning Badge, Gel Pill Buttons
         ========================================== -->
    <div id="modal-stuck" class="modal-overlay">
      <div class="modal-card-midnight double-gold-card stuck-modal-card">
        <!-- 3D Warning Hero Crest -->
        <div class="stuck-hero-badge">
          <div class="stuck-badge-halo"></div>
          <svg viewBox="0 0 64 64" class="stuck-badge-svg">
            <defs>
              <linearGradient id="stuck-cone-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fff59d"/>
                <stop offset="45%" stop-color="#ffb300"/>
                <stop offset="100%" stop-color="#e65100"/>
              </linearGradient>
              <linearGradient id="stuck-sand-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#67e8f9"/>
                <stop offset="100%" stop-color="#0284c7"/>
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r="28" fill="#131e33" stroke="#ffd54f" stroke-width="2.5"/>
            <!-- Cute Stylized Hourglass / Flask Icon -->
            <path d="M 22 18 L 42 18 M 24 18 L 24 23 C 24 27 29 30 32 32 C 29 34 24 37 24 41 L 24 46 M 40 18 L 40 23 C 40 27 35 30 32 32 C 35 34 40 37 40 41 L 40 46 M 22 46 L 42 46" fill="none" stroke="url(#stuck-cone-grad)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Top / Bottom Liquid Grains -->
            <path d="M 26 22 L 38 22 C 37 26 34 28 32 29 C 30 28 27 26 26 22 Z" fill="url(#stuck-sand-grad)"/>
            <path d="M 28 44 L 36 44 C 36 42 34 38 32 36 C 30 38 28 42 28 44 Z" fill="url(#stuck-sand-grad)"/>
            <circle cx="32" cy="32.5" r="1.5" fill="#67e8f9"/>
          </svg>
        </div>

        <h2 class="stuck-modal-title">No More Moves!</h2>
        <p class="stuck-modal-sub">You have reached a deadlock. Add a buffer flask or restart to try a fresh strategy.</p>

        <!-- Stacked Action Pill Buttons -->
        <div class="stuck-buttons-stack">
          <!-- + Free Bottle 3D Gel Pill Button with cute vector flask -->
          <button id="btn-stuck-add-tube" class="btn-stuck-gold-pill" title="Add extra tube">
            <span class="stuck-btn-text">+ Free Bottle</span>
            <div class="stuck-tube-icon-wrap">
              <svg viewBox="0 0 24 24" class="stuck-flask-svg">
                <path d="M 8 3 L 16 3 M 9 3 L 9 6 L 6 17 C 5.5 19 6.8 21 9 21 L 15 21 C 17.2 21 18.5 19 18 17 L 15 6 L 15 3" fill="rgba(0, 242, 254, 0.25)" stroke="#3e1a00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M 7.3 15 L 16.7 15 C 16.2 17.5 15 19.5 12 19.5 C 9 19.5 7.8 17.5 7.3 15 Z" fill="#00d2ff"/>
                <line x1="8" y1="8" x2="8" y2="13" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
              </svg>
            </div>
          </button>

          <!-- Restart Level Frosted Dark Glass Pill Button -->
          <button id="btn-stuck-restart" class="btn-stuck-glass-pill" title="Restart level">
            <span class="stuck-btn-text">Restart Level</span>
            <svg viewBox="0 0 24 24" class="stuck-reload-svg">
              <path d="M 12 4 A 8 8 0 1 1 5.3 8.3 M 5.3 4 L 5.3 8.3 L 9.6 8.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>`;

if (oldStuckModalRegex.test(indexHtml)) {
  indexHtml = indexHtml.replace(oldStuckModalRegex, newStuckModalHtml);
  console.log('Updated stuck modal in index.html.');
} else {
  console.error('Could not find oldStuckModalRegex in index.html!');
}

// =========================================================================
// 3. ADD CSS FOR STUCK MODAL IN STYLE.CSS
// =========================================================================
console.log('3. Adding stuck modal CSS in style.css...');

const stuckModalCss = `
/* ==========================================================================
   DEADLOCK / NO MORE MOVES MODAL (Visual Perfection)
   ========================================================================== */
.stuck-modal-card {
  max-width: 334px;
  width: 100%;
  padding: 24px 20px 22px !important;
  text-align: center;
}

/* 3D Warning Badge Hero */
.stuck-hero-badge {
  position: relative;
  width: 64px;
  height: 64px;
  margin: 0 auto 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stuck-badge-halo {
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 179, 0, 0.45) 0%, rgba(255, 112, 67, 0.15) 50%, transparent 70%);
  animation: auraStarTwinkle 2.5s infinite alternate ease-in-out;
}

.stuck-badge-svg {
  width: 64px;
  height: 64px;
  position: relative;
  z-index: 2;
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65));
}

/* 3D Gradient Puffy Title */
.stuck-modal-title {
  font-family: inherit;
  font-size: 1.85rem;
  font-weight: 900;
  margin: 0 0 8px;
  letter-spacing: 0.5px;
  background: linear-gradient(180deg, #ffffff 0%, #ffe082 35%, #ff9800 75%, #f57c00 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 2px 4px rgba(245, 124, 0, 0.6));
}

.stuck-modal-sub {
  color: #cbd5e1;
  font-size: 0.95rem;
  line-height: 1.45;
  margin: 0 0 22px;
  padding: 0 6px;
}

/* Stacked Buttons */
.stuck-buttons-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

/* 1. Golden Gel Pill Button for + Free Bottle */
.btn-stuck-gold-pill {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 54px;
  border-radius: 27px;
  border: 2px solid #ffd54f;
  background: linear-gradient(180deg, #ffea79 0%, #ffb703 45%, #fb8500 100%);
  color: #3e1a00;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-shadow: 
    0 6px 20px rgba(245, 158, 11, 0.55), 
    inset 0 2px 2px rgba(255, 255, 255, 0.8), 
    inset 0 -4px 6px rgba(180, 83, 9, 0.85);
  transition: transform 0.15s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.btn-stuck-gold-pill::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 14px;
  right: 14px;
  height: 42%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0.1) 100%);
  border-radius: 20px 20px 40px 40px;
  pointer-events: none;
}

.btn-stuck-gold-pill:hover {
  filter: brightness(1.08);
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.75);
}

.btn-stuck-gold-pill:active {
  transform: scale(0.96);
}

.btn-stuck-gold-pill .stuck-btn-text {
  font-weight: 900;
  font-size: 1.25rem;
  letter-spacing: 0.3px;
}

.stuck-tube-icon-wrap {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stuck-flask-svg {
  width: 22px;
  height: 22px;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.4));
}

/* 2. Frosted Midnight Glass Pill Button for Restart Level */
.btn-stuck-glass-pill {
  position: relative;
  width: 100%;
  height: 48px;
  border-radius: 24px;
  border: 1.5px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  color: #ffffff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.18);
  transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
}

.btn-stuck-glass-pill:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.35);
}

.btn-stuck-glass-pill:active {
  transform: scale(0.96);
}

.btn-stuck-glass-pill .stuck-btn-text {
  font-weight: 800;
  font-size: 1.08rem;
  letter-spacing: 0.3px;
}

.stuck-reload-svg {
  width: 20px;
  height: 20px;
  color: #ffd54f;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6));
}
`;

if (!styleCss.includes('.stuck-modal-card')) {
  styleCss += stuckModalCss;
  console.log('Added stuck modal CSS to style.css.');
} else {
  styleCss = styleCss.replace(/\/\* ==========================================\s*DEADLOCK \/ NO MORE MOVES MODAL[\s\S]*?\.stuck-reload-svg\s*\{[^}]*\}/, stuckModalCss.trim());
  console.log('Replaced stuck modal CSS in style.css.');
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');
fs.writeFileSync(cssPath, styleCss, 'utf8');
fs.writeFileSync(gamePath, gameJs, 'utf8');

console.log('ALL TURN 21 FIXES COMPLETED!');
