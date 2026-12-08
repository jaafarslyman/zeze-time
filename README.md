# Alar

A small Android app for two people. It opens on an engraved cream-and-gold card,
asks "Are you?" once, and remembers the answer on that phone: **Alaa** or
**Jaafar**.

Each side gets the same study corner — to-dos, habits, exam countdown, focus
timer, a daily note and a calendar — with its own palette:

- **Alaa** — cream, rose and gold.
- **Jaafar** — the same palette after dark: ink green, wine and gold.

Both sides share one **board**: a scrollable pin board of photos on coloured
paper, handwritten notes, and love stickers. Pin anything anywhere, drag it,
make it bigger or smaller, and let things overlap. Photos are stored in Supabase
Storage and the board itself lives in Supabase, so both phones see the same
memories.

There is no sign-in screen and no accounts.

## Run it in a browser

```sh
npm install
npm run dev          # http://localhost:5173
```

## Build the Android app

The web app is wrapped with [Capacitor](https://capacitorjs.com), so it installs
as a real Android app rather than a website.

You need Android Studio (or the Android SDK plus a JDK 21) on your computer.

```sh
npm install
npm run sync         # builds the web app and copies it into android/
npm run android      # opens the project in Android Studio
```

Then press **Run** in Android Studio, or build an installable debug APK:

```sh
npm run apk          # android/app/build/outputs/apk/debug/app-debug.apk
```

Copy that APK to each phone and install it (allow "install unknown apps" once).
The app is signed with the debug key, which is fine for two phones; use
Android Studio's *Generate Signed Bundle / APK* if you ever want a Play Store
build.

The app id is `com.alar.app` and the name is `Alar` — see
`capacitor.config.ts` and `android/app/src/main/res/values/strings.xml`.

## Set up Supabase

The board needs one table and one storage bucket. Open the Supabase project,
go to **SQL Editor → New query**, paste the whole of
[`supabase/schema.sql`](supabase/schema.sql) and run it.

That creates:

- `public.board_items` — every pinned photo, note and sticker.
- a public `board-images` storage bucket for the photos.
- permissive anon policies, because the app has no login by design.

The project URL and publishable key are public values and are already in
`src/lib/supabase.ts`. To point the app at a different project, set
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a `.env` file (or in your
build environment) and rebuild.

If the phone is offline, or the SQL has not been run yet, the board still works:
items are kept on that phone and pushed to Supabase on the next successful save.

## Where things live

- `src/App.tsx` — the study page, routes and floating navigation.
- `src/pages/Welcome.tsx` — the splash card and the "Are you?" picker.
- `src/pages/BoardPage.tsx` — the board, dragging, scaling and the add button.
- `src/components/board/editors.tsx` — photo-on-paper, note and sticker modals.
- `src/lib/board.ts` — board model, Supabase reads/writes, photo upload.
- `src/lib/person.ts` — the saved side (Alaa / Jaafar) and theme switch.
- `src/index.css` — both palettes, the board texture and the splash styles.
- `resources/icon.png` — the source art for the launcher icon.
- `public/alar-frame.jpg` — the splash artwork.

## Changing the splash and icon art

The splash shows `public/alar-frame.jpg` with the names laid over its empty
centre. Drop your own card image in that path (same portrait crop) and it is
used automatically.

For the launcher icon, replace `resources/icon.png` (1024×1024) and regenerate
the Android mipmaps:

```sh
npx @capacitor/assets generate --android
```

## Checks

```sh
npm run typecheck
npm run build
```
