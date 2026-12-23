---
title: The Parts Chart
dek: Fifty-eight kits as fifty-eight runners. Each hanging piece is a design choice. Read across to see an idea spread, and down to see what one kit is made of.
wide: true
bodyclass: no-terms
scripts: [/assets/js/partschart.js]
src: [transformers, gallery]
---
<div class="pc wide" id="pc"></div>

## How to read it

Order the kits by date and look at the rows. **Shared notes** begins in 2023 and soon fills in. **Experts** is rare until 2024 and common after. **A running summary** was a research idea until late 2025, with Mamba-2 as its only sample here. Those three rows are most of the history.

Then look at what is missing. Learned position tables nearly vanish after GPT-2. The two-plate thinking layer is gone from language kits after Phi-2. No kit has every part, because parts compete: a layer cannot both reread everything and keep only a summary.

## Where the numbers come from

Sizes are weighed, not copied. A script in the repository builds every architecture with the transformers library on PyTorch’s “meta” device, which creates the shapes and no numbers, and counts what it made. If the count is more than 5% away from the figure its maker states, the script stops.

The weighed box can differ a little from the published name. Some kits are weighed without their eyes and ears, extra layers used only for guessing ahead are left out, and marketing rounds up. Notes assume two bytes per number. DeepSeek-V4 and Step-3.7 have no notes figure here, because their layouts do not reduce to one simple formula.
