// renderer/annoyances/session-expiring.js
// Toast-style session-expiring countdown that resets instead of actually expiring.

const id = 'session-expiring';

const triggerCondition = { type: 'timer', delay: 90000 };

const priority = 2;

let popupElement = null;
let intervalRef = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function render(layer, scheduler) {
  let remaining = 120;

  const popup = el('div', 'session-popup');

  const icon = el('div', 'session-icon');
  icon.textContent = '⚠️';
  popup.appendChild(icon);

  const content = el('div', 'session-content');

  const heading = document.createElement('h4');
  heading.textContent = 'Session Expiring';
  content.appendChild(heading);

  // Build the paragraph using DOM methods to avoid innerHTML
  const desc = document.createElement('p');
  desc.appendChild(document.createTextNode('Your session will expire in '));
  const timerEl = el('span', 'session-timer');
  timerEl.textContent = '2:00';
  desc.appendChild(timerEl);
  content.appendChild(desc);

  const extendBtn = el('button', 'btn primary');
  extendBtn.textContent = 'Extend Session';
  content.appendChild(extendBtn);

  popup.appendChild(content);
  layer.appendChild(popup);

  popupElement = popup;

  intervalRef = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      // Reset — never actually expires
      remaining = 120;
    }
    timerEl.textContent = formatTime(remaining);
  }, 1000);

  extendBtn.addEventListener('click', () => {
    remaining = 120;
    timerEl.textContent = '2:00';
    // Does NOT remove the popup
  });
}

function dismiss() {
  if (intervalRef !== null) {
    clearInterval(intervalRef);
    intervalRef = null;
  }
  if (popupElement) {
    popupElement.remove();
    popupElement = null;
  }
}

export const sessionExpiring = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
