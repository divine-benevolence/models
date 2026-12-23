---
title: Small kits
dek: Kits for a laptop or a phone. The question is less what they know than what still fits.
quiz:
  - { q: "Why do small kits share one word table between input and output?", a: "Because the table does not shrink with the rest. With 128,256 words and a width of 2,048 it has 263 million entries, a fifth of Llama 3.2 1B. A second one would be mostly waste." }
  - { q: "What did the Phi family set out to show?", a: "That the quality of the training text can make up for size. The first ones learned from textbook-like material, much of it written by larger models." }
  - { q: "Your laptop has 8 GB free. You find a 4-bit kit of 7.5 GB. Will it do?", a: "It loads, and then runs out. The notes need room too, as does the program itself. Leave a margin." }
ten: |
  A small model cannot know everything. It is like packing for a trip with one little bag. You cannot take the whole library. But you can take the right three books.

  The people who make small models spend a lot of time choosing what goes into the bag.
try: "You are going to an island and may take ten facts with you. Write them down. Swap lists with someone. Whose list would be more useful, and why?"
src: [phi1, phi3, phi4, phi4v, smollm3, lfm3, gemma4, llama3, transformers]
---
<figure class="plate" data-fig="family" data-fam="small"><figcaption>Five small kits. LFM3’s strip has green layers that look only at close neighbours. For the small Gemma and Llama kits, see their own chapters.</figcaption></figure>

## Will it fit?

<div class="lab" data-lab="phone"></div>

Two things use memory: the weights, once, and the notes, which grow as you talk. Squeezing the weights to 4 bits costs a little quality and saves three quarters of the room. The [quantization guide](https://divine-benevolence.github.io/quantization/) explains how.

## Raised on textbooks: Phi

Microsoft’s **Phi** kits began in 2023 with a claim in the title of the first paper: textbooks are all you need. A tiny kit that had read clean, textbook-like code did better than larger ones that had read everything.

**Phi-2** still had its own frame, with two-plate thinking layers. **Phi-3** took Llama’s, so existing programs could run it. **Phi-4**, with 14.7<!--n:B('phi-4')=14.7--> billion parameters, learned largely from text that other models had written for it. Critics noted that these kits did better in tests than in daily use, and knew few facts. The Phi-4 report says as much itself, and suggests giving it a search engine.

The newest is a kit with eyes from March 2026, Phi-4-reasoning-vision, with 15 billion parameters. No Phi-5 has been released.

## Everything in the open: SmolLM3

Most “open” kits give you the weights. **SmolLM3** from Hugging Face, of July 2025, also gives you the data, the recipe and the notes on what went wrong. It has 3.1<!--n:B('smollm3-3b')=3.1--> billion parameters. Every fourth layer has no positions, after a comparison the team published. If you want to learn how a kit is trained, begin here. OLMo, from the Allen Institute, is the other fully open family.

## Mostly neighbours: LFM3

**LFM3** from Liquid AI looks for a cheaper layer. More than half of its layers are **short convolutions**: they blend each token with the few just before it, and keep no notes. Most of what language needs is close by. Its attention layers do the rest, and half of those see only 256 tokens.

A conversation of 131,072 tokens costs its 1.7B kit 1.6<!--n:notes('lfm3-1.7b',131072)=1.6--> GB of notes. SmolLM3 needs 9.7<!--n:notes('smollm3-3b',131072)=9.7-->.

## What a small kit is good for

Small kits do well when the answer is already in front of them: summarising a page, filling in a form, calling a tool, rewriting a paragraph. They do badly when they have to know something. A two-billion-parameter kit has perhaps a gigabyte in which to keep the world. If facts matter, give it the documents.
