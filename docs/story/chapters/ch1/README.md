---
id: CH1
type: chapter
status: approved
code: src/chapters/ch1/
order: 1
---

# Chapter 1: the five-day demo

## Goal
The first chapter, and the first playable demo: a 5 to 10 minute run that shows the feeling, the loop, the community layer, and the Almanac.

## Scope
- Map: one street, ~24x16 tiles. Ruins left, sea right, one surviving olive tree.
- Characters: protagonist, brick maker, student, farmer, one neighbour (from Day 2).
- Resources: rubble, bricks, coins (digital, on the phone), water, saplings, food and stamina.
- Weather: one rainy day.

## Arcs and milestones
Story is ordered by what the player has done, not by day number (see [how story is organised](../../README.md)). Chapter 1 is shaped as part of the full game, not as a time-boxed demo. It has two arcs written so far: the [opening arc](opening.md), which closes when she holds the map and reaches her old house, and the [first meetings](first-meetings.md), where Huda, Yousef, Sami, Mazen and Amal are met in order, each with a short backstory scene. The table below is the *intended pacing* of the demo: a guide to how long each part usually takes, not a set of gates.

| Part (intended pacing) | Player does | Beat |
|---|---|---|
| Opening (about a day) | Wake in the tent with her family; fetch a map from the neighbour; walk to her old house; clear rubble; find the old book and the dead laptop; collect first parts from neighbours | Trigger: the news, then the book. Hook: the build |
| Second stretch | Assemble the laptop; power it from the cracked panel; do the first gig; Salma charges her phone | First coin, first community moment |
| Third stretch | Build rain barrel and solar still; share power | Water and tradeoff |
| Fourth stretch | Find old olive tree; farmer gives saplings; plant and water | Orchard begins |
| Fifth stretch | Rain fills barrel; hub is busy; one tile becomes garden; closing scene | Payoff, continuation |

Note: the opening arc starts in her own space with a short, quiet scene, so the player understands she belongs here before any task begins.

### Opening flow
1. **In the tent.** Nour is in the tent with her mother and her two sisters. Her father walks in with the committee's newspaper pamphlet and gives it to her mother, who holds it out. Nour walks to her mother by herself and takes it (a newspaper object passes from hand to hand), and Nour reads it. The family is never still: Lina, a teenager, stretches and yawns lying in the family bed; Rana, a child, sits cross-legged on the rug sipping tea; her mother sits on the floor, folding blankets and then holding out the newspaper, and her father stands and talks with his hands. It opens on screen: *Oliveland Is Back to Oliveans*, a friendly notice that a reconciliation has been made and that Oliveland now begins to rebuild, together. Rebuilding is the main news. It does not say who gave or took anything; it puts both sides in a good light.
2. **The errand.** Her mother asks Nour to go to her old house first and see what is standing, because the safe paths are only just marked and one person walks them first; the family stays and follows once the street is made safe. Nour first needs the committee's map of the safe paths. Someone in Tent City is keeping it, but she has to ask around to find out who.
3. **Tent City.** The player walks Nour out of the tent into a camp of tents of different colours, with neighbours walking and standing about, each with different things to say. Neighbours send her on from one to the next (Dalia to Maryam to Huda) and disagree a little. One tent is blue.
4. **The blue tent and the kettle.** Nour goes in and finds Huda inside. Her arms are full, so she asks Nour to take her kettle to Yousef in Tent City first. Nour carries it to him, comes back, and Huda passes her the committee's map of the safe paths: an object that becomes an icon the player can click.
5. **The map.** Clicking the icon opens a tiny world built with the kit. The player clicks the house, and Nour is taken there at once (it is not near).
6. **The ruin.** The house is a ruin under rubble. Arriving starts the rubble clearance (the first quest line, "Clear pieces of rubble"), and the day continues with the book, the dead laptop and the first parts from neighbours.

Introduces: moving between spaces, talking to neighbours, an item that unlocks a function (the map), and clicking on the map.

**Reshaped (built, slices A to E):** the errand now needs favours from neighbours (the kettle to Yousef, Sami's battery to Mazen's solar station, where Nour retrieves her phone), and the opening adds hearts, stamina and food, trade and digital money, and the shelter's food give-out, ending with a go-to-bed prompt and the family's meal the next morning. See [opening](opening.md), the quests in `quests/`, the events in `events/` and what the clock schedules in `scheduled/`.

Ready-made stages to open a part of this chapter in the dev server are listed in [stages](stages.md).

## Unprompted moment (the fifth stretch)
The student teaches another neighbour to code without player input.

## Definition of done
- Full 5-day run without a crash.
- Every action visibly changes the map or HUD.
- The student's arc has a start and a payoff.
- At least 4 Almanac entries unlock through play.
- Playable by a friend via link or local dev server.

## Out of scope
Full seasons, tech tree, life cycle, save system, audio polish, chapters 2+.

## Build status
- [x] Opening: the tent, the errand, the map, the ruin, the first evening ([opening](opening.md))
- [ ] Second stretch: assemble the laptop, power it, first gig
- [ ] Third stretch: rain barrel and solar still
- [ ] Fourth stretch: olive tree, saplings, planting and watering
- [ ] Fifth stretch: rain, garden tile, the student teaches unprompted, closing scene
- [ ] At least 4 Almanac entries unlocked through play (A6 so far, A1 not yet wired)
