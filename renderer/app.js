// renderer/app.js
import { Scheduler } from './scheduler.js';
import { allAnnoyances } from './annoyances/index.js';

const annoyanceLayer = document.getElementById('annoyance-layer');
const scheduler = new Scheduler(annoyanceLayer);

// Register all annoyance modules
scheduler.registerAll(allAnnoyances);

// Set up custom title bar controls
document.getElementById('close-btn').addEventListener('click', () => {
  window.electronAPI.attemptClose();
});

// Panic quit: Ctrl+Q / Cmd+Q
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'q') {
    window.electronAPI.forceClose();
  }
});

// Start the annoyance engine
scheduler.start();
