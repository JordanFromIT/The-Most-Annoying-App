# The Most Annoying App

Every UX anti-pattern in one application.

A desktop app built with Electron that showcases 22 real-world UX annoyances — cookie banners, forced ratings, CAPTCHAs, auto-playing music, scroll hijacking, and more. Built as a portfolio piece and a shareable joke.

## Run It

```bash
npm install
npm start
```

## The Annoyances

1. Slightly wrong window size (1013x587)
2. Cookie consent banner (47 tracking categories)
3. Newsletter popup with hidden close button
4. Rate-us popup on first mouse movement
5. "Are you sure?" guilt-trip confirmation
6. CAPTCHA to dismiss
7. Fake notification permission (re-asks every 30s)
8. Auto-playing elevator music
9. Chat widget with useless bot
10. 10,000-word Terms of Service (must scroll to accept)
11. Fake loading spinner (stalls at 99%)
12. Session expiring countdown (no session exists)
13. Mandatory survey with backward progress bar
14. Triple-negative email toggle
15. Scroll speed at 0.3x
16. Clipboard hijacking
17. Undismissable update banner
18. Escalating password requirements (must include emoji + Latin)
19. Consent dialog on every button click
20. Exit intent spin-to-win wheel
21. Sticky scrollbar that won't let go
22. Loading bar that fills vertically

## Panic Quit

Press `Ctrl+Q` (or `Cmd+Q` on Mac) to immediately close the app.

## Build

```bash
npm run dist
```

## Tech

- Electron (frameless window, custom title bar)
- Vanilla HTML/CSS/JS — no frameworks
- Each annoyance is a self-contained module in `renderer/annoyances/`

## License

MIT
