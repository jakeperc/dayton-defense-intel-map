# Updating the atlas

Almost every update is an edit to a JSON file in `data/`, followed by `npm run validate`. The page, the counts, the map labels and the published downloads all follow the data, so there is nothing to rebuild by hand.

- [The loop](#the-loop)
- [Recipes](#recipes)
- [Prose that is typed, not computed](#prose-that-is-typed-not-computed)
- [Publishing with Git](#publishing-with-git)
- [First-time setup](#first-time-setup)

## The loop

```bash
npm run dev        # leave running; the page reloads on every save
# … edit data/*.json …
npm run validate   # fix anything it lists
npm run check      # full build + check, the same thing CI runs
```

Then record the change in `CHANGELOG.md` (one dated line; corrections in **bold**), bump `data_refreshed` in `data/meta.json` if the content changed, and commit (see [Publishing with Git](#publishing-with-git)).

**JSON tips.** Strings use double quotes. No trailing comma after the last item in a list or object. Text fields may contain `<b>…</b>`. Every file has a `"$comment"` at the top explaining its fields. If `npm run validate` says a file "could not be read as JSON", the message includes the line and column.

## Recipes

### Change an organization's evidence card

`data/sites.json` → find the organization by `id` → edit `dossier.rows` (each row is `{ "label": …, "text": … }`), `dossier.sources` and `dossier.grade`:

| grade | meaning |
| --- | --- |
| `D` | Documented in a primary source or credible press account, cited in `sources`. |
| `I` | Analytic inference: a reasoned conclusion, not a direct citation. |
| `V` | Reported but not independently confirmed. Must have a Watchlist item (`"verify": "vq-…"`); so must any card with a single `[V]` row. |

Every card's `sources` is a list:

```json
{ "title": "Page title", "publisher": "Who published it", "url": "https://…", "published": "2026-03-13", "accessed": "2026-12-02" }
```

`accessed` is the day you opened the page and checked it against the card. `published` is optional. Add `"note": "…"` when something about the source needs saying (an aggregator mirror, or a page that no longer loads). Never paste a link you have not opened.

### Add an organization

1. Check it against the scope rule in [METHODOLOGY.md](METHODOLOGY.md#scope).
2. In `data/sites.json`, add an object to the right site's `members` list, with a unique `id` (lower case, no spaces), `name`, `sub` (the small caps line), `type` (`anchor`, `intel`, `eng`, `guard`, `reserve` or `network`) and a `dossier` with linked `sources`.
3. Optional: to show it in the relationship graph, add `"<id>": [x, y]` to `positions` in `data/network.json` (the graph is 900 × 700) and any `edges`. Every edge must be documented on one of its two cards. If the firm appears in the Money chart, add a `recipient_map` entry in `data/money.json`.
4. `npm run validate`. Counts on the page, the pillar for the site and the "N ORGS" labels update by themselves (update the typed fallback in the atlas header's organization count; the validator will tell you).

### Add a site (a new place on the map)

Add an object to `sites` in `data/sites.json` with `id`, `label` (as shown on the map, upper case), `lat`, `lon` (verified, decimal degrees) and `members`. The validator rejects coordinates that fall off the terrain. Optionally add a camera preset to `presets` in `data/geography.json` using the same `id`, and a fly-to distance in `SITE_DIST` at the top of `src/modules/atlas.js`.

### Resolve a Watchlist item

In `data/watchlist.json`: set `status` to `verified` (or `partial`), write the `finding` (what the source says, with dates; if it overturns something on the page, say so plainly), then fix the affected content in `sites.json`. Set `dossier.grade` on each organization in `targets` to `D` if the finding documents it. (The "Mark verified" button on the page only changes that visitor's session.) If the finding corrects something the map had published, set `"correction": true` on the item (the page counts these) and add a **bold** CHANGELOG line.

### Refresh the contract data

`data/contracts.json`:

- `checked`: the date you last verified the radar statuses. It drives the radar caption, and the validator checks the typed fallback against it.
- `radar`: each card's `status` is `compete`, `active`, `recurring` or `track`; any `[V]` in the card needs `"verify"`.
- `ledger`: awards, each with `sources`.
- `visibility` and `crypto`: the two panels; amounts are obligations as returned by USASpending on `as_of`.
- `offices`: buying offices and public records; links must be `https://`.

`usaspending_filters.time_period[0].end_date` is `"today"`, so the live pull rolls forward by itself.

### Refresh the money snapshot

`data/money.json → obligations` is a dated USASpending snapshot used when the live pull fails. Re-run the same queries (DoD contracts A–D, place of performance Greene 39057 or Montgomery 39113 County, OH, by awarding sub-agency and by recipient), update `as_of`, `end`, `total` (the sum of `by_agency`; the validator checks it) and `top_recipients`, and check each new name against `recipient_map`.

### Cities, interstates and camera presets

`data/geography.json`. Cities need verified `lat`/`lon` and `tier` (1 = always labelled, 2 = labelled when zoomed in). Interstates are drawn as smooth curves through the cities named in `via`; `label_segment` picks which stretch carries the shield. Presets are the chips above the map: `region`, `dayton` or any site id.

### The scroll story

The story text lives in `index.html` (the `.beat` blocks). The camera position for each beat is `STORY_BEATS` at the top of `src/modules/atlas.js`, one entry per beat in the same order. The validator fails the build if the two counts differ.

## Prose that is typed, not computed

Counts that come straight from the data are filled in automatically (`data-count="…"` in `index.html`: total organizations, cities, corrections, and the Beavercreek ring's firm count). The validator checks the typed fallbacks for organizations and corrections only. The city count and the site counts (such as the Beavercreek ring's) are not checked, so update those by hand. Everything else in the story and section intros is ordinary text and has to be updated by hand when the facts move. Search `index.html` for these when refreshing:

- headline figures: `$8.08B`, `38,000`, `$4.8B`, `$562M`, `$866M`, `$20K`, `$850M`;
- dates: "Compiled Jul 2026; data refreshed Dec 2026" (Method), "Content as of Dec 2026" (footer), "STATUS AS OF" (radar) and the Method card's changelog list (the validator checks the first three, but only when the month is written as three letters, as in "Dec 2026");
- the Method card's **Scope** and **Known gaps** lists;
- the footer's **Key sources** list.

## Publishing with Git

Git keeps the history of every change; GitHub holds the shared copy and publishes the site. The everyday cycle, run from the `dayton-defense-intel-map` folder:

```bash
git pull                           # 1. get any changes made elsewhere (e.g. on github.com)
# … edit, npm run validate …
git status                         # 2. see which files changed
git add data/sites.json CHANGELOG.md     # 3. stage the files to include (or `git add .` for all)
git commit -m "Refresh NASIC card with Oct 2026 budget figure"   # 4. save a snapshot locally
git push                           # 5. send it to GitHub
```

The push to `main` starts the **pages** workflow (watch it under the repo's **Actions** tab). If the data validates and the build checks out, the live site updates a minute or two later. If it fails, the site stays as it was and the Actions log names the problem; fix it, commit, push again.

Useful when something looks off:

```bash
git diff                     # what changed, before you commit
git log --oneline -10        # recent commits
git restore data/sites.json  # throw away uncommitted edits to one file
```

To try a larger change without touching the live site, work on a branch: `git switch -c new-sites`, commit and `git push -u origin new-sites`, then open a pull request on GitHub. CI checks it; merging it into `main` publishes it.

## First-time setup

1. **Create the repository.** On github.com: **New repository** → name `dayton-defense-intel-map` → Public → leave "Add a README", ".gitignore" and "license" **unticked** (they are already here) → **Create repository**.
2. **Push this folder.** In a terminal opened in the `dayton-defense-intel-map` folder:

   ```bash
   npm install                  # creates node_modules/ (ignored by git) and checks the lockfile
   npm run check                # make sure it builds before the first push
   git init
   git add .
   git commit -m "Dayton Defense & Intel Map: initial public release"
   git branch -M main
   git remote add origin https://github.com/jakeperc/dayton-defense-intel-map.git
   git push -u origin main
   ```

3. **Turn on Pages.** Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**. Then **Actions → pages → Run workflow** (or push any commit). The site appears at `https://jakeperc.github.io/dayton-defense-intel-map/`.
4. **Link it from jakepercy.com.** If the portfolio is a GitHub Pages site with a custom domain, project sites inherit it, and the atlas is also served at `https://jakepercy.com/dayton-defense-intel-map/`. In that case set `site_url` in `data/meta.json` to that address so the page's canonical link and dataset metadata point there.
