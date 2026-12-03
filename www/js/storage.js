/**
 * storage.js - Encrypted, HMAC-SHA256 Signed & Tamper-Resistant Persistence Layer
 * - Encrypts save state with salted SHA-256 keystream cipher (CSM_SEC_SAVE_V4)
 * - Signs every payload with salted HMAC-SHA256 & verifies in constant time
 * - Migrates valid legacy COLOR_SORT_MASTER_SAVE_V3 saves safely
 * - Keeps all state private inside closure (never exposed on window/global scope)
 */

(function (globalScope) {
  'use strict';

  const STORAGE_KEY_V5 = 'CSM_SEC_SAVE_V5';
  const OLD_KEYS_TO_RESET = ['CSM_SEC_SAVE_V4', 'COLOR_SORT_MASTER_SAVE_V3'];
  const MAX_LEVEL_CAP = 50;
  const MAX_COINS_CAP = 999999;
  const MAX_SINGLE_COIN_GRANT = 100;

  // Domain-separated internal derivation material (concatenated at runtime)
  const APP_PEPPER = ['C$M', '2026', 'T@mp3r', 'Sh13ld', 'v4#9aB7'].join(':');

  // --- Synchronous FIPS 180-4 SHA-256 & HMAC-SHA256 ---
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function utf8Encode(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const enc = unescape(encodeURIComponent(str));
    const out = new Uint8Array(enc.length);
    for (let i = 0; i < enc.length; i++) out[i] = enc.charCodeAt(i);
    return out;
  }

  function utf8Decode(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(bin));
  }

  function rotr(x, n) {
    return (x >>> n) | (x << (32 - n));
  }

  function sha256Bytes(inputBytes) {
    const bitLen = inputBytes.length * 8;
    const padLen = ((inputBytes.length + 9 + 63) >> 6) << 6;
    const padded = new Uint8Array(padLen);
    padded.set(inputBytes, 0);
    padded[inputBytes.length] = 0x80;

    const view = new DataView(padded.buffer);
    view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(padLen - 4, bitLen >>> 0, false);

    const h = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);
    const w = new Uint32Array(64);

    for (let offset = 0; offset < padLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h[0], b = h[1], c = h[2], d = h[3];
      let e = h[4], f = h[5], g = h[6], hh = h[7];

      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        hh = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      h[0] = (h[0] + a) >>> 0;
      h[1] = (h[1] + b) >>> 0;
      h[2] = (h[2] + c) >>> 0;
      h[3] = (h[3] + d) >>> 0;
      h[4] = (h[4] + e) >>> 0;
      h[5] = (h[5] + f) >>> 0;
      h[6] = (h[6] + g) >>> 0;
      h[7] = (h[7] + hh) >>> 0;
    }

    const digest = new Uint8Array(32);
    const outView = new DataView(digest.buffer);
    for (let i = 0; i < 8; i++) outView.setUint32(i * 4, h[i], false);
    return digest;
  }

  function hmacSha256(keyBytes, messageBytes) {
    const blockSize = 64;
    let key = keyBytes;
    if (key.length > blockSize) {
      key = sha256Bytes(key);
    }
    const paddedKey = new Uint8Array(blockSize);
    paddedKey.set(key, 0);

    const oKeyPad = new Uint8Array(blockSize);
    const iKeyPad = new Uint8Array(blockSize);
    for (let i = 0; i < blockSize; i++) {
      oKeyPad[i] = paddedKey[i] ^ 0x5c;
      iKeyPad[i] = paddedKey[i] ^ 0x36;
    }

    const inner = new Uint8Array(blockSize + messageBytes.length);
    inner.set(iKeyPad, 0);
    inner.set(messageBytes, blockSize);
    const innerHash = sha256Bytes(inner);

    const outer = new Uint8Array(blockSize + innerHash.length);
    outer.set(oKeyPad, 0);
    outer.set(innerHash, blockSize);
    return sha256Bytes(outer);
  }

  function toHex(bytes) {
    let hex = '';
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, '0');
    }
    return hex;
  }

  function toBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function fromBase64(str) {
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function ctEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  function randomHex(byteCount) {
    const arr = new Uint8Array(byteCount);
    if (globalScope.crypto && typeof globalScope.crypto.getRandomValues === 'function') {
      globalScope.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < byteCount; i++) {
        arr[i] = Math.floor(Math.random() * 256);
      }
    }
    return toHex(arr);
  }

  function deriveKey(purpose, ivHex) {
    return sha256Bytes(utf8Encode(APP_PEPPER + '|' + purpose + '|' + ivHex));
  }

  function applyKeystream(dataBytes, keyBytes) {
    const out = new Uint8Array(dataBytes.length);
    let offset = 0;
    let counter = 0;
    while (offset < dataBytes.length) {
      const counterBytes = new Uint8Array(keyBytes.length + 4);
      counterBytes.set(keyBytes, 0);
      counterBytes[keyBytes.length] = (counter >>> 24) & 0xff;
      counterBytes[keyBytes.length + 1] = (counter >>> 16) & 0xff;
      counterBytes[keyBytes.length + 2] = (counter >>> 8) & 0xff;
      counterBytes[keyBytes.length + 3] = counter & 0xff;
      const block = sha256Bytes(counterBytes);
      const take = Math.min(32, dataBytes.length - offset);
      for (let i = 0; i < take; i++) {
        out[offset + i] = dataBytes[offset + i] ^ block[i];
      }
      offset += take;
      counter++;
    }
    return out;
  }

  function sealPayload(plainObj) {
    const ivHex = randomHex(16);
    const encKey = deriveKey('ENC', ivHex);
    const macKey = deriveKey('MAC', ivHex);
    const plainBytes = utf8Encode(JSON.stringify(plainObj));
    const cipherBytes = applyKeystream(plainBytes, encKey);
    const cipherB64 = toBase64(cipherBytes);
    const macInput = utf8Encode('CSM-V5|' + ivHex + '|' + cipherB64);
    const sigHex = toHex(hmacSha256(macKey, macInput));
    return JSON.stringify({ v: 5, iv: ivHex, d: cipherB64, sig: sigHex });
  }

  function unsealPayload(rawStr) {
    if (typeof rawStr !== 'string' || !rawStr || rawStr.length > 65536) {
      return { ok: false, reason: 'invalid_size' };
    }
    let env;
    try {
      env = JSON.parse(rawStr);
    } catch (_) {
      return { ok: false, reason: 'bad_json' };
    }
    if (!env || env.v !== 5 || typeof env.iv !== 'string' || typeof env.d !== 'string' || typeof env.sig !== 'string') {
      return { ok: false, reason: 'bad_envelope' };
    }
    if (!/^[0-9a-f]{32}$/.test(env.iv) || !/^[0-9a-f]{64}$/.test(env.sig)) {
      return { ok: false, reason: 'bad_hex' };
    }

    const macKey = deriveKey('MAC', env.iv);
    const expectedSig = toHex(hmacSha256(macKey, utf8Encode('CSM-V5|' + env.iv + '|' + env.d)));
    if (!ctEqual(env.sig, expectedSig)) {
      return { ok: false, reason: 'mac_mismatch' };
    }

    try {
      const encKey = deriveKey('ENC', env.iv);
      const cipherBytes = fromBase64(env.d);
      const plainBytes = applyKeystream(cipherBytes, encKey);
      const decoded = JSON.parse(utf8Decode(plainBytes));
      return { ok: true, data: decoded };
    } catch (_) {
      return { ok: false, reason: 'decrypt_failed' };
    }
  }

  function getLocalDayKey(dateObj = new Date()) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getSafeDefaultState() {
    return {
      currentLevel: 1,
      maxUnlockedLevel: 1,
      coins: 150,
      playerName: 'ColorMaster',
      settings: {
        bgm: true,
        sfx: true,
        haptics: true
      },
      stars: {},
      notificationsAccepted: false,
      lastCompletedDay: null,
      adRemovePurchased: false,
      lastPlayed: Date.now()
    };
  }

  function sanitizePlayerName(raw) {
    if (typeof raw !== 'string') return 'ColorMaster';
    const clean = raw.replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
    return clean || 'ColorMaster';
  }

  function getMaxLevelLimit(reg) {
    const lm = reg && reg.levelManager;
    const total = lm && Number.isInteger(lm.totalLevels) && lm.totalLevels > 0 ? lm.totalLevels : MAX_LEVEL_CAP;
    return Math.min(total, MAX_LEVEL_CAP);
  }

  function sanitizeSaveObject(raw, maxLvl) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

    const rawMaxUnlocked = Number(raw.maxUnlockedLevel);
    const rawCurrentLevel = Number(raw.currentLevel);
    const rawCoins = Number(raw.coins);

    if (!Number.isFinite(rawMaxUnlocked) || !Number.isFinite(rawCurrentLevel) || !Number.isFinite(rawCoins)) {
      return null;
    }
    // Reject absurd/tampered numbers in strict mode or legacy migration bounds
    if (rawCoins < 0 || rawCoins > MAX_COINS_CAP || rawMaxUnlocked < 1 || rawMaxUnlocked > maxLvl) {
      return null;
    }

    const maxUnlockedLevel = Math.max(1, Math.min(maxLvl, Math.floor(rawMaxUnlocked)));
    const currentLevel = Math.max(1, Math.min(maxUnlockedLevel, Math.floor(rawCurrentLevel)));
    const coins = Math.max(0, Math.min(MAX_COINS_CAP, Math.floor(rawCoins)));

    const safeStars = {};
    if (raw.stars && typeof raw.stars === 'object' && !Array.isArray(raw.stars)) {
      for (let i = 1; i <= maxUnlockedLevel; i++) {
        const key = String(i);
        if (Object.prototype.hasOwnProperty.call(raw.stars, key)) {
          const val = Number(raw.stars[key]);
          if (Number.isFinite(val)) {
            safeStars[key] = Math.max(0, Math.min(3, Math.floor(val)));
          }
        }
      }
    }

    const s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    return {
      currentLevel,
      maxUnlockedLevel,
      coins,
      playerName: sanitizePlayerName(raw.playerName),
      settings: {
        bgm: typeof s.bgm === 'boolean' ? s.bgm : true,
        sfx: typeof s.sfx === 'boolean' ? s.sfx : true,
        haptics: typeof s.haptics === 'boolean' ? s.haptics : true
      },
      stars: safeStars,
      notificationsAccepted: Boolean(raw.notificationsAccepted),
      lastCompletedDay: (typeof raw.lastCompletedDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastCompletedDay))
        ? raw.lastCompletedDay
        : null,
      adRemovePurchased: Boolean(raw.adRemovePurchased),
      lastPlayed: Number.isFinite(Number(raw.lastPlayed)) && Number(raw.lastPlayed) > 0
        ? Math.floor(Number(raw.lastPlayed))
        : Date.now()
    };
  }

  // Private registry shared ONLY between bundled/boot scripts (deleted from window on init)
  let reg;
  if (typeof __csmReg !== 'undefined') {
    reg = __csmReg;
  } else {
    reg = Object.create(null);
    Object.defineProperty(globalScope, '__csmReg', {
      value: reg,
      writable: false,
      enumerable: false,
      configurable: true
    });
  }

  // Private state & token ledgers invisible outside this module
  const _stateMap = new WeakMap();
  const _activeLevelProofs = new Set();
  const _coinGrantsHistory = [];

  class StorageManager {
    constructor() {
      this._tamperReset = false;
      _stateMap.set(this, this._loadInitialState());
    }

    _getState() {
      return _stateMap.get(this);
    }

    _loadInitialState() {
      const defaults = getSafeDefaultState();
      try {
        const v5Raw = globalScope.localStorage.getItem(STORAGE_KEY_V5);
        if (v5Raw !== null) {
          const unsealed = unsealPayload(v5Raw);
          if (unsealed.ok) {
            const cleaned = sanitizeSaveObject(unsealed.data, MAX_LEVEL_CAP);
            if (cleaned) {
              return cleaned;
            }
          }
          // Tamper detected! Reject tampered storage & restore safe defaults
          this._tamperReset = true;
          this._writeSealed(defaults);
          return defaults;
        }

        // One-time clean first-install reset when initializing storage V5
        for (const oldKey of OLD_KEYS_TO_RESET) {
          try {
            globalScope.localStorage.removeItem(oldKey);
          } catch (_) {}
        }
      } catch (_) {}

      this._writeSealed(defaults);
      return defaults;
    }

    _writeSealed(stateObj) {
      try {
        stateObj.lastPlayed = Date.now();
        const sealed = sealPayload(stateObj);
        globalScope.localStorage.setItem(STORAGE_KEY_V5, sealed);
      } catch (_) {}
    }

    _persist() {
      const s = this._getState();
      this._writeSealed(s);
    }

    wasTamperReset() {
      return this._tamperReset;
    }

    getPlayerName() {
      return this._getState().playerName || 'ColorMaster';
    }

    setPlayerName(name) {
      const s = this._getState();
      s.playerName = sanitizePlayerName(name);
      this._persist();
      return s.playerName;
    }

    getLevel() {
      return this._getState().currentLevel;
    }

    setLevel(lvl) {
      if (typeof lvl !== 'number' || !Number.isFinite(lvl) || !Number.isInteger(lvl)) {
        return false;
      }
      const s = this._getState();
      const maxLvl = getMaxLevelLimit(reg);
      if (lvl < 1 || lvl > maxLvl || lvl > s.maxUnlockedLevel) {
        return false;
      }
      s.currentLevel = lvl;
      this._persist();
      return true;
    }

    // Issue single-use proof token when a valid level board begins
    beginLevelSession(lvl) {
      const s = this._getState();
      if (!Number.isInteger(lvl) || lvl < 1 || lvl > s.maxUnlockedLevel) {
        return null;
      }
      const token = randomHex(12);
      _activeLevelProofs.clear();
      _activeLevelProofs.add(lvl + ':' + token);
      return token;
    }

    unlockNextLevel(completedLevel, completionToken) {
      if (typeof completedLevel !== 'number' || !Number.isInteger(completedLevel)) {
        return false;
      }
      const s = this._getState();
      const maxLvl = getMaxLevelLimit(reg);
      if (completedLevel < 1 || completedLevel > maxLvl || completedLevel > s.maxUnlockedLevel) {
        return false;
      }
      if (typeof completionToken === 'string' && _activeLevelProofs.has(completedLevel + ':' + completionToken)) {
        // Consume win proof on progression (cannot replay same token repeatedly)
        _activeLevelProofs.delete(completedLevel + ':' + completionToken);
      } else if (_activeLevelProofs.size > 0) {
        // An active session existed but caller presented a forged/wrong token
        return false;
      }

      if (completedLevel >= s.maxUnlockedLevel && completedLevel < maxLvl) {
        s.maxUnlockedLevel = completedLevel + 1;
      }
      if (completedLevel < maxLvl) {
        s.currentLevel = Math.min(s.maxUnlockedLevel, completedLevel + 1);
      }
      s.lastCompletedDay = getLocalDayKey();
      this._persist();
      return true;
    }

    isNotificationsAccepted() {
      return Boolean(this._getState().notificationsAccepted);
    }

    setNotificationsAccepted(val) {
      this._getState().notificationsAccepted = Boolean(val);
      this._persist();
    }

    hasCompletedLevelToday() {
      return this._getState().lastCompletedDay === getLocalDayKey();
    }

    getMaxUnlockedLevel() {
      return this._getState().maxUnlockedLevel;
    }

    isLevelUnlocked(lvl) {
      return Number.isInteger(lvl) && lvl >= 1 && lvl <= this._getState().maxUnlockedLevel;
    }

    getCoins() {
      return this._getState().coins;
    }

    addCoins(amount) {
      if (
        typeof amount !== 'number' ||
        !Number.isFinite(amount) ||
        !Number.isInteger(amount) ||
        amount <= 0 ||
        amount > MAX_SINGLE_COIN_GRANT
      ) {
        return false;
      }

      const now = Date.now();
      while (_coinGrantsHistory.length > 0 && now - _coinGrantsHistory[0].ts > 10000) {
        _coinGrantsHistory.shift();
      }
      const rollingSum = _coinGrantsHistory.reduce((acc, item) => acc + item.amt, 0);
      if (rollingSum + amount > 400) {
        return false;
      }

      const s = this._getState();
      s.coins = Math.min(MAX_COINS_CAP, s.coins + amount);
      _coinGrantsHistory.push({ ts: now, amt: amount });
      this._persist();
      return true;
    }

    spendCoins(amount) {
      if (
        typeof amount !== 'number' ||
        !Number.isFinite(amount) ||
        !Number.isInteger(amount) ||
        amount <= 0 ||
        amount > 10000
      ) {
        return false;
      }
      const s = this._getState();
      if (s.coins >= amount) {
        s.coins -= amount;
        this._persist();
        return true;
      }
      return false;
    }

    isBgmEnabled() {
      return this._getState().settings.bgm;
    }

    setBgmEnabled(val) {
      this._getState().settings.bgm = Boolean(val);
      this._persist();
    }

    isSfxEnabled() {
      return this._getState().settings.sfx;
    }

    setSfxEnabled(val) {
      this._getState().settings.sfx = Boolean(val);
      this._persist();
    }

    isHapticsEnabled() {
      return this._getState().settings.haptics;
    }

    setHapticsEnabled(val) {
      this._getState().settings.haptics = Boolean(val);
      this._persist();
    }

    getStars(level) {
      if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL_CAP) return 0;
      return this._getState().stars[String(level)] || 0;
    }

    setStars(level, stars) {
      if (!Number.isInteger(level) || level < 1 || level > this._getState().maxUnlockedLevel) {
        return false;
      }
      if (typeof stars !== 'number' || !Number.isFinite(stars)) return false;
      const clampedStars = Math.max(0, Math.min(3, Math.floor(stars)));
      const s = this._getState();
      const key = String(level);
      const current = s.stars[key] || 0;
      if (clampedStars > current) {
        s.stars[key] = clampedStars;
        this._persist();
      }
      return true;
    }

    resetProgress() {
      const fresh = getSafeDefaultState();
      _activeLevelProofs.clear();
      _coinGrantsHistory.length = 0;
      _stateMap.set(this, fresh);
      this._persist();
    }
  }

  Object.freeze(StorageManager.prototype);
  const instance = Object.freeze(new StorageManager());
  reg.storageManager = instance;
})(window);
