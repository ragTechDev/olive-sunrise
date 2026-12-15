# The arc

> **Draft for the story owner.** Everything below is a proposal built from the one-pager, the pillars, the Chapter 1 docs and the ideas in `docs/ideas/`. Nothing here is canon until it is approved and recorded in `docs/decisions/README.md`. Names are working names. Change, cut or replace freely.

There is no single line the player follows. The game is a set of **threads** that fill up in whatever order the player chooses, a **calendar** that gives the year its shape, and an **ending condition** that says when the street counts as lived in again. The five kinds of story item (quest, event, scheduled, milestone, dialogue set) are described in [how story is organised](README.md).

## The ending

The ending is continuation, not "everything fixed". Two shapes to choose between:

- **A condition.** The game closes (and play can go on) once enough threads have reached their last milestone, for example "the street is lived in again": homes, water, light and a grove all have someone looking after them, and Nour is no longer the one holding it up (pillar 2).
- **A moment.** A closing scene triggered by the same condition (a first harvest shared on the street, in keeping with the motifs). The player can keep playing after it.

Decide: which of the two, and how many threads must close.

## Threads

Each thread is a chain of milestones. A milestone changes the map or the HUD (pillar 1) and opens things in other threads. A thread is finished when its last milestone is met, in any order relative to the others.

| Thread | What the player does | Milestones (proposed) | Opens |
|---|---|---|---|
| **The street** | Clear rubble, trade it for bricks, mend houses, lay paths | Her old house cleared; a first wall stands; a family moves out of the camp; the lane is lived in | Homes for the family and neighbours; places to work and gather |
| **Work and light** | Build the laptop, power it, take gigs, share power, teach | Laptop built; first gig paid; a shared charging corner; a coworking room; a neighbour teaches someone else | Coins, the phone, a place for the student's arc, power for water |
| **Water** | Collect rain, build a still, share wells | Rain barrel; solar still; a shared tap on the lane | Gardens, the grove, health of the camp |
| **The grove** | Find the surviving tree, take saplings, plant, water, keep seed | Old tree found; saplings planted; a first harvest; a seed bank | Food, trade, the harvest festival, the orchard |
| **Neighbours** | Earn trust, help with small needs, be taught in return | Per person: a ladder of heart events (introduce, need, trust, a moment of their own) | Skills, favours, schedules, shared work |
| **Family** | Look after the tent, bring food home, move toward a home | Supper; a bed in the ruin; the family walks the cleared lane; the tent is folded | The feeling of return; the last scene |

Open questions for the story owner:

- Are these the right threads? Which should be added or merged?
- Which threads must close for the ending, and which are optional?
- Does the player have a long-range goal on screen (as Stardew's Community Center does), or does it stay in the notebook?

## The calendar

The year gives rhythm without pressure (pillar 5). It is made of `scheduled` items, and none of them threatens loss.

| Layer | Examples (proposed) |
|---|---|
| Weather | Rain fills the barrel; a hot spell slows work |
| Seasons | Planting and harvest windows for the grove; changing light |
| Fixed days | The shelter's give-out; market days; a harvest festival |
| Neighbours' schedules | Where people are at what hour (see `src/npcs/<id>/schedule.ts`) |

Decide: how long a year is, and which seasons are in the game (the Chapter 1 docs list seasons as out of scope).

## Chapters are unlock stages

A chapter is a release that adds places, neighbours and systems, and widens what each thread can do. It closes on a milestone, not on a day count. Chapter 1 ([the five-day demo](chapters/ch1/README.md)) opens The street, Work and light, Water and the grove, and introduces the neighbours who carry the first ladders.

| Chapter | What it adds (proposed, to decide) |
|---|---|
| CH1 | The lane, the camp, the five-part laptop, water, saplings, the first neighbours (built) |
| CH2 | ? Another part of the street or the camp, more neighbours, the first seasonal change |
| CH3+ | ? To decide once CH2 is played |

Plan the next chapter in full and later ones in a paragraph. See [roadmap](../roadmap/README.md).

## What opens what

The thing a non-linear game gets wrong is a scene firing before its setup. Write each dependency here once, then give the event or quest the matching `when.state` flag.

| This | Needs | Because |
|---|---|---|
| Coworking room | Laptop built, a neighbour who teaches, power shared | It is a place where people work, not one person's desk |
| Shared tap | Rain barrel, still built, a neighbour agrees where | Community chooses (pillar 2) |
| Orchard | Old tree found, saplings, water | The grove needs both |
| A family home | A cleared house, bricks, a roof | The street thread's milestones |

Keep this table complete. A headless test that plays more than one order (as the opening tests do) is how it is checked.

## Budgets

Rough amounts of content per thread keep the work finite without scripting an order. Fill these in once the threads are agreed.

| Thing | Amount (to decide) |
|---|---|
| Heart events per neighbour | ? |
| Quests per thread per chapter | ? |
| Festivals or scheduled days per season | ? |
| Almanac entries per chapter | ? (Chapter 1 asks for at least 4) |

## Chapter 1 and the motifs

- **Chapter 1:** [chapters/ch1/README.md](chapters/ch1/README.md)
- **Motifs** (the olive tree, the laptop, tea) are in [motifs.md](motifs.md); say in each thread where its motif appears and how it changes.
