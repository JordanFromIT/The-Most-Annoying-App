// renderer/annoyances/cookie-banner.js
// Cookie consent banner with 47 absurd tracking categories.

const id = 'cookie-banner';

const triggerCondition = { type: 'launch', delay: 0 };

const priority = 2;

const trackingCategories = [
  'Strictly Necessary',
  'Functional',
  'Analytics',
  'Performance',
  'Advertising',
  'Social Media',
  'Personalization',
  'A/B Testing',
  'Session Recording',
  'Heatmap Tracking',
  'Eye Tracking (Simulated)',
  'Keyboard Dynamics',
  'Mouse Movement Profiling',
  'Scroll Depth Analytics',
  'Rage Click Detection',
  'Tab Switching Monitoring',
  'Copy/Paste Surveillance',
  'Font Rendering Fingerprinting',
  'Battery Level Tracking',
  'Network Speed Profiling',
  'Time Zone Exploitation',
  'Language Preference Mining',
  'Screen Resolution Harvesting',
  'Color Depth Analysis',
  'Touch Pressure Sensing',
  'Gyroscope Data Collection',
  'Ambient Light Monitoring',
  'Bluetooth Device Scanning',
  'USB Device Fingerprinting',
  'Audio Context Fingerprinting',
  'WebGL Renderer Profiling',
  'Canvas Fingerprinting',
  'CPU Core Counting',
  'Memory Size Estimation',
  'Plugin Enumeration',
  'Installed Font Detection',
  'Do Not Track Ignoring',
  'Incognito Detection',
  'Cross-Device Linking',
  'Probabilistic Matching',
  'Deterministic Matching',
  'Cohort Analysis',
  'Interest-Based Profiling',
  'Location Inference',
  'Emotional State Estimation',
  'Purchase Intent Prediction',
  'Life Event Detection',
];

let bannerElement = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function buildTogglesPanel() {
  const panel = el('div', 'cookie-preferences');
  panel.id = 'cookie-preferences-panel';
  panel.style.display = 'none';

  const subtitle = el('p', 'cookie-pref-subtitle');
  subtitle.textContent =
    'Showing all 47 consent categories. All are enabled by default because we really, really need this data.';
  panel.appendChild(subtitle);

  const togglesContainer = el('div', 'cookie-toggles');

  trackingCategories.forEach((cat, i) => {
    const row = el('div', 'cookie-toggle-row');
    const label = el('label');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    if (i === 0) checkbox.disabled = true;

    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(' ' + cat));

    if (i === 0) {
      const tag = el('span', 'required-tag');
      tag.textContent = 'Required';
      label.appendChild(tag);
    }

    row.appendChild(label);
    togglesContainer.appendChild(row);
  });

  panel.appendChild(togglesContainer);

  const saveWrapper = el('div');
  saveWrapper.style.marginTop = '12px';

  const saveBtn = el('button', 'btn primary');
  saveBtn.id = 'cookie-save-prefs';
  saveBtn.textContent = 'Save Preferences';
  saveWrapper.appendChild(saveBtn);
  panel.appendChild(saveWrapper);

  return panel;
}

function render(layer, scheduler) {
  const banner = el('div', 'cookie-banner');
  banner.id = 'cookie-banner-el';

  // --- Top row: text + action buttons ---
  const content = el('div', 'cookie-content');

  const textBlock = el('div', 'cookie-text');

  const heading = document.createElement('h3');
  heading.textContent = '🍪 We value your privacy';
  textBlock.appendChild(heading);

  const desc = document.createElement('p');
  desc.textContent =
    'We and our 312 partners use cookies and other tracking technologies to personalise your ' +
    'experience, analyse traffic, and serve targeted advertising. By clicking "Accept All" you ' +
    'consent to our use of 47 tracking technologies including session recording, canvas ' +
    'fingerprinting, rage-click detection, and life event detection. You can manage granular ' +
    'preferences below — though honestly, they\'re all pre-selected for your convenience.';
  textBlock.appendChild(desc);

  content.appendChild(textBlock);

  const actions = el('div', 'cookie-actions');

  const acceptBtn = el('button', 'btn primary');
  acceptBtn.id = 'cookie-accept-all';
  acceptBtn.textContent = 'Accept All';
  actions.appendChild(acceptBtn);

  const manageBtn = el('button', 'btn secondary');
  manageBtn.id = 'cookie-manage-prefs';
  manageBtn.textContent = 'Manage Preferences';
  actions.appendChild(manageBtn);

  content.appendChild(actions);
  banner.appendChild(content);

  // --- Preferences panel ---
  const prefsPanel = buildTogglesPanel();
  banner.appendChild(prefsPanel);

  layer.appendChild(banner);
  bannerElement = banner;

  // Accept All
  acceptBtn.addEventListener('click', () => {
    dismiss();
    scheduler.dismiss(id);
  });

  // Toggle preferences panel
  manageBtn.addEventListener('click', () => {
    prefsPanel.style.display = prefsPanel.style.display === 'none' ? 'block' : 'none';
  });

  // Save Preferences
  banner.querySelector('#cookie-save-prefs').addEventListener('click', () => {
    dismiss();
    scheduler.dismiss(id);
  });
}

function dismiss() {
  if (bannerElement) {
    bannerElement.remove();
    bannerElement = null;
  }
}

export const cookieBanner = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
