---
id: S-shelter-aid
type: system
status: specced
code: src/systems/aid/, src/places/camp/aid.ts, src/npcs/aid.ts
---

# System: The shelter and its food give-outs

- **Where:** the schedule is in `src/systems/aid/rules.ts`; the words are in `text.ts` and the hours in `tuning.ts` beside it.
- **Player-facing goal (one sentence):** The humanitarian shelter gives out food now and then, and the camp organises itself round the queue.
- **Pillars served:** 3 (dignity: the aid is part of the day, not a spectacle; no one is shown pleading or ashamed); 2 (neighbours run the queue and look after each other); 4 (rations are explained through an Almanac entry, never a lecture).
- **Rules:**
  - The give-out opens in the afternoon at the distribution point (a tarp, a table and crates by the humanitarian tent) and stays open until dusk.
  - Neighbours run it: Dalia ladles, others carry. Shelter staff stay offstage. No logo and no real organisation is named.
  - Everyone gets a small bowl on the spot (restores stamina) and a bag for their household. Nour takes her family's bag home.
  - If she misses it a neighbour brings the bag to the tent. Nothing is lost.
  - It happens on later days at different hours, never as a timer that threatens loss.
  - On Day 1 it also brings neighbours out of their tents to queue (the camp is mostly indoors at other hours) and sends them home at dusk.
- **Inputs and actions used:** A at the table; carrying the bag home.
- **Data needed:** `aid: { open, collected, delivered }`, items.
- **Edge cases:** if she is at the ruin when it opens, it waits for her; nobody is turned away.
- **Definition of done:** she receives a bowl and the family bag and delivers it, and the family eats it the next morning.
- **Out of scope:** aid politics, scarcity events, ration cards.

## Later: give-outs on certain days of the week (a note for a future build, not in Day 1)
Day 1 has one give-out so the player meets it. Later the shelter gives out food only on certain days of the week (for example two or three, with a bigger one on one of them), so the player has to learn the rhythm and plan round it.
- **Learning it, not being told:** nobody recites a timetable. The player pieces it together from a hand-written board by the humanitarian tent, from what neighbours say ("Tomorrow is a table day"), from the queue forming, and from Nour writing it in her notebook (and later her phone's calendar, see [S-phone](phone.md)). The first one is on Day 1; the next is seen coming on Day 2 or 3 through neighbours' talk, so the pattern shows before it has to be remembered.
- **Names for days:** the game needs a week (a day count with weekday names) in the day clock; the five-day demo shows only part of it.
- **A missed day is soft (pillar 5):** a neighbour may bring her family's share, or the next give-out is simply the next one; nothing is lost, but the days between are the days she needs the food she has stored (see [S-food-storage](food-storage.md)) or has traded for.
- **Mix of food:** give-outs give food that keeps (flour, lentils, rice, tins) and sometimes food that does not (fresh bread, vegetables), so what she stores and for how long matters.
- **Tone:** the same as Day 1: neighbours run the queue, staff stay offstage, no one is shown pleading.

## Assets and engine actions needed
Objects: tarp table, crates and sacks (the humanitarian tent has crates, sacks and barrels already). No engine change.

## As built (Day 1)

- The give-out opens at 13:00 and closes at dusk (17:30), once a day. Dalia stands behind a folding table at the camp's south-east edge; four neighbours (Adam, Amal, Aya, Basel) come out of their tents to queue and go home when it closes.
- One talk with Dalia gives a bowl eaten on the spot (up to 80% of the olives, never full) and a family bag to carry home. Her notebook gains Almanac note A6.
- Missing it costs nothing: the next morning the family's meal plays anyway, with what the neighbours brought.
- Not built: Lina's treat (one paper note), later days' give-outs.

## Build status
- [x] Give-out opens at 13:00 and closes at dusk, once a day
- [x] Dalia's table and the four neighbours who queue and go home
- [x] A bowl eaten on the spot and the family bag carried home
- [x] Almanac note A6 unlocked by the first bowl
- [x] Missing it costs nothing: the morning meal plays anyway
- [ ] Lina's treat (one paper note)
