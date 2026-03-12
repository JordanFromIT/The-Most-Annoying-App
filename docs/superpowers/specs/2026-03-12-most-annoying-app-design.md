# The Most Annoying App — Design Spec

## Overview

A desktop application (Electron) whose sole purpose is to upset and frustrate the user. It is openly branded as "The Most Annoying App" — users know what they're getting into. Every annoyance is modeled after real-world UX anti-patterns that people encounter in actual software and websites, making the experience painfully relatable.

The app serves as both a portfolio piece (clean, modular code) and a shareable experience (easy to download and run).

## Tech Stack

- **Electron** — cross-platform desktop app with web renderer
- **Vanilla HTML/CSS/JS** — no frameworks, demonstrating raw front-end skill
- **electron-builder** — for packaging/distribution

## Architecture

### Hybrid Single-Window Gauntlet

One main window that layers annoyances progressively as the user interacts. Annoyances escalate over time — the longer you stay, the worse it gets. Some annoyances chain (dismissing one triggers the next).

### Base UI Surface

The app uses a **frameless window** with a custom title bar (to enable exit intent detection on the close button). Beneath all the annoyance overlays, the base content is a fake "dashboard" with placeholder content — a welcome header ("Welcome to The Most Annoying App!"), some lorem ipsum paragraphs, a sidebar with fake menu items, and a few dummy cards/widgets. This gives the app enough scrollable content for scroll hijacking and sticky scrollbar to work, text for clipboard hijacking, and input fields for password requirements. The dashboard looks intentionally generic — like a template SaaS landing page.

### Core Components

- **Main process** (`main.js`) — Electron window creation (frameless), sets wrong window size, handles IPC for system-level operations
- **Renderer** (`index.html` + `app.js` + `styles.css`) — base dashboard UI and all annoyance overlays render here
- **Annoyance Engine** (`renderer/annoyances/` directory) — each annoyance is a self-contained module with a standard interface
- **Scheduler** (`renderer/scheduler.js`) — orchestrates timing, sequencing, escalation, and chaining of annoyances

### IPC Protocol

Main process exposes these IPC channels via `preload.js`:

- `window:set-size` — renderer tells main process to set the wrong window size on launch
- `window:prevent-close` — renderer intercepts close attempts to show exit intent popup
- `window:force-close` — bypasses exit intent (used by panic quit)
- `window:get-mouse-position` — main process reports global mouse position for exit intent detection near the custom close button

### Error Handling

Annoyance modules should fail silently. If a module's `render()` throws, the scheduler catches the error, logs it to console, and skips to the next annoyance. The app should never crash due to a single annoyance failing. Audio loading failures (hold music) degrade gracefully — the annoyance simply doesn't activate.

### Safety

- **Panic quit:** `Ctrl+Q` / `Cmd+Q` immediately closes the app, bypassing all exit annoyances. This ensures users are never truly trapped.
- **prefers-reduced-motion:** The app respects this OS setting by disabling animations (spinning wheels, bouncing chat widget) while keeping the annoyance logic intact.

### Annoyance Module Interface

Each annoyance module exports:

- `id` — unique string identifier
- `triggerCondition` — what activates it (DOM event, timer, or another annoyance's dismissal)
- `priority` — 1 (low) to 3 (high). Higher priority annoyances can interrupt lower ones. Modals and blocking interactions are priority 3; ambient annoyances (music, scroll hijacking) are priority 1; popups and banners are priority 2.
- `chain` (optional) — ID of the next annoyance to trigger on dismiss
- `render()` — creates and injects DOM elements
- `dismiss()` — removal logic

### Scheduler Behavior

1. On app launch, registers all annoyance modules
2. Listens for trigger conditions (DOM events, timers, dismissal events)
3. Renders annoyances with slight randomized delays for realism
4. Tracks state: shown, dismissed, active annoyances
5. Escalation: after 5 dismissals, begins stacking multiple annoyances simultaneously (up to 3 active at once)
6. State is ephemeral — resets on app relaunch, no persistence

## The 22 Annoyances

### On Launch

1. **Slightly wrong window size** — opens at an uncomfortable size (e.g., 1013x587). Content doesn't quite fit, a scrollbar is visible but barely needed.

2. **Cookie consent banner** — covers the bottom third of the screen. "Accept All" is large and prominent. "Manage Preferences" opens a nested settings panel with 47 individually toggleable tracking categories.

3. **Newsletter popup** — appears ~2 seconds after launch. "Enter your email to continue." Dimmed background overlay. The X button is 8px and positioned in an unexpected spot.

### On First Interaction

4. **"Rate us" popup** — triggers on first mouse movement inside the window. "Are you enjoying The Most Annoying App? Rate us 1-5 stars!" The X button has a tiny clickable area (~6px).

5. **"Are you sure?" confirmation** — dismissing the rating popup triggers: "Are you sure you don't want to rate us?" with guilt-trip copy like "Your feedback helps us make the app even more annoying."

6. **CAPTCHA to dismiss** — the confirmation requires solving a CAPTCHA. Uses a canvas-rendered distorted text approach (no external image assets needed). Randomly generates a string of characters with visual noise, rotation, and overlapping lines. The text is intentionally hard to read.

### Progressive Annoyances (escalating with interaction)

7. **Notification permission request** — a fake browser-style permission dialog rendered in the app (not a real OS prompt, since Electron doesn't gate notifications behind permissions). Mimics the Chrome permission popup styling. Re-asks every 30 seconds if denied.

8. **Auto-playing background music** — faint elevator/hold music starts playing. Volume control is a tiny unlabeled slider hidden three levels deep in a settings submenu.

9. **Chat support widget** — "Hi! I'm AppBot! Need help?" Bounces in the bottom-right corner. Opens automatically. Shows typing indicator for 30 seconds, then responds with something useless like "Have you tried turning it off and on again?"

10. **Terms of Service update** — full-screen modal: "We've updated our Terms of Service." Contains a 10,000-word document. The "Accept" button is disabled until you scroll to the very bottom.

11. **Fake loading spinner** — random interactions trigger a loading overlay lasting 3-8 seconds. Includes a progress bar that moves quickly to 99%, stalls for most of the duration, then completes.

12. **"Session expiring" countdown** — popup with a countdown timer: "Your session will expire in 2:00." There is no session. Timer resets if you interact with it.

13. **Mandatory survey** — multi-page survey: "Help us improve!" Required fields everywhere. Dropdowns with 200+ options (country list for "How are you feeling today?"). Progress bar goes backward between pages.

14. **Dark pattern toggle** — a settings toggle labeled: "I don't want to not receive no emails." Triple negative. Whichever state you set it to feels wrong.

15. **Scroll hijacking** — certain areas scroll at 0.3x normal speed. Some sections use scroll-snapping that overshoots the target.

16. **Clipboard hijacking** — copying any text from the app appends: "\n\n— Shared from The Most Annoying App (Download now at [link])"

17. **"Update available" banner** — persistent banner pinned to the top: "A new version is available!" Only two buttons: "Restart Now" and "Remind Me In 5 Minutes." No dismiss option. The 5-minute reminder actually works.

18. **Password requirements rage** — any text input field enforces escalating requirements: "Must contain uppercase, lowercase, number, symbol, emoji, a prime number, and a word in Latin." Requirements reveal one at a time after each failed attempt.

19. **Consent fatigue** — every button click produces: "By clicking this button you agree to our Terms of Service, Privacy Policy, Cookie Policy, and Community Guidelines. Continue?" Two buttons: "I Agree" and "Review All Policies."

20. **Exit intent popup** — since the app uses a frameless window with a custom title bar, the close button is a rendered HTML element. Moving the mouse within 20px of the custom close button triggers: "WAIT! Before you go..." with a spinning discount wheel animation offering deals for an app that does nothing.

21. **Sticky scrollbar** — uses a custom-rendered scrollbar (CSS `::-webkit-scrollbar` hiding + JS-driven scrollbar element). Grabbing the scrollbar thumb and releasing the mouse button does NOT release it. It stays latched to the cursor, tracking mouse movement. Requires a second click to "unstick" it.

22. **Wrong-axis loading bar** — a wide horizontal progress bar that fills vertically (top to bottom) instead of left to right. Appears during fake loading sequences as an alternative to #11.

## Project Structure

```
The Most Annoying Program/
├── package.json
├── main.js
├── preload.js
├── renderer/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── scheduler.js
│   └── annoyances/
│       ├── index.js
│       ├── cookie-banner.js
│       ├── newsletter-popup.js
│       ├── rate-us.js
│       ├── are-you-sure.js
│       ├── captcha.js
│       ├── notification-request.js
│       ├── auto-play-music.js
│       ├── chat-widget.js
│       ├── tos-update.js
│       ├── fake-loading.js
│       ├── session-expiring.js
│       ├── mandatory-survey.js
│       ├── dark-pattern-toggle.js
│       ├── scroll-hijacking.js
│       ├── clipboard-hijacking.js
│       ├── update-banner.js
│       ├── password-requirements.js
│       ├── consent-fatigue.js
│       ├── exit-intent.js
│       ├── sticky-scrollbar.js
│       └── wrong-axis-loader.js
├── assets/
│   └── hold-music.mp3
└── docs/
    └── superpowers/
        └── specs/
            └── 2026-03-12-most-annoying-app-design.md
```

## Annoyance Trigger Map

| # | Annoyance | Trigger | Priority | Chains To |
|---|-----------|---------|----------|-----------|
| 1 | Wrong window size | App launch (main process) | — | — |
| 2 | Cookie banner | App launch | 2 | — |
| 3 | Newsletter popup | 2s after launch | 2 | — |
| 4 | Rate us | First mousemove | 2 | #5 on dismiss |
| 5 | Are you sure? | #4 dismissed | 2 | #6 on dismiss |
| 6 | CAPTCHA | #5 dismissed | 3 | — |
| 7 | Notification request | 10s elapsed | 2 | — (re-fires every 30s) |
| 8 | Auto-play music | 15s elapsed | 1 | — |
| 9 | Chat widget | 20s elapsed | 1 | — |
| 10 | TOS update | 3rd annoyance dismissed | 3 | — |
| 11 | Fake loading | Random click (20% chance) | 3 | — |
| 12 | Session expiring | 45s elapsed | 2 | — |
| 13 | Mandatory survey | 5th annoyance dismissed | 3 | — |
| 14 | Dark pattern toggle | 60s elapsed | 2 | — |
| 15 | Scroll hijacking | Always active after 30s | 1 | — |
| 16 | Clipboard hijacking | Always active | 1 | — |
| 17 | Update banner | 40s elapsed | 2 | — (re-fires every 5m) |
| 18 | Password requirements | Any text input focus | 2 | — |
| 19 | Consent fatigue | Always active after 50s | 2 | — |
| 20 | Exit intent | Mouse near custom close button | 3 | — |
| 21 | Sticky scrollbar | Always active | 1 | — |
| 22 | Wrong-axis loader | Alt to #11 (50% chance) | 3 | — |

## Success Criteria

- Every annoyance is recognizable as a real-world UX anti-pattern
- The app is visually polished — annoyances look like they belong in real (bad) software
- Code is clean, modular, and well-structured (portfolio quality)
- Easy to build and run: `npm install && npm start`
- Can be packaged for distribution with electron-builder
