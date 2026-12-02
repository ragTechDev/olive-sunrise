# Feature Spec Template
- Name:
- Owner:
- Status: idea / spec'd / building / done
- Player-facing goal (one sentence):
- Pillars served:
- Rules:
- Inputs/actions used:
- Data needed:
- Edge cases:
- Definition of done:
- Out of scope:

---

# Example: Power Budget
- Owner: [name]
- Status: spec'd
- Player-facing goal: Power is a shared, limited resource she must allocate.
- Pillars served: Community over lone hero; Cozy rhythm.
- Rules:
  - Battery fills during daylight based on number of panels.
  - Charging a device costs a fixed amount; the still costs more per batch.
  - Shifts decide who uses the hub; when the battery is empty, people wait (no penalty).
- Inputs/actions: interact at hub, interact at still.
- Data needed: panel count, battery level, device queue.
- Edge cases: rain day lowers fill rate; empty battery just pauses.
- Definition of done: player can see battery level, allocate between hub and still, and understand why something paused.
- Out of scope: individual device types, night charging.