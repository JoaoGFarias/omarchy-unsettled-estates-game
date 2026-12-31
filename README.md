# Unsettled Estates

When somebody dies with a matter unsettled, their house sinks into the ground. The lamps keep burning down there, and the furniture goes on with its work and lets nobody near. Ivo goes down with a lantern, a seal and a writ: he finds out whose house it was, puts right what was left open, and the house comes up again.

This is the first estate, the Clockless Inn: nine rooms, made by hand. It takes about ten minutes.

![A stool and a coat stand raise themselves in the taproom](screenshot.png)

## Play

Look at things and read them. What the house holds tells you whose it was and what is still open. Put a wax seal on furniture that comes for you: three for a stool, four for a coat stand, and it is only furniture again. If you fall, you wake on the doorstep and keep what you found.

There are two ways to move, and `T` changes between them at any time. Both run on the same rules.

- **Flowing**: walk and turn freely.
- **Step by step**: one square, a quarter turn or one action at a time. The house waits for you.

| Key | |
|---|---|
| `W` `A` `S` `D` | walk |
| `←` `→`, mouse | turn; click the picture to look with the mouse, or drag |
| `Space`, left click | put a seal |
| `E`, right click | look at something, open a door |
| `X` | wait (step by step) |
| `J` | what you have read |
| `T` | change the way to move |
| `I` | say where you stand |
| `O` `M` `Esc` | options, sound, pause |

A gamepad works too: the left stick walks, the right one looks, `A` or the right trigger puts a seal, `X` looks, `B` waits, `Y` changes the way to move.

A stool rushes straight ahead: step aside. A coat stand sweeps all round itself: step back. Both raise themselves first.

## For everyone

English, Portuguese, Spanish, French, German and Simplified Chinese; no native speaker has checked the texts yet. Everything heard is also shown as a caption with its direction, and `I` says in words what is near. Step by step, nothing needs speed. Calmer pictures stop the swaying and flickering. Colours follow the desktop's theme.

A visit is not saved: closing the game starts the house again.

## Working on it

`src/` holds the parts, `npm run build` puts them into `index.html`. The rules don't know about the page:

| File | |
|---|---|
| `src/houses/clockless.js` | the house as a plan: rooms, doors, things, what they tell, who is in it |
| `src/estate.js` | reads a plan, and says what is wrong with one (`faults`) |
| `src/solve.js` | proves that a house can be entered, settled and left, with every key needed (`unfit`) |
| `src/space.js`, `src/glim.js` | walls, sight, the way; how lamp light spreads |
| `src/visit.js`, `src/foes.js`, `src/steps.js` | the visit, 60 times a second; the household; step by step |
| `src/ink.js`, `src/props.js`, `src/building.js`, `src/crew.js` | drawing |
| `src/play.js`, `src/sound.js`, `src/words.js` | input and screens, sound, all texts |

`npm test`, `npm run coverage` and `npm run browser` check it. A player in `testlib/bot.js` plays the whole house in both ways to move.

Licensed under the [MIT licence](LICENSE). The frame around the game (menus, input, loop) grew out of Omarchy's game template, also under the MIT licence, with its own notice in `LICENSE-omarchy`.
