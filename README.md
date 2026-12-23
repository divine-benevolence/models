---
title: Home
permalink: /
scripts: [/assets/js/partschart.js]
---
<section class="lid">
<div class="lid-t">
<h1>Some assembly required</h1>
<i aria-hidden="true"></i>
<div class="lid-r"><p>Fifty-eight open models, taken apart and weighed. See which parts Llama, Qwen, Gemma, DeepSeek and the others are made of, what each part is for, and who borrowed it from whom.</p>
<div class="go2"><a href="{{ '/big_picture.html' | relative_url }}">Build one, step by step</a><a class="q" href="{{ '/parts_chart.html' | relative_url }}">Open the Parts Chart</a></div></div>
</div>
<div class="shelfrow" id="shelfrow" data-href="{{ '/parts_chart.html' | relative_url }}"></div>
</section>
<div class="idx">
{% for p in site.data.nav %}{% if p.line > 0 %}<section class="l-{{ p.line }}"><h2>{{ p.part }}</h2>
{% for it in p.pages %}{% assign u = it.url | append: ".html" %}{% assign pg = site.pages | where: "url", u | first %}<a href="{{ it.url | relative_url }}"><b>{{ it.n }}</b><span>{{ it.title }}</span><em>{{ pg.dek | split: ". " | first | remove: "." }}</em></a>
{% endfor %}</section>{% endif %}{% endfor %}
</div>
<div class="prose" markdown="1">

## Where to begin

**New to all this.** Take [the Big Picture](big_picture.md). It builds one model on screen and changes a part at each step. Then read chapters 1 to 4.

**You know transformers and have been away for a year.** Read [DeepSeek](03_DeepSeek.md) and [Qwen](01_Qwen.md), then set the Parts Chart to “by date” and look at the right-hand edge.

**You have to pick a model.** [Small kits](06_small_kits.md) has a lab that tells you what fits in your memory. The data sheets on the Parts Chart give sizes, licences and reading lengths.

## What is on the shelf

A kit is here when its architecture is public, so that a script can build it without its trained numbers and count the parameters. That leaves out Claude, GPT-5 and Gemini, whose makers do not publish their designs.

This guide says how models are built. It does not rank them. For scores, see the [evals guide](https://divine-benevolence.github.io/evals/).

</div>
