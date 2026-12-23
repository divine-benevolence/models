---
title: The rest of the shelf
dek: Eight more makers. Each has one part worth knowing, and one of them went back to an older part and explained why.
quiz:
  - { q: "Why did MiniMax return from linear to full attention?", a: "Linear layers looked fine in ordinary tests, but the team saw losses in long, multi-step reasoning, and the tools for running and training them were not ready. It said it might try again when they were." }
  - { q: "Kimi K2 and DeepSeek-V3 have nearly the same sheet. What did Kimi change?", a: "More experts, 384 against 256, and half the attention heads, 64 against 128. More room to know things, and cheaper reading of long texts." }
  - { q: "How does Kimi Linear know the order of words without positions?", a: "Its running-summary layers read from left to right. Order is already in what they pass on, so nothing else has to mark it." }
ten: |
  Walk along the shelf and you will see that many of the boxes look the same inside. That is normal. Bicycles look alike too, once people have found a shape that works.

  The fun is in the small differences. One maker leaves out a wheel that everybody thought was needed. Another tries something new, does not like it, and goes back. And tells everyone why. That is a good thing to do.
try: "Look at five bicycles in the street. Find one part that is the same on all of them, and one that is different on each. Why do you think that is?"
src: [gptoss, glm5, indexshare, glm53, k2, kimi-linear, k3, m2, m2why, mimo, hy3, hy4, step, inkling, gallery]
---
<figure class="plate" data-fig="family" data-fam="other"><figcaption>From GPT-2 in 2019 to Inkling 2 in 2026. Select a kit for its data sheet.</figcaption></figure>

## OpenAI: gpt-oss

August 2025 brought OpenAI’s first open language kits since GPT-2, with 117<!--n:B('gpt-oss-120b')=117--> and 21<!--n:B('gpt-oss-20b')=21--> billion parameters. Every second layer sees only 128 tokens. Their weights are published in a 4-bit format that was used in training, so the large one fits on a single 80 GB accelerator. How hard the kit thinks is set by a word in the prompt.

## Moonshot: Kimi

**Kimi K2** took DeepSeek-V3’s frame past a trillion parameters. **Kimi Linear**, a research kit of 49<!--n:B('kimi-linear-48b')=49--> billion, uses running summaries in most layers and has no position part at all. Those tests led to **Kimi K3** in July 2026: by its paper 2.8 trillion parameters, 104 billion at work, summaries in three layers of four, 896 experts, and layers that look back at earlier layers.

<div class="lab" data-lab="swap" data-a="kimi-k2" data-b="kimi-linear-48b"></div>

## MiniMax: there and back

MiniMax’s first open kits used linear attention in most layers. **M2**, in October 2025, went back to full attention in all 62, and the team wrote down why. Savings on paper are not savings until the software is ready, and weaknesses in long reasoning only showed at full size. M3 has since moved to sparse attention.

It is rare that a lab publishes a step backwards. Read it before you believe that newer means better.

## Z.ai: GLM

**GLM-5**, of February 2026, is DeepSeek-V3.2’s frame with 744<!--n:B('glm-5')=744--> billion parameters. Version 5.2 noticed that neighbouring scouts pick nearly the same tokens and let one work for four layers. **GLM-5.3 Flash** combines almost everything in this guide: summaries, sparse reading, four lanes, gates and eyes.

## Xiaomi, StepFun, Tencent

**MiMo-V2 Flash** has the shortest sight: 39 of its 48 layers see 128 tokens. **Step-3.7 Flash** gives every head a gate. **Hy3** is deliberately plain, with full attention and 192 experts, and its successor Hy4 is in preview with DeepSeek’s newer parts.

## Thinking Machines: Inkling

**Inkling** goes its own way with positions. It learns one value for each distance between two tokens, up to a limit, and treats everything further away alike. **Inkling 2 Small**, of November 2026, adds layers that read earlier layers, and small convolutions. It has 594<!--n:B('inkling-2-small')=594--> billion parameters, and hears as well as sees.

## What they agree on

Set the Parts Chart to 2026. Nearly every large kit has experts, a way to look at less than everything, and rotary positions. They disagree about *how* to look at less. That question is open, and it is where the next few kits will differ.
