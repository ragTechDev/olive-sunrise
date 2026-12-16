---
id: I-002
type: idea
status: idea
kind: mission
day: any
added: "2026-12-15"
---

# Coworking-space arc: a shared room for work, built by the street

> Not placed in a chapter yet; fields marked `?` are still open. Built the same way as [I-001 house-building](I-001-house-building.md), and it should reuse that arc's build-stage, helpers and customization rules rather than add new ones.

## The idea
It starts with the laptop. Once Nour has built it ([S-laptop-build](../systems/laptop-build.md)), she finds it is only as good as its charge: the cracked panel gives her a few hours, and gigs ([I-004](I-004-remote-job.md)) need a steady supply. At the same time she sees how many others (Salma, the students, the neighbours who bring phones to the station) need a screen and a socket too. She takes the idea to Mazen, who already keeps the camp's solar charging station and knows how to read a battery ([E-mazen-battery](../story/chapters/ch1/events/E-mazen-battery.md)). Together they plan a shared solar coworking space, built from panels, a battery bank and a room with desks. Mazen supplies the power knowledge, Nour the work to be done, and both argue over how many seats the sun can carry.

Remote work needs power, a connection and a table, and Nour's laptop is only one. She turns a roofless room (or a patched shell) into a shared workspace for freelancers, students and anyone who needs a screen. She finds who is already trying (someone with a few salvaged panels or a router `?`), gathers materials, asks neighbours with enough hearts to help build, and then chooses how the room looks. Once open, it runs in shifts, because solar power is scarce: this is the fact behind [A2](A2-coworking-shifts.md), and it should come through the room's rhythm, not a lecture.

## The loop
1. **Plan it with Mazen.** After the laptop works and runs flat, Nour sees the problem, and Mazen, at his station, is the one with the know-how and a few panels. They plan it together at his bench: a list of parts and a site. He has his own opinion about who it is for and how many seats the sun can carry `?`.
2. **Collect.** Blocks (from the [house-building](I-001-house-building.md) press, or leftover ones), scrap and copper (exist), solar panels and battery parts (the laptop build already teaches these, but the room needs several, and panels cost coins, which is what the [remote-job arc](I-004-remote-job.md) earns), and furniture from ruins.
3. **Carry.** The same lorry owner, if they are already a friend, so a friendship she made for the house pays off here too.
4. **Ask for help.** At a set number of hearts, neighbours join the crew; more hands, faster work. Nobody is hurt or leaves if she has few.
5. **Build in stages:** walls and roof, then power (panels, battery), then the desks and a connection.
6. **Choose the look.** Fixed palettes and shapes, as for the house.
7. **Open the doors.** People come in. The room is powered in shifts: each shift, a few seats are lit, and the day clock decides when the next group arrives `?`. Salma or another neighbour can run a shift, or teach another, which is also the Chapter 1 "unprompted moment" grown up.

## Why it is good for this game
- **Community over lone hero (pillar 2):** the room is not hers; shifts are shared and run by others.
- **Hope through small, visible repair (pillar 1):** lights come on seat by seat, and the HUD's power meter visibly feeds the room.
- **Truth woven in softly (pillar 4):** shifts follow from power, not from a rule someone explains.
- **Cozy rhythm (pillar 5):** no timer threatens loss; an unpowered shift is simply a quiet one.

## What it needs
- **Entry conditions:** the laptop is built and has run flat at least once, Mazen is at one heart or more ([S-relationships](../systems/relationships.md)), and she has earned enough coins for the panels, most likely through the [remote-job arc](I-004-remote-job.md) (`?` whether it is required, or whether a neighbour's old panels can stand in); the house arc is not required `?`.
- **People:** Mazen, who plans and builds it with her (and the station is where it grows from), the lorry owner, the student (Salma), helpers from Tent City by hearts.
- **Places:** a site `?` (a ruined shop, a cleared lot, a classroom); the room itself, in stages.
- **Systems:** `docs/systems/power-budget.md` (power for the room, grown from the station's own charging, see [S-phone](../systems/phone.md)), [S-wishlist](../systems/wishlist.md) (the panels and parts as a list she saves for), `docs/systems/laptop-build.md` (the same parts), stamina, hearts, and the same house-stage state, generalized to "a building with stages".
- **Almanac:** [A2](A2-coworking-shifts.md), unlocked when the room opens, through a neighbour's remark or a posted shift sheet.
- **Open questions:**
  - Is the coworking space a different building from the house, or a room in it? Does it grow out of the charging station, or stand apart from it `?`
  - Does Mazen move in, or does the station stay where it is and the room open beside it `?`
  - Does the room earn anything (coins on the phone, a shared fund), and who gets it `?`
  - How is the shift schedule shown without a timer that threatens loss?

## Assets and engine actions needed
- **Art (pixel-sprites):** desks, chairs, a wall socket, a ceiling lamp (lit and unlit), a router, a shift sheet on a wall, a sign. Mark each *exists*, *new for the kit* or *game-only* `?`.
- **Engine actions (pixel-engine):** `editMap` for walls (exists); seats that light up one by one `?`; neighbours who sit and work (poses exist).
- **Game code:** reuse of the house build-stage and helpers state; a shifts rule on top of the day clock and the power budget; saves.
- **Anything that should live in pixel-kit instead of here:** the desks and lamps if another game could use them.

## Sources or inspiration
The public report linked from [A2](A2-coworking-shifts.md). Details are changed and the places and people are invented.

## Decision
Not discussed yet.
