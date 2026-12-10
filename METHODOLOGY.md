# Methodology

## What this is

An open-source mapping of the Wright-Patterson AFB / Dayton defense-intelligence ecosystem — institutions, contractors, money flows, contract vehicles and the network layer between them — built with ICD-203-style evidence discipline. Compiled July 2026; data refreshed December 2026 (`data/meta.json` carries the exact dates).

## Evidence grading

Every organization card (`data/sites.json → dossier.grade`), radar card and ledger row carries one grade:

| Grade | Meaning |
| --- | --- |
| **[D] Documented** | Stated in a primary source (official fact sheet, contract announcement, government database, filing) or a credible press account. The source is linked on the card. |
| **[I] Analytic inference** | A reasoned conclusion drawn from documented facts, not a direct citation. Labelled as inference wherever it appears. |
| **[V] Verify** | Reported but not independently confirmed. Each [V], whether a whole card or a single row, has an entry in the Watchlist (`data/watchlist.json`) with the query that would settle it. |

A grade moves to [D] only when the confirming source is recorded in the Watchlist finding and the card's `sources`.

## Sources

Every card, radar card, ledger row and headline figure lists its sources as `{ title, publisher, url, published, accessed }`. `accessed` is the date the page was opened and checked against the card, not the date the card was written. A source that could not be re-opened on a later check keeps its original `accessed` date and says so in a `note`. The validator rejects a source with no https link, no `accessed` date, or a date in the future.

Primary sources come first: official fact sheets, DoD contract announcements, USASpending award records, SEC filings and the organizations' own sites. Trade press is used where no primary is available. Job postings, Wikipedia and aggregator listings are not used as the basis for a [D] grade; a claim that rests only on them is graded [V]. Where an aggregator mirror was the only readable copy of a government notice (SAM.gov often does not load for automated readers), the source is marked `note: aggregator`.

## Scope

An organization is mapped when public records show both:

1. a presence in the corridor: an office, or DoD contracts performed in Greene or Montgomery County, OH; and
2. research, engineering, analysis, intelligence, IT or acquisition-support work for the corridor's defense institutions.

Construction, parts and equipment supply, and facility operations are out of scope. Applied in December 2026 to the 20 largest DoD contract recipients in the two counties (October 2023 to December 2026), the rule includes 17 and leaves out Messer Construction (construction), Integrated Procurement Technologies (parts repair and supply) and GE Aviation Systems (equipment manufacture).

The Beavercreek/Fairborn pillar stands for the contractor base as a group. Its anchor is Riverside Research's verified address. Each card gives the firm's published address, or says that none is published.

## Zero-fabrication rule

No organization, contract or program on the map is invented. Where a detail is properly non-public (for example, classified NASIC mission specifics), the card says so rather than speculating. When a published claim turns out to be wrong, the correction is made in the data, recorded in the Watchlist finding that caught it (marked `correction: true`, which the page counts), and listed in bold in [CHANGELOG.md](CHANGELOG.md); it is not quietly deleted. A figure that no current source supports is removed rather than kept unsourced, and the removal is listed in the Watchlist.

## Scope and OPSEC

Publicly released information only: official fact sheets, press releases, contract announcements, government databases and organization websites.

Deliberately excluded: personnel names, building-level operational detail, unit manning beyond published figures, and mission specifics past the public organizational structure. Aggregating open sources can itself create sensitivity; these exclusions are a choice, not an oversight.

## Components

Air National Guard (ANG) and Air Force Reserve (AFRC) units render as dashed pillars and rings. They are part-time components, distinct from full-time institutions, with different chains of command.

## Geometry

- **Sites** — coordinates verified by live place lookup, July 2026.
- **Reference cities** — city halls / municipal centers, verified by place lookup, October 2026.
- **Projection** — equirectangular, with longitude scaled by cos(39.6°), so one map unit is the same distance east–west and north–south (`data/geography.json → projection`). Relative positions are true: Wright-Patterson and the Beavercreek ring really are about two road-miles apart, and the map does not spread them for legibility.
- **Terrain** — stylized; it carries no elevation data.
- **Interstates** — illustrative smooth routings drawn through verified city points, not traced highway geometry.
- **Brass arcs** — relationship links between sites, not roads.

## Money

The Money section shows three headline figures, each with its own source and year; they measure different things and are not added together. It then draws DoD contract obligations with place of performance in Greene or Montgomery County to scale, by awarding component and by recipient (`data/money.json`). The page refreshes those bars from the public USASpending API when it can, and otherwise shows the dated snapshot, labelled as such. Recipient totals in the chart are grouped by name across the top 100 recipient records; the "Local record" rows on cards total all of a firm's recipient records, so the two can differ slightly.

Obligations are dollars committed on contract actions, net of de-obligations. Place of performance shows where work is recorded as done, not where a firm has offices. DoD award data reaches USASpending about 90 days late, and classified actions appear in no public source. An IDIQ ceiling is not money; only orders are.

## Live data

The Money bars and the Contracts section's live pull query the public USASpending API from the visitor's browser, for DoD contracts performed in Greene or Montgomery County from 1 October 2023 to the visitor's date (`data/contracts.json → usaspending_filters`, where `end_date: "today"` rolls forward on its own). Those results are shown as returned and are not graded or stored. If the API is unreachable, the curated snapshot stands.

## Known gaps

- Classified contract actions are invisible to every public source used here.
- DoD award data lags about 90 days on USASpending.
- For three of the four awardees of NASIC's ASTRA contract, almost none of their DoD work is recorded as performed locally; public data cannot say why (Contracts → visibility panel).
- Peraton's Dayton footprint remains [V] (`vq-primes`).
- Three card details could not be re-confirmed in December 2026 and are marked [V] (`vq-recheck`).
- The AFRL April 2026 redesign does not say where each new organization sits (`vq-afrl`).
- OTA consortium rosters for AFRL and AFLCMC work are not published centrally (`vq-ota`).

## Schema

Each file in `data/` starts with a `"$comment"` describing its fields. `scripts/validate-data.mjs` is the executable version of the schema: required fields, allowed values (types, grades, statuses), linked and dated sources, a Watchlist link for every [V] (card, row, radar card or ledger row), coordinates on the terrain, money totals that add up, and referential integrity between files (Watchlist targets, network nodes and edges, recipient tags, interstate waypoints, presets, the story camera). It also checks part of the text typed into `index.html`: the organization and correction counts, and the refresh months when written as three-letter abbreviations ("Dec 2026"). It does not check the city or per-site counts, full month names, the headline dollar figures or the story sentences; [UPDATING.md](UPDATING.md) lists what to update by hand. It runs before every build, locally and in CI, and nothing is published unless it passes.
