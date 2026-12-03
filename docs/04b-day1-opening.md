# Day 1 Opening Scene (revised)

Goal: show she belongs here with her family, teach controls and the map, trigger the story with the book, and set up the laptop build.

## Beat 0: In the tent
Setting: the inside of the family tent at sunrise, a small room of tarp (a shelf on the back wall, a sleeping mat, boxes, a kettle) with a gap in the near wall for the door. Nour, her mother and her two sisters are inside. Her father walks in through the gap, crosses to her mother and faces her, and only then speaks, with news from the committee: their land is theirs again, and it is safe to go back.
Her mother asks Nour to go to the old house and see what she can find. Nour says everything in the camp has moved and she needs a map. Her mother: Huda has one, in the blue tent.
Player: reads the scene (A to continue). When it ends the player controls Nour inside the tent. The family stays in the tent and has a few lines each (A to speak).

## Beat 1: The camp and the blue tent
Quest line: "Walk out of the tent and find the blue one. Your neighbour is inside."
Player: walks out through the gap into the camp: tents of every colour (red, yellow, green, orange, purple, teal and Nour's own plain canvas) with neighbours standing about or strolling between them. A neighbour has different words each time they are spoken to, and some point toward the blue tent. This teaches movement and the interact key.
The blue tent has a door the player walks into. Inside, a blue tarp room with Huda. Speaking to her: she hands over the map. A map object flies from Huda to Nour and lands as an icon in the corner of the screen.
The map is the real world seen from above, drawn from the game's own camp and house maps (tiles, things and tents) at 8 pixels a tile on a bigger sheet with the sea down the east side, all with soft, uneven edges: the camp and the old house are open, with names on little pieces of paper like the dialogue box; the other places are sepia and fogged over, with no names, until the story opens them. The old house has a ruined building beside it. The player opens it by clicking the icon (or pressing M or Enter) and clicks the house. Nour is taken straight to the old house: the camp and the house are different worlds, too far apart to walk, and the map is the only way between them (it also takes her back to the camp). Quest line while the map is unused: "Open the map in the corner (or press M) and choose your old house."
Arriving: Nour is in the old yard, a ruin. Three quiet lines ("The wall is still standing. Most of the rest is not." / "Right. One piece at a time.") and the rubble clearance begins.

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
- Tiles: camp ground, lane, damaged wall, rubble.
- Objects: tents in eight colours, the tarp interiors, cracked panel, kettle, crate, shelf, dead laptop, the book, keyboard, box.
- Avatars: Nour, her mother, father and two sisters, Huda, six camp neighbours, Salma (idle, walk).
- Icons: book, part slot, quest marker, coin, battery.
- UI: dialogue frame with choices and the speaker's portrait, the map icon and sheet, quest line, parts tracker, notebook page.

## Definition of done
- A new player moves, clears rubble, finds the book, makes a choice with Salma, and has one part within three minutes.
- No player action can break the quest chain.

## Built so far
- Beats 0 to 5 are playable: the tent scene, Huda and the map, the walk to the ruin, six pieces of rubble, the book under the fourth, Salma over the fence with the choice, the keyboard as part 1 of 5. `test/day1.test.mjs` plays all of it with real input.
- Look: the whole game is drawn in the kit's `ash` palette. The camp is on the right of one map and the old house's yard (the ruin) on the left, joined by a path. The hero walks freely a pixel at a time; tents, panel, box, kettle, dead laptop and uncleared rubble stand in the way.
- Controls: arrows or WASD to walk, Z or Space (A) to speak or clear, X to run, the map icon or M or Enter for the map, F for full screen.
- Rubble stays put until Nour has reached the house, so the quest chain cannot break.
- Differences from this doc: the tent rooms are walkable but small (8 by 6 tiles); the neighbours', family's and Huda's looks, names and words are placeholders; the kettle and dead laptop lie in the ruin (no shelf yet, no stove); the "small chime" on the third rubble is not built (no audio); the camera does not widen at the release; the notebook shows each page for a few seconds (no notebook screen yet).
