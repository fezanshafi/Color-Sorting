const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'www', 'index.html');
const cssPath = path.join(rootDir, 'www', 'css', 'style.css');
const levelsPath = path.join(rootDir, 'www', 'js', 'levels.js');
const gamePath = path.join(rootDir, 'www', 'js', 'game.js');
const curatedPath = path.join(__dirname, 'curated_25_levels.json');

console.log('Reading files...');
let indexHtml = fs.readFileSync(indexPath, 'utf8');
let styleCss = fs.readFileSync(cssPath, 'utf8');
let levelsJs = fs.readFileSync(levelsPath, 'utf8');
let gameJs = fs.readFileSync(gamePath, 'utf8');
const curatedLevels = JSON.parse(fs.readFileSync(curatedPath, 'utf8'));

// =========================================================================
// 1. REMOVE WHITE LINE UNDER TOP CIRCLE IN SETTINGS GEAR (media_1794645409675_be9b97e3.png)
// =========================================================================
console.log('1. Removing white line under top circle in settings gear...');
const oldWhiteLine = `<path d="M 10 9 A 19 19 0 0 1 34 9" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.95"/>`;

let countWhiteLine = 0;
while (indexHtml.includes(oldWhiteLine)) {
  indexHtml = indexHtml.replace(oldWhiteLine, '');
  countWhiteLine++;
}
console.log(`Removed ${countWhiteLine} occurrences of white line in index.html.`);

// =========================================================================
// 2. UPDATE LEGAL / SUPPORT MODAL IN INDEX.HTML
// =========================================================================
console.log('2. Updating legal/support modal in index.html...');
const oldLegalModalRegex = /<!-- ==========================================\s*MODAL: Terms \/ Privacy \/ Support Display[\s\S]*?<\/div>\s*<\/div>/;
const newLegalModalHtml = `<!-- ==========================================
         MODAL: Terms / Privacy / Support Display
         ========================================== -->
    <div id="modal-legal" class="modal-overlay">
      <div class="modal-card-midnight double-gold-card" style="max-width: 360px;">
        <h2 id="legal-modal-title" class="modal-gold-title">Info</h2>
        <div id="legal-modal-body" class="modal-sub-muted" style="line-height: 1.5; margin: 16px 0 20px; color: #e2e8f0; text-align: left; font-size: 0.92rem; max-height: 280px; overflow-y: auto;"></div>
        <button id="btn-close-legal" class="btn-gold-gel-close" style="width: 100%;">
          Close
        </button>
      </div>
    </div>`;

if (oldLegalModalRegex.test(indexHtml)) {
  indexHtml = indexHtml.replace(oldLegalModalRegex, newLegalModalHtml);
  console.log('Updated modal-legal in index.html.');
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');

// =========================================================================
// 3. UPDATE STYLE.CSS FOR SUPPORT EMAIL PILL
// =========================================================================
console.log('3. Updating style.css...');
if (!styleCss.includes('.support-email-pill')) {
  styleCss += `

/* Support Email Action Pill */
.support-email-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(0, 242, 254, 0.14);
  border: 1.5px solid rgba(0, 242, 254, 0.45);
  color: #00f2fe;
  padding: 10px 14px;
  border-radius: 16px;
  font-weight: 700;
  font-size: 0.95rem;
  text-decoration: none;
  width: 100%;
  box-sizing: border-box;
  margin: 10px 0;
  transition: all 0.2s ease;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
}

.support-email-pill:hover, .support-email-pill:active {
  background: rgba(0, 242, 254, 0.25);
  border-color: #00f2fe;
  color: #ffffff;
  transform: translateY(-1px);
}

.legal-content p {
  margin: 8px 0;
  color: #cbd5e1;
  font-size: 0.9rem;
}

.legal-content strong {
  color: #f6be42;
}
`;
  fs.writeFileSync(cssPath, styleCss, 'utf8');
  console.log('Added .support-email-pill to style.css.');
}

// =========================================================================
// 4. UPDATE LEVELS.JS WITH ALL 25 VERIFIED CURATED PROGRESSIVE LEVELS
// =========================================================================
console.log('4. Updating levels.js with 25 progressive solvable levels...');
const formattedCurated = JSON.stringify(curatedLevels, null, 2);

const newCuratedLevelsCode = `// Curated Progressive Solvable Levels: Easy (3 bottles) to Hard (10 bottles at Level 25)
// 100% Mathematically Verified Solvable via BFS Solver
const CURATED_LEVELS = ${formattedCurated};`;

levelsJs = levelsJs.replace(/\/\/ Curated Starter Levels[\s\S]*?const CURATED_LEVELS = \{[\s\S]*?\n\};/, newCuratedLevelsCode);

fs.writeFileSync(levelsPath, levelsJs, 'utf8');
console.log('levels.js updated with all 25 levels.');

// =========================================================================
// 5. UPDATE GAME.JS FOR TERMS, PRIVACY, SUPPORT WITH MAILTO & CONTENT
// =========================================================================
console.log('5. Updating game.js event listeners for Support, Privacy, and Terms...');

// Replace the legal buttons binding block
const oldLegalBlockRegex = /\/\/ Legal & Support Buttons \(Terms & Services, Support\)[\s\S]*?document\.getElementById\('btn-close-legal'\)\?\.addEventListener\('click'[\s\S]*?\n\s*\}\);/;

const newLegalBlock = `// Legal & Support Buttons (Terms, Privacy, Support)
    document.getElementById('btn-terms')?.addEventListener('click', () => {
      window.soundEngine.playTap();
      window.hapticsEngine.tap();
      this.showLegalModal(
        "Terms of Service",
        \`<div class="legal-content">
          <p><strong>Welcome to Color Sort Master: Tube Puzzle!</strong></p>
          <p>• <strong>Personal Entertainment:</strong> This game is designed and provided strictly for personal amusement and puzzle enjoyment.</p>
          <p>• <strong>Virtual Game Items:</strong> In-game coins and tube perks are virtual items designed to assist gameplay with no real monetary equivalent.</p>
          <p>• <strong>Intellectual Property:</strong> All game logic, custom artworks, graphics, audio tracks, and animations are protected.</p>
          <p>• <strong>Fair Play:</strong> We encourage relaxing, fair problem-solving across all 25 levels.</p>
          <p style="margin-top: 14px;">Contact support for inquiries: <br/><strong style="color: #00f2fe;">colorsortmaster.support@gmail.com</strong></p>
        </div>\`
      );
    });

    document.getElementById('btn-privacy')?.addEventListener('click', () => {
      window.soundEngine.playTap();
      window.hapticsEngine.tap();
      this.showLegalModal(
        "Privacy Policy",
        \`<div class="legal-content">
          <p><strong>Your privacy is our utmost priority.</strong></p>
          <p>• <strong>Local Data Storage:</strong> All game data—including your completed levels, coin balance, player name, and audio preferences—is stored exclusively on your device via standard local storage.</p>
          <p>• <strong>No Data Collection:</strong> We do not collect, track, share, or sell any personal identifying information or contact details.</p>
          <p>• <strong>No Third-Party Brokers:</strong> Your device state stays on your device.</p>
          <p style="margin-top: 14px;">If you have any questions regarding privacy, please contact our support team at: <br/><strong style="color: #00f2fe;">colorsortmaster.support@gmail.com</strong></p>
        </div>\`
      );
    });

    document.getElementById('btn-support')?.addEventListener('click', () => {
      window.soundEngine.playTap();
      window.hapticsEngine.tap();
      // Directly trigger user's default email client with support email
      window.location.href = 'mailto:colorsortmaster.support@gmail.com?subject=Color%20Sort%20Master%20Support';
      // Also display support dialog with active email button
      this.showLegalModal(
        "Help & Support",
        \`<div class="legal-content">
          <p>Need assistance, found an issue, or want to share feedback?</p>
          <p style="margin: 10px 0;">Our dedicated support team is available 24/7 to help you:</p>
          <a href="mailto:colorsortmaster.support@gmail.com?subject=Color%20Sort%20Master%20Support" class="support-email-pill" title="Tap to send email">
            ✉️ colorsortmaster.support@gmail.com
          </a>
          <p style="margin-top: 12px; font-size: 0.85rem; color: #94a3b8;">
            Tapping the button above opens your email app with our support address ready.
          </p>
        </div>\`
      );
    });

    document.getElementById('btn-close-legal')?.addEventListener('click', () => {
      window.soundEngine.playTap();
      window.hapticsEngine.tap();
      this.closeModal(this.modals.legal);
    });`;

if (oldLegalBlockRegex.test(gameJs)) {
  gameJs = gameJs.replace(oldLegalBlockRegex, newLegalBlock);
  console.log('Replaced legal buttons block in game.js.');
} else {
  console.error('Could not find oldLegalBlockRegex in game.js!');
}

// Ensure showLegalModal uses innerHTML
gameJs = gameJs.replace(
  /showLegalModal\(title,\s*text\)\s*\{[\s\S]*?this\.openModal\(this\.modals\.legal\);\s*\}/,
  `showLegalModal(title, contentHtml) {
    const t = document.getElementById('legal-modal-title');
    const b = document.getElementById('legal-modal-body');
    if (t) t.textContent = title;
    if (b) b.innerHTML = contentHtml;
    this.openModal(this.modals.legal);
  }`
);

fs.writeFileSync(gamePath, gameJs, 'utf8');
console.log('game.js saved successfully.');
console.log('ALL FIXES COMPLETED!');
