---
title: DeepSeek
dek: Three ideas from this one lab are now in most large open kits. Then it replaced two of them.
quiz:
  - { q: "What does multi-head latent attention store for each token?", a: "One short code of 512 numbers per layer, plus 64 for position. Keys and values for all 128 heads are computed from it when needed." }
  - { q: "DeepSeek-V3.2 has the same notes as V3, and even a little more. What did it gain?", a: "Time. A small indexer picks 2,048 earlier tokens, and attention reads only those. On long texts that is a small fraction of the work." }
  - { q: "Is R1 a different architecture from V3?", a: "No. It has the same sheet and the same number of parameters. Only the training is different: reinforcement learning taught it to reason at length before it answers." }
ten: |
  Some people have to do a lot with little money. This lab could not buy the fastest chips. So it thought hard about how not to waste anything.

  It wrote its notes in shorthand. It split its big experts into many little ones. Later it hired a scout, who runs ahead and says which pages are worth reading. Now almost everyone does it that way.
try: "Take a page of your notes and rewrite it in a third of the space, so that you can still explain everything from it. What did you leave out? What could you work out again?"
src: [dsmoe, dsv2, dsv3, r1, dsv32, mhc, dsv4, dsv4-news, dsv41, mtp, transformers]
---
<figure class="plate" data-fig="family" data-fam="deepseek"><figcaption>The DeepSeek shelf. The funnel under the heads of the first three is their folded notes. V4 has one set of notes and no funnel.</figcaption></figure>

## Folded notes and small experts

**DeepSeek-V2**, in May 2024, was the kit in which the parts first came together. Multi-head latent attention folds the notes. 160 small experts replace a few large ones, and two more are always awake.

<div class="lab" data-lab="fold"></div>

**DeepSeek-V3**, of December 2024, scaled it up: 671<!--n:B('deepseek-v3')=671--> billion parameters, 61 layers, 256 experts. It added two things to how a kit is trained. Loads are balanced by nudging a bias, without a penalty. And the kit practises guessing two tokens ahead and not one, which makes it learn more from each text and lets it write faster later.

The final training run cost about 5.6 million dollars in rented computer time by DeepSeek’s own estimate. The paper says that this leaves out research and failed attempts. Many reports did not.

**R1**, a month later, is the same machine with different training. It showed that long, careful reasoning can grow from rewards for right answers, and its weights were open.

## The scout

**V3.2** kept the frame and added **DeepSeek Sparse Attention** in September 2025. A tiny indexer, with its own keys of 128 numbers, scores all earlier tokens. The full attention then reads the best 2,048. V3.2 could be made from V3 with some more training, without starting over. GLM-5 uses the same frame, and Mistral Large 4 a close relative.

## V4: starting again

In April 2026 DeepSeek dropped the funnel. V4 has these parts:

- **Compressed sparse attention.** Four neighbouring tokens are pooled into one note, and an indexer picks among the pooled ones.
- **Heavily compressed attention**, in other layers. 128 tokens become one note, and all of these are read.
- **One set of notes for all heads**, with keys that double as values. The last 128 tokens are always visible unpooled.
- **Four lanes** in the spine, mixed by balanced tables. [The frame](frame_parts.md) has a lab on why they must be balanced.

There are two sizes. **Flash** has 284<!--n:B('deepseek-v4-flash')=284--> billion parameters with 14<!--n:A('deepseek-v4-flash')=14--> at work, and **Pro** 1.57<!--n:B('deepseek-v4-pro')/1000=1.57--> trillion with 50<!--n:A('deepseek-v4-pro')=50-->. Both read a million tokens, and both have the MIT licence.

By DeepSeek’s count, V4 Flash keeps 3,514 bytes of notes per token. V3 keeps 70,272<!--n:per('deepseek-v3')=70272-->. In September a paper on **V4.1 Flash** cut that to 890 bytes, with separate halves for reading and for writing.

<div class="lab" data-lab="swap" data-a="deepseek-v3" data-b="deepseek-v4-flash"></div>
