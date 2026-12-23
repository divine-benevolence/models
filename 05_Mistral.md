---
title: Mistral
dek: A small French company made two parts famous. Then it adopted its rivals’ frame and improved it.
quiz:
  - { q: "Mistral 7B has a window of 4,096 tokens. How can it use information from 10,000 tokens back?", a: "In several hops. A token takes in its neighbours, and they had taken in theirs. With 32 layers, influence can travel up to 131,041 tokens. Exact recall over that distance is another matter." }
  - { q: "Is Mixtral 8x7B a 56B kit?", a: "No, 46.7 billion. Only the thinking layers come in eight copies. Attention and the word tables exist once." }
  - { q: "What is borrowed in Mistral Large 4’s upper layers?", a: "Notes. From layer 39 on, groups of layers read the notes that one layer has made, so fewer have to be stored." }
ten: |
  Picture reading through a paper tube. You only see a few words at a time. But your friend next to you read the words before, and told you about them. And their friend told them. So you know a little about the beginning too.

  That is how Mistral’s first small model read long texts.
try: "Stand in a row of six. The first person reads a sentence and tells only the next one what it was about, who passes it on. What still arrives at the end: the topic, or the exact words?"
src: [mistral7b, mixtral, mixtral22, mistral4, mistral-large4, mistral5, transformers]
---
<figure class="plate" data-fig="family" data-fam="mistral"><figcaption>The Mistral shelf, from 7 billion parameters to a trillion in three years.</figcaption></figure>

## Seven billion, well used

**Mistral 7B** came out in September 2023 as a bare download link. By its maker’s tests it beat the 13B kit of Llama 2 with a little over half the parameters. It shared its notes, and it looked back only 4,096 tokens in each layer.

<div class="lab" data-lab="stack"></div>

A window also puts a ceiling on the notes. Beyond 4,096 tokens they stop growing, at half a gigabyte. Mistral’s later kits dropped the window for a while. Programs of the time handled it badly, and full recall mattered more.

## Eight at the desk, two at work

**Mixtral 8x7B**, in December 2023, gave each layer eight thinking parts and used two for each token. It has 46.7<!--n:B('mixtral-8x7b')=46.7--> billion parameters and works with 12.9<!--n:A('mixtral-8x7b')=12.9-->. Google had built such kits before. This was the one that people could download and that worked well enough to convince them.

**Mixtral 8x22B** repeated it at three times the size, in April 2024. Then the company kept its best work to itself for a while, or released it under research licences, and its open kits were mostly dense.

## Back in the open

**Mistral Small 4**, in March 2026, has 119<!--n:B('mistral-small-4')=119--> billion parameters. “Small” refers to what is at work: 6.6<!--n:A('mistral-small-4')=6.6--> billion. The frame is DeepSeek’s, with folded notes and 128 experts, and the licence is Apache 2.0.

**Mistral Large 4** followed in October with just over a trillion parameters, 55<!--n:A('mistral-large-4')=55--> billion at work, and some changes of its own to the borrowed frame:

- Neighbouring layers share one scout’s list of what to read.
- Every fourth layer has no positions.
- From layer 39 on, several layers share the same notes.
- Comparison scores have a soft ceiling, so no single one can run away.

<div class="lab" data-lab="swap" data-a="deepseek-v3.2" data-b="mistral-large-4"></div>

On 17 December 2026 the company put up previews of **Mistral 5**: Nano, with 95 billion parameters and 7 at work, and Flash, with 422 and 24. These are the maker’s figures. The two are too new to have been weighed here, and their licence is not the plain Apache one.
