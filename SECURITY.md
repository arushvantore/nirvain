# Security rules for Nirvain

1. **Never put an API key, token or password in this repo or in any front-end file.** Not in `site/`, not in `desktop/`, not in `source/`.
2. If a key is ever needed, it goes in **Vercel → Project → Settings → Environment Variables** (type: Sensitive) or in the private `server/` running on your own machine, and is read only on the server.
3. `.env` files are ignored by git. Keep them that way.
4. The website has no backend, so there is nothing on it to hack into and nothing that can run up a bill.
5. If a key is ever leaked: revoke it at the provider first, then remove it from the code, then rewrite git history.

Found a problem? Open a private security advisory on GitHub.
