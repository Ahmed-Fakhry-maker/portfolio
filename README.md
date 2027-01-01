# Portfolio

The portfolio of Ahmed Fakhry, a software developer in Cairo: experience, seven projects, skills and contact on one page.

Built with React, TypeScript and Vite. Tested with Playwright in Chrome and Edge.

## How it works

- **Readable before the scripts.** The build writes the whole page into `index.html`, so it also works without JavaScript. React then takes over the same page.
- **Typing on arrival.** Each part types itself when the reader reaches it. The words are in the page from the start, so search engines and screen readers get the full text, and people who prefer less motion see it at once. The code is in `src/typing/`.
- **Project bands.** One project is open at a time. When another one opens, the pressed row stays where it is and the page slides around it. The code is in `src/sections/projects/`.
- **Dark and light.** The page opens in dark. The button in the header changes the colours, and the browser remembers the choice. Both palettes are at the top of `src/styles/base.css`. Each project has an accent in `src/sections/projects/projects.css` and an outline in `src/sections/projects/icons.ts`, keyed by project ID.

## Run it

Use Node.js 24 or later. The tests also need Chrome and Edge.

```sh
npm ci
npm run dev      # work on the page
npm run build    # check the types and build into dist/
npm run preview  # open the built page on http://localhost:4188
npm run lint
npm test         # run the tests in both browsers
```

`npm test` builds the page first, unless `npm run preview` is already running. Then it tests that build.

## Change the text

All text is in `src/content/`:

| File            | Holds                                               |
| --------------- | --------------------------------------------------- |
| `profile.ts`    | Name, role, introduction, links and the CV          |
| `projects.ts`   | The projects, in the order of the page              |
| `skills.ts`     | Skills, and where each one was used                 |
| `background.ts` | Experience, education, publication and certificates |

The CV button appears once `cv` in `profile.ts` holds the address of a PDF in `public/`.

## Put it online

`vercel.json` holds the build settings, security headers and caching for Vercel. `npm run preview` sends the same security headers, so the tests run under them too. Shared links show `public/share.jpg`; its full address comes from Vercel's `VERCEL_PROJECT_PRODUCTION_URL` during the build.

## Licence

The [Inter](https://rsms.me/inter/) font is under the SIL Open Font License, in `src/assets/fonts/Inter-OFL.txt`.
