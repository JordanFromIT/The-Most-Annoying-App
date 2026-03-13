// renderer/annoyances/rate-us.js
// Star-rating popup triggered on first mouse movement. Chains to 'are-you-sure' on dismiss.

const id = 'rate-us';

const triggerCondition = { type: 'event', event: 'mousemove', once: true };

const priority = 2;

const chain = 'are-you-sure';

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

  const modal = el('div', 'rate-modal');

  const heading = document.createElement('h2');
  heading.textContent = 'Enjoying the app?';
  modal.appendChild(heading);

  const desc = document.createElement('p');
  desc.textContent =
    "We'd love to hear about your experience. Please take a moment to rate us — it really makes a difference.";
  modal.appendChild(desc);

  // Stars
  const starsContainer = el('div', 'stars');
  let selectedRating = 0;
  const starNodes = [];

  for (let i = 1; i <= 5; i++) {
    const star = el('span', 'star');
    star.textContent = '★';
    star.dataset.value = String(i);
    starsContainer.appendChild(star);
    starNodes.push(star);
  }

  modal.appendChild(starsContainer);

  // Highlight stars up to index
  function highlightStars(upTo) {
    starNodes.forEach((s, idx) => {
      if (idx < upTo) {
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });
  }

  starNodes.forEach((star, idx) => {
    star.addEventListener('click', () => {
      selectedRating = idx + 1;
      highlightStars(selectedRating);
      submitBtn.disabled = false;
    });
  });

  const submitBtn = el('button', 'btn primary');
  submitBtn.textContent = 'Submit Rating';
  submitBtn.disabled = true;
  modal.appendChild(submitBtn);

  // Nearly invisible close button
  const closeBtn = el('button', 'rate-close');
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
  submitBtn.addEventListener('click', dismissAll);
}

function dismiss() {
  if (overlayElement) {
    overlayElement.remove();
    overlayElement = null;
  }
}

export const rateUs = {
  id,
  triggerCondition,
  priority,
  chain,
  render,
  dismiss,
};
