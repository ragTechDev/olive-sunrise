---
id: S-phone
type: system
status: built
code: src/systems/phone/
---

# System: Phone (the clock and the wallet)

- **Where:** (`src/systems/phone/rules.ts`).
- **Player-facing goal (one sentence):** Nour's phone tells her the real time and holds her money, but it needs charging at the solar station now and then.
- **Pillars served:** 1 (charging is a visible wait in which the light moves); 2 (Mazen runs the station and teaches how it works); 5 (a flat phone costs nothing, it only waits to be charged).
- **Rules:**
  - Nour's phone has been left at Mazen's station, charging. She can take it once she has done Mazen's favour (see `Q-phone`).
  - Once she has it, a small panel shows the time (HH:MM) and the battery. This is the only place exact numbers appear; the world still shows time by light and shadows (see `S-day-clock`).
  - The battery drains about 5% per game hour. Left on the station it refills in about 3 game hours; it can stay overnight.
  - A flat phone shows an empty battery. Time still shows by light, and the digital wallet is frozen until it is charged: nothing is lost, and cash in her pocket still works (see [S-money](money.md)).
  - The phone is in Nour's hand, or on the station: A at Mazen's hub leaves it there to charge and A again takes it back. A night away from the station costs 8%; on the station it is full by morning. She says once when it is nearly flat, and once when it is flat.
  - The station is a shared solar charger. Neighbours' devices sit on it; Mazen minds it and the queue.
- **Inputs and actions used:** A at the station to leave or collect the phone.
- **Data needed:** `phone: { state: none | held | station, charge }` in the story state (`src/systems/phone/rules.ts`); the numbers are in `src/systems/phone/tuning.ts` and the words in `text.ts`.
- **Edge cases:** leaving the phone and walking away must be safe; collecting it before it is full is fine; sleeping drains it a little.
- **Definition of done:** she collects the phone, sees the time, lets it run down on Day 1, and charges it again.
- **Out of scope:** phone calls, messages, apps, a fixed wage for Mazen.

## Assets and engine actions needed
The kit's `smartphone` icon (added on the kit branch `feat/smartphone-icon`, unreleased until the next pixel-sprites release) is the picture of her phone, in the air when Mazen holds it out and in her hand while she is glad of it. The station can use the kit's `solar_panel_hub` and `battery` objects.

## Date

The phone also shows the date as a season and a day number, like a phone's date with the month swapped for a season: `Day 1 Spring`. Chapter 1 is spring; seasons change every 28 days. The weather will follow the season (spring mild with some rain, summer hot and dry, autumn windy, winter cold and wet; the words are in `src/content/calendar.ts`). Only the date is built; the weather is not yet.

## Contacts
The phone holds a contact book. Neighbours swap numbers with Nour at moments of friendship (the first is Salma on Fig Lane, Day 1); the book opens with C, a click on the phone, or by choice during the swap, and lists each name, number and a line about them. Later chapters let Nour call a contact for a mission. Numbers are made up.
