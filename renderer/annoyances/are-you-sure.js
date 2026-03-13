// renderer/annoyances/are-you-sure.js
// Guilt-trip confirmation dialog chained from rate-us. Chains to 'captcha' on dismiss.

const id = 'are-you-sure';

const triggerCondition = { type: 'chain' };

const priority = 2;

const chain = 'captcha';

let overlayElement = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function render(layer, scheduler) {
  const overlay = el('div', 'annoyance-overlay');

  const backdrop = el('div', 'backdrop');
  overlay.appendChild(backdrop);

  const modal = el('div', 'confirm-modal');

  const heading = document.createElement('h2');
  heading.textContent = 'Are you sure?';
  modal.appendChild(heading);

  const desc = document.createElement('p');
  desc.textContent =
    "Are you sure you don't want to rate us? Your feedback helps us make the app even more annoying.";
  modal.appendChild(desc);

  const guiltTrip = el('p', 'guilt-trip');
  guiltTrip.textContent =
    'The developers spent *weeks* on this. The least you could do is click a star.';
  modal.appendChild(guiltTrip);

  const actions = el('div', 'confirm-actions');

  // Primary: go back and rate
  const goBackBtn = el('button', 'btn primary');
  goBackBtn.textContent = 'Go Back and Rate';
  actions.appendChild(goBackBtn);

  // Secondary: heartless close
  const closeBtn = el('button', 'btn secondary');
  closeBtn.textContent = "I'm heartless, close it";
  actions.appendChild(closeBtn);

  modal.appendChild(actions);
  overlay.appendChild(modal);
  layer.appendChild(overlay);
  overlayElement = overlay;

  goBackBtn.addEventListener('click', () => {
    overlay.remove();
    overlayElement = null;

    // Remove 'are-you-sure' from active without triggering dismiss/chain
    scheduler.state.active.delete(id);

    // Clear rate-us from shown so it can be re-rendered
    scheduler.state.shown.delete('rate-us');

    // Find and re-render the rate-us module
    const rateModule = scheduler.modules.find((m) => m.id === 'rate-us');
    if (rateModule) {
      scheduler._render(rateModule);
    }
  });

  closeBtn.addEventListener('click', () => {
    overlay.remove();
    overlayElement = null;
    scheduler.dismiss(id);
  });
}

function dismiss() {
  if (overlayElement) {
    overlayElement.remove();
    overlayElement = null;
  }
}

export const areYouSure = {
  id,
  triggerCondition,
  priority,
  chain,
  render,
  dismiss,
};
