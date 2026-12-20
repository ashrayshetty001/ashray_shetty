# Ashray Shetty — Portfolio

Personal portfolio built with **Next.js (App Router, static export)**, featuring an interactive WebGL2 chrome orbit sculpture, certificate gallery, and a multi-platform competitive programming dashboard.

## Local Development

Use Node.js 20+:

```bash
npm install
npm run stats   # Fetches latest coding stats into app/stats.json
npm run dev     # Starts local dev server
```

To build the static export (`out/`):

```bash
npm run build   # Runs prebuild (node refresh.mjs) + next build
```

## Coding Profiles & Auto-Refresh

`refresh.mjs` fetches public stats from:
- **LeetCode** (`Ashray_shetty`) — Easy/Medium/Hard counts, badges, active days, streak, submission calendar, and top DSA topics
- **GeeksforGeeks** (`ashrayshetty`) — total solved, coding score, difficulty breakdown, and submission dates
- **CodeChef** (`ashray_shetty`) — total problems solved and rating
- **HackerRank** (`ashrayshetty306`) — badges and submission history

A GitHub Actions workflow (`.github/workflows/refresh-stats.yml`) runs daily at **00:00 UTC (05:30 AM IST)** and commits any updates to `app/stats.json`, automatically triggering a fresh Vercel deployment. You can also trigger it manually from the **Actions** tab.

## Hosting on Vercel

1. Connect this GitHub repository to **Vercel**.
2. Keep the default **Build Command** (`npm run build`).
3. Because `next.config.mjs` uses `output: "export"`, set **Output Directory** to `out` (or leave Vercel's Next.js preset if auto-detected).

## Certificates & Content

- Edit `app/data.js` for projects, work experience, profile URLs, and contact info.
- Place JPG, PNG, WebP, AVIF, or PDF certificates in `public/certificates/`.
