# Changelog

Dated record of changes to the atlas. Corrections to published content are in **bold**, with what was wrong, what replaced it, and the source. Each correction is also recorded in the Watchlist finding that caught it (`data/watchlist.json`).

## 2026-12-10

- The Money charts now say "LIVE · NOT GRADED" when the page has replaced the graded snapshot with a live USASpending pull, and a line beneath the total reconciles the two. Live data had shown under the snapshot's [D] grade. USASpending revised the snapshot window by −$221.6M between 2 and 10 Dec (Army −$134.6M); the affected cards are to be re-checked before regrading.

## 2026-12-02

Every card, radar card, ledger row and headline figure now links its sources with the date each was opened and checked (`vq-figures` lists what that pass changed). Tracked in issues #2 to #7.

- **Correction: Wright Brothers Institute.** The map presented WBI as running AFRL's Small Business Hub. WBI suspended operations in October 2025. Sources: WYSO, 27 Oct 2025; WHIO, 24 Oct 2025. (`vq-wbi`)
- **Correction: the "~$1B AFRL adversary system-of-systems analysis" radar item.** It is notice FA8750-26-S-7003 (REDACT), an Advanced Research Announcement from the AFRL Information Directorate in Rome, NY, worth about $999.9M across multiple awards. It is not a Wright-Patterson vehicle, so it is off the radar. Source: the SAM.gov notice, read through a public mirror. (`vq-adversary`)
- **Correction: AFRL structure.** The card listed the Aerospace Systems, Sensors and Materials & Manufacturing directorates at Wright-Patterson. AFRL announced a redesign into seven organizations on 27 Apr 2026. Source: afresearchlab.com. (`vq-afrl`, partial: per-element locations are not published)
- **Corrections: headline and card figures.** The $19.4B / 103,200-jobs figures are from a JobsOhio study of western Ohio (2021), not a Dayton Development Coalition study. "WPAFB ~$16B a year" was a 2019 figure for three installations combined and is no longer shown. AFRL's workforce is ~11,500 (fact sheet current as of Oct 2021), not 12,000+. Riverside Research has supported NASIC since 2009, not "20+ years". SNC's Dayton footprint is four hangars, ~400 employees and $100M invested (Sept 2026). Woolpert has 3,000+ employees. DaytonDefense's address is in Dayton, not Beavercreek. The DARPA–Inca SBIR shows both its Sep 2022 announcement and its Jan 2022 award-record start. (`vq-figures`)
- **Removed, no current source found:** NASIC's ~4,100 personnel and >$507M budget; the AFRL Information Directorate's 700+ figure; NASIC's Haynes Hall figures; a "2009 analysis" of local award share; Blue Ash ANGS "since 1953" and "~$20M a year". (`vq-figures`)
- Added NASIC's NOVASTAR S&TI analytic support IDIQ (Aug 2022, $4.797B ceiling, 119 orders and $562.4M obligated) to the radar, ledger and relationship graph, and replaced the $866M NASIC entry with its award record (ASTRA: four $5,000 orders so far). Source: USASpending award records FA8604-22-D-B005 to B009 and FA8604-26-D-B003, B005, B006, B009.
- Added a written scope rule (Method → Scope) and 12 organizations it admits: Radiance, MTSI, Epsilon C5I, Xandar, Applied Research Solutions, HII Mission Technologies, BlueHalo, COLSA, ARCTOS, Frontier Technology, Arcticom and Vertex (V2X). Prime cards now use one measure: DoD obligations performed in Greene or Montgomery County since Oct 2023. DaytonDefense moved to the downtown site.
- New panels in Contracts: where NASIC's two analysis contracts and their awardees' work appear in the public record, and every DoD digital-asset analytics award on record (none performed in the Dayton area).
- The Money section is drawn to scale from USASpending (obligations by component and by recipient), refreshes live, and replaces the hand-drawn diagram. Each headline figure carries its own source.
- Resolved `vq-udri` (ROCMOR terms from the award record) and `vq-parallax`; added `vq-amac` (AMAC's draft notice marked cancelled in Oct 2026, per a public mirror) and `vq-recheck` (three card details not re-confirmed). Every [V] on the page now has a Watchlist item, and the validator enforces it for cards, rows, radar cards and ledger rows.
- The live USASpending pull now runs from Oct 2023 to the visitor's date and filters on Greene and Montgomery counties.
- Page text that had drifted from the data is now computed or checked: the corrections count, the refresh pill, the radar date and the organization count.
- Fix: the 178th Wing node is visible in the relationship graph.

## 2026-11-10

- **Correction: DoD crypto-analytics awards.** The Watchlist said open-source search had found no DoD award to Chainalysis, TRM Labs or Elliptic. USASpending lists six, $7,677,380 obligated, all through Air Force contracting (offices FA7146 and FA4814, one funded by HQ USSOCOM J3), performed in Tampa, FL and New York, NY. None is in Dayton, so the atlas's conclusion stands: the region is not a documented crypto-analytics buyer. Added the six as one row in the award ledger and corrected NASIC's crypto note. Source: USASpending.gov award records, queried 2026-11-10. (`vq-crypto`, now verified)

- The IRS-CI Chainalysis row gets its contract and dates (205AE922C00021, Sep 2022 – Mar 2025), and the `vq-crypto` finding adds Inca Digital's two DoD SBIR awards (performed in Washington, DC). Source: USASpending.gov, queried 2026-11-10.
- Leidos, CACI and GDIT moved from [V] to [D]: USASpending shows contracts performed in Greene or Montgomery County, OH with activity since October 2023 (Leidos 7 awards, $49.9M total value; CACI 12, $159.9M, nearly all the DEAMS award; GDIT 3, $1.9M, older and thin). Peraton stays [V]: its only award there is a $10,877 VA order. The same pull documents HII Mission Technologies, Applied Research Solutions, MTSI, ARCTOS, Radiance and BAE Systems Space & Mission Systems, recorded on the Peraton card and in the Watchlist rather than added to the map. Source: USASpending.gov, queried 2026-11-10. (`vq-primes`, now partial)

- AFIT moved from [V] to [D] on its own admissions, tuition and School of Systems & Logistics pages (read 2026-11-10): the graduate school admits military (all branches), DoD civilians, DoD contractors, critical-infrastructure employees and sponsored international officers; unaffiliated applicants cannot be admitted. Guard and Reserve eligibility is not stated on those pages, so `vq-afit` is partial.

- Booz Allen: its 12 contract awards performed in the WPAFB counties are Air Force engineering, survivability and security work, and none mentions digital assets, so the corporate blockchain interest has no documented Dayton delivery. Source: USASpending.gov, queried 2026-11-10. (`vq-booz`, now verified)

## 1.0.0 — 2026-10-22

- First public release as a repository. Content is unchanged from the October 2026 edition and now lives in `data/*.json` (CC BY 4.0), published beside the page for download. The page is built with Vite from ES modules; three.js is loaded after first paint; fonts are self-hosted. Adds the data validator (`npm run validate`), a post-build check, CI, GitHub Pages deployment, a single-file offline build (`npm run build:single`), and schema.org Dataset metadata.
- Renamed from "The Corridor Atlas" to Dayton Defense & Intel Map, so the name says what the map covers. The repository and the site address use the new name.
- Fix: on high-density screens (phones, Retina displays) the 3D canvas was drawn at its pixel size instead of the window size, so only part of the scene was visible and labels and taps did not line up with the pillars. The canvas is now sized to the window.
- Counts typed in the page text (total organizations, reference cities, firms in the Beavercreek ring) are now filled from the data.

## 2026-10

- Contract data refreshed (AMAC reset timeline, $125M facility IDIQ). Rebuilt as a 3D atlas with a scroll-driven story.
- Added a verified reference layer: 18 cities (city halls / municipal centers, place lookup Oct 2026) and four illustrative interstate routings, a locator minimap with compass and position readout, and a full-screen explore mode with presets, layer toggles and keyboard controls.

## 2026-07

- Verification pass: five Watchlist claims worked against primary sources.
  - **Correction: Macaulay-Brown (MacB) lineage.** The atlas said MacB had been acquired by KBR. MacB was acquired by Alion Science and Technology (a Veritas Capital portfolio company) in August 2018; Alion was acquired by Huntington Ingalls Industries for $1.65B, closing 19 August 2021, into HII's Technical Solutions division. KBR was never in that chain. KBR Wyle's place as a NASIC A&AS IDIQ awardee is unaffected. Sources: HII 8-K and FY2021 10-K; Veritas Capital. (`vq-kbr`)
  - **Correction: 655th ISR Wing lay-down.** The atlas placed the 71st Intelligence Squadron at Wright-Patterson, as a 2018 fact sheet implied. The 71st IS is at Fort Meade, Maryland, from where it supports NASIC's Geospatial & Signatures Intelligence Group. The 14th IS and 64th IS are confirmed at WPAFB, and the 655th ISR Group now lists seven squadrons, not three. Source: 445aw.afrc.af.mil. (`vq-655`)
  - Confirmed: 123rd Air Control Squadron active at Blue Ash ANGS under the 178th Wing (`vq-blueash`); AFRL Information Directorate at the Rome Research Site, NY, not WPAFB (`vq-rome`); Altamira Technologies at 2850 Presidential Dr, Fairborn (`vq-alt`).
- First compilation: sites and organizations mapped, coordinates verified by place lookup, every claim graded.
