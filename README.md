# Nirvain

A premium Mac app that lives in the camera notch: your AI agents and teams, a live "now playing" card with edge lights, a travel guide, class notes, phone mirroring and 30+ small tools, all in one floating island.

**Made by Arush Prasad** · BTech CSE & AI, Newton School of Technology

## What is in this repo

| Folder | What it is |
|---|---|
| `site/` | The public website (deployed on Vercel). One page, no server, no keys. |
| `desktop/` | The Mac app (Electron). Uses the AI tools already on your Mac. |
| `server/` | Optional private server that holds an AI key for you. **Not deployed.** |
| `source/` | The parts the app is built from. Edit these, then run `./build.sh`. |

## Build

```bash
./build.sh          # makes site/ and desktop/index.html
cd desktop && npm install && npx electron .   # run the Mac app
```

## Security

- There is **no API key anywhere** in this code or in the website. AI runs inside Claude, or through the AI apps already on your own Mac.
- The website sends strict security headers (see `site/vercel.json`): a Content Security Policy that only lets this page's own script run, no framing by other sites, HTTPS only, and no camera or location access.
- Every push is scanned for leaked secrets by GitHub Actions (`.github/workflows/secret-scan.yml`).
- See `SECURITY.md` for the rules.
