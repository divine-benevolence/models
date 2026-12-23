---
title: What is in the box
dek: A model is a list of sizes and a very large pile of numbers. Learn to read the first, and you can predict the second.
hero: box
quiz:
  - { q: "A kit has 40 billion parameters. How much memory do its weights need at 4 bits each?", a: "20 GB. Four bits are half a byte, so halve the number of parameters. Notes and working space come on top." }
  - { q: "Which part of an ordinary dense kit is heaviest?", a: "The feed-forward layers. In LLaMA 7B they are 64% of the weight, against 32% for attention." }
  - { q: "You double the width of a kit and leave everything else alone. What happens to its size?", a: "It becomes nearly four times as large. The big parts are square sheets of numbers, width by width, so both sides grow. The word tables only double." }
ten: |
  When you buy a model aeroplane, the box has a frame full of plastic parts and a sheet that says what goes where. An AI model is the same. The sheet is one short page. The parts are billions of numbers.

  You cannot read the numbers. Nobody can. But the sheet is easy, and it tells you how big everything is and how it fits together.
try: "Find a set of building bricks with its instructions. Count the bricks of each kind on the parts page. Which kind is there most of? That is what this chapter does with AI models."
src: [transformers, gallery, llama1, llama3, swiglu, press, ffn-kv]
---
Every open model comes as two things. One is a small text file, usually called `config.json`. The other is the **weights**: gigabytes of numbers that training has set. The config is the instruction sheet. Read it, and you know nearly everything about how the model is built.

Throughout this guide, a kit is drawn like the frame above. **A** is attention: small squares are heads, and the darker pieces under them are the notes they keep. **B** is the thinking part, here 288 experts with eight at work in red. **C** is one bar for each layer, coloured by how far that layer looks.

## Reading the sheet

Here are the lines that matter from Llama 3 8B:

```json
{
  "num_hidden_layers": 32,
  "hidden_size": 4096,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "intermediate_size": 14336,
  "vocab_size": 128256
}
```

In words: 32 identical layers. Every word piece travels as a list of 4,096 numbers, the **width**. In each layer 32 heads look back at earlier words, and they share 8 sets of notes. The thinking part widens the list to 14,336 numbers and narrows it again. The model knows 128,256 word pieces, or **tokens**.

That is enough to work out its size: 8.03<!--n:B('llama3-8b')=8.03--> billion parameters. Try it.

<div class="lab" data-lab="own"></div>

## Three heavy parts

Almost all of the weight sits in three places.

**Attention** needs four sheets per layer: one each to make queries, keys and values, and one to put the answer back together.

**The feed-forward layer**, or thinking part, has two sheets in older kits and three in newer ones. The third is a gate, which decides how much of each number passes. The version everybody uses is called **SwiGLU**. This is the heaviest part of a dense kit. Experiments suggest that it stores much of what a model knows about the world.

**The word tables** turn tokens into lists at the start and lists into tokens at the end. Small kits often use one table for both, because two would eat a large share of the weight.

<div class="lab" data-lab="scales"></div>

Look at LLaMA 7B first, then at DeepSeek-V3. In the first, thinking layers are 64%<!--n:pct('llama-7b','ffn')=64--> of the weight. In the second, experts are 97%<!--n:pct('deepseek-v3','experts')=97-->. Attention has almost vanished from the bill.

## Size is two numbers now

For a dense kit, “8B” says it all: 8 billion parameters, and every token uses all of them.

For a kit with experts you need two. DeepSeek-V3 has 671<!--n:B('deepseek-v3')=671--> billion parameters and uses 38<!--n:A('deepseek-v3')=38--> billion on each token. The first number decides how much memory you must buy. The second decides how fast it answers. Names such as `35B-A3B` give both, with A for active.

## What the sheet does not say

The config cannot tell you how good the model is. Phi-4 and an older kit may have the same layout and behave quite differently, because the data and the training were different. Those are described in papers, if at all. Two kits with the same sheet are the same machine with different experience.

It can also mislead. The longest text a file allows is not always the longest its maker recommends. And some lines are leftovers that the code ignores.

<div class="callout tip" markdown="1">
**Weigh it yourself.** With PyTorch’s “meta” device you can build a model of any size in seconds without downloading its weights: it has shapes and no numbers. Every size in this guide was counted that way, by `tools/weigh.py` in the [repository]({{ site.repo }}).
</div>
