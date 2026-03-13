// renderer/annoyances/chat-widget.js
// Floating chat support widget with a useless AI bot.

const id = 'chat-widget';

const triggerCondition = { type: 'passive', delay: 45000 };

const priority = 1;

const BOT_RESPONSES = [
  "Have you tried turning it off and on again?",
  "I understand your frustration. Have you tried clearing your cache?",
  "Let me transfer you to another department. Please hold.",
  "I'm sorry, I didn't understand that. Can you rephrase?",
  "Our team is looking into this. Expected resolution: 3-5 business years.",
  "Have you read our FAQ? It doesn't have the answer either, but you should read it.",
  "I'm just a bot. I can't actually help you. But I appreciate the chat! 😊",
  "Error: empathy module not found.",
];

let widgetEl = null;
let bubbleEl = null;
let windowEl = null;
let messagesEl = null;
let inputEl = null;
let autoOpenTimer = null;
let typingTimer = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function showWindow() {
  bubbleEl.style.display = 'none';
  windowEl.classList.add('open');
}

function hideWindow() {
  windowEl.classList.remove('open');
  bubbleEl.style.display = 'flex';
}

function addMessage(text, type) {
  const msg = el('div', `chat-msg ${type}`);
  msg.textContent = text;
  messagesEl.appendChild(msg);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return msg;
}

function sendUserMessage() {
  const text = inputEl.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  inputEl.value = '';

  // Show typing indicator
  const typingMsg = addMessage('...', 'bot typing');

  // Random delay 8–30 seconds
  const delay = 8000 + Math.random() * 22000;
  typingTimer = setTimeout(() => {
    typingMsg.remove();
    const response = BOT_RESPONSES[Math.floor(Math.random() * BOT_RESPONSES.length)];
    addMessage(response, 'bot');
  }, delay);
}

function activate() {
  const layer = document.getElementById('annoyance-layer');
  if (!layer) return;

  // Root widget container
  widgetEl = el('div', 'chat-widget');

  // Chat window (rendered first so it stacks below bubble in DOM, but z-index handles it)
  windowEl = el('div', 'chat-window');

  const header = el('div', 'chat-header');
  header.textContent = 'AppBot Support';

  const minimizeBtn = el('button', 'chat-minimize');
  minimizeBtn.textContent = '−';
  minimizeBtn.title = 'Minimize';
  minimizeBtn.addEventListener('click', hideWindow);
  header.appendChild(minimizeBtn);

  windowEl.appendChild(header);

  messagesEl = el('div', 'chat-messages');

  // Initial bot greeting
  const greeting = el('div', 'chat-msg bot');
  greeting.textContent = "Hi there! I'm AppBot. How can I not help you today?";
  messagesEl.appendChild(greeting);

  windowEl.appendChild(messagesEl);

  const inputArea = el('div', 'chat-input-area');

  inputEl = el('input', 'chat-input');
  inputEl.type = 'text';
  inputEl.placeholder = 'Type a message…';
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendUserMessage();
  });
  inputArea.appendChild(inputEl);

  const sendBtn = el('button', 'chat-send');
  sendBtn.textContent = '➤';
  sendBtn.addEventListener('click', sendUserMessage);
  inputArea.appendChild(sendBtn);

  windowEl.appendChild(inputArea);
  widgetEl.appendChild(windowEl);

  // Floating bubble
  bubbleEl = el('div', 'chat-bubble');

  const bubbleIcon = el('span', 'chat-bubble-icon');
  bubbleIcon.textContent = '💬';
  bubbleEl.appendChild(bubbleIcon);

  const badge = el('span', 'chat-bubble-badge');
  badge.textContent = '1';
  bubbleEl.appendChild(badge);

  bubbleEl.addEventListener('click', () => {
    if (windowEl.classList.contains('open')) {
      hideWindow();
    } else {
      showWindow();
    }
  });

  widgetEl.appendChild(bubbleEl);

  layer.appendChild(widgetEl);

  // Auto-open after 2 seconds
  autoOpenTimer = setTimeout(showWindow, 2000);
}

function dismiss() {
  if (autoOpenTimer) {
    clearTimeout(autoOpenTimer);
    autoOpenTimer = null;
  }
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
  if (widgetEl) {
    widgetEl.remove();
    widgetEl = null;
    bubbleEl = null;
    windowEl = null;
    messagesEl = null;
    inputEl = null;
  }
}

export const chatWidget = {
  id,
  triggerCondition,
  priority,
  activate,
  dismiss,
};
