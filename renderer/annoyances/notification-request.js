// renderer/annoyances/notification-request.js
// Chrome-style notification permission dropdown that re-fires on interval.

const id = 'notification-request';

const triggerCondition = { type: 'interval', delay: 10000, interval: 30000 };

const priority = 2;

const repeatable = true;

let promptElement = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function render(layer, scheduler) {
  // Avoid stacking multiple prompts
  if (document.querySelector('.notification-prompt')) return;

  const prompt = el('div', 'notification-prompt');

  const icon = el('span', 'notif-icon');
  icon.textContent = '🔔';
  prompt.appendChild(icon);

  const textBlock = el('div');

  const origin = el('p', 'notif-origin');
  origin.textContent = 'the-most-annoying-app.com wants to';
  textBlock.appendChild(origin);

  const action = el('p', 'notif-action');
  const bold = document.createElement('strong');
  bold.textContent = 'Show notifications';
  action.appendChild(bold);
  textBlock.appendChild(action);

  prompt.appendChild(textBlock);

  const buttons = el('div', 'notif-buttons');

  const blockBtn = el('button', 'notif-btn');
  blockBtn.textContent = 'Block';
  blockBtn.addEventListener('click', () => { dismiss(); scheduler.dismiss(id); });
  buttons.appendChild(blockBtn);

  const allowBtn = el('button', 'notif-btn notif-allow');
  allowBtn.textContent = 'Allow';
  allowBtn.addEventListener('click', () => { dismiss(); scheduler.dismiss(id); });
  buttons.appendChild(allowBtn);

  prompt.appendChild(buttons);

  layer.appendChild(prompt);
  promptElement = prompt;
}

function dismiss() {
  if (promptElement) {
    promptElement.remove();
    promptElement = null;
  }
}

export const notificationRequest = {
  id,
  triggerCondition,
  priority,
  repeatable,
  render,
  dismiss,
};
