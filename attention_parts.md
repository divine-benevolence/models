---
title: Attention
dek: Every word may look back at every earlier word. That is what makes these models good, and what makes them expensive.
hero: sharing
quiz:
  - { q: "Why do models keep keys and values in memory?", a: "Because each new token looks at all earlier ones. Without the stored notes, every earlier token would have to be processed again for each new token." }
  - { q: "Grouped-query attention with 32 heads and 8 sets of notes: how much smaller is the cache?", a: "Four times smaller than with 32 sets. The queries are not stored, so sharing them saves nothing and they stay separate." }
  - { q: "A window of 4,096 tokens and sparse attention over the best 2,048 both cut the work. What can the second do that the first cannot?", a: "Reread something from far back. The window forgets by distance, the sparse layer by relevance. The price is that all notes must be kept, so the memory does not shrink." }
ten: |
  Think of a class where everyone has to add one word to a story. When it is your turn, you look at your notes on what the others said. The longer the story, the more notes there are, and the longer it takes to read them.

  You can share a notebook with your neighbours. You can write in shorthand. You can read only the last page. Or you can ask a friend which pages matter. AI models do all four.
try: "Read a page of a book to someone. Ask them to retell it once from memory, once with the last three lines in front of them, and once with five lines they chose themselves. Which worked best?"
src: [attention, mqa, gqa, dsv2, mistral7b, gemma3, dsv32, indexshare, dsv4, kimi-linear]
---
For each token, a head makes three short lists. The **query** says what the token is looking for. The **key** says what it has to offer. The **value** is what it hands over. A token compares its query with the keys of all earlier tokens and takes a blend of their values, mostly from the best matches.

Keys and values are kept, because later tokens will need them. This store is the **KV cache**. We call it the notes.

## Sharing notes

How large are the notes? One key and one value per head, per layer, per token. In LLaMA 7B that is 524,288<!--n:per('llama-7b')=524288--> bytes per token: half a megabyte for part of a word.

**Multi-query attention** (2019) kept many query heads and gave them a single set of keys and values. It saved a great deal and cost some quality. **Grouped-query attention** (2023) went for the middle: a few heads per set. Most kits now use between four and eight.

<div class="lab" data-lab="notes"></div>

## Folding notes

DeepSeek found a different way in 2024. In **multi-head latent attention**, a layer stores one short code per token, and each head unfolds its own keys and values from it. The code has 512 numbers, plus 64 for position. Sixteen shared sets would need 4,096.

Unfolding costs arithmetic each time. That is a good trade, because fetching numbers from memory is slower than multiplying them. DeepSeek reported that it also lost less quality than sharing.

## Who looks at whom

Smaller notes help the memory. The work is a separate problem. If every token looks at every earlier one, a text ten times as long takes a hundred times the comparisons.

<div class="lab" data-lab="reach"></div>

**Sliding windows** let most layers see only the last few thousand tokens. Mistral 7B used them everywhere. Gemma 3, gpt-oss and MiMo mix in a few layers that see all.

**Sparse attention** keeps all the notes and reads few of them. In DeepSeek-V3.2 a small indexer scores every earlier token, and attention reads the best 2,048. GLM-5.2 runs the indexer in one layer out of four and lets the next three reuse its list, because neighbouring layers choose nearly the same tokens.

**Linear attention** gives up looking back. Each layer keeps a summary of fixed size and updates it. It is the cheapest and the most forgetful, so nobody on this shelf builds a large language kit from it alone. [Chapter 15](beyond_the_transformer.md) explains how it works.

## What won?

No single design did. The kits of late 2026 combine them. Qwen4 uses running summaries in three layers of four and sparse attention in the rest. Mistral Large 4 folds its notes, reads them sparsely, and lets some layers borrow the notes of another.

<div class="callout note" markdown="1">
**The words in the config.** `num_key_value_heads` below `num_attention_heads` means shared notes. `q_lora_rank` and `kv_lora_rank` mean folded notes. `sliding_window` and `layer_types` tell you who looks how far.
</div>
