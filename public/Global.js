/**
 * 🎵 Global JS — central settings and UI behavior
 * - Applies settings from localStorage ('user_settings_v3') across pages
 * - Applies theme (dark/light), font-family, and root font-size
 * - Plays UI sounds (click/typing/toggle/save) according to settings
 * - Listens for storage events to apply changes from Settings page in other tabs
 */

(function initGlobal() {
  'use strict';

  // Default settings
  const DEFAULT_SETTINGS = {
    theme: 'light',
    textSize: '16',
    fontFamily: "system-ui, -apple-system, sans-serif",
    language: 'en',
    notifications: true,
    autoSave: true,
    soundEffects: true,
    clickSound: 'Sounds/Default-Click.mp3',
    typingSound: 'Sounds/Default-Key.mp3',
  };

  // Load settings from localStorage
  function getSettings() {
    try {
      const stored = localStorage.getItem('user_settings_v3');
      const parsed = stored ? JSON.parse(stored) : {};
      return Object.assign({}, DEFAULT_SETTINGS, parsed || {});
    } catch (e) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  // Play a sound based on type
  function playSoundGlobal(soundType) {
    try {
      const settings = getSettings();
      if (!settings.soundEffects) return;

      // Lazy-initialize audio cache on first use
      if (!window.__globalAudioCache) window.__globalAudioCache = {};
      const cache = window.__globalAudioCache;

      // Map soundType to settings key
      const typeToKey = {
        click: 'clickSound',
        typing: 'typingSound',
        toggle: 'toggleSound',
        save: 'saveSound'
      };

      const key = typeToKey[soundType];
      if (!key) return;

      const soundFile = settings[key];
      if (!soundFile || soundFile === 'none') return;

      // If we already have a preloaded Audio object for this file, reuse it
      let audio = cache[soundFile];
      if (!audio) {
        audio = new Audio(soundFile);
        audio.preload = 'auto';
        audio.volume = 0.5;
        cache[soundFile] = audio;
      }

      try {
        audio.currentTime = 0;
        audio.play().catch(() => {
          // Create a quick clone to allow overlapping playback
          try {
            const clone = new Audio(soundFile);
            clone.volume = audio.volume;
            clone.play().catch(() => {});
          } catch (e) {}
        });
      } catch (err) {
        console.warn('Audio playback error', err);
      }
    } catch (e) {
      console.warn('⚠️ Global sound playback error:', e);
    }
  }

  // Update audio cache sources when settings change
  function updateAudioSources(settings) {
    try {
      if (!settings) settings = getSettings();
      if (!window.__globalAudioCache) window.__globalAudioCache = {};
      const cache = window.__globalAudioCache;
      const keys = ['clickSound', 'typingSound', 'toggleSound', 'saveSound'];
      keys.forEach(k => {
        const file = settings[k];
        if (!file || file === 'none') return;
        if (!cache[file]) {
          const a = new Audio(file);
          a.preload = 'auto';
          a.volume = 0.5;
          cache[file] = a;
        }
      });
    } catch (e) {
      // ignore
    }
  }

  // Apply settings across the current page
  // DEFINED FIRST - before being referenced by event listeners
  function applySettings(settings) {
    if (!settings) settings = getSettings();

    // Update audio sources FIRST
    updateAudioSources(settings);

    // Theme
    try {
      document.documentElement.classList.toggle('dark-theme', settings.theme === 'dark');
      console.log('✅ Theme applied:', settings.theme);
    } catch (e) {
      console.warn('Theme apply error:', e);
    }

    // Root font-size
    try {
      const sizePx = (settings.textSize && Number(settings.textSize)) ? Number(settings.textSize) : 16;
      document.documentElement.style.setProperty('--root-font-size', `${sizePx}px`);
      document.documentElement.style.fontSize = `${sizePx}px`;
      console.log('✅ Font size applied:', sizePx);
    } catch (e) {
      console.warn('Font size apply error:', e);
    }

    // Font family
    try {
      const ff = settings.fontFamily || DEFAULT_SETTINGS.fontFamily;
      document.body.style.fontFamily = ff;
      console.log('✅ Font family applied:', ff);
    } catch (e) {
      console.warn('Font family apply error:', e);
    }

    // Language translations
    try {
      if (window.TRANSLATIONS && settings.language) {
        const dict = window.TRANSLATIONS[settings.language] || window.TRANSLATIONS.en;
        document.querySelectorAll('[data-i18n]').forEach(el => {
          const key = el.getAttribute('data-i18n');
          if (dict && dict[key]) el.textContent = dict[key];
        });
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
          const key = el.getAttribute('data-i18n-title');
          if (dict && dict[key]) {
            el.setAttribute('aria-label', dict[key]);
            el.setAttribute('title', dict[key]);
          }
        });
        console.log('✅ Language applied:', settings.language);
      }
    } catch (e) {
      console.warn('Language apply error:', e);
    }
  }

  // Initialize global event listeners
  function initializeGlobalListeners() {
    console.log('🎤 Initializing global event listeners...');

    // ===== CLICK SOUNDS =====
    document.addEventListener('click', function(event) {
      const target = event.target.closest('button, a, [role="button"], .btn, [data-clickable], .bubble');
      
      if (target && 
          !target.closest('.settings-btn') && 
          !target.closest('.mini-btn') &&
          !target.closest('input[type="checkbox"]') &&
          !target.closest('input[type="radio"]')) {
        console.log('🎵 Click event triggered on:', target);
        playSoundGlobal('click');
      }
    }, true);

    // ===== TYPING SOUNDS =====
    document.addEventListener('input', function(event) {
      if (event.target.matches('input[type="text"], input:not([type]), textarea, [contenteditable]') &&
          !event.target.matches('input[readonly]')) {
        console.log('🎵 Typing event triggered');
        playSoundGlobal('typing');
      }
    }, true);

    // ===== TOGGLE SOUNDS =====
    document.addEventListener('change', function(event) {
      if (event.target.matches('input[type="checkbox"], input[type="radio"], .toggle-label input, [role="switch"]')) {
        console.log('🎵 Toggle event triggered on:', event.target);
        playSoundGlobal('toggle');
      }
    }, true);

    // ===== SAVE SOUNDS =====
    // Listen for form submissions first
    document.addEventListener('submit', function(e) {
      console.log('🎵 Submit event triggered');
      playSoundGlobal('save');
    }, true);

    // Also attach to save/submit buttons explicitly
    document.addEventListener('click', function(event) {
      const target = event.target.closest('button[type="submit"], button.save, button.save-btn, button[name="save"], .save-button, [data-action="save"], .floating-action');
      if (target) {
        const text = target.textContent.toLowerCase();
        if (text.includes('save') || text.includes('submit') || text.includes('create') || text.includes('✓')) {
          console.log('🎵 Save button clicked:', target);
          playSoundGlobal('save');
        }
      }
    }, true);

    console.log('✅ Event listeners attached');
  }

  // Listen to storage changes from other tabs
  window.addEventListener('storage', function(event) {
    if (event.key === 'user_settings_v3') {
      try {
        const newVal = event.newValue ? JSON.parse(event.newValue) : null;
        if (newVal) {
          console.log('🔄 Storage event detected, applying settings from another tab');
          applySettings(Object.assign({}, DEFAULT_SETTINGS, newVal));
        }
      } catch (e) {
        console.warn('Failed to apply settings from storage event', e);
      }
    }
  });

  // Listen for same-tab settings updates
  window.addEventListener('user_settings_v3_changed', function(e) {
    try {
      const newVal = e?.detail || null;
      if (newVal) {
        console.log('🔁 Custom event detected, applying settings from same tab');
        applySettings(Object.assign({}, DEFAULT_SETTINGS, newVal));
      } else {
        applySettings(getSettings());
      }
    } catch (err) {
      console.warn('Failed to apply settings from custom event', err);
    }
  });

  // Initialize
  function initialize() {
    console.log('🎵 Global JS initializing...');
    initializeGlobalListeners();
    applySettings(getSettings());
    console.log('🎵 Global JS initialized ✅');
  }

  // Initialize on DOM ready or immediately if already loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

  // Export for manual use
  window.playSoundGlobal = playSoundGlobal;
  window.applyGlobalSettings = applySettings;
})();