// renderer/annoyances/mandatory-survey.js
// Multi-page mandatory survey with a backward progress bar.

const id = 'mandatory-survey';

const triggerCondition = { type: 'dismissCount', count: 5 };

const priority = 3;

const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda',
  'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain',
  'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan',
  'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria',
  'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia', 'Cameroon', 'Canada',
  'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros',
  'Congo (Brazzaville)', 'Congo (Kinshasa)', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus',
  'Czech Republic', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic', 'Ecuador',
  'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini',
  'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany',
  'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana',
  'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq',
  'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya',
  'Kiribati', 'Kosovo', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho',
  'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi',
  'Malaysia', 'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius',
  'Mexico', 'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco',
  'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand',
  'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia', 'Norway', 'Oman',
  'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru',
  'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 'Rwanda',
  'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa',
  'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia',
  'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands',
  'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka',
  'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan',
  'Tanzania', 'Thailand', 'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago',
  'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine',
  'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan',
  'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe',
];

const TOTAL_PAGES = 4;

let overlayElement = null;
let currentPage = 1;
let layerRef = null;
let schedulerRef = null;

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function getProgressPct(page) {
  return Math.max(10, ((TOTAL_PAGES - page + 1) / TOTAL_PAGES) * 100);
}

function buildPage1() {
  const frag = document.createDocumentFragment();

  // Full Legal Name
  const nameField = el('div', 'survey-field');
  const nameLabel = el('label');
  nameLabel.textContent = 'Full Legal Name *';
  const nameInput = el('input');
  nameInput.type = 'text';
  nameInput.placeholder = 'As it appears on your birth certificate';
  nameField.appendChild(nameLabel);
  nameField.appendChild(nameInput);
  frag.appendChild(nameField);

  // Mother's Maiden Name
  const maidenField = el('div', 'survey-field');
  const maidenLabel = el('label');
  maidenLabel.textContent = "Mother's Maiden Name *";
  const maidenInput = el('input');
  maidenInput.type = 'text';
  maidenInput.placeholder = 'For security purposes only';
  maidenField.appendChild(maidenLabel);
  maidenField.appendChild(maidenInput);
  frag.appendChild(maidenField);

  // Feeling dropdown (populated with country names)
  const feelField = el('div', 'survey-field');
  const feelLabel = el('label');
  feelLabel.textContent = 'How are you feeling today? *';
  const feelSelect = el('select');
  const defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = '— Select your current feeling —';
  feelSelect.appendChild(defaultOpt);
  COUNTRIES.forEach(country => {
    const opt = document.createElement('option');
    opt.value = country;
    opt.textContent = country;
    feelSelect.appendChild(opt);
  });
  feelField.appendChild(feelLabel);
  feelField.appendChild(feelSelect);
  frag.appendChild(feelField);

  return frag;
}

function buildPage2() {
  const frag = document.createDocumentFragment();

  // Range slider
  const sliderField = el('div', 'survey-field');
  const sliderLabel = el('label');
  sliderLabel.textContent = 'How much do you hate this app? (1–10) *';
  const slider = el('input');
  slider.type = 'range';
  slider.min = 1;
  slider.max = 10;
  slider.value = 5;
  const rangeNote = el('p', 'range-note');
  rangeNote.textContent = '⚠ Values below 7 not accepted';
  sliderField.appendChild(sliderLabel);
  sliderField.appendChild(slider);
  sliderField.appendChild(rangeNote);
  frag.appendChild(sliderField);

  // Textarea — exactly 500 words
  const textField = el('div', 'survey-field');
  const textLabel = el('label');
  textLabel.textContent = 'Describe your frustration in exactly 500 words *';
  const textarea = el('textarea');
  textarea.placeholder = 'Please write exactly 500 words. Not 499. Not 501. 500.';
  textarea.style.height = '120px';
  textField.appendChild(textLabel);
  textField.appendChild(textarea);
  frag.appendChild(textField);

  return frag;
}

function buildPage3() {
  const frag = document.createDocumentFragment();

  // Radio group
  const radioField = el('div', 'survey-field');
  const radioLabel = el('label');
  radioLabel.textContent = 'Would you recommend this app to your worst enemy? *';
  const radioGroup = el('div', 'radio-group');
  const options = ['Yes', 'Definitely Yes', 'Absolutely Yes'];
  options.forEach((opt, i) => {
    const radioLabel2 = el('label');
    const radio = el('input');
    radio.type = 'radio';
    radio.name = 'recommend';
    radio.value = opt;
    if (i === 0) radio.checked = true;
    radioLabel2.appendChild(radio);
    radioLabel2.appendChild(document.createTextNode(' ' + opt));
    radioGroup.appendChild(radioLabel2);
  });
  radioField.appendChild(radioLabel);
  radioField.appendChild(radioGroup);
  frag.appendChild(radioField);

  // Blood type
  const bloodField = el('div', 'survey-field');
  const bloodLabel = el('label');
  bloodLabel.textContent = 'Blood Type *';
  const bloodInput = el('input');
  bloodInput.type = 'text';
  bloodInput.placeholder = 'e.g. A+, B-, O+, AB+';
  bloodField.appendChild(bloodLabel);
  bloodField.appendChild(bloodInput);
  frag.appendChild(bloodField);

  return frag;
}

function buildPage4() {
  const frag = document.createDocumentFragment();

  // Meaning of life
  const meaningField = el('div', 'survey-field');
  const meaningLabel = el('label');
  meaningLabel.textContent = 'What is the meaning of life? *';
  const meaningInput = el('input');
  meaningInput.type = 'text';
  meaningInput.placeholder = 'Please be specific';
  meaningField.appendChild(meaningLabel);
  meaningField.appendChild(meaningInput);
  frag.appendChild(meaningField);

  // Draw frustration (text only)
  const drawField = el('div', 'survey-field');
  const drawLabel = el('label');
  drawLabel.textContent = 'Draw a picture of your frustration (text only) *';
  const drawTextarea = el('textarea');
  drawTextarea.placeholder = 'Use ASCII art or descriptive text to illustrate your frustration';
  drawTextarea.style.height = '120px';
  drawField.appendChild(drawLabel);
  drawField.appendChild(drawTextarea);
  frag.appendChild(drawField);

  return frag;
}

function renderPageContent(modal, page) {
  // Remove old page content and actions
  const existingContent = modal.querySelector('.survey-page-content');
  if (existingContent) existingContent.remove();
  const existingActions = modal.querySelector('.survey-actions');
  if (existingActions) existingActions.remove();

  // Update progress bar
  const pct = getProgressPct(page);
  const bar = modal.querySelector('.survey-progress-bar');
  if (bar) bar.style.width = pct + '%';
  const progressText = modal.querySelector('.survey-progress-text');
  if (progressText) progressText.textContent = Math.round(pct) + '% Complete';

  // Page content wrapper
  const pageContent = el('div', 'survey-page-content');

  const pageHeading = el('p');
  pageHeading.style.cssText = 'font-weight:600;font-size:13px;color:#888;margin-bottom:12px;';
  pageHeading.textContent = `Step ${page} of ${TOTAL_PAGES}`;
  pageContent.appendChild(pageHeading);

  let pageFragment;
  if (page === 1) pageFragment = buildPage1();
  else if (page === 2) pageFragment = buildPage2();
  else if (page === 3) pageFragment = buildPage3();
  else pageFragment = buildPage4();

  pageContent.appendChild(pageFragment);
  modal.appendChild(pageContent);

  // Actions
  const actions = el('div', 'survey-actions');

  if (page > 1) {
    const prevBtn = el('button', 'btn secondary');
    prevBtn.textContent = '← Previous';
    prevBtn.addEventListener('click', () => {
      currentPage -= 1;
      renderPageContent(modal, currentPage);
    });
    actions.appendChild(prevBtn);
  } else {
    actions.appendChild(el('span')); // spacer
  }

  if (page < TOTAL_PAGES) {
    const nextBtn = el('button', 'btn primary');
    nextBtn.textContent = 'Next →';
    nextBtn.addEventListener('click', () => {
      currentPage += 1;
      renderPageContent(modal, currentPage);
    });
    actions.appendChild(nextBtn);
  } else {
    const submitBtn = el('button', 'btn primary');
    submitBtn.textContent = 'Submit Survey';
    submitBtn.addEventListener('click', () => {
      dismiss();
      if (schedulerRef) schedulerRef.dismiss(id);
    });
    actions.appendChild(submitBtn);
  }

  modal.appendChild(actions);
}

function render(layer, scheduler) {
  layerRef = layer;
  schedulerRef = scheduler;
  currentPage = 1;

  const overlay = el('div', 'annoyance-overlay');

  const backdrop = el('div', 'backdrop');
  overlay.appendChild(backdrop);

  const modal = el('div', 'survey-modal');

  // Header
  const header = document.createElement('h2');
  header.style.marginBottom = '4px';
  header.textContent = 'Help Us Improve! 📋';
  modal.appendChild(header);

  const requiredNote = el('p', 'survey-required');
  requiredNote.textContent = '* All fields are mandatory';
  modal.appendChild(requiredNote);

  // Progress bar
  const progressWrapper = el('div', 'survey-progress');
  const progressBar = el('div', 'survey-progress-bar');
  progressBar.style.width = getProgressPct(1) + '%';
  progressWrapper.appendChild(progressBar);
  modal.appendChild(progressWrapper);

  const progressText = el('p', 'survey-progress-text');
  progressText.textContent = Math.round(getProgressPct(1)) + '% Complete';
  modal.appendChild(progressText);

  overlay.appendChild(modal);
  layer.appendChild(overlay);
  overlayElement = overlay;

  renderPageContent(modal, currentPage);
}

function dismiss() {
  if (overlayElement) {
    overlayElement.remove();
    overlayElement = null;
  }
}

export const mandatorySurvey = {
  id,
  triggerCondition,
  priority,
  render,
  dismiss,
};
