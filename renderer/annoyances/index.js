// renderer/annoyances/index.js
// Each annoyance module is imported and exported here.
// Modules are added as they are built.

import { cookieBanner } from './cookie-banner.js';
import { newsletterPopup } from './newsletter-popup.js';
import { rateUs } from './rate-us.js';
import { areYouSure } from './are-you-sure.js';
import { captcha } from './captcha.js';

export const allAnnoyances = [
  cookieBanner,
  newsletterPopup,
  rateUs,
  areYouSure,
  captcha,
];
