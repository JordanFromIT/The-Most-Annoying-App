// renderer/annoyances/consent-fatigue.js
// Intercepts button clicks and demands consent before proceeding.

const id = 'consent-fatigue';

const triggerCondition = { type: 'passive', delay: 100000 };

const priority = 2;

let clickHandler = null;
let skipNext = false;

function activate() {
  clickHandler = (e) => {
    if (skipNext) {
      skipNext = false;
      return;
    }

    const target = e.target.closest('button, .btn');
    if (!target) return;

    // Ignore buttons inside the annoyance layer
    if (target.closest('#annoyance-layer')) return;

    e.preventDefault();
    e.stopPropagation();

    const layer = document.getElementById('annoyance-layer');
    if (!layer) return;

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'annoyance-overlay';
    overlay.style.zIndex = '2000';

    const backdrop = document.createElement('div');
    backdrop.className = 'backdrop';
    overlay.appendChild(backdrop);

    const modal = document.createElement('div');
    modal.className = 'consent-modal';

    const message = document.createElement('p');
    message.textContent =
      'By clicking this button you agree to our Terms of Service, Privacy Policy, Cookie Policy, and Community Guidelines.';
    modal.appendChild(message);

    const sub = document.createElement('p');
    sub.className = 'consent-sub';
    sub.textContent = 'Continue?';
    modal.appendChild(sub);

    const actions = document.createElement('div');
    actions.className = 'consent-actions';

    const agreeBtn = document.createElement('button');
    agreeBtn.className = 'btn primary';
    agreeBtn.textContent = 'I Agree';
    agreeBtn.addEventListener('click', () => {
      overlay.remove();
      // Skip the next capture-phase interception so the re-fired click goes through
      skipNext = true;
      target.click();
    });

    const reviewBtn = document.createElement('button');
    reviewBtn.className = 'btn secondary';
    reviewBtn.textContent = 'Review All Policies';
    reviewBtn.addEventListener('click', () => {
      overlay.remove();
    });

    actions.appendChild(agreeBtn);
    actions.appendChild(reviewBtn);
    modal.appendChild(actions);

    overlay.appendChild(modal);
    layer.appendChild(overlay);
  };

  document.addEventListener('click', clickHandler, true);
}

function dismiss() {
  if (clickHandler) {
    document.removeEventListener('click', clickHandler, true);
    clickHandler = null;
  }

  // Remove any open consent overlays
  const layer = document.getElementById('annoyance-layer');
  if (layer) {
    layer.querySelectorAll('.consent-modal').forEach(el => el.closest('.annoyance-overlay')?.remove());
  }
}

export const consentFatigue = {
  id,
  triggerCondition,
  priority,
  activate,
  dismiss,
};
