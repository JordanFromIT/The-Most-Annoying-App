// renderer/annoyances/index.js
// Each annoyance module is imported and exported here.
// Modules are added as they are built.

import { cookieBanner } from './cookie-banner.js';
import { newsletterPopup } from './newsletter-popup.js';
import { rateUs } from './rate-us.js';
import { areYouSure } from './are-you-sure.js';
import { captcha } from './captcha.js';
import { notificationRequest } from './notification-request.js';
import { autoPlayMusic } from './auto-play-music.js';
import { chatWidget } from './chat-widget.js';
import { tosUpdate } from './tos-update.js';
import { fakeLoading } from './fake-loading.js';
import { sessionExpiring } from './session-expiring.js';
import { mandatorySurvey } from './mandatory-survey.js';
import { darkPatternToggle } from './dark-pattern-toggle.js';
import { scrollHijacking } from './scroll-hijacking.js';
import { stickyScrollbar } from './sticky-scrollbar.js';
import { clipboardHijacking } from './clipboard-hijacking.js';
import { updateBanner } from './update-banner.js';
import { passwordRequirements } from './password-requirements.js';
import { consentFatigue } from './consent-fatigue.js';
import { exitIntent } from './exit-intent.js';

export const allAnnoyances = [
  cookieBanner,
  newsletterPopup,
  rateUs,
  areYouSure,
  captcha,
  notificationRequest,
  autoPlayMusic,
  chatWidget,
  tosUpdate,
  fakeLoading,
  sessionExpiring,
  mandatorySurvey,
  darkPatternToggle,
  scrollHijacking,
  stickyScrollbar,
  clipboardHijacking,
  updateBanner,
  passwordRequirements,
  consentFatigue,
  exitIntent,
];
