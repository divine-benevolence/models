---
title: Llama and Muse
dek: The family that everyone else copied. Its frame outlived its lead, and in 2026 Meta started a new one.
quiz:
  - { q: "Which of the parts in the first LLaMA were invented by Meta?", a: "None of the main ones. RMSNorm, rotary positions and SwiGLU all came from earlier papers. The contribution was choosing well, training longer on public data, and letting researchers have the weights." }
  - { q: "Llama 3 8B and Llama 2 7B have nearly the same size. Name two differences in the sheet.", a: "Llama 3 has four times the vocabulary, 128,256 against 32,000, and its 32 query heads share 8 sets of notes. Llama 2 7B still had 32 sets." }
  - { q: "What is unusual about positions in Llama 4?", a: "Every fourth layer has none. The others look at chunks of 8,192 tokens. Meta’s idea was that a kit should then read texts longer than those it was trained on." }
ten: |
  A company called Meta made a model and showed everyone how it was built. Lots of other people used the same plan for their own models. It is like a Lego set that became so popular that all the other sets started to use the same bricks.

  After a while other companies had better ideas, and Meta’s fourth set did not go down so well. So Meta started again, with a new set and a new name: Muse.
try: "Pick two things in your home that do the same job, like two chairs. List what is the same and what is different. Who copied from whom?"
src: [llama1, llama2, llama3, llama4, muse, muse-tf, transformers]
---
<figure class="plate" data-fig="family" data-fam="llama"><figcaption>The kits of this family, one layer each. Red experts are the ones at work. The strip at the bottom shows how far each layer looks: dark sees everything, pale sees a window. Select one for its data sheet.</figcaption></figure>

## The frame that everybody copied

LLaMA, in February 2023, was a list of good choices made by others: RMSNorm, rotary positions, SwiGLU, no bias terms. The 13B kit did better than the far larger GPT-3 on most of the tests in the paper, because it had read more. The weights were meant for researchers and were on the open internet within a week.

**Llama 2**, in July 2023, could be used commercially, with conditions. The 70B kit shared its notes, eight heads to a set. **Llama 3**, in April 2024, did so at all sizes, and its vocabulary grew fourfold, which makes other languages and code shorter to write.

**Llama 3.1** went to 405<!--n:B('llama3.1-405b')=406--> billion parameters in July 2024, still dense. The paper explains why Meta did not use experts: a plain design was easier to scale and debug. It is one of the most useful papers in the field, because it also reports what broke.

## Two small ones, one step sideways

**Llama 3.2** added kits of 1.2<!--n:B('llama3.2-1b')=1.2--> and 3.2<!--n:B('llama3.2-3b')=3.2--> billion parameters, cut down from larger ones and taught by them. It also added kits with eyes, joined on by extra attention layers. Llama 3.3 was a better-trained 70B with an unchanged sheet.

## Llama 4

April 2025 brought experts, eyes built in from the start, and a claimed reading length of ten million tokens for **Scout**. Both kits work with about 17<!--n:A('llama4-scout')=17--> billion parameters per token. **Maverick** has 128 experts, in every second layer only.

It was received coolly. The version Meta had entered in a public ranking was not the one it released, and many users found the kits weaker than hoped. A larger one, Behemoth, was shown and never released. Llama 4 is the last Llama with open weights so far.

## Muse

Meta’s next open kits have a different name and a different frame. **Muse Glimmer**, of August 2026, is a dense 30B under the Apache 2.0 licence. Three layers in four see a window of 2,048 tokens. The fourth sees everything and has no positions. It normalises on both sides, and has gates on attention.

**Muse Spark Open** followed in October: 822<!--n:B('muse-spark-open')=822--> billion parameters by our scales, 44<!--n:A('muse-spark-open')=44--> at work, with eyes and ears. Its licence asks large companies to make a separate agreement.

Lay the first of the old family beside the newest:

<div class="lab" data-lab="swap" data-a="llama3-8b" data-b="muse-glimmer"></div>

<div class="callout note" markdown="1">
**“Llama-like” is an architecture, not a brand.** Many kits from other makers carry `LlamaForCausalLM` in their config. The benefit is practical: any program that runs Llama runs them too. That did as much for the frame’s success as its quality.
</div>
