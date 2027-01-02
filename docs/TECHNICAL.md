# How it is built

## From source to page

`npm run build` puts the parts named in `src/page.html` together into one `index.html`, without `import` and `export`. The page loads only `three.min.js`, from the folder above. All names share one scope, and the build fails if two parts use the same one.

## The parts

| File | What it does |
| --- | --- |
| `src/houses/*.js` | The houses, as data |
| `src/estate.js` | Reads a plan, and `faults` says what is wrong with it |
| `src/solve.js` | Walks a house on paper. `unfit` proves that it can be entered, settled and left, that everything can be read, and that every key is needed |
| `src/visit.js` | The rules of a visit, 60 steps a second. `tick` returns what happened, as data |
| `src/shared/grid.js` | Walking in cells, sliding along what stands there, and finding the way. Shared with the other game in rooms. `grid({...})` takes whatever a game wants different: never change the file itself for one game |
| `src/foes.js`, `src/space.js` | The furniture, and movement and sight |
| `src/steps.js` | Step by step, on the same rules |
| `src/casebook.js` | Which house is open, and what was decided |
| `src/bundle.js` | Saves a visit, and refuses one that doesn't fit its house |
| `src/glim.js` | Light, worked out once for each house |
| `src/ink.js`, `props.js`, `building.js`, `crew.js`, `sound.js` | The picture and the sound, all made in code |
| `src/rising.js` | The last moment: the house comes up in its street, seen from outside |
| `src/play.js` | Input, notes, screens |
| `src/words.js` | All texts, one block for each language |
| `src/shared/` | What all these games have in common |

The rules know nothing about drawing, and use a seeded dice: the same input always gives the same visit.

## A house of your own

A plan has these fields:

- `rows`: the ground as text. `#` is earth, a capital letter a room, a digit or `a` a door.
- `rooms`: for each letter a name (a key in `words.js`), height, wall, floor and ceiling.
- `doors`: `plain`, `key` with what it `needs`, or `bolt` with the room it opens `from`.
- `things`: `look` is how it is drawn (`src/props.js`), `at` and `face` where, `tells` the text, `gives` what is found, `heals`, and `block` if it stands in the way.
- `foes`, with their `kind` (`stool`, `coat`, `trunk` or `mirror`, see `KINDS` in `src/foes.js`) and `round`, and `lamps`. In a house that people have played, change no foe's place in the list and add none: saved visits know them by number.
- `settle`: where, with what, and in which `ways`.
- `says`: which texts the page uses for this house, and `view`, the picture on the title.

Add the house to `HOUSES` in `src/play.js`, how it looks from the street to `FRONTS` in `src/rising.js`, its file to `src/page.html`, its texts to all six languages, and the house to the lists in `test/inn.test.js` and `test/solve.test.js`. The tests then prove that it can be finished, let a bot play it in both ways to move, and check that no text is missing.

## Saved on your computer

`visit` and `visit-<house>` hold a visit in progress, `book` how each house was settled, `house` the one chosen last, and `notes-<house>` the most notes read. Nothing is sent anywhere.

## Tests

- `npm test`: unit tests, and whether `index.html` is up to date.
- `npm run coverage`: 100% of lines, branches and functions of the rules.
- `npm run mutation`: changes the rules in small ways and sees whether a test notices. The results are kept in `mutation-results.json`.
- `npm run browser`: plays the houses in a headless browser, tries all languages, saving, keys and a pretend gamepad. It needs `playwright-cli`.

What nobody has tried yet: a real screen reader, a real gamepad, and a reader for each language.
