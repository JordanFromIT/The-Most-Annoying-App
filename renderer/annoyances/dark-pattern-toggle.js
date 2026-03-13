// renderer/annoyances/dark-pattern-toggle.js
// Confusingly-worded email preference toggle with quadruple negatives.

const id = 'dark-pattern-toggle';

const triggerCondition = { type: 'timer', delay: 120000 };

const priority = 2;

let popupElement = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function render(layer, scheduler) {
  const popup = el('div', 'dark-pattern-popup');

  const heading = document.createElement('h3');
  heading.textContent = 'Email Preferences';
  popup.appendChild(heading);

  const toggleRow = el('div', 'dark-toggle-row');

  const toggleLabel = el('label', 'dark-toggle-label');

  const labelText = el('span');
  labelText.textContent = "I don't want to not receive no emails";
  toggleLabel.appendChild(labelText);

  const toggleSwitch = el('label', 'toggle-switch');
  const checkbox = el('input');
  checkbox.type = 'checkbox';
  const slider = el('span', 'toggle-slider');
  toggleSwitch.appendChild(checkbox);
  toggleSwitch.appendChild(slider);

  toggleLabel.appendChild(toggleSwitch);
  toggleRow.appendChild(toggleLabel);

  const helpText = el('p', 'dark-toggle-help');
  helpText.textContent = 'Toggle to update your not-unsubscription non-preferences';
  toggleRow.appendChild(helpText);

  popup.appendChild(toggleRow);

  const saveBtn = el('button', 'btn primary');
  saveBtn.textContent = 'Save Confusion';
  saveBtn.style.width = '100%';
  saveBtn.addEventListener('click', () => {
    dismiss();
    scheduler.dismiss(id);
  });
  popup.appendChild(saveBtn);

  layer.appendChild(popup);
  popupElement = popup;
}

function dismiss() {
  if (popupElement) {
    popupElement.remove();
    popupElement = null;
  }
}

export const darkPatternToggle = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
