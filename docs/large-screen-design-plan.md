# Large-screen design plan

Goal: layouts designed for tablets, laptops and desktops, with the phone experience unchanged.

Based on a read of the client's layout code and screenshots of the running app (mocked data, dark theme) from 390px to 1920px wide.

## What's wrong today

| Problem | Where it comes from |
| --- | --- |
| Five nav icons are spread across the full screen width, up to 1920px. Habits, Trends, Awards and AI Chat are hidden in a slide-out panel. | `Navbar`, `TopNav` |
| Portrait iPads get the phone layout stretched out: one 780px-wide card at a time. | The first breakpoint is 850px; most iPads are 744–834px wide in portrait |
| Laptops still get swipe carousels. At 1440px the third dashboard card is cut off with 270px of empty space on each side. | `CardsCarousel`, `DashboardHabits` |
| Content widths don't match: Trends is 600px, Workouts and History 800px, Dashboard 900px, Habits unlimited. The page edge jumps as you navigate. | Per-page `max-width` |
| Every modal is a bottom sheet across the whole screen, with a drag handle and no close button or Escape key. | `modal`, `modalLG` mixins |
| Keyboard focus is invisible: 160 `outline: none` rules and no `:focus-visible` styles. | Throughout `css/` |

## Screen sizes

| Tier | Width | Navigation | Content |
| --- | --- | --- | --- |
| Phone | below 744px | Bottom bar and top bar, **as today** | As today |
| Tablet | 744–1023px | 72px icon rail | 2 columns |
| Laptop | 1024–1279px (includes most landscape iPads) | 72px icon rail | 2–3 columns |
| Desktop | 1280px and up | 240px labelled sidebar | 3 columns, or main column plus side panel |

- Content is capped at 1280px and shares one left edge on every page. Reading and form pages (Settings, AI Chat, Active Workout) are capped at 720–800px.
- The new tiers also require a height of at least 500px. Without that, a phone turned sideways (844×390) would get the tablet layout.

## Navigation

One new `SideNav` component, shown as the rail or the full sidebar. It replaces the bottom bar, top bar and slide-out panel on larger screens.

- **Main:** Dashboard, Workouts, History, Habits, Medications, Trends
- **More:** Goals, Awards & Streaks, AI Chat
- **Bottom:** Weekly recap, theme, Settings, log out
- Rail icons get tooltips and accessible names.
- Demos and the version number appear only in the full sidebar.

## Page layouts

**Dashboard, desktop**

```
┌────────┬──────────────────────────────────────────────┐
│ Side   │ Dashboard          Su [Mo] Tu We Th Fr Sa  TU │
│ nav    ├──────────────┬───────────────┬───────────────┤
│        │ Minutes      │ Calories      │ Steps         │
│        ├──────────────┴───────────────┼───────────────┤
│        │ Recent workouts              │ Habit progress│
│        │                              │ Recent habits │
└────────┴──────────────────────────────┴───────────────┘
```

On portrait tablets, Minutes spans the full width above Calories and Steps. The bar charts are a fixed ~270px wide, so three won't fit there.

**Trend detail, desktop**

```
│ ‹ Trends   Strength              [4W | 12W | 6M | 1Y]  │
│ [ KPI ]      [ KPI ]       [ KPI ]       [ KPI ]       │
│ [ Weekly chart (taller)  ]  [ Second chart / heat map ]│
│ [ Breakdown              ]  [ Insights                ]│
```

| Page | Tablet | Laptop and desktop | Work |
| --- | --- | --- | --- |
| Dashboard | 2 columns | As drawn; workouts and habits side by side instead of tabs | CSS + component |
| Trends hub | 2-column cards | 3-column cards | CSS |
| Trend detail | 4 KPIs across, charts stacked | As drawn | CSS |
| Workouts | 2-column cards | List, plus a docked schedule calendar from 1280px (a modal today) | CSS + component |
| History | 2-column entries | Same, plus a docked date-range calendar from 1280px | CSS + component |
| Habits | Card grid that wraps, no sideways scroll | Same, with recent logs beside it from 1280px | CSS |
| Medications | Pill summary beside today's doses | Same | CSS |
| Awards, Stats | 2 columns | 2–3 columns | CSS |
| Settings | Centered, 720px | Option list and detail side by side (needs nested routes) | CSS, then routing |
| AI Chat, Active Workout | Centered | Centered | CSS |
| Modals | Centered dialog with a close button and Escape | Same | Shared mixins |
| Recaps | Centered card, not a full-screen slide | Same, with arrow keys | CSS + component |

Colors, fonts and card styling stay the same. This is a layout change, not a rebrand.

## Keeping mobile safe

1. **Screenshots first.** Before any layout change, save Playwright screenshots of every main page at 390×844, 360×800 and 844×390, in both themes, with mocked data and a fixed date. Each later change must match them exactly.
2. **Only add styles.** New rules go inside one `large-screen` mixin. Existing base styles are not edited.
3. **Show and hide with CSS.** `SideNav` is always rendered but hidden on phones. JavaScript width checks are used only where the page structure differs, such as the dashboard tabs.

## Build order

Each phase is its own pull request and leaves the app usable.

| Phase | Scope | Done when |
| --- | --- | --- |
| 0. Safety net | Phone screenshots and fuller mock data | Screenshots pass twice in a row |
| 1. Foundation | Breakpoint mixin, `SideNav`, shared page width, modals as dialogs | Every page has the new nav and dialogs; phone screenshots identical |
| 2. Data pages | Dashboard, Trends hub, trend detail | No cut-off cards at 820, 1180, 1440 and 1920px |
| 3. Daily use | Workouts, History, Habits | Same check, plus logging a workout and a habit on a laptop |
| 4. Everything else | Medications, Awards, Stats, details, Settings, AI Chat, recaps | Same check |
| 5. Mouse and keyboard | Hover states, visible focus, clickable `div`s changed to buttons | Main flows work by keyboard alone |

Phase 1 gives the biggest improvement because it touches every page at once.

## Implementation notes

- **Breakpoint mixin:** add it to `_mixins.scss`, which Vite already injects everywhere. Leave `$bp-SM` (850px) alone until each page that uses it is migrated. Nine files also have `max-width: 800px` rules that overlap the new tablet tier.
- **Page padding:** `PageContainer` sets padding inline, so a stylesheet can't override it. Pass it as a CSS variable instead. `AIChatPage` also passes `style`, which currently replaces that padding, so keep that result on phones. Workouts, workout details and settings options don't use `PageContainer` and need the shared width separately.
- **Modals:** `ModalLG` and `ModalSM` set `transform` inline for swipe-to-close. Center them with `inset: 0; margin: auto`, not `translate(-50%, -50%)`. Keep a fixed height at first, because some footers are positioned against it.
- **Weekly recap:** it renders inside `TopNav`, so hiding `TopNav` would hide it too. Move its open state up to `DashboardLayout`.
- **Floating items:** the workout island and AI input sit 8rem up to clear the bottom bar and center on the full window. Both need offsets for the side nav.
- **Height variables:** `--topNav` and `--bottomNav` are defined only in the dark theme block. Large-screen values must use `:root[data-theme]` to win.
- **Avoid container queries on page wrappers:** in some browser versions they change how the `position: fixed` modals rendered inside pages are placed.

## Existing bugs found along the way

These also affect phones, so they are not part of this plan:

- The weekly recap uses hard-coded debug dates (Nov 16–22, 2025) in `TopNav.tsx`.
- In the light theme, the AI Chat height calculation is invalid because its variables exist only in the dark theme.
- `MultiStepModal` sets its phone width to `100dvh`, probably meant to be `100dvw`.
