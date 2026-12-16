# Frontend Mentor - Link-sharing app solution

This is a solution to the [Link-sharing app challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/linksharing-app-Fbt7yweGsT). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [How the code is organised](#how-the-code-is-organised)
  - [How it is tested](#how-it-is-tested)
  - [Where I changed the design](#where-i-changed-the-design)
  - [What I added](#what-i-added)
  - [Decisions the brief left open](#decisions-the-brief-left-open)
  - [What tripped me up](#what-tripped-me-up)
  - [What I learned](#what-i-learned)
  - [Checks](#checks)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

devlinks: sign up, add links to your developer profiles, reorder them by drag and drop, add your name, email and picture, then preview the page and copy its link. It is the last project of Frontend Mentor's front-end testing path, so it is built test-first with unit, integration and end-to-end tests.

It is front-end only. Accounts and data live in the browser's `localStorage` (see [Decisions the brief left open](#decisions-the-brief-left-open)).

### The challenge

Users should be able to:

- Create, read, update, delete links and see previews in the mobile mockup
- Receive validations if the links form is submitted without a URL or with the wrong URL pattern for the platform
- Drag and drop links to reorder them
- Add profile details like profile picture, first name, last name, and email
- Receive validations if the profile details form is saved with no first or last name
- Preview their devlinks profile and copy the link to their clipboard
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page
- **Bonus**: Create an account and log in (here with mock accounts in the browser, not a real backend)

### Screenshot

![The links editor at 1440px: the form on the right with GitHub as link #1 and a saved state, and the phone mockup on the left with the profile picture, Ben Wright, his email and the GitHub, YouTube and LinkedIn buttons](./screenshots/desktop.jpg)

<img src="./screenshots/mobile.jpg" alt="The preview page on a 375px phone: the profile picture, Ben Wright, his email and the GitHub, YouTube and LinkedIn link buttons under Back to Editor and Share Link" width="375">

### Links

- Solution URL: [Frontend Mentor solution](https://www.frontendmentor.io/solutions/devlinks-in-react-test-first-with-vitest-playwright-and-dnd-kit-oQ5XQ6iUZD)
- Repository URL: [github.com/Avi-E-Koenig/link-sharing-app](https://github.com/Avi-E-Koenig/link-sharing-app)
- Live Site URL: [link-sharing-app-lac.vercel.app](https://link-sharing-app-lac.vercel.app/)

## My process

### Built with

- React 19 and TypeScript (strict), built with Vite
- React Router for the pages, and route guards for signed-in and signed-out users
- [dnd-kit](https://dndkit.com/) for reordering with mouse, touch and keyboard
- Vitest, Testing Library, user-event and jsdom for unit and integration tests
- Playwright for end-to-end tests in Chromium, Firefox and WebKit
- Sass (SCSS): one stylesheet per component, BEM class names, design tokens as custom properties, Sass mixins for breakpoints
- A container query, so the profile form follows the editor card's width rather than the window's
- oxlint, Stylelint and Prettier
- Deployed on Vercel

### Running it locally

```bash
npm ci
npm run dev             # Vite dev server
npm run test:component  # Vitest: unit and integration tests
npx playwright install  # once, for the end-to-end tests
npm run test:e2e        # Playwright, starts the dev server itself
npm test                # both
npm run build           # tsc -b, then vite build into dist/
```

### How the code is organised

```text
src/
├─ domain/      platforms (icons, colours, URL rules) and validation: pure functions
├─ data/        localStorage: a guarded JSON helper, mock accounts, each user's data, the picture
├─ components/  shared UI: TextField, Toast, PlatformLink, Button styles, two hooks
├─ auth/        the auth context, Login and Create account
├─ editor/      the editor: drafts (context + reducer), header, phone mockup, Links and Profile pages
├─ preview/     the preview page
└─ App.tsx      the routes and their guards
```

**Drafts and saves.** `EditorProvider` sits above the routes, so the drafts survive a visit to the preview. The links are a reducer (add, remove, change, move, reset). Each tab's Save stores only its own part, so an unfinished profile doesn't block saving the links. Save is off while the draft matches what's stored.

**The platform select** is a WAI-ARIA [select-only combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/), as a native `<select>` can't show an icon in each option. The list is `position: fixed` from the field's box, so the scrolling links list can't clip it, and it opens upward when there's no room below.

**Styles.** Each component has its own SCSS file next to it, named with BEM. Colours, spacing and type presets are custom properties in `styles/_tokens.scss`; breakpoints are Sass mixins, because they are build-time constants. Stylelint uses `stylelint-config-standard-scss` with `selector-class-pattern` turned off for BEM names.

### How it is tested

There are 199 Vitest tests and 13 Playwright user stories, each run in three browsers. I wrote the tests for each part before its code and watched them fail first. Before the first push I regrouped the commits so that each one holds one module, so the app-level integration tests come together after the pages they cover.

| Kind                  | Count   | What they cover                                                                         |
| --------------------- | ------- | --------------------------------------------------------------------------------------- |
| Unit tests, logic     | 125     | URL rules per platform, validation, storage, accounts, user data, the picture, reducer  |
| Unit tests, component | 23      | The combobox (keys, type-ahead), the toast's timer, the editor context's saves          |
| Integration tests     | 51      | The whole app at a URL: auth and guards, the header, links, mockup, profile and preview |
| End-to-end tests      | 13 (×3) | User stories in Chromium, Firefox and WebKit, including drag and drop and a phone       |

**The end-to-end tests read as user stories**, such as "I want to drag a link to the top, so that my main profile comes first". Keyboard reordering is paced on the screen reader announcements, so the test also checks what is said.

**The tests are tested too.** I broke the code on purpose in 49 places, such as a URL check that accepts any platform, a missing focus move, or a disabled Move button that still moves, and at least one test failed each time.

### Where I changed the design

Some of the design's colours are too faint for WCAG 2.2 AA, so I changed these and kept the rest:

| What                                                     | Design                              | Changed to                                 |
| -------------------------------------------------------- | ----------------------------------- | ------------------------------------------ |
| Error text                                               | `#ff3939`, 3.6:1                    | `#e01515`, 4.9:1 (4.7:1 on the grey cards) |
| Field borders                                            | `#d9d9d9`, 1.4:1                    | `#8f8f8f`, 3.2:1 (3.1:1 on the grey cards) |
| Placeholders                                             | `#333` at 50%, 2.8:1                | `#737373`, 4.7:1                           |
| Primary button hover                                     | `#beadff`, white text 2.0:1         | `#7958ff`, 4.5:1                           |
| Twitter, YouTube, Twitch, GitLab, Stack Overflow buttons | white text 2.3–4.0:1                | darker shades of each, 4.5:1 or more       |
| Veil behind "Change Image"                               | 50% black, 3.95:1 on a white photo  | 60%, 5.7:1 on any photo                    |
| "Create account" / "Login" links                         | purple only, 1.2:1 beside grey text | underlined too (WCAG 1.4.1)                |

The design's mobile frames put a field's error under the field; from tablet up it sits inside, on the right. I followed both.

### What I added

These are not in the design:

- **Log out**, a text link beside Preview on desktop and an icon on smaller screens. With accounts in the browser, a reviewer needs a way to switch.
- **Up / Down buttons** on each link card, always shown. They are the single-pointer way to reorder for people who can't drag (WCAG 2.5.7), and a screen reader in browse mode keeps the arrow keys, so the keyboard drag alone didn't work with Orca. At first I showed them only on keyboard focus, which left mouse and touch users who can't drag with no way to reorder. A community review caught it.
- **A tint on the active option** in the platform list, so keyboard users can see where they are.
- **Messages for failures**: a save the browser refuses (storage full, usually because of a big picture), an account or sign-in it can't store, a copy the browser refuses, and an empty preview page that points back to the editor.

### Decisions the brief left open

- **Accounts are mocks.** Passwords are stored as salted SHA-256 hashes in `localStorage`, but this is not real security: anyone with the browser can read the data. The bonus asks for a full-stack app; this one is front-end only.
- **Share Link copies the `/preview` URL.** With no backend, it opens your page only in the same browser. A real share link needs a server.
- **Save is off until something changes**, and an emptied list can still be saved. Each tab saves its own part.
- **The preview shows the drafts**, as the phone mockup does. While they differ from what's saved, a note says so and Share Link stays off until you save, so only saved data gets shared. (It first showed only saved data, so it disagreed with the mockup. A community review caught that too.)
- **The picture is stored at 256px.** The brief allows up to 1024×1024, but the app never shows it larger than 104px and `localStorage` holds about 5 MB.
- **A link URL must match its platform**: http(s), the platform's own host (with or without `www.`) and a profile path. `github.com.evil.io` is refused.

### What tripped me up

**Two screen reader bugs that every test passed.** A scripted Orca run found that a route change said nothing at all, and that keyboard reordering didn't work. dnd-kit announces through `role="status"`, which Orca 50 ignores, and Orca's browse mode keeps the arrow keys. The page heading now gets focus after each navigation, the drag messages go to the page's own `aria-live` region, the handle is `role="application"`, and the Move buttons cover browse mode.

**dnd-kit said "moved to position 1" instead of "Picked up".** Right after pick-up it reports a drag-over for the card's own spot. A move is now announced only when the spot changes. The end-to-end test caught it, because it waits for each announcement.

**A refused login was silent.** The error arrives after an `await`, while focus is still on the Login button, so a screen reader never reached the message under the field. Frontend Mentor's report pointed this out. Now the error is rendered first and its field then gets focus, so it is read the same way as the errors found on submit.

**The profile form overflowed a 1024px window.** The 560px mockup column left the card about 390px, too narrow for the 240px label column. The columns now keep the design's 560:808 ratio, and the label column follows the card's own width through a container query.

### What I learned

**A screen reader is a test tool, not only an audit.** axe, jsdom and Playwright all passed where Orca failed. Each fix got a test where it could (focus after navigation, the announcement region) so it stays fixed.

**Fixed positioning beats portals for a list inside a scroller.** The combobox list is measured from the field and repositioned on scroll and resize, with no portal and no z-index fight with the card.

### Checks

- Comparison with the Figma frames for every screen and state at 375px, 768px and 1440px.
- Everything with the keyboard alone, in Chromium, Firefox and WebKit (also end-to-end tests).
- Widths from 320px to 1440px with a browser font of 12px and 16px, and 640px to 1440px at 32px: no overflow.
- axe-core (WCAG 2.2 A/AA): no violations in 15 states at 375px and 1440px, on the live site too.
- A scripted run with the Orca screen reader through a refused login, sign-up, links, reordering, profile and preview: 77 checks, three runs.

### Continued development

- A real backend: accounts, a public share URL, and the picture stored as a file.
- Undo for a removed link.

### Useful resources

- [dnd-kit: sortable](https://docs.dndkit.com/presets/sortable) and [its accessibility guide](https://docs.dndkit.com/guides/accessibility): the keyboard sensor and the screen reader announcements this app builds on.
- [WAI-ARIA APG: select-only combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/): the model for the platform list's keys and type-ahead.
- [Testing Library: guiding principles](https://testing-library.com/docs/guiding-principles): why the tests query by role and label.
- [Playwright: best practices](https://playwright.dev/docs/best-practices): user-facing locators and web-first assertions in the user stories.
- [Understanding WCAG 2.2: 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html): the 3:1 rule behind the darker field borders.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose the stack, mock accounts in the browser, dnd-kit, Log out, the Move buttons, keeping Share Link as the `/preview` URL, and bringing the colours up to AA. Claude wrote the tests, then the code and styles, and drafted this README.
- Scripted checks compared the screens with the Figma frames, broke the code to test the tests, and ran the font-size, axe-core and screen reader passes.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)
