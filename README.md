# World Weather Bot

A React chatbot that looks up live temperatures for any city in the world.

- Built with React 18 and Vite
- Weather data from [Open-Meteo](https://open-meteo.com) (free, no API key)
- Ask in plain language: "temperature in Tokyo", "compare London and Paris", "Sydney"
- Switch between °C and °F

## Run

Requires [Node.js](https://nodejs.org) 18 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Deploy

`.github/workflows/deploy.yml` builds the app on every pull request and deploys it to GitHub Pages on every push to `main`.

One-time setup: in the GitHub repo, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.

The site is published at `https://<user>.github.io/<repo-name>/`.
