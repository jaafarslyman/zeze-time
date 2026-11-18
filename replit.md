# Zeze Time

A personal study companion with locally saved study tools.

## Run & Operate

- The Replit web workflow runs `@workspace/dr-hala`.
- `pnpm --filter @workspace/dr-hala run typecheck` — typecheck the app.
- `pnpm --filter @workspace/dr-hala run build` — build the web app.
- No environment variables or external services are required.

## Stack

- pnpm workspaces, Node.js, TypeScript, React, Vite, and Tailwind CSS.
- All study data is stored in browser local storage.

## Where things live

- `artifacts/dr-hala/src/App.tsx` — home page, routes, and icon-only bottom navigation.
- `artifacts/dr-hala/src/pages/LovePage.tsx` — the slow "for Zeze" scroll page and its reveals.
- `artifacts/dr-hala/src/lib/love-content.ts` — every word on the "for Zeze" page.
- `artifacts/dr-hala/src/lib/store.ts` — data types, validation, and browser persistence.
- `artifacts/dr-hala/src/pages/not-found.tsx` — 404 page.

## Architecture decisions

- There are no user accounts, sign-in screens, backend, or database.
- The app keeps everything in the browser, so it works as a static site.

## Gotchas

- Data is per browser and per device; clearing site data removes it.

## Pointers

- See `README.md` for run steps.
