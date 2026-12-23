---
title: The frame
dek: The parts nobody advertises. They hold the kit together, tell it where words are, and stop the numbers from running away.
hero: spine
quiz:
  - { q: "Why does each layer add its result and not replace what was there?", a: "So that information, and the training signal on its way back, has a direct route through dozens of layers. A layer that has nothing useful to say can add almost nothing." }
  - { q: "Two words are 8 places apart, once near the start and once at place 50,000. What does a rotary head feel?", a: "The same thing in both cases. Only the difference between the two angles enters the comparison." }
  - { q: "What does QK-norm prevent?", a: "Very large comparison scores. If queries and keys grow during training, one score can swamp all the others and learning becomes unstable. Bringing both to a standard size first avoids that." }
ten: |
  A tower of blocks falls over if every block is a tiny bit crooked. A model has up to eighty layers, one on top of the other, and each one changes the numbers a tiny bit. So builders put in parts that keep everything straight.

  Another small part tells the model where each word is. “Dog bites man” and “man bites dog” have the same words. Only the places are different.
try: "Whisper a number to a friend. They add one, and whisper it to the next person. Go around ten people. Did the answer come out right? Now let everybody also see the first number on a card. That card is what the spine does."
src: [resnet, rope, nope, rmsnorm, qknorm, gemma2, gatedattn, hyper, mhc, sinkhorn, attnres, dsv4, qwen4]
---
Take away attention and the thinking layers, and very little weight is left. What remains decides whether the kit can be trained at all.

## The spine

Each token travels up the kit as one list of numbers. A layer reads the list, computes a change, and adds it. This **residual path** comes from image recognition in 2015. It was the one part of the transformer that nobody touched for years.

That changed in 2025 and 2026, in two ways.

**More lanes.** Hyper-connections give each token several parallel lists. Before every layer they are mixed by a small table of learned numbers, and mixed again after. This gives layers more ways to talk to each other. But if the mixing makes the signal even slightly larger each time, sixty layers make it explode.

<div class="lab" data-lab="lanes"></div>

DeepSeek’s **manifold-constrained** version allows only tables whose rows and columns each sum to one. DeepSeek-V4, GLM-5.3 Flash and Tencent’s Hy4 preview use it. Qwen4 mixes its lanes with learned gates.

**Looking back.** In a normal kit, layer 40 sees the sum of everything before it. With **attention residuals**, it can choose which earlier layers to read, just as attention chooses words. Kimi K3 and Inkling 2 have them.

## Positions

Attention by itself is blind to order. GPT-2 added a learned list for each place, 1 to 1,024. Place 1,025 did not exist.

**Rotary position embedding**, RoPE, turns queries and keys by an angle that grows with their place. When two are compared, only the difference between the angles counts.

<div class="lab" data-lab="clock"></div>

Nearly every kit since 2023 uses it. The exceptions are interesting. Llama 4, SmolLM3 and Mistral Large 4 leave positions out in every fourth layer, which seems to help with long texts. Kimi Linear has none anywhere: its running summaries read in order, so the order is already in them. And Inkling learns a value for each distance.

## Keeping numbers level

A **normalisation** brings a list back to a standard size before the next part works on it. GPT-2 used LayerNorm, which also shifts the average to zero. **RMSNorm** skips the shift, is a little faster and works as well.

Where to put it is still being argued about:

- **Before each part** is the standard, since GPT-2.
- **On both sides** is what Gemma has done since its second version, and Muse too.
- **On queries and keys**, called QK-norm, keeps comparison scores from growing. Qwen3, Gemma 3 and MiniMax-M2 use it.

The newest addition is a **gate on attention**. A head must hand over something even when no earlier word is useful, so models learn to dump their attention on the first token. A gate lets the head say “nothing this time”. Qwen3-Next introduced it to the kits here, and Muse, Step and GLM-5.3 Flash have it too.
