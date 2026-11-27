# Color Sort Master: Tube Puzzle 🧪✨

A high-retention, minimalist soft glassmorphic mobile puzzle game built with HTML5, CSS3, Web Audio API, and Vanilla JavaScript, pre-configured for **CapacitorJS** (Android & iOS APK/App export).

---

## 🎨 Visual Aesthetics & Palette
- **Deep Slate Graphite Backdrop:** `#0d0e12` with subtle radial lighting shimmer.
- **Lab-Grade Cylindrical Test Tubes:**
  - Distinct rounded rim (lip) at top.
  - Realistic translucent frosted glass reflections (`backdrop-filter: blur(12px)`).
  - Specular highlight linear gradient down the left side.
  - Rounded test-tube base (`border-radius: 0 0 24px 24px`).
- **Luminous Soft/Light Pastel Neon Palette:**
  1. **Mint Cyan:** `#38ef7d` to `#11998e`
  2. **Soft Coral Pink:** `#ff758c` to `#ff7eb3`
  3. **Sunny Lemon:** `#ffe259` to `#ffa751`
  4. **Electric Sky Blue:** `#00c6ff` to `#0072ff`
  5. **Lavender Violet:** `#b993e9` to `#8ca6db`
  6. **Peach Sunset:** `#f857a6` to `#ff5858`
  7. **Emerald Jade:** `#00f2fe` to `#4facfe`
  8. **Amber Flame:** `#f5af19` to `#f12711`

---

## 📱 State Machine & User Flow
1. **State 1: Splash / Initializer**
   - Glowing title & minimalist pulsing glass vial animation.
   - Auto-loads player save data (250 coins default, levels, settings) and routes to Main Menu in 1.2s.
2. **State 2: Main Menu Screen**
   - Top bar: Total Coins badge (`🪙 250`), quick audio toggle, and settings.
   - Center showcase: Interactive showcase tube with ambient floating glow.
   - Primary CTA: Glowing glassmorphic **PLAY** button.
   - Secondary CTAs: **Levels Grid** (Levels 1 to 20 with star ratings).
3. **State 3: Active Gameplay Screen**
   - Top HUD: Pause/Settings icon, Level pill ("Level 1"), Coins counter.
   - Center Arena: Dynamic tube layout (3 to 8 tubes nicely auto-spaced in 1 or 2 rows).
   - **Tactile Lift Mechanic:** Tap source tube -> Topmost matching block(s) smoothly lift by 22px with an upward glowing indicator `▲`.
   - **Bottom Power-ups:**
     - `[Undo]`: Reverts last move.
     - `[Restart]`: Instant level reset.
     - `[Hint]`: Highlights valid source & destination with pulsing glow border.
     - `[+Tube]`: Adds 1 extra buffer flask (costs 50 coins or free when stuck).
4. **State 4: Level Complete (Success Modal)**
   - Confetti explosion via canvas particles.
   - 3 animated glowing stars.
   - Reward: `+25 Coins` count-up animation.
   - Replay & Next Level buttons.
5. **State 5: Deadlock Detection ("No More Moves!")**
   - Real-time deadlock detector detects when no productive moves remain.
   - Prompts player with "+ Free Tube (Flask)" or "Restart Level".

---

## 🚀 How to Run & Preview
### Web Preview:
Open `www/index.html` directly in your browser or run:
```bash
npm start
# Server starts at http://localhost:3000
```

### Capacitor Android APK Build:
```bash
# 1. Install dependencies
npm install

# 2. Add Android platform
npx cap add android

# 3. Copy web assets to Android
npx cap sync

# 4. Open in Android Studio to build APK
npx cap open android
```
Inside Android Studio:
Click **Build > Build Bundle(s) / APK(s) > Build APK(s)** to generate your release or debug `.apk`.

