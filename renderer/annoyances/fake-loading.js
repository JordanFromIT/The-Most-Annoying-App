// renderer/annoyances/fake-loading.js
// Fake loading spinner that blocks interaction. 50% chance of a wrong-axis vertical-fill variant.

const id = 'fake-loading';

const triggerCondition = { type: 'random', event: 'click', chance: 0.2 };

const priority = 3;

const repeatable = true;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function render(layer, scheduler) {
  // Avoid stacking multiple overlays
  if (layer.querySelector('.loading-overlay')) return;

  const useWrongAxis = Math.random() < 0.5;

  const overlay = el('div', 'annoyance-overlay loading-overlay');

  const backdrop = el('div', 'backdrop');
  overlay.appendChild(backdrop);

  const box = el('div', 'loading-box');

  const spinnerIcon = el('div', 'loading-spinner-icon');
  spinnerIcon.textContent = '⟳';
  box.appendChild(spinnerIcon);

  const loadingText = document.createElement('p');
  loadingText.textContent = 'Loading...';
  box.appendChild(loadingText);

  let barContainer, fillEl;

  if (useWrongAxis) {
    barContainer = el('div', 'wrong-axis-bar');
    fillEl = el('div', 'wrong-axis-fill');
    barContainer.appendChild(fillEl);
  } else {
    barContainer = el('div', 'loading-bar');
    fillEl = el('div', 'loading-fill');
    barContainer.appendChild(fillEl);
  }

  box.appendChild(barContainer);

  const percentEl = el('div', 'loading-percent');
  percentEl.textContent = '0%';
  box.appendChild(percentEl);

  overlay.appendChild(box);
  layer.appendChild(overlay);

  // Animation
  const totalDuration = 3000 + Math.random() * 5000;
  const rampDuration = totalDuration * 0.4;   // first 40%: ramp 0→99%
  const stallDuration = totalDuration * 0.6;  // last 60%: stall at 99%

  let startTime = null;

  function applyProgress(pct) {
    percentEl.textContent = Math.floor(pct) + '%';
    if (useWrongAxis) {
      fillEl.style.height = pct + '%';
    } else {
      fillEl.style.width = pct + '%';
    }
  }

  function animate(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;

    let pct;
    if (elapsed < rampDuration) {
      // Quick ramp: 0 → 99 over rampDuration
      pct = (elapsed / rampDuration) * 99;
    } else if (elapsed < totalDuration) {
      // Stall at 99
      pct = 99;
    } else {
      // Done — jump to 100 and clean up
      applyProgress(100);
      setTimeout(() => {
        overlay.remove();
        scheduler.dismiss(id);
      }, 150);
      return;
    }

    applyProgress(pct);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

function dismiss() {
  // Overlay is self-removing; nothing persistent to clean up.
  const existing = document.querySelector('.loading-overlay');
  if (existing) existing.remove();
}

export const fakeLoading = {
  id,
  triggerCondition,
  priority,
  repeatable,
  render,
  dismiss,
};
