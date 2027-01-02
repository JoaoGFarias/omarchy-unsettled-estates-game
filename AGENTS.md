# For agents (and people) who change this game

- `npm run tidy` after editing: one statement on each line. It proves that the program stays the same.
- `npm run build` after every change in `src/`. Never edit `index.html`.
- Before a push: `npm test` and `npm run coverage`. After a change to the rules or their tests also `npm run mutation -- --changed`, and commit `mutation-results.json` with it: GitHub refuses a push whose results don't belong to the code. After a change to the page also `npm run browser`.
- Rules (everything under coverage in `package.json`) stay at 100% coverage. They draw nothing, touch no page, and roll seeded dice.
- Every text exists in six languages (`src/words.js`): en, pt, es, fr, de, zh. The tests compare keys and gaps.
- All parts share one scope in the built page, so a top-level name may be used only once.
- `src/shared/` is the same in all Game Vibes games by this author. Don't change it for one game alone.
- Where things are: [docs/TECHNICAL.md](docs/TECHNICAL.md). The story: [docs/STORY.md](docs/STORY.md).
