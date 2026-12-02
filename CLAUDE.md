# Little Places

> "A little more life, outside the usual."

A mobile app (not tied to one city; started in Lagos) that helps people find fun, achievable things to do, save them, plan small
outings, and keep (and optionally share) memories. Completed memories can be shared to a public,
Instagram-Explore-style feed. That's opt-in, per memory.

Background is in `docs/blueprint.md`. The approved Home design is `docs/design/home.png`: match it
closely, and give every other screen the same visual language. **Where the blueprint differs, this file wins.**

## Navigation

Little Places is a **bucket-list app**: find things, put them on lists, make plans with people, finish
them (with photos → a memory; without → "Things done" on the profile), and see how often you get out.

Docked bottom navigation (4, standard — **not floating**): **Home · Explore · Plans · Profile**, **icons only**
(labels are for screen readers). No avatar in the top bars. There is no Memories tab: memories live on the Profile.
Active tab: deep blue (`primaryInk`) icon with a soft fill. Inactive: grey outline icon.

| Screen  | Top                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Home    | pale-blue wash, "Where to next?" + tagline + bell, "Tell me the vibe" pill → On a Whim                                         |
| Explore | title, search, 3:4 portrait 3-across grid (only the **@handle**; multi-photo mark)                                             |
| Plans   | title + map button + navy **+**; plan cards or empty state                                                                     |
| Profile | cover photo (sky until set) + big photo, name, bio + one link, tag pills; no heading; icon tabs below (journal = sticky notes) |

Home order: short header (title, tagline, bell) → vibe pill → **this week** (Mon–Sun round dates, today navy,
gold tick on days you went out) → **Things to do** (a list) → **Curated for you** (a carousel).

**Plans tab** = a full page of saved plans as photo cards (Coming up, Someday) or an empty state; **+** in the top bar starts a plan; a map button opens `/map` (Apple/Google POIs filtered to fun categories, search, one-time locate, Surprise me / Make a plan sheet).

Pushed screens: Activity detail, Post detail (photo hero + curved sheet + "Add to my plans"), On a Whim,
plans/[id] (people, stops), plans/[id]/done (finish), area (type or locate once), lists/[id], My List, Journal, Settings, Onboarding,
"See all" lists. `/soon` is a temporary stand-in for screens not built yet.

**Until Supabase (M4):** data lives on the device via `usePersistentState` (`src/lib/storage.ts`) in
feature contexts (MyList, Lists, Plans, Memories, ThingsDone, Journal, Prefs). People are names/@handles
until accounts exist. Save/plan/log/like/comment actions go through
`useSignUpGate()`, which shows the sign-up sheet once per session. Screen designs: Paper "LP" + the Figma file.

**Logo:** a navy (`deep`) map pin whose head is a globe (pale lines), with a gold sparkle (`LogoMark`).
Source of truth for branding + Home is the Paper file **"LP"** (brand board, splash, Home artboards).

## Stack

- **Expo SDK 58** (React Native 0.88, React 19.3), TypeScript strict, **Expo Router** (routes in `src/app/`).
  Expo changes every SDK: check `AGENTS.md` and the versioned docs before using an Expo API from memory.
  Add packages with `npx expo install <pkg>`.
- **Supabase**: Postgres, Auth (email magic link + Google), Storage (photos), **RLS on every table**
- **TanStack Query** for server data. Local UI state stays in `useState` or small contexts.
- Fonts (`@expo-google-fonts`): **Fraunces** 600/700, **Nunito** 500–800
- Icons: `lucide-react-native`, stroke 1.6–1.8, **imported only via `@/components/ui/icons`** (one file per
  icon; ESLint blocks the barrel import, which bundles every icon).
- `react-native-reanimated` for small animations (gate them on `useReduceMotion()` from `src/lib/motion.ts`).
  `expo-image` for photos. `expo-image-picker` only when the user taps "add photo"; compress before upload.
- Runs in **Expo Go** until the development build (needed for Google sign-in).

## Design system: "Sky"

A clean, standard iOS feel: white, a pale-blue wash, **navy pills** for primary actions, a bright blue accent,
big photo cards with text over a soft fade, serif headlines.
Photos and content do the talking. Tokens live in `src/theme/`. **Never hard-code colours, sizes or font names.
Never add new colours.**

```ts
bg: '#FFFFFF'            // every screen
primary: '#14243B'       // NAVY pill: primary buttons, selected chips, FAB, active tab, today — WHITE text on it
primaryInk: '#1F5C8F'    // blue links ("See all →") and icons on white
accent: '#4A8FE7'        // bright blue: outing dots/bars, location dot, active photo ring
primarySoft: '#EAF2FD'   // pale blue wash (top of Home, map backdrop)
deep: '#173A5E'          // navy: logo pin + wordmark, headings on tinted cards, strong collection cards
surface: '#F4F6FA'       // neutral surfaces, segmented track, photo placeholders
highlight: '#EEF3F9'     // challenge / highlight cards (border highlightBorder '#DEE7F1')
soft: '#DCEAF7'          // secondary collection cards, soft fills
text: '#15202B'          // primary text;  textSecondary: '#4E5C6A'
border: '#E7ECF1'        // card borders;  borderInput: '#D5DEE7';  dotInactive: '#C7D6E4'
sparkleGold: '#F2B544', sparkleCoral: '#E8806F'   // decorative only (gold is the one warm accent)
notify: '#D64545'        // notification dot
```

**One navy primary action per card/area.** Secondary buttons are white with a hairline border.

Type. **Fraunces 700:** page titles, section headings, the wordmark, collection names. **Nunito:** everything else
(card titles 800, tags 600, buttons 800). Sizes: page title 28, section heading 20, card title 15, body 14,
metadata/tags 12 (**never below 12**), buttons 13–14.

Shape and depth:

- **Card:** white, 1px `border`, radius 14, shadow `0 2px 8px rgba(23,58,94,0.08)`. Photos have rounded top corners, cover fit.
- **Tile:** radius 14, `surface` fill, soft shadow.
- **Buttons and search:** full pills. Primary = navy + white text. Secondary = white with border.
- **Photo cards:** radius 24, full-bleed photo, dark fade at the bottom, white serif title, translucent pills.
- **Touch targets ≥ 44pt**, even when the visual is smaller (use `hitSlop`).
- **Signature details:** small coral + gold 4-point sparkles by the page title. Section header = `[icon] Fraunces heading … See all →`
  (`primaryInk`). Bookmark = white circle on the top-right of photo cards. Carousel dots: active = blue pill,
  inactive = `dotInactive`. Tab bar: docked, white, hairline top border.

Components (`src/components/ui/`, import from `@/components/ui`): `AppText`, `Tappable`, `Button`, `IconButton`, `Chip`, `Card`, `Logo`/`LogoMark`,
`PhotoCard`, `Tile`, `SectionHeader`, `SearchBar`, `TabBar`, `Avatar`, `Sparkle`, `CarouselDots`, `Fab`, `Screen`,
`ScreenHeader`, `EmptyState`, `ErrorState`, `Skeleton`. Build screens from these; extend them rather than copy.

## Product rules for screens

- **Outings calendar** (user decision, Dec 2026 — replaces the old "no counters" rule): Home shows this week with a tick on each day you went out, counting memories + things done. Copy stays encouraging, never guilt-trippy
  ("A fresh week. Where to first?"). No badges, scores or broken-streak messages.
- **Finishing a plan:** with ≥1 photo it becomes a **memory** (with its people); with no photos it becomes a
  **thing done** on the profile. Logging by hand follows the same rule. A memory always has a photo.
- People can be added to **plans** and **memories** (names/@handles now; real accounts after Supabase).
- **Journal notes can be tagged to an outing** (a memory): written from the memory page or picked in the
  Journal. Still private, always.
- Users make their own **lists** (private); **Curated lists** are editorial.
- Every list/screen has **loading (skeletons), empty (friendly copy) and error** states.
- Guests can browse everything. The app asks them to sign up only when they save, plan, log a memory,
  like, comment or post.
- **On a Whim (no AI in v1):** filter published activities by time, budget (Flexible = any; else ≤ chosen:
  Free < Low < Moderate), setting (Either = all) and mood. If none match, drop mood and say so. If still
  none, show the no-match state. "Try another" cycles without repeats.
- An Explore **post** is a `memory` with `visibility = 'public'`.

## Folder structure

```
src/
  app/                  Expo Router routes (thin: compose features, no data logic)
    _layout.tsx         fonts + splash, providers, root stack
    (tabs)/             _layout (custom TabBar), index (Home), explore, plan, memories
    profile  my-list  journal  soon  (pushed screens)
    activity/[id]  post/[id]  whim  journal  profile  onboarding/  ...
  theme/                tokens (colors, type, spacing, radii, shadows)
  components/ui/        design-system components (+ icons.ts)
  features/<feature>/   components, hooks (queries/mutations), api.ts, types.ts
  lib/                  supabase client, query client, auth, motion, image utils
  data/seed/            local seed data (general activities, challenges, collections)
supabase/migrations/    SQL schema + RLS (one file per change; never edit an applied one)
supabase/tests/         RLS + seed tests (node:test + PGlite, with auth/storage stubs)
supabase/functions/     Edge Functions (Deno), e.g. delete-account
scripts/                Node scripts (seed generation/upload)
supabase/seed.sql       activities, challenges, editorial collections, @littleplaces idea posts
docs/                   blueprint.md, design/
```

## Data model (Supabase): summary

`profiles`, `activities`, `places`, `challenges`, `user_challenges`, `list_items` (My List), `collections`
(`user_id` null = editorial), `collection_items`, `plans`, `plan_items`, `memories`, `memory_photos`,
`journal_entries`, `likes`, `comments`, `follows`, `reports`, `blocks`.
RLS: owners read and write their own rows. Public memories (and their photos, likes and comments) can be read by everyone
except blocked users. `journal_entries` are owner-only, always.

## Non-negotiable rules

1. **Never invent real venues, prices, hours or availability.** Only show places the team has verified
   (`verification_status = 'verified'`). Activities stay general.
2. **Explore cold start:** curated idea posts from the official **@littleplaces** account (run, walk, dance class,
   karaoke, dinner, brunch, picnic, game night, paint & sip, bike ride, beach day, cook-off), always labelled
   **"Idea"**. Never pretend they come from real users.
3. **Memories and lists are private by default.** Sharing is a per-memory switch that can be undone; un-sharing
   removes the memory from Explore. **The journal is never public.**
4. **Location is optional and never continuous.** Any area or city can be typed (works worldwide); "Use my location" reads it once. Change it any time at `/area` (Profile, Settings).
5. **Report and block** ship with the first social release. **Users can delete their account and all their data**
   (rows + storage).
6. **RLS on every table.** Never put the service-role key in the app.
7. **Keep it light** (Lagos mobile data): compressed images, lazy loading, small bundle. Test on a mid-range Android phone.
   Notifications off by default. Ask for permissions only at the moment of use.

## Conventions

- TypeScript strict; no `any` without a comment saying why.
- Secrets only in `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`), which is gitignored.
- Query keys: `['feature', ...params]`, defined next to their hooks.
- Accessibility labels on every icon-only button.
- `npm run check` (types + lint + format) and `npx expo-doctor` before every commit. One commit per milestone or logical step.

## Commands

```bash
npx expo start              # dev server → open in Expo Go (signed in as the project's Expo account)
npx expo start --tunnel     # if the phone can't reach the PC over Wi-Fi
npm run check               # type-check + lint + prettier check
npm run format              # auto-format everything
npm run test:db             # RLS privacy + seed tests on in-memory Postgres (PGlite; no Docker needed)
npm run db:seed:generate    # regenerate supabase/seed.sql from src/data/seed
npm run db:seed:images      # upload seed photos to Storage (needs SUPABASE_SERVICE_ROLE_KEY in .env.local)
npx supabase db push --remote   # apply migrations to the linked project (CLI signs in with SUPABASE_ACCESS_TOKEN in .env.local)
```
