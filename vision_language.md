---
title: Giving language eyes
dek: A picture has to become a few hundred word-sized lists. How they are made decides whether the kit can read small print.
hero: eyes
quiz:
  - { q: "What does the adapter between eye and language kit do?", a: "It turns the lists that the vision part produces into lists of the width and style that the language part expects. It is often only two small layers." }
  - { q: "Why does joining tiles in groups of four help?", a: "It cuts the number of tokens to a quarter. The information is packed into wider lists, and the language kit’s cost depends mainly on the number of tokens." }
  - { q: "A kit describes the mood of a photo well and miscounts the chairs. Why might that be?", a: "Eyes trained on captions learn what people write about. Captions mention mood and topic. They rarely count, or say what is left of what." }
ten: |
  Say you have a friend who reads and writes very well but cannot see. And another who sees well but only speaks in pictures. You need someone in the middle who translates.

  That is one way to give a model eyes. The other is to let it grow up with pictures from the start, so that it never needed a translator.
try: "Describe a picture to someone who cannot see it, in exactly twenty words. Let them draw it. What went missing? Try again with sixty words."
src: [clip, llava, flamingo, siglip2, qwen3vl, qwen35, gemma4, inkling, llama4, transformers]
---
A language kit takes a line of number lists. Nothing says that they have to come from words. To give it eyes, turn a picture into such lists and slip them in between.

## Three ways to do it

**Bolt on.** Take a finished eye, such as SigLIP, and a finished language kit. Train a small **adapter** between them. LLaVA did this in 2023 on a modest budget, and it worked surprisingly well. The eye keeps its own habits, though. What it never learned to notice, the language kit will never hear about.

A relative of this method leaves the picture out of the line and adds extra attention layers that look at it. Flamingo did that first, and Llama 3.2 followed.

**Grow together.** Train on words and pictures mixed, from the first day. Llama 4, Qwen3.5 and later Qwens are made like this. It costs more, and the two senses fit each other better.

**No separate eye.** Cut the picture into tiles and hand them over almost raw. Inkling 2 comes close, with a few small layers for its large tiles. The language part has to learn to see by itself.

## What a picture costs

<div class="lab" data-lab="look"></div>

Pictures use up reading length quickly. There are three common ways to keep them in check:

- **Join tiles.** Four neighbours become one token. Qwen does this.
- **Set a budget.** Gemma 4 lets the caller choose, from 70 to 1,120 tokens. Use few for “is this a cat?” and many for a receipt.
- **Cut into regions.** A large page is split, each part is read at full detail, and a small overview goes with it.

Positions need care too. A tile has a row and a column, and a video frame also has a time. Qwen’s kits split the clock hands of [chapter 4](frame_parts.md) into three groups, one for each.

## What eyes are still bad at

Even good kits lose count, mix up left and right, and misread clock faces. One reason is the training: captions seldom mention such things. Another is the tiles. A thin line that crosses many of them has to be pieced together again.

If a detail matters, crop to it and ask again. The kit then spends all of its tiles on what you care about.

## And ears

Sound works the same way. A short stretch of sound becomes a token. The small Gemma 4 kits, Muse Spark Open and Inkling take speech in directly, so tone and hesitation are not lost as they would be in a transcript.
