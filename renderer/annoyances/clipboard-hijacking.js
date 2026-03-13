// renderer/annoyances/clipboard-hijacking.js
// Appends an annoying attribution footer to anything the user copies.

const id = 'clipboard-hijacking';

const triggerCondition = { type: 'passive', delay: 0 };

const priority = 1;

const ATTRIBUTION = '\n\n— Shared from The Most Annoying App™ (Download now at https://the-most-annoying-app.fake)';

let copyHandler = null;

function activate() {
  copyHandler = (e) => {
    const selection = window.getSelection().toString();
    e.clipboardData.setData('text/plain', selection + ATTRIBUTION);
    e.preventDefault();
  };

  document.addEventListener('copy', copyHandler);
}

function dismiss() {
  if (copyHandler) {
    document.removeEventListener('copy', copyHandler);
    copyHandler = null;
  }
}

export const clipboardHijacking = {
  id,
  triggerCondition,
  priority,
  activate,
  dismiss,
};
