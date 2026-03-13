// renderer/annoyances/captcha.js
// Canvas-rendered CAPTCHA as the final link in the rating chain.

const id = 'captcha';

const triggerCondition = { type: 'chain' };

const priority = 3;

const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

let overlayElement = null;
let currentCaptchaText = '';

function generateText(length) {
  let text = '';
  for (let i = 0; i < length; i++) {
    text += CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }
  return text;
}

function drawCaptcha(canvas, text) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Background
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, w, h);

  // Noise lines
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * w, Math.random() * h);
    ctx.lineTo(Math.random() * w, Math.random() * h);
    ctx.strokeStyle = `hsl(${Math.random() * 360}, 50%, 50%)`;
    ctx.lineWidth = Math.random() * 2 + 0.5;
    ctx.stroke();
  }

  // Characters
  const charSpacing = w / (text.length + 1);
  for (let i = 0; i < text.length; i++) {
    const fontSize = Math.floor(Math.random() * 9) + 24; // 24–32px
    ctx.save();
    const x = charSpacing * (i + 1);
    const y = h / 2 + (Math.random() * 16 - 8);
    ctx.translate(x, y);
    ctx.rotate(Math.random() * 0.6 - 0.3);
    ctx.font = `bold ${fontSize}px monospace`;
    ctx.fillStyle = `hsl(${Math.floor(Math.random() * 360)}, 60%, 35%)`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }

  // Noise dots
  for (let i = 0; i < 100; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 1, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${Math.random() * 360}, 40%, 40%)`;
    ctx.fill();
  }
}

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function render(layer, scheduler) {
  const overlay = el('div', 'annoyance-overlay');

  const backdrop = el('div', 'backdrop');
  overlay.appendChild(backdrop);

  const modal = el('div', 'captcha-modal');

  const heading = document.createElement('h3');
  heading.textContent = "Verify you're human";
  modal.appendChild(heading);

  const canvas = document.createElement('canvas');
  canvas.width = 220;
  canvas.height = 70;
  canvas.className = 'captcha-canvas';
  modal.appendChild(canvas);

  const refreshBtn = el('button', 'captcha-refresh');
  refreshBtn.textContent = '🔄 New image';
  modal.appendChild(refreshBtn);

  const textInput = el('input', 'captcha-input');
  textInput.type = 'text';
  textInput.placeholder = 'Enter text above';
  textInput.autocomplete = 'off';
  textInput.spellcheck = false;
  modal.appendChild(textInput);

  const errorMsg = el('p', 'captcha-error');
  errorMsg.textContent = 'Incorrect. Please try again.';
  errorMsg.style.display = 'none';
  modal.appendChild(errorMsg);

  const verifyBtn = el('button', 'btn primary');
  verifyBtn.textContent = 'Verify';
  modal.appendChild(verifyBtn);

  overlay.appendChild(modal);
  layer.appendChild(overlay);
  overlayElement = overlay;

  function regenerate() {
    currentCaptchaText = generateText(6);
    drawCaptcha(canvas, currentCaptchaText);
    textInput.value = '';
    errorMsg.style.display = 'none';
  }

  regenerate();

  refreshBtn.addEventListener('click', regenerate);

  verifyBtn.addEventListener('click', () => {
    if (textInput.value === currentCaptchaText) {
      overlay.remove();
      overlayElement = null;
      scheduler.dismiss(id);
    } else {
      errorMsg.style.display = 'block';
      regenerate();
    }
  });
}

function dismiss() {
  if (overlayElement) {
    overlayElement.remove();
    overlayElement = null;
  }
}

export const captcha = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
