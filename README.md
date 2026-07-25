## Deployment

This app was built using Google AI Studio's App Build feature and
deployed via the following pipeline:

### 1. Built in Google AI Studio
The app was generated and iteratively refined in AI Studio App Build,
using natural language prompts to add features (search, forecasts,
KPI cards, hourly drill-down, autocomplete, and UI theming), tested
live using the built-in Preview panel.

### 2. Synced to GitHub
Using AI Studio's built-in "Sync to GitHub" integration, the project
was pushed to this repository:
https://github.com/soubamlotika-creator/weather-intelligence-app-lottie

### 3. Deployed to Cloudflare Pages
The GitHub repository was connected to Cloudflare Pages with the
following build configuration:
- Framework preset: Vite
- Build command: `bun run build`
- Output directory: `dist`

Cloudflare automatically builds and deploys the app on every push to
the `main` branch.

### Live URL
https://weather-intelligence-app-lotika.soubam-lotika.workers.dev/

### Tech Stack
React, TypeScript, Vite, Tailwind CSS, Recharts — powered entirely by
Open-Meteo's free public APIs (Forecast, Geocoding, and Air Quality),
with no API keys or backend required.
