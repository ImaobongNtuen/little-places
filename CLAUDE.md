# Little Places

> "A little more life, outside the usual."

A playful mobile app that helps people in **Lagos** find fun things to do, plan small
outings, and keep (and optionally share) memories of what they did. There's a public,
opt-in social layer: completed memories can be shared to an Instagram-Explore-style feed.

The original blueprint is `docs/blueprint.md`. **Where it conflicts with this file, this file wins.**

## Tabs (floating bottom bar, 4 tabs)

| Tab          | Purpose                                                                                 | Top-right slot |
| ------------ | --------------------------------------------------------------------------------------- | -------------- |
| **Home**     | Greeting, On a Whim hero, mood chips, "People are out there", "Your stash", "Coming up" | Profile        |
| **Explore**  | Public feed of shared memories: search, stories row, filter chips, 3-col grid           | Profile        |
| **Plan**     | Week strip, plans with timelines of stops, Someday plans, "New plan" FAB                | Profile        |
| **Memories** | Count sticker, All / Public / Just me filter, memory cards, "Log a memory" FAB          | **Journal**    |

Pushed (non-tab) screens: Activity detail, On a Whim, Post detail, Saved ("Your stash"),
Journal, Profile + settings, Onboarding.

## Stack

- **Expo SDK 58** (React Native 0.88, React 19.3), TypeScript strict, **Expo Router** (routes in `src/app/`).
  Expo changes every SDK: check `AGENTS.md` and the versioned docs before using any Expo API from memory.
  Add packages with `npx expo install <pkg>`, never plain `npm install`.
- **Supabase**: Postgres, Auth (email magic link + Google), Storage (photos), **RLS on every table**
- **TanStack Query** for all server data. Local UI state stays in `useState` / small contexts. No Redux.
- Fonts (`@expo-google-fonts`): **Fredoka** 500/600/700 for headings, **Plus Jakarta Sans** 400/500/600/700 for body
- Icons: `lucide-react-native` (stroke icons), **always imported via `@/components/ui/icons`** (one file
  per icon; the barrel import adds every icon to the bundle and ESLint blocks it). **No emoji as UI icons.**
- Animation: `react-native-reanimated` 4 (+ `react-native-worklets`). Gate motion on `useReduceMotion()` from
  `src/lib/motion.ts` (it updates live, unlike Reanimated's `useReducedMotion`).
- Runs in **Expo Go** until M9. Anything needing native code outside Expo Go (e.g. Google sign-in) waits
  for the development build.
- Images: `expo-image` for display (blur placeholders, lazy loading), `expo-image-picker`
  (ask for permission only when the user taps "add photo"), `expo-image-manipulator` to compress before upload

## Design system: "Sticker Sky"

Playful, like a sheet of stickers you can tap, but with calm, clear UX.
All tokens live in `src/theme/`. **Never hard-code colours, radii or font names in screens.**

```ts
colors = {
  sky: '#BDE0FF', // primary: hero cards, active tab, selected chips, main CTAs
  cloud: '#DDEEFF', // secondary surfaces, soft circles
  mist: '#F1F8FF', // app background
  white: '#FFFFFF', // cards
  garnet: '#51000E', // ACCENT ONLY: hearts, badges, sparkles, FABs, small labels
  blush: '#F7E1E5', // soft accent surface (food, memories)
  ink: '#1B1416', // primary text, outlines, dark buttons
  stone: '#5E5557', // secondary text
};
```

- **Sticker style:** cards, buttons and chips have a 2px solid ink border. Key elements also get a
  hard offset shadow (3–5px, ink, no blur). Radius 18–30; pills are fully rounded.
- **Tilted labels** (rotate −3° to 4°) for tags like "ON A WHIM", "TA-DA!".
- **Decoration:** garnet 4-point sparkles; soft cloud circles behind hero cards.
- **Tab bar:** floats; white, 2px ink border, offset shadow, radius 26, inset 12px from the edges.
  The active tab is a sky pill with an ink border.
- **Touch targets** are at least 44px. **Text contrast** is at least 4.5:1 (ink or stone text on light surfaces only).
- **Micro-interactions:** on press, the shadow shrinks and the element shifts 2px (like pressing a sticker).
  A like makes the heart pop. The On a Whim result card lands with a small spring and a slight tilt.
- **Voice:** cheeky, warm, short. "Bored? Let fate pick for you." / "Nah, spin again." / "Look at you go!"
  Never guilt-trip. Never use productivity language (no "goals", "streaks you broke", "be more productive").

Shared components (`src/components/ui/`, import from `@/components/ui`): `AppText` (all text),
`StickerPressable` (base for anything tappable: hard shadow + press shift), `Button`, `Chip`, `Card`,
`StickerLabel`, `Sparkle`, `CloudCircle`, `Fab`, `ProfileButton`, `JournalButton`, `BackButton`, `Logo`,
`Screen` + `ScreenHeader`, `TabBar`, `EmptyState`, `ErrorState`, `LoadingState`.
Build screens out of these. Add to them instead of making one-off copies. Static shadows use
`stickerShadow()` (CSS `boxShadow`); pressables use a separate ink shadow layer so the press only animates transforms.
`/sticker-sheet` (dev only, via Profile) shows every component for checking on a phone.

## Folder structure

```
src/
  app/                    Expo Router routes (thin: compose features, no data logic)
    _layout.tsx           fonts + splash, providers (QueryClient, Auth), root stack
    (tabs)/_layout.tsx    Tabs with the custom floating TabBar
    (tabs)/index.tsx      Home
    (tabs)/explore.tsx  (tabs)/plan.tsx  (tabs)/memories.tsx
    profile.tsx  journal.tsx  sticker-sheet.tsx (dev)
    activity/[id].tsx  post/[id].tsx  whim.tsx  saved/  onboarding/   (later milestones)
  theme/                  tokens (colors, type, spacing, radii, shadows, motion)
  components/ui/          Sticker Sky primitives
  features/<feature>/     components, hooks (useX queries/mutations), api.ts, types.ts
  lib/                    supabase client, query client, auth context, image utils
  data/seed/              local seed activities (general activities, no real venues)
supabase/
  migrations/             SQL schema + RLS policies (one file per change, never edit applied ones)
  seed.sql                activities + @littleplaces idea posts
docs/                     blueprint and decision notes
```

## Data model (Supabase): summary

`profiles`, `activities`, `places` (no v1 UI), `collections`, `collection_items`, `plans`, `plan_items`,
`memories`, `memory_photos`, `journal_entries`, `likes`, `comments`, `follows`, `reports`, `blocks`.

- A **post** in Explore is a `memory` with `visibility = 'public'`.
- The "N people did this this week" count comes from completed memories in the last 7 days. Hide it when the count is 0.
- RLS: owners read and write their own rows. Public memories (and their photos, likes and comments) can be read
  by everyone **except blocked users**. `journal_entries` are owner-only, always.

## Feature logic

**On a Whim (no AI in v1):** it filters published activities by
`time_bucket`, `budget` (Flexible = any; otherwise activity budget ≤ chosen, where Free < Low < Moderate),
`setting` (Either = all) and `mood`. If nothing matches, it drops mood and shows "we fudged the vibe a bit".
If there's still nothing, it shows the no-match state. "Spin again" cycles through the matches without repeats.

**Explore feed:** "For you" shows public memories, newest first, lightly mixed by the user's interests and moods.
"Nearby" filters by area, if the user set one. The chips filter by category. Pages hold 24 posts (infinite scroll).
On a cold start or an empty feed, it shows curated **idea posts from @littleplaces**, always marked with
an **"Idea" badge**. They must never pass as posts from real people.

**Auth:** users browse as a guest first. The app asks them to sign up only when they save, plan, log a memory,
like, comment or post.

## Non-negotiable rules

1. **Never invent real venues, prices, opening hours or availability.** Seed data holds general activities only.
   "Good to know" reminds users to check details themselves.
2. **Memories and collections are private by default.** Sharing is an explicit, per-memory switch that can be
   undone at any time. Un-sharing removes the memory from Explore.
3. **The journal is never public.** No code path or RLS policy may expose `journal_entries` to anyone but the owner.
4. **Location is optional and never continuous.** Picking an area by hand always works. No forced GPS.
5. **Every list or screen has loading, empty (playful copy) and error states.**
6. **Users can report** posts, comments and profiles, and **block** users, from the first version of social.
7. **Users can delete their account and all their data** (rows + storage objects).
8. **RLS on every table.** Never use the service-role key in the app.
9. **Keep it light:** small bundle, compressed images, lazy loading. Test on a mid-range Android phone.
   Notifications are off by default.
10. Ask for permissions (photos, location) only at the moment of use, never at launch.

## Conventions

- TypeScript strict; no `any` without a comment explaining why.
- Secrets only in `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`). `.env` is gitignored.
- Query keys: `['feature', ...params]`, defined next to their hooks.
- Copy strings follow the voice above. Accessibility labels go on every icon-only button.
- Run `npm run check` (types + lint + format) and `npx expo-doctor` before each commit.
- One commit per milestone (or logical step) with a clear message.

## Commands

```bash
npm install                 # install deps
npx expo start              # dev server → scan the QR code with Expo Go
npx expo start --tunnel     # if the phone and PC are on different networks
npm run check               # type-check + lint + prettier check
npm run format              # auto-format everything
```
