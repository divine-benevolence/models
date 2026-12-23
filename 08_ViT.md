---
title: Vision transformers
dek: Cut a picture into tiles, pretend that they are words, and use the kit you already have. It should not work as well as it does.
hero: patches
quiz:
  - { q: "How many tiles does ViT-B/16 make from a picture of 224 by 224 pixels?", a: "196. Fourteen tiles of 16 pixels fit along each side. With the extra summary slot, the kit reads 197 items." }
  - { q: "Why did the first vision transformers need so much data?", a: "Older networks for pictures have two facts built in: neighbouring pixels belong together, and a cat is a cat wherever it stands. A transformer has to learn both from examples." }
  - { q: "Masked autoencoders hide 75% of a picture. BERT, a language kit trained the same way, hid 15% of a text. Why the difference?", a: "Pictures repeat themselves. If you can see the tiles around a gap, filling it is easy. You have to hide a lot before the kit must understand what is there." }
ten: |
  Cut a photo into squares, like a puzzle. Number the pieces and lay them in a line. A computer that is good at reading sentences can now read the photo, piece by piece, as if it were a sentence.

  How does it learn what it sees? One way: hide most of the pieces and let it guess what is missing. If you can guess the missing half of a cat, you must know what a cat looks like.
try: "Cut up a magazine picture into 25 squares. Turn over 18 of them. Can someone tell what it is? Turn over one more each time, until they can."
src: [vit, deit, mae, dinov2, dinov3, vit22, siglip2, vjepa, transformers]
---
Networks for pictures used to be built around a small window that slides over the image. In October 2020 a Google team left that out. **ViT** cuts a picture into tiles, turns each into a list of numbers, adds its position, and hands the line to an ordinary transformer. The title of the paper said it: an image is worth 16×16 words.

ViT-B/16 has 86<!--n:k['vit-b16'].total/1e6=86--> million parameters. It can look at any other tile from the first layer on, where a sliding window sees only a few pixels.

## The size of a tile

<div class="lab" data-lab="cut"></div>

This is the trade-off in every kit with eyes. Small tiles can read the small print, and cost four times as much each time you halve them.

## Learning without labels

The first ViT learned from 300 million labelled pictures, which only Google had. **DeiT** showed two months later that the public set of 1.3 million can be enough, with a strong teacher and a lot of trickery. Then came methods that need no labels.

**Masked autoencoders** (2021) hide most of the tiles and learn to fill them in.

<div class="lab" data-lab="hide"></div>

**DINO** (2021, 2023, 2025) uses two copies of the kit. Each sees a different crop of the same picture, and the student has to agree with the teacher, which is a slow average of the student. **DINOv2** learned from 142 million pictures. Its tile descriptions are so good that a simple layer on top can outline objects or judge depth.

**DINOv3** has nearly 7 billion parameters. At that size, training for longer improved the summary of a picture and spoiled the detail in the tiles. The cure is to hold the similarities *between* tiles close to those of an earlier, better moment. The authors call it Gram anchoring.

**SigLIP** and **SigLIP 2** learn from pictures with captions. For any pair they answer: do these two belong together? Kits of this kind are what most language models use for eyes.

**V-JEPA** learns from video and predicts what comes next. It does so in the space of descriptions, not of pixels, so it need not care how every leaf moves.

| Kit | Year | Learns from | Good at |
|---|---|---|---|
| ViT | 2020 | labels | naming what is in a picture |
| MAE | 2021 | filling gaps | a cheap start for other training |
| DINOv2, DINOv3 | 2023, 2025 | agreeing with itself | outlines, depth, matching |
| SigLIP 2 | 2025 | captions | connecting pictures and words |
| V-JEPA 2 | 2025 | video | what happens next |

## How big do eyes get?

Not very. Google trained one with 22 billion parameters in 2023, and DINOv3 has 7. Yet the eyes of most language kits have well under one billion. For seeing, more tiles usually help more than more parameters.
