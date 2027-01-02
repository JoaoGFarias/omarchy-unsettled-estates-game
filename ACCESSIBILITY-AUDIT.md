# Accessibility audit: Unsettled Estates

This is a job for a person. You do not need to know the game or its code. Work through the steps, tick the list at the end, and report what you find.

## The game

You walk through sunken houses in first person, read what you find, and put wax seals on furniture that attacks: stools and coat stands, in later houses also chests, and in the last one a mirror. There are four houses. Each opens when the one before is settled, and one is enough for this audit. In the first, an inn, find out whose it was, find two things, take them to the bell in the taproom, choose what to do, and leave by the stairs. That takes about ten minutes. If you get stuck, the [walkthrough](docs/WALKTHROUGH.md) says where everything is.There are two ways to move: **Flowing** (real time) and **Step by step** (the house waits for you).

## Start

Needs Omarchy. Install it with `omarchy games vibes install https://github.com/lantern-row-games/omarchy-unsettled-estates-game.git`, then open **Unsettled Estates** in Game Vibes. For the steps that need Chromium's own switches, open its `index.html` in Chromium.

- **Options:** press **O** on the title, pause or end screen: **Language**, **Movement** (As the system says, Less, Full), **Glow**, **Sound**, **How to move**, **Turning**, **Mouse**, **Captions**, **Log**. **Esc** goes back.
- **Log:** Options, **Log**, then **Show** or **Save as a file**.
- A visit is saved. On the title, Space goes on and N starts again.

| Key | Does |
| --- | --- |
| W A S D | Walk and step aside |
| ← → | Turn |
| Space | Put a seal on furniture |
| E | Look at something, open a door, close a note |
| T | Flowing or step by step |
| X | Wait (step by step) |
| J | Read your notes again |
| I | Read out where you stand and what is near |
| Esc / P | Pause |
| ? | Help, when not playing |
| M | Sound on or off |
| Q | Back to Game Vibes, while paused |

Gamepad (Xbox names): left stick walks, right stick looks, A or right trigger = seal, X = look, B = wait, Y = way to move, bumpers = step aside, left trigger = notes, Back = read out, Start = pause. In menus the stick or cross goes from button to button, A presses, B goes back.

## What to test with

- **Screen reader:** Orca (`omarchy pkg add orca`). Close all Chromium windows, start Chromium with `--force-renderer-accessibility`, open the game and run `orca`. **Orca+A** switches browse and focus mode; use focus mode if keys do not reach the game.
- **Keyboard only**, **mouse only** (step by step), and **a physical gamepad**: write down its model.
- **200% zoom:** Ctrl and +.
- **Reduced motion:** Options, Movement, Less. Also once with "As the system says" and Chromium started with `--force-prefers-reduced-motion`.
- **Themes:** a dark one, a light one, and a near-monochrome one. Reopen the game after each change.

## Steps

**1. Title, help and options with the screen reader**
- **Do:** Open the game and Tab through. Choose each way to move. Open help (?) and options (O).
- **Expect:** Title, goal and buttons are read, the chosen way is marked pressed, every option says its name and state, and focus returns where it was.

**2. Playing by ear, step by step**
- **Do:** With Orca on, choose Step by step and play. Press I often.
- **Expect:** I names the room, your health, foes, things and doors with side and distance, and the way out. Notes, rooms, warnings and hits are spoken.
- **Tell us:** can the house be finished without looking? Where did you get lost?

**3. Notes and the decision with the screen reader**
- **Do:** Read a note with E, close it, open J. At the bell, choose between the buttons.
- **Expect:** The whole note is read once. The choices get focus and arrows move between them.

**4. Pause and focus**
- **Do:** Press Esc during play, Tab through, open options, return.
- **Expect:** "PAUSED" is announced, nothing behind can be reached, and the way back keeps your place.

**5. The whole house with the keyboard only**, once flowing and once step by step. **Expect:** no step needs the mouse, and focus is always visible in menus.

**6. The whole house with a gamepad only.** **Expect:** everything can be reached, including the choice at the bell and "start again". No physical gamepad has been tried.

**7. Step by step with the mouse only**, using the buttons at bottom right. **Expect:** all of them can be hit easily and say what they do when pointed at.

**8. Contrast**
- **Do:** In each theme measure texts, notes, outlines and focus rings.
- **Expect:** Text at least 4.5:1, large text and outlines 3:1. Doors, foes and things to look at stand out from the hatching, also in the darkest rooms.

**9. Information by colour alone**
- **Do:** Use the monochrome theme. **Expect:** warnings, seals and things not yet read (a small glint) can be told without colour.

**10. Flashing, sway and sickness**
- **Do:** Fight and fall with Movement Full, then Less. **Expect:** nothing flashes more than three times a second. With Less there is no sway, shake or flicker. Say whether walking or turning makes you feel ill, and whether the fine hatching shimmers.

**11. Sound-only cues**
- **Do:** Mute with M and fight. **Expect:** a caption with a direction and the arrow round the middle of the picture tell of every warning in time.

**12. Time limits**
- **Do:** Fight in Flowing, then in Step by step. Look away to another window.
- **Expect:** Step by step never hurries you, reading stops the house, and the game pauses when you look away. Say if the warnings in Flowing are too short.

**13. Text size and 200% zoom**, also in a small window. **Expect:** nothing is cut off, and long notes scroll with the arrows.

**14. Saving**
- **Do:** Close the window in the middle of the house and open it again. **Expect:** the title offers to go on, and the screen reader says so.

**15. Languages**
- **Do:** Go through English, Português, Español, Français, Deutsch and 简体中文. **Expect:** no English left behind, no cut-off text, a fitting voice. A native speaker should judge the wording.

## Checklist

- [ ] 1. Title, help and options with screen reader
- [ ] 2. Playing by ear
- [ ] 3. Notes and decision with screen reader
- [ ] 4. Pause and focus
- [ ] 5. Keyboard only, both ways to move
- [ ] 6. Gamepad only
- [ ] 7. Mouse only, step by step
- [ ] 8. Contrast
- [ ] 9. No information by colour alone
- [ ] 10. Flashing, sway and sickness
- [ ] 11. No sound-only cues
- [ ] 12. Time limits
- [ ] 13. 200% zoom and text size
- [ ] 14. Saving
- [ ] 15. All six languages

## What is already covered, and what is not

**Automated checks:** every language has every text; a pretend player finishes the house in both ways to move; a headless browser checks focus, that nothing is cut off at 640 × 360 in six languages, that a pretend gamepad reaches every menu button, that I and the captions say something, and that a visit is kept.

**Never tested by a person:** a real screen reader, a physical gamepad, contrast or flashing in the drawn picture, the sound, and the translations (made by an AI).

**Known gaps:**
- Speed of the foes cannot be changed; Step by step is the answer to that.
- N on the title starts again without asking.

## How to report a finding

One finding per issue, or one comment each on this issue:

- **Step:** number from above
- **Steps to reproduce:** what you did, starting from opening the game
- **Expected:**
- **Actual:** (screenshot or short recording if it helps)
- **Severity:** *blocker*: someone using that method cannot start, play or finish. *major*: they can play, but miss information or need a workaround. *minor*: awkward or cosmetic.
- **Setup:** theme, language, zoom, Orca or gamepad model
- **Log:** Options, Log, Save as a file, and attach it. Read it first; it should hold no personal details.
