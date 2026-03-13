// renderer/annoyances/update-banner.js
// Persistent update banner inserted below the title bar — no dismiss option.

const id = 'update-banner';

const triggerCondition = { type: 'timer', delay: 75000 };

const priority = 2;

let bannerElement = null;
let remindTimer = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function buildBanner(scheduler) {
  const banner = el('div', 'update-banner');

  const icon = el('span', 'update-icon');
  icon.textContent = '🔄';
  banner.appendChild(icon);

  const text = el('span', 'update-text');
  text.textContent = 'A new version of The Most Annoying App is available! (v2.0 — now 200% more annoying)';
  banner.appendChild(text);

  const actions = el('div', 'update-actions');

  const restartBtn = el('button', 'btn primary');
  restartBtn.textContent = 'Restart Now';
  restartBtn.addEventListener('click', () => {
    location.reload();
  });
  actions.appendChild(restartBtn);

  const remindBtn = el('button', 'btn secondary');
  remindBtn.textContent = 'Remind Me In 5 Minutes';
  remindBtn.addEventListener('click', () => {
    if (bannerElement) {
      bannerElement.remove();
      bannerElement = null;
    }
    remindTimer = setTimeout(() => {
      // Re-render the banner
      renderBanner(scheduler);
    }, 300000);
  });
  actions.appendChild(remindBtn);

  banner.appendChild(actions);
  return banner;
}

function renderBanner(scheduler) {
  // Guard: don't stack banners
  if (document.querySelector('.update-banner')) return;

  const titleBar = document.getElementById('title-bar');
  if (!titleBar) return;

  const banner = buildBanner(scheduler);
  titleBar.insertAdjacentElement('afterend', banner);
  bannerElement = banner;
}

function render(layer, scheduler) {
  renderBanner(scheduler);
}

function dismiss() {
  if (remindTimer) {
    clearTimeout(remindTimer);
    remindTimer = null;
  }
  if (bannerElement) {
    bannerElement.remove();
    bannerElement = null;
  }
  // Also remove any orphaned banners
  const existing = document.querySelector('.update-banner');
  if (existing) existing.remove();
}

export const updateBanner = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
