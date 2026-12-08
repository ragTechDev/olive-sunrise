---
id: C-mazen
type: character
status: candidate
---

# Character: Mazen

> Added with the camp's second wave of neighbours and promoted to a key neighbour on Day 1. The name, role and words are working names to iterate together.

- **Name (and whether it is a working name):** Mazen (working name).
- **Age / role in the street:** an adult; fixes radios and torches, and minds the camp's solar charging station, where neighbours leave phones, torches and radios to charge (see [S-phone](../systems/phone.md)).
- **Skill:** Anything with a wire.
- **Small need:** Batteries that are not flat.
- **Arc:** Day 1: teaches Nour how the station works, keeps her phone safe while it charges, buys her copper scrap. At half a heart (a first chat and a sale of copper), from the afternoon, he teaches her to read a battery and gives her copper wire (see [S-relationships](../systems/relationships.md)).
- **Opinions:** Says a torch that works is worth more than a speech.
- **How they speak:** short and plain. "Bring me a torch with a flicker and I will give it a steady heart."
- **What they carry or own:** the station's shelf of devices, a tin of copper wire, Nour's phone.
- **Look:** everyday, modest clothes in earthy colours.
- **Where they are:** [Tent City](../world/places/tent-city.md), at the charging station.
- **Relationships:** neighbours in the camp; ?
- **Pillar check:** they act, teach or disagree on their own terms, so Nour does not fix their needs for them (pillar 2).
- **Never:** a victim, a lesson or a prop for Nour's story.
- **Implementation:** `src/npcs/mazen/`: `profile.ts` (look, place), `schedule.ts`, and the words in `dialogue/` (`anyday.ts`, `moments.ts`). Shipped lines live only there.
