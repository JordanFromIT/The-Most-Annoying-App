# The Most Annoying App — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an Electron desktop app showcasing 22 real-world UX anti-patterns in a single escalating experience.

**Architecture:** Frameless Electron window with custom title bar, vanilla HTML/CSS/JS renderer, modular annoyance engine with scheduler-based orchestration. Each annoyance is a self-contained module triggered by events, timers, or chained dismissals.

**Tech Stack:** Electron, vanilla HTML/CSS/JS, electron-builder

**Spec:** `docs/superpowers/specs/2026-03-12-most-annoying-app-design.md`

---

## Chunk 1: Foundation

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `main.js`
- Create: `preload.js`
- Create: `.gitignore`

- [ ] **Step 1: Initialize package.json**

```json
{
  "name": "the-most-annoying-app",
  "version": "1.0.0",
  "description": "Every UX anti-pattern in one app",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "test": "node --test renderer/tests/",
    "pack": "electron-builder --dir",
    "dist": "electron-builder"
  },
  "author": "JordanFromIT",
  "license": "MIT",
  "devDependencies": {
    "electron": "^35.0.0",
    "electron-builder": "^25.0.0"
  },
  "build": {
    "appId": "com.jordanfromit.most-annoying-app",
    "productName": "The Most Annoying App",
    "files": [
      "main.js",
      "preload.js",
      "renderer/**/*",
      "assets/**/*"
    ],
    "mac": { "target": "dmg" },
    "win": { "target": "nsis" },
    "linux": { "target": "AppImage" }
  }
}
```

- [ ] **Step 2: Create .gitignore**

```
node_modules/
dist/
out/
*.log
```

- [ ] **Step 3: Create main.js — Electron main process**

The main process creates a frameless BrowserWindow at 1013x587 (annoyance #1), loads the renderer, and sets up IPC handlers:
- `window:prevent-close` / `window:force-close` — for exit intent interception
- `window:get-mouse-position` — returns cursor screen point
- `window:get-bounds` — returns window bounds

On close event, if `preventClose` is true, sends `window:close-attempted` to renderer instead of closing.

- [ ] **Step 4: Create preload.js — IPC bridge**

Exposes `electronAPI` via `contextBridge` with methods:
- `preventClose(bool)` — sends to main
- `forceClose()` — sends to main
- `getMousePosition()` — invokes main, returns promise
- `getWindowBounds()` — invokes main, returns promise
- `onCloseAttempted(callback)` — listens for close attempts

- [ ] **Step 5: Run `npm install` and verify `npm start` opens an empty frameless window**

Run: `cd "The Most Annoying Program" && npm install && npm start`
Expected: A frameless 1013x587 window opens (blank/white). Close with Ctrl+Q.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json main.js preload.js .gitignore
git commit -m "feat: scaffold Electron app with frameless window and IPC bridge"
```

---

### Task 2: Base Dashboard UI

**Files:**
- Create: `renderer/index.html`
- Create: `renderer/styles.css`

- [ ] **Step 1: Create index.html with custom title bar and dashboard layout**

Structure:
- Custom title bar with drag region, minimize/maximize/close buttons
- App container with sidebar (8 nav items) and main content area
- Dashboard: welcome header, 4 stat cards (Total Users: 1, Productivity: 0%, Satisfaction: N/A, Time Wasted: counting), content sections with lorem ipsum, feedback form (name/email/message inputs + submit button), about section, footer
- `#annoyance-layer` div (fixed, pointer-events: none, children get pointer-events: auto)
- Loads `app.js` as ES module

- [ ] **Step 2: Create styles.css**

Key styles:
- CSS reset, `box-sizing: border-box`
- Body: system font stack, `overflow: hidden`, full viewport height, flex column
- Title bar: 32px height, `#1a1a2e` background, `-webkit-app-region: drag`, controls are `no-drag`
- Close button: hover turns `#e81123`
- App container: flex row, fills remaining space
- Sidebar: 200px wide, `#16213e` background, nav items with hover/active states
- Main content: flex 1, `overflow-y: auto`, 32px padding, native scrollbar hidden (`::-webkit-scrollbar { width: 0 }`)
- Cards grid: CSS grid 4 columns, `#f5f5f5` cards, `#e94560` accent for values
- Form inputs: full width, standard padding/border
- Buttons: `.btn.primary` is `#e94560`, `.btn.secondary` is `#f0f0f0`
- Annoyance layer: fixed full-screen, z-index 1000, pointer-events none, children auto
- Custom scrollbar track/thumb classes for sticky scrollbar
- `@media (prefers-reduced-motion: reduce)` — kills all animations/transitions

- [ ] **Step 3: Verify the dashboard renders**

Run: `npm start`
Expected: Frameless window with title bar, sidebar, dashboard content, feedback form. Close with Ctrl+Q.

- [ ] **Step 4: Commit**

```bash
git add renderer/index.html renderer/styles.css
git commit -m "feat: add base dashboard UI with custom title bar and sidebar"
```

---

### Task 3: Scheduler Engine

**Files:**
- Create: `renderer/scheduler.js`
- Create: `renderer/tests/scheduler.test.js`

- [ ] **Step 1: Write scheduler test harness**

Create `renderer/tests/scheduler.test.js` using Node built-in test runner. Set up minimal DOM stubs (`document.addEventListener`, `document.getElementById`, `window.addEventListener`). Verify test harness runs.

- [ ] **Step 2: Run test to verify harness works**

Run: `cd "The Most Annoying Program" && node --test renderer/tests/scheduler.test.js`
Expected: 1 test passes.

- [ ] **Step 3: Create scheduler.js**

The `Scheduler` class manages:
- **State:** `active` (Map), `dismissed` (Set), `shown` (Set), `dismissCount`, `startTime`
- **Registration:** `register(mod)`, `registerAll(modules)`
- **Start:** enables close prevention, starts time-wasted counter, sets up triggers for all modules
- **Trigger types supported:**
  - `launch` — immediate with optional delay
  - `timer` — setTimeout
  - `event` — DOM event listener (with `once` option)
  - `interval` — initial delay then repeating
  - `passive` — activates module (calls `mod.activate()`) after delay, no popup
  - `random` — fires on DOM event with `chance` probability
  - `inputFocus` — fires on `focusin` for input/textarea
  - `dismissCount` — checked in `dismiss()` method
  - `chain` — triggered by another module's dismissal
- **Escalation:** before 5 dismissals, max 1 active priority>=2 annoyance. After 5, up to 3.
- **Error handling:** try/catch around `render()` and `dismiss()`, logs to console, skips on failure
- **Chaining:** on dismiss, checks for `mod.chain` property and triggers the linked module

- [ ] **Step 4: Verify scheduler loads without errors**

Run: `npm start`, open DevTools, check console.
Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add renderer/scheduler.js renderer/tests/
git commit -m "feat: add annoyance scheduler with trigger system and escalation"
```

---

### Task 4: App Entry Point & Annoyance Registry

**Files:**
- Create: `renderer/annoyances/index.js`
- Create: `renderer/app.js`

- [ ] **Step 1: Create annoyance registry**

`renderer/annoyances/index.js` — exports `allAnnoyances` array, initially empty. Modules are added as built.

- [ ] **Step 2: Create app.js entry point**

- Gets `#annoyance-layer` element
- Creates `Scheduler` instance
- Registers all annoyances
- Wires up title bar close button to `forceClose()`
- Sets up panic quit keyboard shortcut (Ctrl+Q / Cmd+Q calls `forceClose()`)
- Calls `scheduler.start()`

- [ ] **Step 3: Verify app launches cleanly with empty annoyance list**

Run: `npm start`
Expected: Dashboard loads, no errors, Ctrl+Q closes.

- [ ] **Step 4: Commit**

```bash
git add renderer/app.js renderer/annoyances/index.js
git commit -m "feat: add app entry point and annoyance registry"
```

---

## Chunk 2: Launch & First Interaction Annoyances (#2-6)

### Task 5: Cookie Consent Banner (#2)

**Files:**
- Create: `renderer/annoyances/cookie-banner.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create cookie-banner.js**

Module config: `id: 'cookie-banner'`, trigger: `{ type: 'launch', delay: 0 }`, priority: 2.

Renders a fixed bottom banner covering ~1/3 of screen with:
- Header: "We value your privacy" with cookie emoji
- Description about 47 tracking technologies
- "Accept All" button (prominent, primary style) — dismisses banner
- "Manage Preferences" button — toggles a nested panel with 47 individually toggleable categories
- Categories generated from an array of 47 names (e.g., "Strictly Necessary", "Eye Tracking (Simulated)", "Do Not Track Ignoring", "Life Event Detection", etc.)
- First category ("Strictly Necessary") is checked and disabled with "Required" tag
- "Save Preferences" button — also dismisses

All buttons call `scheduler.dismiss('cookie-banner')` on close.

- [ ] **Step 2: Add cookie banner styles**

- Fixed bottom, white background, border-top, box-shadow
- Flex layout for content (text left, actions right)
- Toggles container: max-height 200px, scrollable, bordered
- Toggle rows with checkbox + label + optional required tag
- Required tag: red accent background, small white text

- [ ] **Step 3: Register in annoyance index**

Import and add `cookieBanner` to `allAnnoyances` array.

- [ ] **Step 4: Verify cookie banner appears on launch**

Run: `npm start`
Expected: Banner at bottom, "Manage Preferences" shows 47 toggles, "Accept All" dismisses.

- [ ] **Step 5: Commit**

```bash
git add renderer/annoyances/cookie-banner.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add cookie consent banner with 47 tracking categories"
```

---

### Task 6: Newsletter Popup (#3)

**Files:**
- Create: `renderer/annoyances/newsletter-popup.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create newsletter-popup.js**

Module config: `id: 'newsletter-popup'`, trigger: `{ type: 'timer', delay: 2000 }`, priority: 2.

Renders an overlay with dimmed backdrop and modal:
- Title: "Don't miss out!"
- Subtitle about entering email to continue
- Email input field + "Subscribe" button
- Fine print about 47 emails per day
- **Close button:** positioned at bottom-left of the modal, 8px font-size, color `#ccc`, `width: 12px; height: 12px` — intentionally hard to find and click
- Both close and subscribe dismiss via scheduler

- [ ] **Step 2: Add newsletter styles**

- Modal: white, rounded, centered, max-width 420px, box-shadow
- Close button: `position: absolute; bottom: 8px; left: 8px; font-size: 8px`
- Email input: flex row with subscribe button

- [ ] **Step 3: Register in index.js**

- [ ] **Step 4: Verify popup at 2s with tiny close button at bottom-left**

- [ ] **Step 5: Commit**

```bash
git add renderer/annoyances/newsletter-popup.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add newsletter popup with misplaced tiny close button"
```

---

### Task 7: Rate Us Popup (#4)

**Files:**
- Create: `renderer/annoyances/rate-us.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create rate-us.js**

Module config: `id: 'rate-us'`, trigger: `{ type: 'event', event: 'mousemove', once: true }`, priority: 2, chain: `'are-you-sure'`.

Renders overlay with:
- "Enjoying the app?" header
- 5 clickable star characters (filled gold on click)
- Submit button (disabled until a star is selected)
- **Close button:** 6px font-size, 6px width/height, positioned top-right, color `#ddd` — almost invisible and nearly impossible to click
- Both close and submit call `scheduler.dismiss('rate-us')` which chains to are-you-sure

- [ ] **Step 2: Add rating styles**

- Stars: 2.5rem, `#ddd` default, `#f5a623` on hover/active
- Close button: `font-size: 6px; width: 6px; height: 6px; color: #ddd`

- [ ] **Step 3: Register in index.js**

- [ ] **Step 4: Verify mouse movement triggers popup with tiny X**

- [ ] **Step 5: Commit**

```bash
git add renderer/annoyances/rate-us.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add rate-us popup triggered on first mouse movement"
```

---

### Task 8: "Are You Sure?" Confirmation (#5)

**Files:**
- Create: `renderer/annoyances/are-you-sure.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create are-you-sure.js**

Module config: `id: 'are-you-sure'`, trigger: `{ type: 'chain' }`, priority: 2, chain: `'captcha'`.

Renders overlay with:
- "Are you sure?" header
- Guilt trip text about developers spending weeks on this
- "Go Back and Rate" button (primary, large) — re-shows rate-us by clearing its `shown` state
- "I'm heartless, close it" button (tiny, grey, secondary) — dismisses and chains to captcha

- [ ] **Step 2: Add confirmation styles**

- Guilt trip text: red accent, italic
- Dismiss button: small font (11px), grey color

- [ ] **Step 3: Register in index.js**

- [ ] **Step 4: Verify chain: rate-us → are-you-sure**

- [ ] **Step 5: Commit**

```bash
git add renderer/annoyances/are-you-sure.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add guilt-trip confirmation that chains from rate-us"
```

---

### Task 9: CAPTCHA (#6)

**Files:**
- Create: `renderer/annoyances/captcha.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create captcha.js with canvas-rendered distorted text**

Module config: `id: 'captcha'`, trigger: `{ type: 'chain' }`, priority: 3.

Renders overlay with:
- "Verify you're human" header
- Canvas element (220x70) with procedurally generated CAPTCHA:
  - Grey background fill
  - 8 random noise lines with varying colors and widths
  - 6 random alphanumeric characters, each drawn with random rotation (-0.3 to 0.3 rad), random vertical offset, random font size (24-32px), random color
  - 100 random noise dots
- "New image" refresh button — regenerates text and redraws canvas
- Text input for answer (letter-spacing for readability)
- Error message (hidden by default, shown on wrong answer)
- Submit button — compares input to generated text (case-sensitive), on wrong answer shows error and regenerates

Character set excludes ambiguous chars (0/O, 1/l/I).

- [ ] **Step 2: Add captcha styles**

- Canvas: block, centered, border
- Input: centered text, letter-spacing 4px
- Error text: red accent

- [ ] **Step 3: Register in index.js**

- [ ] **Step 4: Verify full chain: mousemove → rate-us → are-you-sure → captcha**

- [ ] **Step 5: Commit**

```bash
git add renderer/annoyances/captcha.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add canvas-rendered CAPTCHA as final link in rating chain"
```

---

## Chunk 3: Progressive Annoyances Part 1 (#7-12)

### Task 10: Notification Permission Request (#7)

**Files:**
- Create: `renderer/annoyances/notification-request.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create notification-request.js**

Module config: `id: 'notification-request'`, trigger: `{ type: 'interval', delay: 10000, interval: 30000 }`, priority: 2, repeatable: true.

Renders a Chrome-style permission dropdown at top-left (below title bar):
- Bell icon, origin text "the-most-annoying-app.com wants to"
- "Show notifications" bold text
- "Block" and "Allow" buttons
- Both just remove the popup element — it re-fires via interval
- Checks for existing `.notification-prompt` before rendering to avoid stacking

- [ ] **Step 2: Add notification styles (Chrome-like dropdown)**

- Fixed position: `top: 32px; left: 0`
- White background, subtle border, rounded bottom-right corner only
- Flex layout with icon, text, buttons

- [ ] **Step 3: Register, verify at 10s and every 30s, commit**

```bash
git add renderer/annoyances/notification-request.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add fake notification permission prompt that re-asks every 30s"
```

---

### Task 11: Auto-Playing Background Music (#8)

**Files:**
- Create: `renderer/annoyances/auto-play-music.js`
- Modify: `renderer/annoyances/index.js`

- [ ] **Step 1: Create auto-play-music.js**

Module config: `id: 'auto-play-music'`, trigger: `{ type: 'passive', delay: 15000 }`, priority: 1.

Uses Web Audio API (no external audio file needed):
- Creates `AudioContext` and `GainNode` at volume 0.03 (barely audible)
- Plays ascending/descending C major scale notes (261.63Hz through 392Hz) as sine wave oscillators
- Each note lasts 0.8s with 0.9s interval — creates a gentle, annoying elevator music loop
- `dismiss()` cleans up AudioContext

No `render()` needed — this is a passive/ambient annoyance.

- [ ] **Step 2: Add buried volume control**

Add a settings gear icon to the sidebar ("Settings" item). Clicking it opens a nested menu structure:
- Settings > Audio > Advanced — at the third level, render a tiny unlabeled `<input type="range">` (40px wide, no label, min 0 max 100, default 3). Wire its value to the `GainNode.gain.value` (divide by 1000 to get 0.0-0.1 range). The menu structure should look like a real settings panel with categories, but only the deeply buried volume slider actually does anything.

Add styles for a basic nested menu panel that slides out from the sidebar.

- [ ] **Step 3: Register, verify faint music at 15s and buried volume control works, commit**

```bash
git add renderer/annoyances/auto-play-music.js renderer/annoyances/index.js
git commit -m "feat: add auto-playing elevator music via Web Audio API"
```

---

### Task 12: Chat Support Widget (#9)

**Files:**
- Create: `renderer/annoyances/chat-widget.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create chat-widget.js**

Module config: `id: 'chat-widget'`, trigger: `{ type: 'passive', delay: 20000 }`, priority: 1.

Appends to annoyance layer:
- Floating bubble (bottom-right, 60px circle, accent color, bouncing animation, "1" badge)
- Chat window (320x400) with header, message area, input+send
- Auto-opens 2s after appearing (hides bubble, shows window)
- Bubble click toggles window; minimize button in header
- On user message: shows typing indicator "..." for 8-30 seconds, then responds with random useless response from pool of 8 (e.g., "Have you tried turning it off and on again?", "Error: empathy module not found.")
- Enter key also sends

- [ ] **Step 2: Add chat widget styles**

- Bubble: fixed bottom-right, circular, accent background, bounce animation, badge
- Window: white, rounded, flex column, header accent, messages area scrollable
- Bot messages: grey background, left-aligned; user messages: accent, right-aligned
- Typing indicator: blink animation

- [ ] **Step 3: Register, verify widget at 20s with auto-open, commit**

```bash
git add renderer/annoyances/chat-widget.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add chat support widget with useless bot responses"
```

---

### Task 13: Terms of Service Update (#10)

**Files:**
- Create: `renderer/annoyances/tos-update.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create tos-update.js**

Module config: `id: 'tos-update'`, trigger: `{ type: 'dismissCount', count: 3 }`, priority: 3.

Renders full-screen overlay with:
- "We've Updated Our Terms of Service" header
- Scrollable container (max-height 50vh) with ~10,000 words of generated TOS:
  - 10 sections (General Terms, User Obligations, IP Rights, Data Collection, Limitation of Liability, Arbitration, Acceptable Use, Payment, Termination, Governing Law)
  - Each section: heading + 10 paragraphs of lorem ipsum (3 repetitions per paragraph)
- "Accept" button: **disabled** by default, text says "Accept (scroll to bottom first)"
- Scroll listener: when `scrollHeight - scrollTop - clientHeight < 10`, enables accept button and changes text to "Accept"
- Accept button click: removes overlay, calls `scheduler.dismiss('tos-update')`

- [ ] **Step 2: Add TOS styles**

- Modal: white, max-width 600px, max-height 80vh, flex column
- Content area: scrollable, 11px font, 1px border, light grey text
- Disabled button: grey background, not-allowed cursor

- [ ] **Step 3: Register, verify appears after 3 dismissals, scroll-to-accept works, commit**

```bash
git add renderer/annoyances/tos-update.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add TOS modal requiring full scroll before accept is enabled"
```

---

### Task 14: Fake Loading Spinner (#11) & Wrong-Axis Loader (#22)

**Files:**
- Create: `renderer/annoyances/fake-loading.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create fake-loading.js (handles both normal and wrong-axis variants)**

Module config: `id: 'fake-loading'`, trigger: `{ type: 'random', event: 'click', chance: 0.2 }`, priority: 3, repeatable: true.

On render:
- Checks for existing `.loading-overlay` to avoid stacking
- 50% chance: normal horizontal bar vs wrong-axis vertical-fill bar
- Both variants show: spinning icon, "Loading..." text, progress bar, percentage
- Progress animation using `requestAnimationFrame`:
  - Total duration: 3-8s random
  - 60% of duration: stalls at 99%
  - Remaining 40%: quick ramp from 0% to 99%
  - At 100%: overlay removes itself
- Normal variant: `width` property animates
- Wrong-axis variant: `height` property animates (fills top-to-bottom in a horizontal bar shape)

- [ ] **Step 2: Add loading styles**

- Spinner icon: 48px, CSS spin animation
- Normal bar: 300px wide, 20px tall, gradient fill left-to-right
- Wrong-axis bar: same 300px x 20px container, but fill uses `height` (top-to-bottom) with `position: absolute`

- [ ] **Step 3: Register, verify random clicks trigger loading, commit**

```bash
git add renderer/annoyances/fake-loading.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add fake loading spinner with 99% stall and wrong-axis variant"
```

---

### Task 15: Session Expiring Countdown (#12)

**Files:**
- Create: `renderer/annoyances/session-expiring.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create session-expiring.js**

Module config: `id: 'session-expiring'`, trigger: `{ type: 'timer', delay: 45000 }`, priority: 2.

Renders a toast-style popup (top-right, below title bar):
- Warning icon, "Session Expiring" header
- Countdown from 2:00, updated every second
- When countdown reaches 0: **resets to 2:00** (it never actually expires)
- "Extend Session" button: resets timer to 2:00 but does NOT remove the popup
- Stores interval ref for cleanup in `dismiss()`

- [ ] **Step 2: Add session popup styles (toast positioned top-right)**

- Fixed top-right, white background, gold border, rounded, shadow

- [ ] **Step 3: Register, verify at 45s with perpetual countdown, commit**

```bash
git add renderer/annoyances/session-expiring.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add session expiring countdown for a session that doesn't exist"
```

---

## Chunk 4: Progressive Annoyances Part 2 (#13-18)

### Task 16: Mandatory Survey (#13)

**Files:**
- Create: `renderer/annoyances/mandatory-survey.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create mandatory-survey.js**

Module config: `id: 'mandatory-survey'`, trigger: `{ type: 'dismissCount', count: 5 }`, priority: 3.

Multi-page survey (4 pages) rendered in an overlay:
- **Progress bar goes backward:** page 1 shows ~100%, page 4 shows ~10%
- Page 1: Full Legal Name, Mother's Maiden Name, "How are you feeling today?" dropdown populated with ~195 country names
- Page 2: Slider 1-10 "how much do you hate this app?" with note "values below 7 not accepted", textarea "describe frustration in exactly 500 words"
- Page 3: Radio group "recommend to worst enemy?" (Yes / Definitely Yes / Absolutely Yes), blood type text input
- Page 4: "Meaning of life?" text input, "Draw a picture of your frustration (text only)" textarea
- All fields marked required with asterisks
- Next/Previous buttons re-render the page content
- Submit button on last page dismisses

Country list is a hardcoded array of ~195 real country names.

- [ ] **Step 2: Add survey styles**

- Modal: white, max-width 500px, max-height 80vh, scrollable
- Progress bar: standard track/fill, red accent
- Form fields: standard input/select/textarea styling
- Radio group: vertical stack

- [ ] **Step 3: Register, verify after 5 dismissals with backward progress bar, commit**

```bash
git add renderer/annoyances/mandatory-survey.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add mandatory survey with backward progress bar and absurd questions"
```

---

### Task 17: Dark Pattern Toggle (#14)

**Files:**
- Create: `renderer/annoyances/dark-pattern-toggle.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create dark-pattern-toggle.js**

Module config: `id: 'dark-pattern-toggle'`, trigger: `{ type: 'timer', delay: 60000 }`, priority: 2.

Renders a small popup (bottom-left):
- "Email Preferences" header
- Toggle switch labeled: "I don't want to not receive no emails"
- Help text: "Toggle to update your not-unsubscription non-preferences"
- "Save Confusion" button — dismisses

Toggle is a CSS-only switch (checkbox + slider span).

- [ ] **Step 2: Add toggle styles**

- Popup: fixed bottom-left, white, bordered, rounded, shadow
- Toggle switch: 44x24px, checkbox hidden, slider with circle that slides on `:checked`

- [ ] **Step 3: Register, verify at 60s, commit**

```bash
git add renderer/annoyances/dark-pattern-toggle.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add dark pattern triple-negative email toggle"
```

---

### Task 18: Scroll Hijacking (#15) & Sticky Scrollbar (#21)

**Files:**
- Create: `renderer/annoyances/scroll-hijacking.js`
- Create: `renderer/annoyances/sticky-scrollbar.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create scroll-hijacking.js**

Module config: `id: 'scroll-hijacking'`, trigger: `{ type: 'passive', delay: 30000 }`, priority: 1.

On `activate()`:
- Gets `#main-content` element
- Adds `wheel` event listener with `{ passive: false }` and `preventDefault()`
- Manually sets `scrollTop += deltaY * 0.3` (0.3x normal speed)
- Adds scroll-snap overshoot: debounces scroll end (~150ms after last wheel event). On scroll end, finds nearest `.content-section` boundary, animates `scrollTop` to overshoot by ~50px past the boundary, then eases back to the boundary over 300ms using `requestAnimationFrame`. This creates the "snapping but wrong" feeling from the spec.

- [ ] **Step 2: Create sticky-scrollbar.js**

Module config: `id: 'sticky-scrollbar'`, trigger: `{ type: 'passive', delay: 0 }`, priority: 1.

On `activate()`:
- Gets `#main-content`, sets `position: relative`
- Creates custom scrollbar track (`.custom-scrollbar`) and thumb (`.custom-scrollbar-thumb`)
- Appends to main content
- `updateThumb()`: calculates thumb height proportional to viewport/content ratio (min 30px), positions based on scroll ratio. Called on scroll and resize events.
- **Sticky behavior:**
  - `mousedown` on thumb: if not stuck, sets `isStuck = true`, records grab offset, adds `.stuck` class
  - `mousedown` on thumb when already stuck: releases (`isStuck = false`), removes `.stuck` class
  - `mousemove` on document: if stuck, repositions thumb and updates `scrollTop` proportionally
  - Native scrollbar is hidden via CSS (`::-webkit-scrollbar { width: 0 }`)

- [ ] **Step 3: Add stuck scrollbar style**

`.custom-scrollbar-thumb.stuck { background: #e94560; }` — visual indicator that it's stuck

- [ ] **Step 4: Register both, verify scroll speed and sticky behavior, commit**

```bash
git add renderer/annoyances/scroll-hijacking.js renderer/annoyances/sticky-scrollbar.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add scroll hijacking (0.3x speed) and sticky scrollbar"
```

---

### Task 19: Clipboard Hijacking (#16)

**Files:**
- Create: `renderer/annoyances/clipboard-hijacking.js`
- Modify: `renderer/annoyances/index.js`

- [ ] **Step 1: Create clipboard-hijacking.js**

Module config: `id: 'clipboard-hijacking'`, trigger: `{ type: 'passive', delay: 0 }`, priority: 1.

On `activate()`:
- Adds `copy` event listener to document
- Gets current selection text via `window.getSelection().toString()`
- Sets clipboard data to: `selection + "\n\n— Shared from The Most Annoying App™ (Download now at https://the-most-annoying-app.fake)"`
- Calls `e.preventDefault()` to override default copy

- [ ] **Step 2: Register, verify copying text appends attribution, commit**

```bash
git add renderer/annoyances/clipboard-hijacking.js renderer/annoyances/index.js
git commit -m "feat: add clipboard hijacking that appends attribution to copied text"
```

---

### Task 20: Update Available Banner (#17)

**Files:**
- Create: `renderer/annoyances/update-banner.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create update-banner.js**

Module config: `id: 'update-banner'`, trigger: `{ type: 'timer', delay: 40000 }`, priority: 2.

Renders a banner inserted after the title bar (not in annoyance layer — needs to push content down):
- Refresh icon, update text ("v2.0 — now 200% more annoying")
- "Restart Now" button — calls `location.reload()` (resets everything)
- "Remind Me In 5 Minutes" button — removes banner, sets 5-minute setTimeout to re-render
- No dismiss/close option
- Checks for existing `.update-banner` to avoid duplicates

- [ ] **Step 2: Add update banner styles**

- Flex row, yellow/warning background (`#fff3cd`), border-bottom, compact padding
- Small buttons inside

- [ ] **Step 3: Register, verify at 40s, commit**

```bash
git add renderer/annoyances/update-banner.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add persistent update banner with no dismiss option"
```

---

### Task 21: Password Requirements Rage (#18)

**Files:**
- Create: `renderer/annoyances/password-requirements.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create password-requirements.js**

Module config: `id: 'password-requirements'`, trigger: `{ type: 'inputFocus' }`, priority: 2, repeatable: true.

On render:
- Checks for existing `.password-requirements` to avoid stacking
- Creates a popup positioned near the input (bottom-left of main area)
- 8 requirements, revealed one at a time:
  1. Uppercase letter (`/[A-Z]/`)
  2. Lowercase letter (`/[a-z]/`)
  3. Number (`/[0-9]/`)
  4. Special character (`/[!@#$%^&*]/`)
  5. Emoji (`/[\u{1F600}-\u{1F9FF}]/u`)
  6. Prime number (`/\b(2|3|5|7|11|13|17|19|23|29|31|37|41|43|47)\b/`)
  7. Latin word (`/(carpe|veni|vidi|vici|cogito|ergo|sum|amor|veritas|lux)/i`)
  8. Exactly 42 characters (`/^.{42}$/`)
- Starts with only requirement 1 visible
- On input: checks if all revealed requirements are met. If yes, reveals the next one.
- Each requirement shows checkmark (green) or X (red)
- Removes popup on input blur

- [ ] **Step 2: Add password requirements styles**

- Fixed position, white background, bordered, small font
- Met items: green; unmet items: red accent

- [ ] **Step 3: Register, verify on input focus with escalating requirements, commit**

```bash
git add renderer/annoyances/password-requirements.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add escalating password requirements on any text input"
```

---

## Chunk 5: Final Annoyances (#19-20) & Polish

### Task 22: Consent Fatigue (#19)

**Files:**
- Create: `renderer/annoyances/consent-fatigue.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create consent-fatigue.js**

Module config: `id: 'consent-fatigue'`, trigger: `{ type: 'passive', delay: 50000 }`, priority: 2.

On `activate()`:
- Adds click listener on document in **capture phase** (`true` third arg)
- Only triggers on `.btn` or `button` elements NOT inside `#annoyance-layer` (so annoyance dismiss buttons still work normally)
- Prevents default and stops propagation
- Shows consent overlay (z-index 2000) with:
  - Text about agreeing to TOS, Privacy Policy, Cookie Policy, Community Guidelines
  - "I Agree" button — removes overlay, re-fires original `target.click()`
  - "Review All Policies" button — just removes overlay without re-firing

- [ ] **Step 2: Add consent modal styles**

- Standard centered modal, max-width 380px
- Links styled blue

- [ ] **Step 3: Register, verify dashboard buttons trigger consent after 50s, commit**

```bash
git add renderer/annoyances/consent-fatigue.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add consent fatigue dialog on every button click"
```

---

### Task 23: Exit Intent Popup (#20)

**Files:**
- Create: `renderer/annoyances/exit-intent.js`
- Modify: `renderer/annoyances/index.js`
- Modify: `renderer/styles.css`

- [ ] **Step 1: Create exit-intent.js**

Module config: `id: 'exit-intent'`, trigger: `{ type: 'passive', delay: 0 }`, priority: 3, repeatable: true.

On `activate()`:
- Gets `#close-btn` element reference
- Adds mousemove listener: calculates distance from cursor to close button center. If distance < 40px, shows popup (once per activation)
- Also listens for `window:close-attempted` IPC event as backup trigger
- `_showPopup()`:
  - Overlay at z-index 3000
  - "WAIT! Before you go..." header (red accent)
  - Spin wheel: 200x200 circle with `conic-gradient` of 6 colors, pointer triangle above
  - 6 prize segments (text labels): "10% off nothing!", "Free air!", "A virtual high-five!", "Absolutely nothing!", "More popups!", "A sense of regret!"
  - "SPIN TO WIN!" button (pulsing animation)
  - On spin: applies CSS transform rotation (720-2160deg, cubic-bezier easing, 4s). After 4.5s, shows random prize result text.
  - "No thanks, I want to leave" — tiny underlined grey text, calls `forceClose()`

- [ ] **Step 2: Add exit intent styles**

- Modal: white, rounded, max-width 420px, centered
- Wheel: 200x200 circle, conic-gradient background, relative positioning
- Segment text: absolute positioned, tiny white text
- Pointer: absolute positioned triangle above wheel
- Spin button: pulsing animation (scale 1 to 1.05)
- Close text: 11px, grey, underlined

- [ ] **Step 3: Register, verify near close button and on close attempt, commit**

```bash
git add renderer/annoyances/exit-intent.js renderer/annoyances/index.js renderer/styles.css
git commit -m "feat: add exit intent popup with spin-to-win wheel"
```

---

### Task 24: Final Assembly & Polish

**Files:**
- Modify: `renderer/annoyances/index.js` (verify all 21 modules registered)

- [ ] **Step 1: Verify annoyance index imports all 21 renderer-side modules**

Final imports (in order): cookieBanner, newsletterPopup, rateUs, areYouSure, captcha, notificationRequest, autoPlayMusic, chatWidget, tosUpdate, fakeLoading, sessionExpiring, mandatorySurvey, darkPatternToggle, scrollHijacking, clipboardHijacking, updateBanner, passwordRequirements, consentFatigue, exitIntent, stickyScrollbar.

(Annoyance #1 — wrong window size — is handled in main.js, not a renderer module.)

- [ ] **Step 2: Full integration test**

Run: `npm start`

Verify the following sequence:
1. Window: 1013x587, frameless, custom title bar
2. Cookie banner: appears immediately at bottom
3. Newsletter popup: appears at ~2s with tiny bottom-left close button
4. Rate us: triggers on first mouse movement, tiny close button
5. Are you sure: appears after dismissing rate-us
6. CAPTCHA: appears after dismissing are-you-sure
7. Notification request: appears at 10s, re-appears every 30s
8. Music: faint sine wave melody starts at 15s
9. Chat widget: bubble appears at 20s, auto-opens at 22s
10. Scroll hijacking: scroll speed drops to 0.3x at 30s
11. Update banner: yellow bar at 40s, no dismiss option
12. Session expiring: countdown toast at 45s, never expires
13. Consent fatigue: every dashboard button triggers consent after 50s
14. Dark pattern toggle: appears at 60s
15. Clipboard hijacking: copying text appends attribution (always active)
16. Sticky scrollbar: custom scrollbar that latches on click (always active)
17. Password requirements: escalating requirements on any input focus
18. Fake loading: 20% chance on any click, 50% chance of wrong-axis variant
19. Exit intent: triggers near close button
20. Ctrl+Q: force quits immediately

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: complete all 22 annoyances — full integration"
```

---

### Task 25: README & Packaging

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create README.md**

Content:
- Title: "The Most Annoying App"
- One-line description: "Every UX anti-pattern in one application."
- Brief paragraph about what it is
- **Run it:** `npm install && npm start`
- **The Annoyances:** numbered list of all 22
- **Panic Quit:** Ctrl+Q / Cmd+Q note
- **Build:** `npm run dist`
- **Tech:** Electron, vanilla HTML/CSS/JS, modular annoyance engine
- **License:** MIT

- [ ] **Step 2: Test packaging**

Run: `npm run pack`
Expected: Builds to `dist/` directory without errors.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README with annoyance list and usage instructions"
```
