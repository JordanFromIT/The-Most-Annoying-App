// renderer/annoyances/newsletter-popup.js
// Newsletter subscription popup with a deliberately tiny, misplaced close button.

const id = 'newsletter-popup';

const triggerCondition = { type: 'timer', delay: 2000 };

const priority = 2;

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

  const modal = el('div', 'newsletter-modal');

  const heading = document.createElement('h2');
  heading.textContent = "Don't miss out! 📬";
  modal.appendChild(heading);

  const desc = document.createElement('p');
  desc.textContent = 'Enter your email to continue using this app that does absolutely nothing.';
  modal.appendChild(desc);

  const form = el('div', 'newsletter-form');

  const input = el('input', 'newsletter-input');
  input.type = 'email';
  input.placeholder = 'you@example.com';
  form.appendChild(input);

  const subscribeBtn = el('button', 'btn primary');
  subscribeBtn.textContent = 'Subscribe';
  form.appendChild(subscribeBtn);

  modal.appendChild(form);

  const finePrint = el('p', 'newsletter-fine-print');
  finePrint.textContent =
    'By subscribing you agree to receive 47 emails per day. Unsubscribe link may or may not work.';
  modal.appendChild(finePrint);

  // Intentionally tiny and misplaced close button
  const closeBtn = el('button', 'newsletter-close');
  closeBtn.textContent = '✕';
  closeBtn.setAttribute('aria-label', 'Close');
  modal.appendChild(closeBtn);

  overlay.appendChild(modal);
  layer.appendChild(overlay);
  overlayElement = overlay;

  function dismissAll() {
    overlay.remove();
    overlayElement = null;
    scheduler.dismiss(id);
  }

  closeBtn.addEventListener('click', dismissAll);
  subscribeBtn.addEventListener('click', dismissAll);
}

function dismiss() {
  if (overlayElement) {
    overlayElement.remove();
    overlayElement = null;
  }
}

export const newsletterPopup = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
