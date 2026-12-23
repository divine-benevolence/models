---
title: Experts
dek: A model with a trillion parameters can answer as fast as one with thirty billion, if it only wakes up the parts it needs.
hero: experts
quiz:
  - { q: "A kit has 256 experts and picks 8. Does it need less memory than a dense kit of the same total size?", a: "No. Any token might need any expert, so all of them must be loaded. Only the arithmetic per token shrinks." }
  - { q: "Is there an expert for French, or for chemistry?", a: "Rarely in a form you would recognise. Routers mostly sort by the kind of token and its immediate surroundings, and nobody labels the experts. “Expert” is a hopeful name." }
  - { q: "Why does a router need balancing?", a: "Left alone, it falls in love with a few experts. Those get all the practice and improve, so they are picked even more. The others are dead weight." }
ten: |
  Imagine a hospital with 256 doctors. When you come in, someone at the desk looks at you and sends you to eight of them. The other 248 can rest.

  The hospital knows a lot, because it has so many doctors. And your visit is quick, because only eight look at you. But it needs a very big building, since all 256 have to be there, just in case.
try: "Make a team of four people and write down what each is good at. Then read out ten questions. For each one, a “router” quickly points at two people. Did everybody get a turn? What could you change so that they do?"
src: [moe2017, switch, mixtral, dsmoe, dsv3, auxfree, gptoss, k2, glam]
---
The thinking part of a model is its heaviest. In 2017 a Google team proposed making many copies and using only a few at a time. The idea waited for years. Open kits took it up after Mixtral, in December 2023, and today nearly every large one is built this way.

## How it works

In a **mixture of experts**, or MoE, a small **router** scores all experts for each token in each layer. The best few process the token, and their answers are added, weighted by score. Then the token moves on, and the next layer’s router makes a new choice.

<div class="lab" data-lab="route"></div>

Two numbers describe the result: what is in the box, and what is at work. From Mixtral to DeepSeek-V4 Pro the box grew 34-fold<!--n:B('deepseek-v4-pro')/B('mixtral-8x7b')=34-->, and the working part less than fourfold. The working part sets the speed.

<div class="lab" data-lab="active"></div>

## From a few big ones to many small ones

Mixtral had eight experts, each as large as the thinking layer of a normal 7B kit, and used two. DeepSeek argued in January 2024 that smaller is better: split each expert into pieces and let the token pick more of them. There are far more ways to choose 8 out of 256 than 2 out of 8.

Almost everyone followed. Qwen3 has 128 and picks 8. Kimi K2 has 384. gpt-oss stayed modest, with four awake out of 128.

## One that always works

If every expert has to know that a full stop ends a sentence, that knowledge is stored 256 times. DeepSeek therefore added a **shared expert** that sees every token, so the others can specialise. Qwen dropped the idea in Qwen3 and brought it back in Qwen3-Next. MiniMax-M2 and gpt-oss do without.

## Keeping everyone busy

A router left to itself sends everything to its favourites. The first cure was a penalty during training for uneven loads. The trouble is that the penalty pulls against the real goal.

DeepSeek-V3 used a simpler trick. Each expert has a **bias**, a small number added to its score. Overworked experts have theirs lowered a little after each step, and idle ones have it raised. The model’s own learning is not disturbed.

## What experts cost you

- **Memory.** All experts must be loaded. At 4 bits, DeepSeek-V3 needs about 336<!--n:B('deepseek-v3')/2=336--> GB before it says a word.
- **Traffic.** Experts live on different chips, so tokens travel there and back at every layer. Fast links between chips matter as much as the chips.
- **Small batches are wasteful.** One user wakes eight experts out of 256, and the memory for the rest earns nothing. A thousand users at once keep all of them busy. This is why such kits are cheap to rent and awkward to run at home.

There is an exception at home. A small working part is easy on a slow processor. gpt-oss-20b has 21<!--n:B('gpt-oss-20b')=21--> billion parameters and uses 4<!--n:A('gpt-oss-20b')=4--> billion per token, so a laptop with enough memory can run it at a comfortable speed.
