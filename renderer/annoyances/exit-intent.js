// renderer/annoyances/exit-intent.js
// Intercepts close attempts with a spin-the-wheel popup.

const id = 'exit-intent';

const triggerCondition = { type: 'passive', delay: 0 };

const priority = 3;

const repeatable = true;

const PRIZES = [
  '10% off nothing!',
  'Free air!',
  'A virtual high-five!',
  'Absolutely nothing!',
  'More popups!',
  'A sense of regret!',
];

let shown = false;
let mouseMoveHandler = null;
let ipcCleanup = null;
let closeBtn = null;

function _getCloseBtnCenter() {
  if (!closeBtn) return null;
  const rect = closeBtn.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function _showPopup() {
  shown = true;

  const layer = document.getElementById('annoyance-layer');
  if (!layer) return;

  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'annoyance-overlay';
  overlay.style.zIndex = '3000';

  const backdrop = document.createElement('div');
  backdrop.className = 'backdrop';
  overlay.appendChild(backdrop);

  const modal = document.createElement('div');
  modal.className = 'exit-modal';

  const heading = document.createElement('h2');
  heading.textContent = 'WAIT! Before you go...';
  modal.appendChild(heading);

  const subtext = document.createElement('p');
  subtext.textContent = 'Spin the wheel for an exclusive deal!';
  modal.appendChild(subtext);

  // Wheel container
  const wheelContainer = document.createElement('div');
  wheelContainer.className = 'spin-wheel-container';

  const pointer = document.createElement('div');
  pointer.className = 'wheel-pointer';
  pointer.textContent = '▼';
  wheelContainer.appendChild(pointer);

  const wheel = document.createElement('div');
  wheel.className = 'spin-wheel';

  // Place prize labels around the wheel
  PRIZES.forEach((prize, i) => {
    const segment = document.createElement('div');
    segment.className = 'wheel-segment';
    const angle = (i / PRIZES.length) * 360 + (360 / PRIZES.length / 2);
    const rad = (angle - 90) * (Math.PI / 180);
    const radius = 68;
    const x = 100 + radius * Math.cos(rad);
    const y = 100 + radius * Math.sin(rad);
    segment.style.left = `${x}px`;
    segment.style.top = `${y}px`;
    segment.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    segment.textContent = prize;
    wheel.appendChild(segment);
  });

  wheelContainer.appendChild(wheel);
  modal.appendChild(wheelContainer);

  // Spin button
  const spinBtn = document.createElement('button');
  spinBtn.className = 'btn primary spin-btn';
  spinBtn.textContent = 'SPIN TO WIN!';

  let hasSpun = false;

  spinBtn.addEventListener('click', () => {
    if (hasSpun) return;
    hasSpun = true;
    spinBtn.disabled = true;

    const randomDeg = Math.random() * 1440;
    const totalRotation = 720 + randomDeg;

    wheel.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
    wheel.style.transform = `rotate(${totalRotation}deg)`;

    setTimeout(() => {
      // Determine prize based on final rotation position
      const finalAngle = totalRotation % 360;
      const segmentSize = 360 / PRIZES.length;
      // The pointer is at top (0°). Wheel rotates clockwise, so prize index
      // is based on how much of the wheel has spun past the top.
      const prizeIndex = Math.floor(((360 - finalAngle) % 360) / segmentSize) % PRIZES.length;
      const prize = PRIZES[prizeIndex];

      const resultEl = document.createElement('div');
      resultEl.className = 'spin-result';
      resultEl.textContent = `You won: ${prize}`;
      modal.insertBefore(resultEl, closeLink);
    }, 4500);
  });

  modal.appendChild(spinBtn);

  // "No thanks" close link
  const closeLink = document.createElement('button');
  closeLink.className = 'exit-actually-close';
  closeLink.textContent = 'No thanks, I want to leave';
  closeLink.addEventListener('click', () => {
    if (window.electronAPI && window.electronAPI.forceClose) {
      window.electronAPI.forceClose();
    }
  });
  modal.appendChild(closeLink);

  overlay.appendChild(modal);
  layer.appendChild(overlay);
}

function activate() {
  closeBtn = document.getElementById('close-btn');

  mouseMoveHandler = (e) => {
    if (shown) return;
    const center = _getCloseBtnCenter();
    if (!center) return;
    const dx = e.clientX - center.x;
    const dy = e.clientY - center.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < 40) {
      _showPopup();
    }
  };

  document.addEventListener('mousemove', mouseMoveHandler);

  // Listen for IPC close-attempted event
  if (window.electronAPI && window.electronAPI.onCloseAttempted) {
    ipcCleanup = window.electronAPI.onCloseAttempted(() => {
      if (!shown) {
        _showPopup();
      }
    });
  }
}

function dismiss() {
  if (mouseMoveHandler) {
    document.removeEventListener('mousemove', mouseMoveHandler);
    mouseMoveHandler = null;
  }

  if (ipcCleanup && typeof ipcCleanup === 'function') {
    ipcCleanup();
    ipcCleanup = null;
  }

  shown = false;
  closeBtn = null;

  // Remove any open exit overlays
  const layer = document.getElementById('annoyance-layer');
  if (layer) {
    layer.querySelectorAll('.exit-modal').forEach(el => el.closest('.annoyance-overlay')?.remove());
  }
}

export const exitIntent = {
  id,
  triggerCondition,
  priority,
  repeatable,
  activate,
  dismiss,
};
