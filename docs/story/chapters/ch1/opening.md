---
id: CH1-ARC-opening
type: arc
status: specced
code: src/chapters/ch1/opening/
chapter: CH1
---

# Opening arc: the first morning (revised)

The arc the player begins in. It is a chain of quests, each unlocking the next, so it plays in order, but it is ordered by what the player has done and not by a day number. It closes when its milestone is met (below). The clock only sets the light and the hour; its times here are where the arc usually sits in the day, not gates.

**Milestone that closes the arc:** the committee's map is in her hands and she has reached her old house in Fig Lane. Quests: [Q-map](quests/Q-map.md), [Q-phone](quests/Q-phone.md), [Q-food-home](quests/Q-food-home.md). Events: [E-mazen-battery](events/E-mazen-battery.md). Scheduled: [SCH-shelter-give-out](scheduled/shelter-give-out.md).

Goal: show she belongs here with her family, teach controls and the map, trigger the story with the book, and set up the laptop build.

## Scenes and quests
The beats of the arc, in play order, each in its own file.

| Beat | Item |
|---|---|
| In the tent: the shot, the pamphlet, the send-off | [CH1-D1-S01](scenes/d1-tent.md) |
| Tent City, the blue tent and the map | [CH1-D1-S02](scenes/d1-camp-and-map.md), [Q-map](quests/Q-map.md), [Q-phone](quests/Q-phone.md) |
| Fig Lane: finding the house | [CH1-D1-S03](scenes/d1-fig-lane.md) |
| Working at the rubble | [Q-clear-rubble](quests/Q-clear-rubble.md) |
| The book | [CH1-D1-S04](scenes/d1-book.md) |
| Salma and the keyboard | [CH1-D1-S05](scenes/d1-salma.md) |
| Her old laptop | [CH1-D1-S06](scenes/d1-laptop.md), then [Q-laptop](quests/Q-laptop.md) |
| The give-out and the family meal | [SCH-shelter-give-out](scheduled/shelter-give-out.md), [Q-food-home](quests/Q-food-home.md) |
| Mazen's dusk event | [E-mazen-battery](events/E-mazen-battery.md) |
| The light going, and home | [CH1-D1-S07](scenes/d1-dusk-home.md) |

## The opening reshaped (supersedes Beat 1 and extends the arc)
The opening becomes a gentle first day in the camp: Nour wins her neighbours' trust (favours, then the map), meets time, food, trade and money one at a time, and ends the day at the family's table. The ruin scenes (Fig Lane, the book, Salma) stay; they sit in the middle of the day. Quests: [Q-map](quests/Q-map.md), [Q-phone](quests/Q-phone.md), [Q-food-home](quests/Q-food-home.md). Systems: [relationships](../../../systems/relationships.md), [phone](../../../systems/phone.md), [money](../../../systems/money.md), [stamina](../../../systems/stamina.md), [items and trade](../../../systems/items-trade.md), [shelter aid](../../../systems/shelter-aid.md). Most of the camp is indoors at any hour; the few neighbours outside are the ones Nour is meant to get to know.

### The arc, hour by hour (about 15 minutes of play, 06:00 to 19:00)
1. **06:00, the tent.** The opening plays as now. After the pamphlet the family tells Nour why she must win her neighbours over first (draft words below). Her mother passes her bread: it flies from her hands to Nour's and Nour eats it by herself, and the meter of olives appears and fills (she began the day hungry). That is the first thing the player learns about stamina.
2. **Morning, the camp.** The light is rosy and shadows are long. Gossip trail (Dalia, then Maryam, then Huda). Huda's favour: the kettle to Yousef. Yousef thanks her and shares a date; a heart pops over him.
3. **Late morning, the station.** Sami asks her to take his radio's battery to Mazen at the solar station. Mazen puts it on the station (strong again before dark), teaches her how the station works and hands back her phone from his shelf. The phone's time and battery appear top right, and her coins join the money row.
4. **Huda shows the map, but cannot give hers away** (both favours done): it is the only copy the committee left. Nour finds three flat pieces of cardboard about Tent City, takes a pencil from Amal at the classroom tent (a short scene, with a choice of how to promise it back), and brings them to Huda. The two walk to Huda's table, sit side by side and copy the map while an hour and a half of the day goes by. Then Huda gives Nour her own copy, and a heart rises.
5. **Midday, the ruin** ([S03](scenes/d1-fig-lane.md) to [S05](scenes/d1-salma.md)): rubble costs stamina; the third pile tires her; scrap turns up; Salma shares food over the wall along with the keyboard.
6. **Afternoon, the give-out.** Back in the camp the shelter's give-out opens at the distribution point. Neighbours come out of their tents to queue; Dalia ladles. Nour gets a bowl and the family's bag. An Almanac entry about rations unlocks.
7. **Trade.** Money comes in two kinds ([money](../../../systems/money.md)): a few notes of scarce paper cash (her mother presses them into her hand in the tent; the purse then appears) and digital coins on the phone, which work only while it is charged. Maryam's oven takes cash or scrap; Mazen buys copper scrap for digital coins; a small treat for Lina takes cash only. A flat phone or an empty purse never blocks a trade, because barter always works.
8. **Dusk.** The light turns orange and violet. Mazen's heart event (half a heart: a chat and a sale, from the afternoon): he teaches her to read a battery, and gives her copper wire (laptop part 2) and the skill `read-battery`.
9. **Night.** She takes the bag home and lies on her mattress: a small box asks "Go to bed?" (Yes or No; No leaves her free to go on). Yes fades to the morning, the phone a little drained. At wake-up she already holds her mother's bread, with no talk, and the eating animation fills her olives; what the camp brought is the family's table.

### As built so far (slices A to E)
- **Built:** the family's trust talk and the bread that fills the olives to 65%; the kettle favour and a heart over Yousef; Sami's battery and Mazen's station, with her phone handed back (time, battery and coins on screen); the map after both favours; rubble costing an olive each with scrap drops (copper, tin) and a bag icon; Maryam's flatbread for two scrap; Mazen buying copper for two coins on the phone; the light grade from dawn to night; the give-out, the family bag, the morning meal and the Almanac note [A6](../../../almanac/A6-food-rations.md); Mazen's dusk event (copper wire and the skill `read-battery`), nudged by a hint line after 16:00.
- **The copy of the map as built:** Huda explains she cannot give hers away; three flat pieces of cardboard lie about the camp (picked up with A, counted in the bag row); Amal lends a pencil in the classroom tent (now a place with a door and a green tarp); the two walk to Huda's table and work side by side for about nine seconds of watching, which is an hour and a half of the clock. Hearts are slower: four points a heart, a first chat of the day a sliver at the tip, a favour a whole heart. A trip by the map costs an hour each way.
- **The give-out as built:** opens at 13:00, closes at 17:30. Dalia ladles behind a folding table at the camp's south-east edge; Adam, Amal, Aya and Basel queue. A bowl is eaten on the spot (never past 80% of the olives, like Maryam's bread) and a family bag is carried home (shown in her hand and the bag row). Her mother takes it and lays the table. Missing it costs nothing: the morning meal plays anyway.
- **Nour never speaks in a box.** Her side of every scene is a mark over her head, so the draft words below that give her quoted lines are the meaning of the mark (or her notebook), not text on screen.
- **Also built:** the paper notes her mother presses into her hand in the tent, and the purse that appears with them.
- **Not built yet:** Lina's treat (it needs cash and a new interaction with her), Salma sharing food over the wall, the scrap and coin icons (a gear and a plain disc stand in), gifts as a way to earn hearts.

### What teaches what
| Beat | New idea | UI that appears |
|---|---|---|
| Tent | Trust before the map; food fills the olives | the olives (stamina meter) |
| Camp | Time passes (shadows and a colour grade by hour) | none |
| Kettle | Favours earn hearts | heart pop |
| Station | Charging, the real time, digital money | phone time and battery, coins |
| Ruin | Work costs stamina; scrap is an item | bag icon |
| Give-out | The shelter, rations, bringing food home | carried bag marker |
| Trade | Items become food and coins | trade as a dialogue choice |
| Dusk | Heart events give items and skills | a toast, a notebook line |

## Design notes
- Introduces: movement, interact, dialogue choice, quest line.
- The trigger is quiet and personal; there's no explosion or crisis.
- No fact dumps. No notebook page appears when the first rubble is cleared; the Almanac unlocks through later play.

## Assets
- Tiles: camp ground, lane, damaged wall, rubble.
- Objects: tents in eight colours, the tarp interiors, cracked panel, kettle, crate, shelf, dead laptop, the book, keyboard, box.
- Avatars: Nour, her mother, father and two sisters, Huda, six camp neighbours, Salma (idle, walk).
- Icons: book, part slot, quest marker, coin, battery.
- UI: dialogue frame with choices and the speaker's portrait, the map icon and sheet, quest line, notebook page, contact book.

## Definition of done
- A new player moves, clears rubble, finds the book, makes a choice with Salma, and has one part within three minutes.
- No player action can break the quest chain.

## Built so far
- Beats 0 to 7 are playable: the tent scene, Huda and the map (and the pencil back to Amal), Fig Lane with four houses and their clues, three piles at her door worked at one by one, the book as a held item and its fade, Salma and the keyboard, her old house and three heaps inside, the dead laptop, dusk and the night. `test/opening-*.test.mjs` play all of it with real input.
- Look: the whole game is drawn in the kit's `ash` palette. Tent City is on the right of one map and the old house's yard (the ruin) on the left, joined by a path. The hero walks freely a pixel at a time; tents, panel, box, kettle, dead laptop and uncleared rubble stand in the way.
- Controls: arrows or WASD to walk, Z or Space (A) to speak or clear, X to run, the map icon or M or Enter for the map, F for full screen. There is no controls box; the keys are taught by the dialogue footers and the quest line's how-to turn.
- Rubble stays put until Nour has reached the house, so the quest chain cannot break.
- Differences from this doc: the tent rooms are walkable but small (8 by 6 tiles); the neighbours', family's and Huda's looks, names and words are placeholders; the kettle lies in the ruin (the laptop turns up under the last pile) (no shelf yet, no stove); the "small chime" on the third rubble is not built (no audio); the camera does not widen at the release; the notebook shows each page for a few seconds (no notebook screen yet).

## Build status
- [x] Tent scene, pamphlet and the family's trust talk
- [x] The errand: Huda, the kettle, Yousef, Sami's battery, Mazen's station and the phone
- [x] The map and its copy (cardboard, the pencil, sitting with Huda)
- [x] The ruin: piles, the book, Salma, the dead laptop
- [x] The give-out, the family bag, supper and bedtime
- [x] Mazen's dusk event
- [ ] Lina's treat (needs cash and a new interaction)
- [ ] Salma sharing food over the wall
- [ ] Scrap and coin icons (a gear and a plain disc stand in)
- [ ] Gifts as a way to earn hearts
- [ ] The small chime on the third pile, and a notebook screen (both need work outside Chapter 1's cut)
