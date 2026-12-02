# Coming Home

Three brothers, one farm: a historical story game about a family that comes down from the hills at the end of the Thirty Years' War and rebuilds its place in the village, from the autumn of 1648 to 1664.

Every day you give each brother a task, roll the dice when the work is risky, and keep the household fed through the winter. The story is built on what the village records say about the family, and the game marks which scenes come from the records and which are invented.

**[Play it: legacy-rpg-nine.vercel.app](https://legacy-rpg-nine.vercel.app/)**

You don't need an account. The game runs in your browser and remembers where you stopped.

<p>
  <img src="./docs/screenshots/story.png" width="49%" alt="The opening scene, The huts in the hills, with the three brothers' stamina at the top and the household stores on the right" />
  <img src="./docs/screenshots/check.png" width="49%" alt="A contest on day 2: Andreas rolls a 3 and adds 6 against the rival's 3, a success" />
</p>

## What you can do

- **Play four chapters.** *Down from the Mountain* (autumn 1648, seven days to the frost), *The Hungry Months* (the winter of 1648 to 1649), *The Copper Knob* (1654) and *The Bailiff's Ledger* (1664). Each chapter has its own list of goals, and the household carries over from one chapter to the next.
- **Plan each day.** Choose one task for each brother: rebuild the roof, work the land, tend the animals, go to the village or rest at the hearth. The plans resolve in order, and what one brother does can change the choices of the next.
- **Roll for risky work.** A check is a d6 plus an attribute (Might, Hands, Wits or Heart), up to +2 from items and help from traits. A contest has to beat the rival's roll. A natural 6 earns extra experience, a natural 1 costs stamina, and Grit buys one reroll.
- **Get through the evening.** At dusk the household eats from its stores, the shelter decides how well everyone recovers, and story scenes play out with neighbours, strangers and the family.
- **Grow the brothers.** Andreas works the land, Henning has a way with animals and Casper can talk to anyone. Experience raises attributes, maximum stamina and Grit on each brother's sheet.
- **See where the story comes from.** Every scene has a badge: *From the records*, *Based on the records* or *Invented*. Where the records leave a gap, such as whose child was born in the house, the game offers more than one version.
- **Stop and come back.** The game saves in the browser as you play. It's a Progressive Web App, so it can be installed and played offline.

## From one HTML file to an app

The game started as a single 280 KB HTML file, written over seven versions. It worked, but every change was risky, because the rules, the story and the screen were all mixed together.

This repository is the rewrite. It was ported one chapter at a time, and each pull request kept the game playable:

1. **The rules first.** Starting values, difficulty, rival rolls and conditions were moved into a typed engine, with tests that compare them to the old game's defaults.
2. **The story as data.** Scenes, actions, checks and choices are typed content. Text and costs can depend on the state of the game, for example how the family treated a neighbour two chapters earlier.
3. **One chapter at a time.** Chapter 1, then 2, 3 and 4, each with tests that play the days through to the end of the chapter.
4. **Then the rest.** The look of the old ledger, saving, offline play and accessibility.

## Decisions & trade-offs

- **The engine knows nothing about React.** Rules, resolution, growth and the flow of a day are plain TypeScript functions that take a game state and return the next one. The screen only shows the state and sends choices back. This keeps the rules testable without a browser.
- **Every choice is played in the tests.** For each chapter, a test takes every scene and plays every choice the player can see, and checks that each one leads to a scene that exists. Writing story content is where most mistakes happen, and a broken link would otherwise only show up deep into a playthrough.
- **A save that can't be trusted is no save.** When the game starts, it checks that the saved game has the right shape and that every scene, chapter and planned action it refers to still exists. If not, a new game begins instead of one that breaks halfway through a day.
- **Updates wait for permission.** A new version is downloaded in the background and offered. It never reloads the page by itself in the middle of a day.
- **Fonts work offline.** The fonts come from Google Fonts and are cached after the first visit, so the game looks the same without a connection.
- **No UI library.** Plain CSS and small React components, with Zustand for the game store. The look follows the old game's ledger style.
- **Keyboard and screen readers.** The game can be played with the keyboard, and dice results, the day's plans and update notices are announced to screen readers.

## Testing

- **Unit tests (Vitest)** for the rules, checks and contests, growth, saving, the content registry and each chapter's day flow.
- **Browser tests (Playwright)** play the production build in Chromium, on a desktop and a phone-sized screen: planning the first day and playing it to day two, picking the game up after a reload, a save that can't be used, "New game" asking first, and the game played with the keyboard. The dice are seeded, so a run plays out the same way every time.
- **GitHub Actions** runs lint, the unit tests, the build and the browser tests on every pull request.

## Built with

React 19 and TypeScript · Vite · Zustand · `vite-plugin-pwa` · Vitest and Playwright.

## Run it locally

```bash
npm install
npm run dev
```

```bash
npm test                          # unit tests
npm run lint                      # ESLint
npm run build                     # type check and production build
npx playwright install chromium   # once
npm run test:e2e                  # browser tests
```

## Known limitations

- The game is saved in one browser only. There is no export, and clearing the site data starts a new game.
- English only.
- The browser tests cover the first day, saving and the keyboard. Later chapters are covered by the unit tests only.
