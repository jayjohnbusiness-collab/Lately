# Lately — Feed

An implementation of the **Lately · Feed** screen from the Claude Design handoff
(`Lately - Feed.dc.html`), built as a real React app.

Lately is a slow, prompt-first dating app. The Feed is screen 1 of 5 and is the
hub the rest of the app hangs off — from it you can browse, post, review who
likes you, edit your profile, chat with matches, and manage preferences, safety
and account settings. All of that is reproduced here.

<!-- The prototype presents the screen twice, in a Light and a Dark iOS frame,
     side by side. This app does the same — see src/App.jsx. -->

## Running it

One command — installs dependencies (first run only) and opens the app at
http://localhost:5173:

```bash
npm start
```

Or use the launcher script (same thing): `./run.sh`

Other scripts:

```bash
npm run dev      # dev server without auto-installing / auto-opening
npm run build    # production build in dist/
npm run preview  # serve the production build (http://localhost:4173)
```

Requires Node.js 18+.

Fonts (Instrument Sans + JetBrains Mono) load from Google Fonts and fall back to
the system UI / monospace stacks if they can't be fetched.

## How the design maps to the code

The source was a single Claude Design document that rendered the screen twice —
once in a Light pane and once in a Dark pane — driven by one state object. Those
two panes are identical apart from color, so here they collapse into **one themed
component** rendered once per frame. Each frame is an independent, fully
interactive instance.

| File | Role |
| --- | --- |
| `src/App.jsx` | The design canvas: the `Feed` header and the Light + Dark device frames. |
| `src/ios/IOSDevice.jsx` | The iOS device shell (bezel, status bar, dynamic island, home indicator), ported from the handoff's `ios-frame.jsx`. |
| `src/lately/theme.js` | The Light and Dark palettes, extracted verbatim from the design, plus shared style helpers. |
| `src/lately/LatelyApp.jsx` | The whole app: state, handlers, the five tabs, and every overlay/sheet. |
| `src/lately/ProfileDetail.jsx` | The full-screen profile view, ported from the imported `Lately - Profile.dc.html`. |
| `src/lately/data.js` | Static content (feed posts, discover cards, prompts, report categories, …). |
| `src/lately/icons.jsx` | Inline SVG icons matched to the source paths. |

## What's interactive

- **Feed** — like a post (heart or a comment), which flips it to a "Like sent"
  confirmation. You get **3 likes**; the fourth attempt opens the Premium
  paywall sheet. Tapping a prompt card opens that person's profile.
- **Discover** — a two-column masonry with toggleable filter chips; the result
  count updates as you filter. Prompt tiles open the profile.
- **Post** — compose a photo (with a recents strip + caption) or a prompt answer
  with a live preview, then post → moderation confirmation.
- **Likes you** — match or pass the pending like; a blurred grid teases the rest.
- **Profile** — your grid / prompts, and entry points to the sub-screens below.
- **Chat** — a matches list and a conversation view. Sent messages get a
  simulated reply after a moment; the header offers Unmatch / Report flows.
- **Preferences, Account, Safety, Edit profile, Blocked, Preview as others** —
  all reachable from the Profile tab and fully wired (steppers, sliders,
  toggles, chip groups, plan selection, report flow, un/blocking, …).

Everything runs client-side with in-memory state; there is no backend.
