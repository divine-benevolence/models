---
title: Beyond the transformer
dek: What if a model did not reread its notes at every word? Older ideas are back, and most new kits are now mixtures.
hero: state
quiz:
  - { q: "What does Mamba keep in memory after a million tokens?", a: "As much as after ten: one state of fixed size for each layer. A transformer’s notes would have grown a hundred-thousandfold." }
  - { q: "Why are recurrent networks from the 1990s and Mamba not the same thing?", a: "Both carry a state from word to word. The new ones are built so that training can process a whole text in parallel, which the old ones could not, and they learn what to forget for each word." }
  - { q: "A diffusion kit fills in 256 tokens in 20 passes. Is it always 12 times faster than one that writes one by one?", a: "No. Each pass processes the whole block, so it does more arithmetic. It gains when a single user waits and the chip is idle anyway. With many users at once, the advantage shrinks or disappears." }
ten: |
  There are two ways to follow a long film. You can record everything and rewind whenever you need something. Or you can keep the story in your head and update it as you watch.

  The first never forgets, but the recording gets longer and longer. The second is quick and light, but you will forget what colour the car was. New models do both: mostly from memory, with a little rewinding.
try: "Watch a short film with someone. One of you may take notes, the other may not. Afterwards ask each other ten questions: five about the story and five about small details. Who won which?"
src: [mamba, mamba2, rwkv, gdn, kimi-linear, jamba, nemotronh, falconh1, m2why, lfm3, llada, diffgemma, hrm, transformers]
---
Attention rereads all of its notes for every token. For short texts that is fine. For a million tokens, or on a phone, it is a burden. The alternative is a memory of fixed size.

## One card, rewritten

A **state-space model** such as **Mamba** keeps one block of numbers per layer. Each token fades the old content a little and adds something new. How much fades and what is added depend on the token.

<div class="lab" data-lab="fade"></div>

Mamba-2 7B on our shelf has no attention at all, and 96%<!--n:pct('mamba2-7b','state')=96--> of its weight is in these layers. **RWKV** gets to a similar place from the other side: a recurrent network, redesigned so that it can be trained like a transformer.

**Linear attention** is a close relative. If you drop one step from the attention formula, the softmax, you can add up keys and values as you go and never look back. Early versions remembered badly, because everything was piled on one heap. **DeltaNet** corrects the heap: before it writes, it removes what was stored under the same key. **Gated DeltaNet**, in Qwen’s kits, can also fade. **Kimi Delta Attention** fades each channel at its own pace.

## Mixtures won, for now

Pure versions lag behind when something must be recalled exactly. So builders mix:

| Kit | Keeps a summary | Looks back |
|---|---|---|
| Jamba | 7 layers | 1 |
| Qwen3-Next, 3.5, 4 | 3 | 1 |
| Kimi Linear, K3 | 3 | 1 |
| GLM-5.3 Flash | 3 | 1 |
| Falcon-H1 | both in each layer | both in each layer |

NVIDIA’s Nemotron-H and AI2’s OLMo Hybrid are mixtures too. MiniMax went the other way, as [chapter 11](rest_of_the_shelf.md) tells, and Llama, DeepSeek and Mistral have not joined. This is an open question, with good engineers on both sides.

## Writing in any order

All kits so far write from left to right. A **diffusion** kit starts with a block of blanks and fills in what it is surest of first. In each pass it sees the whole block, before and after each gap.

<div class="lab" data-lab="canvas"></div>

LLaDA showed in 2025 that this works at the size of a normal kit. Google’s **DiffusionGemma** works on blocks: it cleans up one, fixes it, and moves to the next. It can be much quicker for a single user. For busy servers it is less attractive, since every pass redoes the whole block.

## Thinking in loops

One more idea keeps returning: use the same few layers again and again until the answer settles. **HRM-Text** has two such loops, a slow one that plans and a fast one that works out details. Depth then no longer costs parameters, only time. These kits are small and experimental. They are here because the frame of 2017 will not last for ever, and its successor may already be on somebody’s bench.
