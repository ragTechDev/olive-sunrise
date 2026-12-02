# Day 1 Opening Scene (revised)

Goal: show she belongs here, teach controls, trigger the story with the book, and set up the laptop build.

## Beat 1: Morning
Setting: the courtyard at sunrise. A tent, a cracked panel leaning on a crate, a kettle, a small dead laptop (a different, damaged one) on a shelf.
Player: moves Nour to the stove, then to the street. This teaches movement and the interact key.
No client work today: her working machine isn't enough. A short line from Nour: "Nothing to run it on. Fine. Let's clear a path."

## Beat 2: First rubble
Quest line appears: "Clear 6 pieces of rubble."
The player clears tiles. On the third, a small chime.

## Beat 3: The book (trigger event)
Under the fourth piece: a swollen, stained programming book.
Interact -> a short moment on the book's page: her handwriting, a note to herself, a half-finished project.

Nour (reading): "'Chapter 4: Build it yourself.' I underlined that twice."
Nour: "I was fifteen. I thought everything was a bug to fix."

Her notebook gains its first page. The quest line changes: "Find parts for a computer."

## Beat 4: A voice over the wall
Salma calls from the next courtyard.

Salma: "Nour! Is that a book?"
Nour: "It's a very old plan."
Salma: "I have a keyboard. It's sitting in a box. Do you want it?"

Choice (no wrong answer):
- "Yes. And thank you." (warm)
- "Only if you'll learn how it works." (teaching)

Result: Salma hands over the keyboard. First part collected.

## Beat 5: Release
Control returns. The camera widens. A parts tracker (0 of 5) appears in the quest line.

## Design notes
- Introduces: movement, interact, dialogue choice, quest line, parts tracker.
- The trigger is quiet and personal; there's no explosion or crisis.
- No fact dumps. The first Almanac page unlocks on the first rubble cleared, as a short note in her notebook.

## Assets
- Tiles: courtyard, lane, damaged wall, rubble.
- Objects: tent, cracked panel, kettle, crate, shelf, dead laptop, the book, keyboard, box.
- Avatars: Nour, Salma (idle, walk).
- Icons: book, part slot, quest marker, coin, battery.
- UI: dialogue frame with choices, quest line, parts tracker, notebook page.

## Definition of done
- A new player moves, clears rubble, finds the book, makes a choice with Salma, and has one part within three minutes.
- No player action can break the quest chain.

## Built so far (Day 1 opening, first pass)
- Beats 1 to 5 are playable: the courtyard, tea at the kettle, six pieces of rubble, the book under the fourth, Salma over the fence with the choice, the keyboard as part 1 of 5.
- Look: the whole game is drawn in the kit's `ash` palette, with scorched earth and bare path and no grass or trees; green comes back later. The hero walks freely a pixel at a time, and the tent, panel, box, kettle, dead laptop and uncleared rubble all stand in the way.
- Controls: arrows or WASD to walk, Z or Space (A) to speak to or clear what is in front.
- Rubble blocks the path until cleared; clearing it before the tea gets "Tea first." so the chain cannot break.
- Differences from this doc: the kettle stands in for the stove; the dead laptop lies on the ground by the tent (no shelf yet); the "small chime" on the third rubble is not built (no audio yet); the camera does not widen at the release; the notebook shows each new page for a few seconds (there is no notebook screen yet); Nour's and Salma's looks are placeholders.
- Almanac A1 is in the notebook with its source. It has not been re-checked or date-stamped: do that before this ships (docs/07-almanac.md).
