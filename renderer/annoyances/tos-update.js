// renderer/annoyances/tos-update.js
// Full-screen Terms of Service modal that must be scrolled to the bottom before accepting.

const id = 'tos-update';

const triggerCondition = { type: 'dismissCount', count: 3 };

const priority = 3;

const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. ';

const PARAGRAPH_TEXT = LOREM.repeat(3);

const SECTIONS = [
  'General Terms and Conditions',
  'User Obligations and Responsibilities',
  'Intellectual Property Rights',
  'Data Collection and Privacy',
  'Limitation of Liability',
  'Arbitration and Dispute Resolution',
  'Acceptable Use Policy',
  'Payment and Subscription Terms',
  'Termination and Account Deletion',
  'Governing Law and Jurisdiction',
];

let overlayElement = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function buildContent() {
  const content = el('div', 'tos-content');

  SECTIONS.forEach(sectionTitle => {
    const heading = document.createElement('h3');
    heading.textContent = sectionTitle;
    content.appendChild(heading);

    for (let i = 0; i < 10; i++) {
      const p = document.createElement('p');
      p.textContent = PARAGRAPH_TEXT;
      content.appendChild(p);
    }
  });

  return content;
}

function render(layer, scheduler) {
  const overlay = el('div', 'annoyance-overlay');

  const backdrop = el('div', 'backdrop');
  overlay.appendChild(backdrop);

  const modal = el('div', 'tos-modal');

  const heading = document.createElement('h2');
  heading.textContent = "We've Updated Our Terms of Service";
  modal.appendChild(heading);

  const subtitle = el('p', 'tos-subtitle');
  subtitle.textContent = 'Please read and accept to continue.';
  modal.appendChild(subtitle);

  const content = buildContent();
  modal.appendChild(content);

  const acceptBtn = el('button', 'btn primary tos-accept');
  acceptBtn.textContent = 'Accept (scroll to bottom first)';
  acceptBtn.disabled = true;
  modal.appendChild(acceptBtn);

  overlay.appendChild(modal);
  layer.appendChild(overlay);
  overlayElement = overlay;

  content.addEventListener('scroll', () => {
    const atBottom = content.scrollHeight - content.scrollTop - content.clientHeight < 10;
    if (atBottom && acceptBtn.disabled) {
      acceptBtn.disabled = false;
      acceptBtn.textContent = 'Accept';
    }
  });

  acceptBtn.addEventListener('click', () => {
    if (!acceptBtn.disabled) {
      dismiss();
      scheduler.dismiss(id);
    }
  });
}

function dismiss() {
  if (overlayElement) {
    overlayElement.remove();
    overlayElement = null;
  }
}

export const tosUpdate = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
