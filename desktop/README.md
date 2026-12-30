# Nirvain

Your tools and your AI, at the top of your Mac. It runs on its own. No Claude plan is needed.

## Start it

1. Install Node from https://nodejs.org (the LTS version).
2. Open Terminal, type `cd ` with a space, drag this folder onto the window, and press Return.
3. Run:

```
npm install
npm start
```

Move the mouse to the top middle of the screen, or press Option + Shift + N. To quit, use the N in the menu bar.

## Give it a free brain

Install Ollama from https://ollama.com, then download a model that can use tools:

```
ollama pull qwen3
```

Open Nirvain, go to Agents and press Look again. Coding work needs a big model and a long memory (64k context), set in Ollama's settings.

## Make a real app

```
npm run build
```

The app is then in the `dist` folder. Move it to Applications. It is not signed by Apple, so it is for your own Mac. To give it to other people you need an Apple Developer account.

## Your own server (optional)

It syncs your notes, features and settings, and it can hold an AI key so the key is never in the app.

```
cd server
cp .env.example .env
openssl rand -hex 32
```

Paste that last line into `.env` as `NIRVAIN_TOKEN`. Try it on your Mac with `node --env-file=.env server.js`, then connect to `http://localhost:8787` in Nirvain's Settings.

To put it online, use any host that runs a Dockerfile, gives you https, and has a disk that is kept. Point it to the `server` folder, mount the disk at `/data`, and enter the values from `.env.example` in the host's own secrets page.

Never put `.env` on GitHub. The `.gitignore` file already blocks it.

## Files

- `index.html` what you see
- `main.js` what the Mac does
- `preload.js` the short list of things the page may ask for
- `server/` your server
- `test/` run with `npm test`
