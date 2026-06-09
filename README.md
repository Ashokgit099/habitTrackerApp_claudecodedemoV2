# Daily Wins

A mobile-first React habit tracker app built with Vite.

## Features

- Add, edit, and delete habits with custom names and categories
- Daily check-in to mark habits complete for the day
- Current streak and longest streak tracking per habit
- Dashboard with daily completion progress and overall stats
- Language toggle supporting English, Spanish, French, and Japanese
- LocalStorage persistence so habits remain after refresh

## Local Setup

```bash
cd /Users/ashokdhanuk{Username}/Desktop/claudecodedemoV2
npm install
npm run dev
```

Open the local development URL shown in the terminal (usually `http://localhost:4173`).

## Build for production

```bash
npm run build
```

## Preview production build

```bash
npm run preview
```

## Notes

- No backend is required.
- All habit data is stored in the browser using `localStorage`.
- If you need to reset the app, clear the site data from your browser for the local development URL.
