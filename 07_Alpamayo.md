---
title: Alpamayo and robots
dek: The last part to add is a pair of hands. The kit sees, thinks in words, and answers with a movement.
hero: drive
quiz:
  - { q: "Why does the action part start from noise?", a: "Because more than one answer can be right. Starting from different noise gives different sensible paths. A part that always gave the average might steer between two good choices, straight into the obstacle." }
  - { q: "Alpamayo writes down its reasoning. Is that proof of why it steered?", a: "No. It is trained so that reasons and path agree, and that is useful for checking and debugging. But text and movement are both outputs, and they can still part ways." }
  - { q: "Why keep the action expert separate and small?", a: "Speed. The large part has to run once per look at the scene. The small one runs several times to clean up a path, and must finish within a fraction of a second." }
ten: |
  When you learn to ride a bike, a grown-up says: “There is a puddle, so go around it on the left.” First you see it. Then you think. Then you steer.

  Alpamayo is a model for cars that does the same three things. It looks through cameras, writes down what it noticed and what it wants to do, and then draws the line it wants to drive. It does not drive your car by itself. Engineers use it to teach smaller models and to test them.
try: "Next time you are in a car or on a bus, whisper what you see and what the driver should do, in the form “because …, so …”. Did the driver do it?"
src: [alpamayo, alpamayo-recipes, alpamayo-info, openvla, pi0, pi05, dreamzero, transformers]
---
A **vision-language-action** kit, or VLA, is a language kit with eyes whose answer is a movement. The same recipe drives cars and robot arms.

## Seeing, reasoning, moving

**Alpamayo** is NVIDIA’s family for cars. The first version, described in October 2025 and opened in the months after, has two parts. An 8.2-billion-parameter kit from the Cosmos-Reason line watches several cameras and writes a short chain of reasons. A 2.3-billion-parameter **action expert** turns that into a path for the next few seconds.

The reasons are of a special kind. People labelled what in a scene *caused* a decision: a cone, a braking car, a child at the kerb. The authors call it a **chain of causation**. By their own tests, planning on difficult scenes improved by up to 12% compared with a version that only draws paths.

## From noise to a path

The action expert uses **flow matching**. It starts with random scribbles and has learned in which direction to push each point so that the result looks like something a good driver would do.

<div class="lab" data-lab="paths"></div>

## Where the family is now

| Version | Parts | Notes |
|---|---|---|
| Alpamayo 1 | 8.2B + 2.3B | first release, about 10 billion in all |
| Alpamayo 1.5 | on Cosmos-Reason2 | can be steered by route and by questions |
| Alpamayo 2 Super | 32B + 2.3B | August 2026, open weights |
| Alpamayo 2 Edge | 2B | small enough for a car’s computer |

The large ones are not meant to sit in a car. NVIDIA describes them as **teachers**: they label scenes, judge other models and train small ones by example. Around them are a simulator and recordings of real driving. No version is a finished self-driving system. All figures are the maker’s.

## The same idea with arms

**π0.5**, from Physical Intelligence, has the same split. A PaliGemma kit sees and reads, and a small expert moves the arm. Together they have 3.35<!--n:B('pi0.5')=3.35--> billion parameters. It was trained on many robots, on pictures and questions, and on lists of small steps such as “pick up the plate”. That is why it can tidy a kitchen it has never seen, often, though far from always.

An older way is to write movements as words. **OpenVLA** (2024) divides each joint’s range into 256 steps and gives each step a token. It needs no extra part. But it is slow, since tokens come one by one, and jerky, since 256 steps are coarse.

A third line predicts a video of what will happen and reads the movement off it. Such **world-action** kits learn from ordinary video, of which there is far more than of robots.

## What is hard

A chatbot’s mistake can be deleted. Here it moves a ton of metal. Three problems stand out:

- **Time.** A decision that arrives late is wrong, however clever.
- **Rare events.** A mattress on the motorway is not in the data, or only once.
- **Trust.** Written reasons help engineers to find mistakes. They are not a guarantee, and nobody has shown that they always describe what the kit really did.
