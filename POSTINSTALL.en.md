# Astr-OS installed

Before starting the daily ritual, complete one thing: your birth profile.

## One-time setup

1. Open Astr-OS from Forger Desktop.
2. Enter your name, birth date and time, and birth place.
3. Wait a few seconds while Astr-OS computes your natal chart locally.

From then on, opening the app each morning gives you today's reading.

## What happens on your machine (and what does not)

- Planetary positions are computed **locally**, no internet.
- Birth place lookup uses the internet **only during setup** to resolve it into coordinates and timezone.
- The daily narrative (sintonia, question, closing) and the espejo when you journal are written by **Codex through Forger Desktop**. The app does not use its own API key.
- Your journal, reflections, and chart live in a local SQLite database on your machine. **They do not leave your Mac.**

## If Forger Desktop is not running Codex

Astr-OS still works. You will see a simplified version of the narrative marked as stub mode. You can still write and save journal entries; when Codex is back, future reflections recover the full coach voice.

## Caring for your profile

- If the birth time is approximate, Astr-OS still computes the chart. Note that the rising sign and house cusps can shift significantly with just a few minutes of difference.
- You can update your birth data at any time from the profile screen. The chart and pending readings recompute automatically.
