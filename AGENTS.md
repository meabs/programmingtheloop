# Working on programmingtheloop.com

Astro + Starlight site for Garry Meaburn's controlled experiments on coding agents. The audience is engineers. The content is the product; the design should look like engineering documentation, not a marketing template.

## Before you start

- `git fetch origin main` and branch from `origin/main`. Other sessions publish to `main` in parallel (experiments, news, articles).
- A merged PR cannot take new commits. Restart the branch from `origin/main`.
- Node 22.18 or newer.

## Before you push

All of these must pass; CI runs the same:

```sh
npm run check:content   # frontmatter, finding ids, intervals, topics, pinned links, route baseline
npm run test:content    # fixture and unit tests
npm run build           # astro check (type errors fail) + build + search index
npm run check:links     # after the build: every internal href/src in dist/ must resolve
```

For any visual change, also load the built page at 390px and 1440px, light and dark, and confirm there is no horizontal scroll. `npm run preview` serves `dist/`.

## Content rules

- **Do not invent** results, numbers, quotes, experiments or sources. Every figure comes from a published report.
- **Findings are the single source of truth for numbers.** Define them once in the experiment's `findings:` frontmatter. Pages, cards, the home page guess and `/measured/` read from there. Never retype a finding's number elsewhere, and never hard-code one on a landing page (`check:content` flags it).
- **Intervals must be plottable.** `interval.low` and `interval.high` are plain numbers in one unit: `"+8.3 pts"`, `"−5.0 pts"`, `"1.38"` for a ratio (value written `"1.98×"`), or `"11%"`. `check:content` rejects anything else. Put the method and test in `interval.method`; if an adjusted test finds no difference, say "no measurable difference" there, and the page labels it that way even when the raw interval excludes zero.
- **Evidence links are pinned** to a commit SHA, never a branch (`.../blob/<sha>/...`).
- **Dates:** give a time when several posts can land the same day, e.g. `date: 2026-10-24T21:08:00+01:00`, so ordering is stable.
- **Titles:** a question, ending `(experiment ID)`. The page hides the suffix and shows the ID as a label; the suffix stays in the `<title>`, feeds and search.
- **Topics** are a fixed list in `src/data/topics.ts` (and mirrored in `scripts/check-content.mjs`). Tag an experiment with the topics it informs, not with "measurement" unless it has no other topic.
- **Voice:** first person, British English, limits next to the numbers. Say when a result is exploratory, unadjusted, or from one model.
- **The home page opens with a guess:** `Predict` (`src/components/home/Predict.astro`) asks one question at a time, the visitor drags a guess, then sees the measured result on the same scale. The questions are `PREDICTIONS` in `src/data/predictions.ts`, by finding id; value, interval, statement, limits and link come from the finding, and a wrong id or a finding with no plottable interval in points or per cent fails the build. The question, set-up and short answer are wording only: no numbers and no claim beyond the finding. Without JavaScript all questions show with their answers. It is chosen by hand; a new post does not change it.
- **Findings page and home selection:** `src/data/synthesis.ts` lists the three results to read first and the findings grouped by engineering problem. Numbers come from the finding records by id (a wrong id fails the build); only the questions and the short readings are wording, and readings must not add numbers or claims beyond the listed findings. When a new experiment changes an answer, update the group.
- **"What the experiments show" (max three, on `/findings/`):** a finding's optional `homeRank` (1 first) puts it there; any gaps are filled from the curated list in `src/data/synthesis.ts`, never from the newest findings. Counts shown on the home and findings pages (experiments, findings, topics) are calculated from content (`getSiteCounts`); don't type them.
- **Start page chips** (`START_ROUTES` in `src/site.ts`): a number is `{ finding: 'ID' }` (that finding's value) or `{ headlineCount: true }`, never typed text. Chips that are just words stay strings.
- **Articles:** `featured: true` lists an article first on `/articles/` and `/writing/` only (it does not change the home page). Use `/resources/` for the PDF; link internal pages with `→`, external with `↗`, downloads with `↓`. No placeholder tiles: a card with nothing to show has no image area.
- **Related reading:** articles and architecture posts take optional `topics` (ids from `src/data/topics.ts`). The post footer shows other pieces, experiments included, that share a topic, topped up with the newest other writing, plus older/newer links within the collection. Tag a post only with topics it genuinely informs.
- **Beginner route (`/new-to-this/`):** the list is `BEGINNER_TRACK` in `src/data/beginners.ts`: two or three posts in reading order, with titles and reading times read from the posts (a wrong id fails the build). Keep it short and quiet: it is not in the main nav or the guess panel, only the footer and a small line beside "How to read these results".
- **Home page layout:** the guess panel (the count of all published experiments, calculated from content, is its `h1`), Latest experiments (the three newest as question and answer rows, `LatestRows`, with links to the findings and all experiments), "How to read these results", Writing (the three newest articles and architecture notes as cards), the book and the iOS app side by side in one section (`BookAndApp`), "About and follow" (one section, `Follow`), then News last (three items, a digest link). Keep it short: don't add sections. Every section heading uses `h2.section-title`. Don't add another "Latest …" feed: put new kinds of content into Writing. There is no email signup.
- **"Two firms, one model" simulation:** the article (`src/content/articles/two-firms-one-model.md`), the interactive page (`public/two-firms/`) and the download (`two-firms-simulation.zip`) must agree. The page reads its defaults from `sim.js`, `tests/two-firms.test.mjs` recomputes the article's numbers and assumptions tables with `sim.js`, and checks the zip carries the same `sim.js` and `index.html`. If you change the model, bump its version, keep the original results reproducible, rebuild the zip, and update the article's numbers; the test will tell you which ones moved. Every coefficient is invented: say so, and don't present simulation outputs as observed results.
- **Video:** if a YouTube video explains an experiment or an article, set `video: { url, label }` in its frontmatter (use the plain `youtube.com/shorts/ID` or `watch?v=ID` URL, no tracking parameters) and it appears as a button in the page header. Never add a video that doesn't exist.
- **Next experiments** go in `src/data/next.ts`, only if a published page already proposes them. When one is run, it becomes an experiment page and leaves that list.
- Use `docs/templates/` to start a new article, experiment or guide, and `docs/news-posting.md` for news.

## Design rules

- Use the tokens in `src/styles/global.css` (`--ink`, `--ink-muted`, `--ink-faint`, `--accent`, `--surface`, …). No new hard-coded colours.
- Muted text must keep 4.5:1 contrast on the page and card surfaces in both themes. Don't use `--accent` as small text on tinted panels (about 4:1).
- Display type: letter-spacing no tighter than `-0.02em`.
- **One drawing for a result, everywhere:** a line, a bar for the 95% interval, a dot for the result and a tick at no change, as in the home page guess. `ResultPlot` is the small version; the lead finding on an experiment page is the large one (`FindingsTable`, axis from `leadAxis`).
- **Experiment pages are answer first:** title, description (the short answer), then the findings. The lead finding (`featured`, else the first with a plottable interval) is drawn large; every finding keeps its statement, result and limits visible, and its bullets, method, measure, sample and source open under "Detail and method". The full question, runs and agents follow the findings.
- Show results with `ResultPlot` and the findings block, not with large coloured figures. A result whose interval includes no change, or whose adjusted test found no difference, must look neutral.
- Experiment lists are rows, not cards (`ExperimentRow`): the question, the lead finding's statement word for word, and a small plot when it has a plottable interval; the whole row is the link. Use a chart image only for in-page figures, with real alt text. Don't add decorative chips, gradients or icons.
- **Labels above headings** (`.section-label`) are sentence case and only where they add something the heading does not (a kind, a date). Don't put a label above a page title that repeats it, and don't set new labels in small capitals.
- **One left edge:** on reading pages the text column starts where the page title starts (`.wrap.view-prose`); don't centre it.
- Brand mark: `src/components/BrandMark.astro`, an open ring with an orange dot, used by both headers. `public/favicon.svg` and `favicon.png` carry the same drawing; change them together. `--guess` orange means the visitor's guess, and is not for text.
- **The guess panel's colours** are the `--predict-*` tokens: a deep green band with one darker panel (`--predict-panel`) behind the scale, and only there. On the band, orange is the visitor's guess (and the button that reveals the answer) and turquoise (`--predict-accent`) is the measured result and links. Don't use that turquoise on the light pages: it is under 2:1 there, so `--accent` does the job. Don't link to the experiment before the guess; it gives the answer away.
- Keep the Starlight Guide visually consistent with the main site: change tokens, not one-off styles.

## Where things are

- Experiments: `src/content/experiments/*.md`; schema in `src/content.config.ts`.
- Results plot: `src/lib/results.ts`, `src/components/experiments/ResultPlot.astro`, `FindingsTable.astro`, `ExperimentRow.astro`.
- Home, `/experiments/`, `/measured/`, `/topics/`, `/findings/`, `/writing/`: `src/pages/`.
- Main nav is `NAV` in `src/site.ts`: Experiments, Architecture, Articles, Guide (straight to the book while it is the only guide), About, plus a labelled Search link rendered in `BaseLayout`. The header, the mobile menu, the Starlight header and the sidebar "Site" group all read it. Findings is not a nav item: it is the "Key findings" tab on `/experiments/` (`ExperimentTabs`), and its `match` prefixes highlight Experiments. The footer holds secondary links only (News, New to this?, Updates, Resources, Licence, iOS app, App privacy, GitHub, Discussions, RSS); don't repeat the primary nav there.
- Resources (`/resources/`) holds the PDF, licence and worked-example links. `/downloads/` and `/resources/ebook/` redirect there; the PDF file itself stays at `/downloads/Programming-the-Loop-1st-edition.pdf`. Link to `/resources/`, not `/downloads/`.
- Guide (Starlight) chrome: `src/components/starlight/Header.astro` and `MobileMenuToggle.astro` (same brand, main nav, Search button, theme button and "Menu" button as the site) and `src/styles/starlight.css` (tokens mapped to the site's). The theme is shared between the two via `ptl-theme` / `starlight-theme`; keep that in sync if you touch either toggle.
- Redirects and sitemap filter: `astro.config.mjs`. Don't add old redirect stubs to the sitemap.
- Route baseline: `docs/route-baseline.txt`; add new routes there.
- App privacy (`/app-privacy/`, `src/content/docs/app-privacy/index.mdx`): the privacy page for The Loop iOS app. The app and its App Store listing link to that exact address, so do not move it. If hosting, analytics or what the app sends changes, check the page still holds and update its date.
- App feed: `src/pages/content.json.ts` publishes every published post and current finding as `/content.json`, built from the same records as the pages. The iOS app reads it, so adding a field is fine, but renaming or removing one needs a new `FORMAT` number.

- **Cards:** writing cards (`WritingCard`): label and date, title, a two-line summary (full text in the tooltip), at most three topic tags, a link. No image area. Never put the long summary on a card. Experiments are listed as rows (see Design rules).
- **About** (`/about/`, `/about/methodology/`, `/about/references/`): main-site pages (`src/pages/about/`, layout `ProsePage`), with the text in `src/prose/about/*.mdx`. They are not part of the Guide.
