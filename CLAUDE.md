# CLAUDE.md: Models guide

Instructions for any assistant (or person) editing this repository.

## Standing rules from the owner

1. **The last page is always the references page.** `sources.md` stays the final entry of `_data/nav.yml`. It is
   generated from `_data/sources.yml`; add a source there and its id to the `src` list of the page that uses it.
2. **The appearance selector is a paint-palette icon, icon only.** Never a label, never "Aa".
3. **Content comes first.** Every chapter has at least one figure or live lab that explains something, a
   "Check yourself", a summary for a ten-year-old with something to try, and its sources.
4. **Nothing appears out of nowhere.** The Big Picture comes first. New terms go in `_data/glossary.yml`.
5. **Numbers are honest.** Sizes are weighed by `tools/weigh.py`, never copied from a model's name. Active and total
   parameters are both given. No rankings and no benchmark scores: that is the evals guide's job. A maker's figures
   about its own model are called claims.
6. **Plain words.** Short sentences, no hype, no emoji, no small capital labels over headings.

## Build and check

```bash
bundle exec jekyll build --baseurl /models       # LC_ALL=C.UTF-8
node tools/test_core.js                          # arithmetic, shelf data, and the numbers quoted in chapters
python3 tools/check_site.py                      # structure, ids, links, sources-last, palette icon
node tools/shoot.js http://localhost:4000/models # render every page at two widths (Playwright)
python3 tools/weigh.py -v                        # re-weigh every kit (needs torch and transformers, no weights)
```

A number in a chapter that comes from the shelf is followed by a hidden check, `<!--n:expression=value-->`, which
`test_core.js` evaluates. Helpers: `B(id)` total and `A(id)` active in billions, `pct(id, part)`, `notes(id, tokens)`
in GB, `per(id)` bytes per token, `k[id]` the whole record. Add one whenever you quote such a number.

## Adding a kit

1. Add its configuration to `tools/weigh.py` and run it. It writes `_data/kits.json` and stops if the count is more
   than 5% away from the maker's figure.
2. Add a record to `_data/shelf.json` (the hand-checked facts: date, licence, notes layout, positions, spine, a
   one-line note) with the sizes copied from `kits.json`. `test_core.js` compares the two.
3. The Parts Chart, sprues, family figures and labs pick it up. Mention it in its family's chapter.

## Layout

- Pages are Markdown with front matter: `title, dek, hero, quiz, ten, try, src`. The layout adds everything else.
- `assets/js/core.js` pure functions and `C.parts`, the parts list; `figs.js` `V.sprue`, figures (`V.fig`) and labs
  (`V.lab`); `bigpic.js` the Big Picture; `partschart.js` the Parts Chart and the home-page shelf.
- `assets/js/viz.js`, `kit.js`, `assets/css/kit.css` are shared with sibling guides; `site.css` is this guide's identity:
  the instruction sheet of a plastic model kit, Sofia Sans and Literata. `warmth.js` is shared byte for byte.
- File names are URLs. Keep the old numbered names even where the chapter number differs.

## Footer bar and search tags

- `assets/js/footbar.js` adds Star, Bookmark, Share, Cite and the visitor count after the feedback link. The file is the same
  in every guide: change it everywhere at once.
- `_includes/seo.html` writes the canonical address, preview card and citation tags. The preview picture is
  `assets/social.png` (1200 × 630, a screenshot of the home page): retake it after a redesign.
