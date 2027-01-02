# Unsettled Estates

A first-person fantasy game for [Omarchy](https://omarchy.org) Game Vibes: go down into sunken houses, find out what their owners left unsettled, and settle it.

![A stool and a coat stand raise themselves in the taproom](screenshot.png)

- When somebody dies with a matter unsettled, their house sinks. The lamps keep burning, and the furniture goes on with its work and lets nobody near.
- Four houses made by hand: an inn that never closed, a house that two brothers cut in half, a house full of other people's things, and one that you know better than you would like. Each ends with a choice, and the last looks back at what you chose.
- Two ways to move on the same rules: flowing, or step by step, where the house waits for you.
- A visit is saved as you go. The title offers to go on or to start the house again.

The [story](docs/STORY.md) and the [walkthrough](docs/WALKTHROUGH.md) give everything away. [TECHNICAL.md](docs/TECHNICAL.md) says how it is built, and how to make a house of your own.

**[Play in the browser](https://lantern-row-games.github.io/unsettled-estates/)**, with nothing to install. It needs a keyboard, a mouse or a gamepad.

## Install

```bash
omarchy games vibes install https://github.com/lantern-row-games/omarchy-unsettled-estates-game.git
```

## Play

| Key | What it does |
| --- | --- |
| W A S D | Walk and step aside |
| Left, Right | Turn |
| Mouse | Look round after a click in the picture, or drag |
| Space or left click | Put a seal on furniture that attacks |
| E or right click | Look at something, open a door |
| T | Flowing or step by step |
| X | Wait a moment, step by step |
| J | Read your notes again |
| I | Read out where things stand |
| 1 to 4 | Choose a house, on the title |
| N | Start the house again, on the title |
| O | Options, when paused or on the title |
| Esc or P | Pause, resume, or go back to the list |
| M | Sound on or off |

Every key and every gamepad button can be changed, in the options (`O`) under Controls: two keys and one button for each action. If something else already had the key, the two swap. Button names follow the gamepad: PlayStation, Xbox, Nintendo, or numbers for any other. `Esc` always pauses.

With a gamepad, the left stick walks and the right one looks. A or the right trigger puts a seal, X looks, B waits, Y changes the way to move, the left trigger opens the notes, Back reads out, Start pauses. On the title, pause, end and options screens the stick or the cross goes from button to button, A presses and B goes back.

Step by step, buttons on the screen do everything with the mouse alone.

One HTML file drawn with three.js, with nothing to download. It follows your Omarchy theme.

## Rules

- Three seals make a stool, a chest or a mirror plain furniture again, four a coat stand.
- All of them show it before they strike. A stool rushes straight ahead: step aside. A coat stand sweeps all round: step back.
- From the second house on there are chests. Wax slips off a shut lid, and the knock jars your arm. Wait until the lid opens, and put your seal on it before it bites.
- In the last house there is a mirror. Its glass gives back whatever comes from the front: go round it.
- If you fall, you wake on the doorstep, with everything you found. Furniture you have sealed stays sealed.
- Once the matter is settled, leave by the stairs.

## For everyone

- English, Portuguese, Spanish, French, German and Chinese (Simplified). It follows your system, or choose in the options. The translations were made by an AI and no native speaker has checked them yet, so corrections are welcome.
- Playable by keyboard alone or with a gamepad. Step by step, nothing needs speed.
- Sounds that matter are also shown as captions with their direction. I says what is near, how far and on which side. This has been checked only by automated tests so far; [ACCESSIBILITY-AUDIT.md](ACCESSIBILITY-AUDIT.md) lists what a person should try.
- Options (O) for less movement and no glow. Less movement is the default if your system asks for it. Text colours are adjusted where a theme would make them hard to read.
- If something goes wrong, the options have a log to look at or save. It stays on your computer, and leaves out file paths.

## Working on it

Change the parts in `src/`, then run `npm run build` to put them together into `index.html`. There is nothing to install.

- A house is a plan, like `src/houses/clockless.js`. `faults` in `src/estate.js` says what is wrong with one, and `unfit` in `src/solve.js` proves that it can be entered, settled and left.
- `npm test` runs the unit tests and checks that `index.html` is up to date.
- `npm run coverage` holds the rules to 100% coverage, and `npm run mutation` changes them in small ways to see whether the tests notice. The numbers that describe the foes, and the house's own data, are left out of the second.
- All texts are in `src/words.js` and `src/shared/words.js`, one block for each language.
- `npm run browser` plays the houses in a headless browser, in both ways to move.

## Notes

It makes no network requests. Built with Claude Code.

Help is welcome, also without writing code: see [CONTRIBUTING.md](CONTRIBUTING.md).

Licensed under the [MIT licence](LICENSE). The frame around the game (menus, input, loop) grew out of Omarchy's game template, also under the MIT licence, with its own notice in `LICENSE-omarchy`.
