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

### Core Components

- **Main process** (`main.js`) — Electron window creation, sets wrong window size, handles system-level annoyances (exit intent interception, notification requests)
- **Renderer** (`index.html` + `app.js` + `styles.css`) — all UI annoyances render here
- **Annoyance Engine** (`annoyances/` directory) — each annoyance is a self-contained module with a standard interface
- **Scheduler** (`scheduler.js`) — orchestrates timing, sequencing, escalation, and chaining of annoyances

### Annoyance Module Interface

Each annoyance module exports:

- `id` — unique string identifier
- `triggerCondition` — what activates it (DOM event, timer, or another annoyance's dismissal)
- `priority` — higher priority annoyances can interrupt lower ones
- `chain` (optional) — ID of the next annoyance to trigger on dismiss
- `render()` — creates and injects DOM elements
- `dismiss()` — removal logic

### Scheduler Behavior

1. On app launch, registers all annoyance modules
2. Listens for trigger conditions (DOM events, timers, dismissal events)
3. Renders annoyances with slight randomized delays for realism
4. Tracks state: shown, dismissed, active annoyances
5. Escalation: after N dismissals, begins stacking multiple annoyances simultaneously

## The 22 Annoyances

### On Launch

1. **Slightly wrong window size** — opens at an uncomfortable size (e.g., 1013x587). Content doesn't quite fit, a scrollbar is visible but barely needed.

2. **Cookie consent banner** — covers the bottom third of the screen. "Accept All" is large and prominent. "Manage Preferences" opens a nested settings panel with 47 individually toggleable tracking categories.

3. **Newsletter popup** — appears ~2 seconds after launch. "Enter your email to continue." Dimmed background overlay. The X button is 8px and positioned in an unexpected spot.

### On First Interaction

4. **"Rate us" popup** — triggers on first mouse movement inside the window. "Are you enjoying The Most Annoying App? Rate us 1-5 stars!" The X button has a tiny clickable area (~6px).

5. **"Are you sure?" confirmation** — dismissing the rating popup triggers: "Are you sure you don't want to rate us?" with guilt-trip copy like "Your feedback helps us make the app even more annoying."

6. **CAPTCHA to dismiss** — the confirmation requires solving a CAPTCHA. Distorted text style or "select all squares with traffic lights" image grid with ambiguous images.

### Progressive Annoyances (escalating with interaction)

7. **Notification permission request** — system-style dialog: "The Most Annoying App wants to send you notifications." Re-asks every 30 seconds if denied.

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

20. **Exit intent popup** — moving the mouse toward the window's close button triggers: "WAIT! Before you go..." with a spinning discount wheel animation offering deals for an app that does nothing.

21. **Sticky scrollbar** — grabbing the scrollbar thumb and releasing the mouse button does NOT release the scrollbar. It stays latched to the cursor, tracking mouse movement. Requires a second click to "unstick" it.

22. **Wrong-axis loading bar** — a wide horizontal progress bar that fills vertically (top to bottom) instead of left to right. Appears during fake loading sequences as an alternative to #11.

## Project Structure

```
The Most Annoying Program/
├── package.json
├── main.js
├── renderer/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── scheduler.js
│   └── annoyances/
│       ├── index.js
│       ├── wrong-window-size.js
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

| # | Annoyance | Trigger | Chains To |
|---|-----------|---------|-----------|
| 1 | Wrong window size | App launch | — |
| 2 | Cookie banner | App launch | — |
| 3 | Newsletter popup | 2s after launch | — |
| 4 | Rate us | First mousemove | #5 on dismiss |
| 5 | Are you sure? | #4 dismissed | #6 on dismiss |
| 6 | CAPTCHA | #5 dismissed | — |
| 7 | Notification request | 10s elapsed | — (re-fires every 30s) |
| 8 | Auto-play music | 15s elapsed | — |
| 9 | Chat widget | 20s elapsed | — |
| 10 | TOS update | 3rd annoyance dismissed | — |
| 11 | Fake loading | Random click (20% chance) | — |
| 12 | Session expiring | 45s elapsed | — |
| 13 | Mandatory survey | 5th annoyance dismissed | — |
| 14 | Dark pattern toggle | 60s elapsed | — |
| 15 | Scroll hijacking | Always active after 30s | — |
| 16 | Clipboard hijacking | Always active | — |
| 17 | Update banner | 40s elapsed | — (re-fires every 5m) |
| 18 | Password requirements | Any text input focus | — |
| 19 | Consent fatigue | Always active after 50s | — |
| 20 | Exit intent | Mouse near close button | — |
| 21 | Sticky scrollbar | Always active | — |
| 22 | Wrong-axis loader | Alt to #11 (50% chance) | — |

## Success Criteria

- Every annoyance is recognizable as a real-world UX anti-pattern
- The app is visually polished — annoyances look like they belong in real (bad) software
- Code is clean, modular, and well-structured (portfolio quality)
- Easy to build and run: `npm install && npm start`
- Can be packaged for distribution with electron-builder
