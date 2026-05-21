# UI/UX Reviewer Journal — items-card-view

### Review Log

#### [Start] Review: Items page — card view feature

**URL:** http://localhost:5173/items
**Viewports:** 1440px (desktop), 768px (tablet), 375px (mobile)
**Screenshots:** In progress
**Verdict:** PASS_WITH_NITS (blocked on 2 Major fixes before ship)
**Critical issues:** 1 | **Major:** 4 | **Minor:** 5 | **Nit:** 3
**Key findings:** Toggle DOM placement bug causes it to render in a separate row below the header instead of beside "Add Item". Actions menu button has no accessible name (aria-label missing). Card grid lacks list semantics. View preference resets on navigation. Copy ID is inaccessible on touch. All colour contrast passes; aria-pressed, sr-only labels, and focus rings are correctly implemented.

#### [v2] Re-review: HEAD 40aa772 — fixes verified

**URL:** http://localhost:5173/items
**Viewports:** 1440×900, 768×1024, 375×812
**Screenshots:** 12 in `screenshots/v2/`
**Verdict:** PASS_WITH_NITS
**Critical issues:** 0 | **Major:** 0 | **Minor:** 2 open | **Nit:** 1 new
**Key findings:** M-1 (toggle placement), C-1 (actions aria-label), M-2 (list semantics), n-1 (ButtonGroup aria-label) all confirmed resolved. Card height uniform at 156 px (h-full fix verified). M-3 non-goal. Copy ID keyboard access fixed; touch gap tracked as follow-up. New nit: trailing space in item.title propagates to aria-label on second card's actions button.
