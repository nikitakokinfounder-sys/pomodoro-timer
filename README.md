# 🍅 Pomodoro Timer

A beautiful, minimal Pomodoro timer built with React and Vite.

**Features:**
- 25-minute focus sessions with 5-minute short breaks
- Long break (15 min) every 4 sessions
- Animated progress ring with ambient glow effects
- Audio notification when timer completes
- Session tracking

![Pomodoro Timer](https://img.shields.io/badge/Built%20with-React-blue)

---

## Running Locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Deploying to GitHub Pages (free hosting)

After pushing to GitHub, you can deploy so anyone can use your timer from a URL:

1. Install the GitHub Pages plugin:
   ```bash
   npm install --save-dev gh-pages
   ```

2. Add this to `package.json` under `"scripts"`:
   ```json
   "deploy": "npm run build && gh-pages -d dist"
   ```

3. Run:
   ```bash
   npm run deploy
   ```

4. Go to your repo → **Settings** → **Pages** → set source to `gh-pages` branch.

Your timer will be live at: `https://YOUR-USERNAME.github.io/pomodoro-timer/`

---

## License

MIT
