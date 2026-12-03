---
id: S-power-budget
type: system
status: specced
---

# System: Power Budget

- **Owner:** [name]
- **Player-facing goal:** Power is a shared, limited resource she must allocate.
- **Pillars served:** Community over lone hero; Cozy rhythm.
- **Rules:**
  - The battery fills during daylight based on the number of panels.
  - Charging a device costs a fixed amount; the still costs more per batch.
  - Shifts decide who uses the hub; when the battery is empty, people wait (no penalty).
- **Inputs and actions used:** interact at the hub, interact at the still.
- **Data needed:** panel count, battery level, device queue.
- **Edge cases:** a rain day lowers the fill rate; an empty battery just pauses.
- **Definition of done:** the player can see the battery level, allocate between hub and still, and understand why something paused.
- **Out of scope:** individual device types, night charging.
