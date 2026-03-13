// renderer/annoyances/auto-play-music.js
// Plays a looping C major scale via Web Audio API with a buried volume control.

const id = 'auto-play-music';

const triggerCondition = { type: 'passive', delay: 30000 };

const priority = 1;

// C major scale notes (Hz) — ascending then descending
const NOTES = [261.63, 293.66, 329.63, 349.23, 392.00, 349.23, 329.63, 293.66];
const NOTE_DURATION = 0.8;   // seconds each note sounds
const NOTE_INTERVAL = 0.9;   // seconds between note starts

let audioCtx = null;
let gainNode = null;
let oscillators = [];
let noteTimers = [];
let loopTimer = null;
let settingsPanelEl = null;
let settingsClickHandler = null;

function playScale() {
  if (!audioCtx) return;

  NOTES.forEach((freq, i) => {
    const timer = setTimeout(() => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.connect(gainNode);
      osc.start();
      osc.stop(audioCtx.currentTime + NOTE_DURATION);
      oscillators.push(osc);

      osc.onended = () => {
        const idx = oscillators.indexOf(osc);
        if (idx !== -1) oscillators.splice(idx, 1);
      };
    }, i * NOTE_INTERVAL * 1000);

    noteTimers.push(timer);
  });
}

function startLoop() {
  playScale();
  const totalDuration = NOTES.length * NOTE_INTERVAL * 1000;
  loopTimer = setInterval(playScale, totalDuration);
}

function buildSettingsPanel() {
  const panel = document.createElement('div');
  panel.className = 'settings-panel';
  panel.id = 'auto-play-settings-panel';

  const title = document.createElement('h3');
  title.textContent = 'Settings';
  panel.appendChild(title);

  // Category: Audio
  const audioCat = document.createElement('div');
  audioCat.className = 'settings-category';
  audioCat.textContent = '🔊 Audio';
  panel.appendChild(audioCat);

  const audioSub = document.createElement('div');
  audioSub.className = 'settings-subcategory';
  panel.appendChild(audioSub);

  audioCat.addEventListener('click', () => {
    audioSub.classList.toggle('open');
  });

  // Subcategory: Advanced
  const advancedCat = document.createElement('div');
  advancedCat.className = 'settings-category';
  advancedCat.textContent = 'Advanced';
  audioSub.appendChild(advancedCat);

  const advancedSub = document.createElement('div');
  advancedSub.className = 'settings-subcategory';
  audioSub.appendChild(advancedSub);

  advancedCat.addEventListener('click', () => {
    advancedSub.classList.toggle('open');
  });

  // Buried, unlabeled volume slider
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'settings-volume-slider';
  slider.min = 0;
  slider.max = 100;
  slider.value = 30; // corresponds to 0.03 gain
  slider.addEventListener('input', () => {
    if (gainNode) {
      gainNode.gain.value = slider.value / 1000;
    }
  });
  advancedSub.appendChild(slider);

  // Close button — small and easy to miss
  const closeBtn = document.createElement('button');
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = 'position:absolute;top:8px;right:8px;background:none;border:none;cursor:pointer;color:#aaa;font-size:12px;';
  closeBtn.addEventListener('click', () => {
    panel.remove();
    settingsPanelEl = null;
  });
  panel.style.position = 'fixed';
  panel.appendChild(closeBtn);

  return panel;
}

function activate() {
  // Set up audio
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.03;
  gainNode.connect(audioCtx.destination);

  startLoop();

  // Attach click handler to the Settings sidebar item
  settingsClickHandler = (e) => {
    const link = e.target.closest('.sidebar-item a');
    if (!link) return;
    if (link.textContent.trim().toLowerCase() !== 'settings') return;

    e.preventDefault();
    e.stopPropagation();

    if (settingsPanelEl && document.body.contains(settingsPanelEl)) {
      settingsPanelEl.remove();
      settingsPanelEl = null;
      return;
    }

    settingsPanelEl = buildSettingsPanel();
    document.body.appendChild(settingsPanelEl);
  };

  document.addEventListener('click', settingsClickHandler, true);
}

function dismiss() {
  // Stop all timers
  noteTimers.forEach(t => clearTimeout(t));
  noteTimers = [];
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }

  // Stop oscillators
  oscillators.forEach(osc => {
    try { osc.stop(); } catch (_) { /* already stopped */ }
  });
  oscillators = [];

  // Close audio context
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
  gainNode = null;

  // Remove settings panel
  if (settingsPanelEl) {
    settingsPanelEl.remove();
    settingsPanelEl = null;
  }

  // Remove listener
  if (settingsClickHandler) {
    document.removeEventListener('click', settingsClickHandler, true);
    settingsClickHandler = null;
  }
}

export const autoPlayMusic = {
  id,
  triggerCondition,
  priority,
  activate,
  dismiss,
};
