# The Most Annoying App

**Every UX anti-pattern you've ever hated, lovingly crammed into one desktop application.**

You know the feeling. The cookie banner that covers half the screen. The rating popup that appears before you've done anything. The CAPTCHA you didn't ask for. The auto-playing music you can't find the volume slider for. The scrollbar that won't let go of your cursor.

This app has all of that. And more. On purpose.

## What Is This?

A desktop application with no purpose other than to frustrate you. It's openly called "The Most Annoying App" — you know what you're signing up for. Every annoyance is modeled after real software and websites you've actually used, which is what makes it so painfully relatable.

Built as a portfolio piece to demonstrate front-end skills, UI/UX knowledge (by showing exactly what NOT to do), and clean modular architecture — all in vanilla HTML/CSS/JS with no frameworks.

## Download & Run

### Option 1: Pre-built executable

Download the latest release for your platform from the [Releases](../../releases) page.

### Option 2: From source

Requires [Node.js](https://nodejs.org/) (v18+).

```bash
git clone https://github.com/JordanFromIT/The-Most-Annoying-App.git
cd The-Most-Annoying-App
npm install
npm start
```

## The 22 Annoyances

They escalate over time. The longer you stay, the worse it gets.

| # | Annoyance | What Makes It Awful |
|---|-----------|-------------------|
| 1 | **Wrong window size** | Opens at 1013x587. Not quite right. Content barely doesn't fit. |
| 2 | **Cookie consent banner** | 47 individually toggleable tracking categories including "Emotional State Estimation" and "Life Event Detection" |
| 3 | **Newsletter popup** | The close button is 8 pixels tall and in the bottom-left corner |
| 4 | **"Rate us!" popup** | Triggers on your first mouse movement. The X button is 6 pixels. |
| 5 | **"Are you sure?"** | Guilt trips you for not rating. "The developers spent *weeks* on this." |
| 6 | **CAPTCHA** | You must solve a distorted text CAPTCHA just to dismiss a popup |
| 7 | **Notification permission** | Fake Chrome-style prompt. Re-asks every 45 seconds forever. |
| 8 | **Auto-playing music** | Faint elevator music. Volume control is buried 3 levels deep in Settings > Audio > Advanced |
| 9 | **Chat support bot** | "Have you tried turning it off and on again?" (after a 30-second typing indicator) |
| 10 | **Terms of Service update** | 10,000 words. Accept button is disabled until you scroll to the very bottom. |
| 11 | **Fake loading spinner** | Races to 99%, then stalls for 5 seconds |
| 12 | **"Session expiring"** | Countdown from 2:00. There is no session. Timer resets at zero. |
| 13 | **Mandatory survey** | "How are you feeling today?" dropdown has 195 countries. Progress bar goes backward. |
| 14 | **Dark pattern toggle** | "I don't want to not receive no emails" |
| 15 | **Scroll hijacking** | 0.3x scroll speed with snap overshoot |
| 16 | **Clipboard hijacking** | Copy anything and it appends "— Shared from The Most Annoying App" |
| 17 | **Update banner** | "Restart Now" or "Remind Me In 5 Minutes." No close button. |
| 18 | **Password requirements** | Reveals new requirements one at a time. Must include an emoji, a prime number, and a word in Latin. |
| 19 | **Consent fatigue** | Every button click: "By clicking this button you agree to our Terms of Service..." |
| 20 | **Exit intent popup** | Move near the close button and get a "SPIN TO WIN!" wheel offering "10% off nothing" |
| 21 | **Sticky scrollbar** | Grab the scrollbar, let go — it's still attached. Click again to release. |
| 22 | **Wrong-axis loading bar** | A horizontal progress bar that fills vertically |

## Panic Quit

Press **`Ctrl+Q`** (or **`Cmd+Q`** on Mac) to immediately close the app, bypassing all exit annoyances.

This is the only reliable way out.

## Architecture

```
renderer/
  annoyances/       # 20 self-contained annoyance modules
    cookie-banner.js
    newsletter-popup.js
    rate-us.js → are-you-sure.js → captcha.js  (chained)
    ...
  scheduler.js      # Orchestrates timing, escalation, and chaining
  app.js            # Entry point
  index.html        # Fake SaaS dashboard (the "content" under all the popups)
  styles.css
main.js             # Electron main process (frameless window, IPC)
preload.js          # Secure IPC bridge
```

Each annoyance is a module with a standard interface (`id`, `triggerCondition`, `priority`, `render()`, `dismiss()`). The scheduler handles timing, chaining (dismissing one popup triggers the next), and escalation (after 5 dismissals, popups start stacking).

## Build Executables

```bash
npm run dist
```

Builds for your current platform. Output goes to `dist/`.

## Tech Stack

- **Electron** — frameless window with custom title bar
- **Vanilla HTML/CSS/JS** — no React, no Vue, no frameworks
- **Web Audio API** — procedurally generated elevator music (no audio files)
- **Canvas API** — CAPTCHA text rendering
- **electron-builder** — cross-platform packaging

## Why?

Because every developer has experienced these anti-patterns in real software and thought "who designed this?" Now you can experience all of them at once, in an app that's proud of how terrible it is.

Also it's a pretty good portfolio piece. The code is clean, modular, and well-structured — it just happens to build something intentionally awful.

## License

MIT — do whatever you want with it. We're not going to send you 47 emails about it.
