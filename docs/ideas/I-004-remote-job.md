---
id: I-004
type: idea
status: idea
kind: mission
day: any
added: "2026-12-16"
---

# Remote-job arc: from small gigs to steady work

> Not placed in a chapter yet; fields marked `?` are still open. It grows out of the Chapter 1 remote gigs (see `docs/systems/laptop-build.md` and `docs/systems/money.md`: the first gig pays a small number of digital coins). Where gigs are one-off and small, this arc is the way to a steady job, and it pays for [I-002 coworking](I-002-coworking-space.md), which needs solar panels that cost coins.

## The idea
Nour is a software engineer, but one-off gigs are slow and poorly paid. To find steady remote work she studies for certifications, joins online mentoring programmes, and applies for jobs. When she gets one, she earns coins every time she works a session at the laptop. The job is a skill she already has, mended and sharpened with the help of people (mentors online, Salma and others near her); it is never a rescue and never makes her the hero of the street.

## The loop
1. **Look for a way up.** A mentor or a job board shows what the gigs are missing: a certificate, a portfolio, a reference `?`. A neighbour (the student, Salma) is studying too, and they can swap what they learn.
2. **Study.** A study session at the laptop (the power and connection are a cost: see the power budget) unlocks one lesson. A certification is a short chain of lessons and a final test, with fixed made-up names (never real brands or exams).
3. **Mentoring.** A mentor appears on screen in a scheduled online session (a heart-like bond that grows with attendance `?`). Sessions give advice, a review of her portfolio, and sometimes a lead. A mentor has opinions and can disagree with her, and she can bring Salma along.
4. **Apply.** She applies to a handful of postings. Each shows what it needs (certificates, a portfolio piece, hours of connection) `?`. A refusal is only a "not yet" with a reason, never a loss.
5. **Secure a job.** An offer arrives. She chooses among a few (hours, pay, the connection it needs) `?`.
6. **Work.** Working a session at the laptop, within the day's power, earns coins on the phone. Better certificates and a better job raise the pay per session. Working costs stamina (olives) and power.
7. **Pay it forward.** She can teach a neighbour what she learned (Salma teaching another is the Chapter 1 "unprompted moment" grown up), and spend what she earns on the street's repairs: solar panels for the coworking room, bricks for the house.

## Why it is good for this game
- **Hope through small, visible repair (pillar 1):** each lesson and certificate is a new line in the notebook, and each paid session moves the wallet's coin count.
- **Community over lone hero (pillar 2):** mentors teach, Salma studies beside her, and the money pays for shared things.
- **Dignity, not pity (pillar 3):** she is a professional with a skill, not a case. Hardship is the setting (the power is scarce), not her identity.
- **Truth woven in softly (pillar 4):** how freelancers work from places with scarce power comes through the day, not a pop-up.
- **Cozy rhythm (pillar 5):** no deadlines that threaten loss; a refusal costs nothing; power, not a clock, limits how much she can work in a day.

## What it needs
- **Entry conditions (not a day):** the laptop is built and powered, and she has done at least one gig `?`.
- **People:** Salma (exists; studies beside her), one or two online mentors (new, a voice and a portrait on the laptop screen; invented people, not real ones), a neighbour who runs the connection or knows where it is good `?`, and her family (what they say about her working).
- **Places:** the laptop's own screens (study, mentoring, job board, work), and a spot with a connection and power: the family tent, the ruin or later the coworking room `?`.
- **Systems:** `docs/systems/laptop-build.md` (the gig screen exists in design), `docs/systems/power-budget.md` (power per session), `money.md` (digital coins, earn), `phone.md` (wallet), stamina, the day clock, and a new "skills and certificates" state.
- **Almanac:** an entry on how freelancers work through scarce power, or on certificates and mentoring `?` (sourced and checked per `docs/almanac/`).
- **Open questions:**
  - How many certificates, and how many levels of pay? Enough to feel progress without becoming a tech tree (out of scope until planned).
  - Does work pay per session or per day, and is there a daily cap so earning is a pleasure, not a grind?
  - How is a job offer shown so it is not a lecture on the job market?
  - Does the study take real hands-on play (a small coding puzzle) or just time spent `?`
  - Does the job end if she stops? It should not (pillar 5): a job she leaves alone is only paused.

## Assets and engine actions needed
- **Art (pixel-sprites):** laptop screens as paper-styled panels (game-only, HTML like the notebook), a certificate and a job-offer card, a mentor's portrait frame, a clock-and-power icon. Most of this is game UI, not kit art `?`.
- **Engine actions (pixel-engine):** the laptop opening as a screen over the map (exists as the slot screen in design); a scheduled online session (the day clock and scheduled items exist).
- **Game code:** skills and certificates, a mentor's schedule, a job board and applications, a work-session rule and a payout, saves (bump `SAVE_VERSION`), and a spec at `docs/systems/remote-work.md` once it is a candidate.
- **Anything that should live in pixel-kit instead of here:** nothing so far; this is game-specific.

## Sources or inspiration
- Public reporting on freelancers working remotely in places with scarce power (the same report linked from [A2](A2-coworking-shifts.md)).
- Careers in remote software work in general. Certificate names, mentors, employers and postings are invented, and no real company or person is named.

## Decision
Not discussed yet.
