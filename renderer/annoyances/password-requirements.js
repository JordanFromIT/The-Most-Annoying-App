// renderer/annoyances/password-requirements.js
// Progressively reveals increasingly absurd password requirements on input focus.

const id = 'password-requirements';

const triggerCondition = { type: 'inputFocus' };

const priority = 2;

const repeatable = true;

const REQUIREMENTS = [
  { label: 'Uppercase letter', regex: /[A-Z]/ },
  { label: 'Lowercase letter', regex: /[a-z]/ },
  { label: 'Number', regex: /[0-9]/ },
  { label: 'Special character (!@#$%^&*)', regex: /[!@#$%^&*]/ },
  { label: 'Emoji (😀–🧿)', regex: /[\u{1F600}-\u{1F9FF}]/u },
  { label: 'Prime number (e.g. 7, 13, 47)', regex: /\b(2|3|5|7|11|13|17|19|23|29|31|37|41|43|47)\b/ },
  { label: 'Latin word (carpe, veni, cogito…)', regex: /(carpe|veni|vidi|vici|cogito|ergo|sum|amor|veritas|lux)/i },
  { label: 'Exactly 42 characters', regex: /^.{42}$/ },
];

let popupElement = null;
let revealedCount = 1;
let inputHandler = null;
let blurHandler = null;
let activeInput = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function buildPopup() {
  const popup = el('div', 'password-requirements');

  const heading = document.createElement('h4');
  heading.textContent = 'Password Requirements';
  popup.appendChild(heading);

  const list = el('ul');
  list.id = 'pw-req-list';
  popup.appendChild(list);

  return popup;
}

function updateList(popup, value) {
  const list = popup.querySelector('#pw-req-list');
  if (!list) return;

  clearChildren(list);

  for (let i = 0; i < revealedCount; i++) {
    const req = REQUIREMENTS[i];
    const met = req.regex.test(value);
    const item = el('li', met ? 'met' : 'unmet');
    item.textContent = (met ? '✓ ' : '✗ ') + req.label;
    list.appendChild(item);
  }
}

function checkAndReveal(value) {
  if (revealedCount >= REQUIREMENTS.length) return;

  // Check all currently revealed requirements
  const allMet = REQUIREMENTS.slice(0, revealedCount).every(req => req.regex.test(value));
  if (allMet) {
    revealedCount += 1;
  }
}

function render(layer, scheduler) {
  // Guard: don't stack
  if (document.querySelector('.password-requirements')) return;

  revealedCount = 1;

  const popup = buildPopup();
  document.body.appendChild(popup);
  popupElement = popup;

  // Find a focused input (or any text input to attach to)
  activeInput = document.activeElement;
  if (!activeInput || (activeInput.tagName !== 'INPUT' && activeInput.tagName !== 'TEXTAREA')) {
    // Try to find any text input in the feedback form
    activeInput = document.querySelector('.form-group input[type="text"], .form-group textarea');
  }

  // Initial render
  updateList(popup, activeInput ? activeInput.value : '');

  inputHandler = (e) => {
    const value = e.target.value;
    checkAndReveal(value);
    updateList(popup, value);
  };

  blurHandler = () => {
    dismiss();
    if (scheduler) scheduler.dismiss(id);
  };

  if (activeInput) {
    activeInput.addEventListener('input', inputHandler);
    activeInput.addEventListener('blur', blurHandler);
  }
}

function dismiss() {
  if (activeInput && inputHandler) {
    activeInput.removeEventListener('input', inputHandler);
    inputHandler = null;
  }
  if (activeInput && blurHandler) {
    activeInput.removeEventListener('blur', blurHandler);
    blurHandler = null;
  }
  activeInput = null;

  if (popupElement) {
    popupElement.remove();
    popupElement = null;
  }
}

export const passwordRequirements = {
  id,
  triggerCondition,
  priority,
  repeatable,
  render,
  dismiss,
};
