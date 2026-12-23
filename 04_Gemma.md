---
title: Gemma
dek: Google’s open family is designed for one chip, or for a phone. Many of its odd parts make sense once you know that.
quiz:
  - { q: "Gemma 3 has 62 layers. How many of them see the whole text?", a: "Ten. The other 52 see the last 1,024 tokens." }
  - { q: "What does the E in Gemma 4 E2B stand for?", a: "Effective. The box holds 4.6 billion parameters, but half are a lookup table that can stay in slow storage. About 2.2 billion have to be in fast memory." }
  - { q: "How do Gemma 4’s experts differ from DeepSeek’s?", a: "They work beside an ordinary thinking layer and their answer is added to it. In DeepSeek’s kits the expert layer takes the place of the ordinary one." }
ten: |
  Some models live in huge buildings. Gemma is made to live in your phone, where there is not much room.

  So it has a trick. Half of what it knows is in a drawer, not on the desk. When you say a word, it opens the drawer, takes out the card for that word, and shuts it again. The desk stays tidy.
try: "Clear your desk and do your homework with only three things on it. Everything else goes in a drawer, and you may fetch one thing at a time. When is that annoying, and when is it nicer?"
src: [gemma1, gemma2, gemma3, gemma3n, gemma4, matformer, diffgemma, transformers]
---
<figure class="plate" data-fig="family" data-fam="gemma"><figcaption>The Gemma shelf. Pale layers in the strip see only a window of recent tokens.</figcaption></figure>

## A family with its own habits

You can recognise a Gemma by a few things that have been there since the start. Its vocabulary is huge, with 256,000 entries or more, and one table serves both input and output. Its heads are unusually large. In the 7B kit, attention works in a space wider than the kit itself.

**Gemma 2**, in June 2024, added normalisation on both sides of each part. It also let every second layer see only the last 4,096 tokens. **Gemma 3**, in March 2025, went further: a window of 1,024, and only one layer in six that sees everything. By then all but the smallest had eyes.

The effect on memory is large. For a text of 131,072 tokens, Gemma 3 27B needs 11<!--n:notes('gemma3-27b',131072)=11--> GB of notes. With all layers looking far, it would need 67<!--n:62*4096*2*131072/1e9=67--> GB.

<div class="lab" data-lab="stack"></div>

## Half the weight in a drawer

**Gemma 3n** (2025) and the small Gemma 4 kits are made for phones, where memory is the problem and storage is not. They carry a separate little list for every token *in every layer*, called **per-layer embeddings**. It is a big table, but only the rows of the tokens in use are read.

<div class="lab" data-lab="drawer"></div>

Gemma 3n had another trick, the **MatFormer**: a smaller kit is nested inside the larger one, like a Russian doll, and can be taken out and run by itself.

## Gemma 4

The 2026 generation arrived in April, under the Apache 2.0 licence, which allows nearly everything. Earlier Gemmas had terms of their own.

- The two small kits, E2B and E4B, also hear. They share notes across layers: the upper layers reuse those of a lower one.
- **31B** is dense, with one far-sighted layer in six. In those layers the keys double as values, so half of the notes are not needed.
- **26B** has experts, Google’s first in the open. 3.8<!--n:A('gemma4-26b')=3.8--> billion parameters are at work.

Pictures are flexible. You choose how many tokens a picture may cost, 280 by default, and it keeps its shape.

<div class="lab" data-lab="swap" data-a="gemma3-27b" data-b="gemma4-31b"></div>

A sibling, **DiffusionGemma**, writes a block of tokens at once in place of one after the other. It is in [chapter 15](beyond_the_transformer.md).
