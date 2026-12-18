---
id: CH1-ARC-first-meetings
type: arc
status: candidate
chapter: CH1
---

# First meetings: five neighbours, in order

The first time Nour approaches each of these neighbours, a short scene plays: the picture fades in slowly and they begin to speak, giving a piece of their past through an object and a few plain words. The five are met in a fixed sequence, and each one sends her to the next, so the first meetings are also the spine of the favour chain ([Q-map](quests/Q-map.md), [Q-phone](quests/Q-phone.md)).

**Milestone that closes the arc:** she has met all five and has Amal's pencil.

| Order | Who | Where | Scene |
|---|---|---|---|
| 1 | Huda | the blue tent | [S08](scenes/d1-meet-huda.md) |
| 2 | Yousef | by the camp, facing the water | [S09](scenes/d1-meet-yousef.md) |
| 3 | Sami | by the sea | [S10](scenes/d1-meet-sami.md) |
| 4 | Mazen | the solar station | [S11](scenes/d1-meet-mazen.md) |
| 5 | Amal, the teacher | the classroom tent | [S12](scenes/d1-meet-amal.md) |

## Rules
- **Once, in sequence.** A first meeting plays the first time Nour approaches that person (entering their tent, or coming within two tiles outdoors). It does not play until the one before it has played, so a neighbour reached too early simply talks as on any day, and nothing breaks.
- **Slow fade, then talk.** The picture comes up out of the dark, the neighbour speaks first, and Nour answers only with emotes. Space or A moves the words on; a skip goes to the last line.
- **Backstory through things.** What they say is a memory told through an object they carry (a ledger, a net, a radio, a phone, a bell), never a lecture (pillar 4). Hardship is context, not spectacle (pillar 3).
- **Never a gate.** A first meeting never blocks a quest, and no timer runs while it plays (pillar 5).
- **Every named neighbour later.** The same shape is meant for every neighbour Nour meets in Chapter 1; these five are written first because they are the spine.

## Build status
- [ ] A saved "met" flag per person, and `when.state` names for it (`src/story/flags.ts`)
- [ ] A trigger on approach (a door entered, or two tiles outdoors), once only
- [ ] The slow fade in (the kit's `createTransition`)
- [ ] The five scenes' words in each `dialogue/moments.ts`
- [ ] A headless test that plays the sequence in order and out of order (`test/`)
