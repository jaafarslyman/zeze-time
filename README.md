# Zeze Time

Zeze Time is a personal study companion: a to-do list, small habits, an exam
countdown, a focus timer, a daily love note, and a calendar. Everything you add
is saved in your own browser's local storage. There are no accounts, no server,
and no database to set up.

The heart button in the navigation opens a second, slower page: a scroll of
little messages, blooming flowers, and notes to cheer her on. Its words live in
one place, `artifacts/dr-hala/src/lib/love-content.ts`, and can be edited freely.

## Run it

You need Node.js 20.11 or newer and pnpm 10 (`npm install -g pnpm@10`).

```sh
pnpm install
pnpm --filter @workspace/dr-hala run dev
```

The app opens at <http://localhost:5173>. Set `PORT=3000` to use a different
port.

To build the static site:

```sh
pnpm --filter @workspace/dr-hala run build
```

It is written to `artifacts/dr-hala/dist/public`, and can be served by any static
host.

## Notes

- Your tasks, habits, exams, sessions, and notes live in this browser only.
  Clearing the site's stored data removes them.
- Nothing is uploaded anywhere; the app works offline once it has loaded.

## Checks

```sh
pnpm --filter @workspace/dr-hala run typecheck
pnpm --filter @workspace/dr-hala run build
```
