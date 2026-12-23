---
title: Qwen
dek: Alibaba’s family comes in every size and changes its frame every year. It is the best place to watch the layer itself being redesigned.
quiz:
  - { q: "What do three of every four layers in Qwen3-Next do?", a: "They keep a running summary (Gated DeltaNet) and do not look back at earlier tokens. The fourth uses ordinary attention with a gate." }
  - { q: "Why not make all layers linear, if it is so cheap?", a: "A summary of fixed size cannot hold everything exactly. For copying a long number or finding one line in a big document, some layers need the real notes." }
  - { q: "More than a third of Qwen4 35B is a lookup table. Why does that not make it slower?", a: "A table is not multiplied through. Each token fetches a few rows and the rest is never touched. It costs memory, and that memory can be a slow kind." }
ten: |
  This family has a tiny one, a big one, and everything in between. They all have the same parents, so they look alike.

  Every year the parents change the recipe. This year’s children do not write down every word they hear. Most of the time they just keep a short summary in their head. And they have a phrase book for things people say often.
try: "Listen to a story for two minutes. First time, write down as much as you can. Second time, only keep one sentence in your head and keep improving it. What did each way lose?"
src: [qwen1, qwen2, qwen25, qwen3, qwen3next, qwen35, qwen4, gdn, gatedattn, transformers]
---
<figure class="plate" data-fig="family" data-fam="qwen"><figcaption>The Qwen shelf. In the strip at the bottom, dark blue layers look at everything and violet ones keep a running summary. The orange layers of Qwen4 look at a chosen few.</figcaption></figure>

## Getting to the common frame

The first Qwen kits (2023) were close to Llama and strong in Chinese and English. **Qwen2**, in June 2024, shared its notes at all sizes. **Qwen2.5** kept the sheet and trained on 18 trillion tokens. For a while it was the most common starting point for other people’s fine-tuned models.

**Qwen3**, in April 2025, made two small changes. A leftover bias on queries and keys went, and QK-norm came in to keep training stable. There were six dense sizes and two with experts. The larger has 235<!--n:B('qwen3-235b')=235--> billion parameters and uses 22<!--n:A('qwen3-235b')=22-->. One kit could answer at once or think first, at the user’s choice. Later editions split that into two again.

## The hybrid

In September 2025 came a preview with the plain name **Qwen3-Next**. Three layers in four no longer looked back. They used **Gated DeltaNet**, a running summary with learned rules for what to erase and what to write. The fourth used normal attention, with a gate.

<div class="lab" data-lab="hybrid"></div>

**Qwen3.5**, in February 2026, made the hybrid the standard, from 9 billion parameters up. It also grew up with pictures from the first day of training. The 35B kit works with 3.9<!--n:A('qwen3.5-35b')=3.9--> billion parameters per token, and its notes for a text of 131,072 tokens take 2.7<!--n:notes('qwen3.5-35b',131072)=2.7--> GB. Qwen2.5 72B needs 43<!--n:notes('qwen2.5-72b',131072)=43--> GB. Qwen3.6 kept the sheet and improved the training.

## Qwen4

The 35B kit released in December 2026 changes more than any since the first:

- **Sparse attention** replaces full attention in the one layer of four that still looks back.
- **A phrase book.** 20.5<!--n:k['qwen4-35b'].parts.lookup/1e9=20.5--> billion of its 56<!--n:B('qwen4-35b')=56--> billion parameters are lookup tables. Short runs of tokens are turned into a row number, and the row is added to the layer’s input. Common phrases need not be worked out again and again. The name still says 35B, because the tables are not counted.
- **Several lanes** in the spine, mixed by learned gates.

What does that make different from the kit of 20 months before?

<div class="lab" data-lab="swap" data-a="qwen3-235b" data-b="qwen4-35b"></div>

<div class="callout caveat" markdown="1">
**New, so be careful.** Qwen4 is days old as this is written. Its design is public and was weighed for this guide. How well it works outside its maker’s own tests is not yet known.
</div>
