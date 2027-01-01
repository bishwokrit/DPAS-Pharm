# Site redesign log

A running record of the design overhaul, so any session can pick it up.

## Done
- **Lecture reader.** Each part is one sheet of labelled rows (same shape as a drug card) instead of uneven three-column
  cards. The label stays in view while its facts scroll; lines keep a readable width; wide screens flow into two columns.
- **Depth switch.** "Everything / Lecture only" on every part folds textbook-only (TB) facts away. Saved per browser
  (`prefs.depth`); print always shows everything.
- **Diagrams: the causal chain in words.** Anatomy figures list the normal pathway, then, once a drug is added, where it
  acts and what changes after it, step by step. Pointing at a step lights its structure.
- **Diagrams: drug-driven steps.** `ON` in `work/scenes.py` names the steps each drug sets in motion (13 figures), so adding
  a drug always shows a consequence. Each list comes from the figure's own slide.
- **Drug cards.** Fields not taught yet fold into one line instead of repeating the same sentence.
- **Accuracy.** ADH figure now shows sodium falling with desmopressin and rising with tolvaptan.

- **Concept figures.** Step therapy (L06) is a ladder, DMARD screening (L03) a checklist and parathyroid strategies (L08)
  two lanes, instead of the generic boxes.
- **Hormone axis.** Stronger feedback, and with an outside hormone the readout separates "hormone + drug" from what the
  gland itself makes.
- **Ulcer balance.** H. pylori alone now tips it toward injury. **PTH loop.** Teriparatide no longer docks on resorption.
- **Home.** Headline, the three status cards and this week's lecture fit on the first screen.
- **Sidekick prompt.** Tutors in a chain (target, change, effect, predicted adverse effect) and explains wrong answers.
- **Rules.** Diagram rules added to `CLAUDE.md` and `templates/AUTHORING_GUIDE.md`.
- **Practice.** Harder B sets for Units 4, 5 and 6 (20 questions, 24 minutes each).

- **B sets** for Units 4–6 are now 30 questions, 36 minutes.
- **Balance, cycle and nausea figures** list the story in words; nausea and hormone-axis figures sit on drawn anatomy.

- **Study guides, faster.** Each part opens with its High-yield box, a jump bar to any field and a read time; the detail
  follows unchanged. `tests/content_kept.py` proves every fact, table cell, step and caption is still on its page.
- **Diagram checks.** `tests/diagrams.py` (wiring, every drug has an effect, drugs named in the lecture, slide numbers
  exist) runs in `./run.sh check`. `node tests/figures_legible.mjs` opens every figure, adds every drug and reports
  clipped or colliding labels (run it after diagram work; it takes a few minutes).
- **Look changes.** `./run.sh looks` compares 21 key screens with saved pictures in `tests/looks/`; `./run.sh check`
  reports any that changed. After an intended change: `./run.sh looks accept`.
- **Anatomy figures.** A change now travels down the pathway in order with a pulse; each structure wears a state ring and
  badge; lines show cut, weaker or stronger; tapping a step in the words spotlights its structure. The target reads
  "blocked", downstream reads "much less".
- **Hormone axis** readout shows the settled state at once. **Harder B-set questions** (90) were checked against the
  lecture facts one by one.

## Next
1. Tissue (body-map), nephron, glomerulus, parietal and colon scenes: same cascade and state styling as the anatomy figures.
2. Units 1–2 figures: the same pass Units 3–6 had.

## Exam cram and final prep (Dec 2026)
- `pipeline/pages_cram.py` builds `docs/cram/u<N>/` for every unit: a timed 2-hour plan with a bottom timer, cram quiz,
  must-knows, cram sheet by topic, every drug at a glance, tell-them-apart tables, traps, and every diagram.
- `pipeline/pages_final.py` builds `docs/cram/final/`: countdown, the predicted format (from the private STYLE.md analysis;
  only the pattern is published), a day-by-day plan, a predicted 50-question mock (lecture quick checks + every unit's
  practice questions, even across units) and a pass-level study guide (lecture summaries + course study-guide items).
  It also builds `docs/cram/final/morning/`, the exam-morning sweep: every part's own cited high-yield box, all lectures in
  course order (~15 min), with per-lecture "Swept" ticks kept in the browser. Nothing new is written there.
- Home page: exam-day mode on a unit exam day; final mode (doomsday clock, final prep panel) from three weeks before the
  final until it ends. Both switch themselves off.
- After the final ends, through Dec 15 (5 days, limited time): semester-complete hero ("Job finished? / Yes, job finished." with "(till next
  semester)" fine print, `DONE_HEADLINE` in `pipeline/pages_course.py`), gold instead of red, every exam ticked, the class
  average across the unit exams from `work/class_stats.json`, one soft sparkle burst. Preview any time with `index.html?done`.
- Class | You switch on that hero: only when every box in the syllabus grade calculator is filled (`grades:v1`), computed
  the calculator's way (course %, letter, exam average vs class, final). Hidden if the result would be an F.
- "Your semester, wrapped" (`site_src/assets/wrapped.js`): opens only from the hero button, in a dialog. Six short cards
  (intro, questions + accuracy, study days + streak, lecture on repeat, class average by exam, see you next semester),
  auto-advancing, tap/arrow keys. Personal cards come only from this browser's `act:log`; without it, 3 cards.

## Semesters (Dec 16, 2026)
- `semesters.json` + `pipeline/sem.py`. Pharmacology 1 is the archive at `docs/pharm-1/` (built with `DPAS_SEM=pharm1`);
  Pharmacology 2 is current at the root. Before Pharm 2 has a syllabus, the root is a "starts soon" home
  (`pipeline/pages_upcoming.py`) and every old address (`/L03/`, `/drugs/`, `/exams/unit2/` …) redirects into the archive.
- Top bar: a Pharm 1 | Pharm 2 pill switch on every page; archive pages carry a slim "Archive" note linking to the current
  semester. Separate saved progress: a head script (`STORE_SHIM` in build_site.py) prefixes the current semester's keys
  (`p2:`); Pharm 1 keeps the original keys. Shared across semesters: theme, prefs, AI key, drug library and drug flashcards.
  Backups carry the semester and refuse to restore into the other one.
- Exam pages now use the shared `page()` shell (they had their own, without the storage layer, skip link or legal footer).

- Archive home (`pipeline/pages_archive.py`, used when the semester's status is archive): a finished class as a reference.
  No latest lecture, countdowns, due dates or "current unit": "What brings you back?" tiles (foundations = Unit 1 recap,
  the last unit, drug lookup, quick mixed review, whole-course morning sweep, flashcards), Unit 1's high-yield points
  linked to their parts, and every unit with its recap, practice exams and lectures. The archive syllabus drops "Coming up".
- Pharm 2 "starts soon" home: "Welcome back. Round two starts soon." with stay-warm tiles and a three-step "same site, new course".

## Protection and accessibility (Dec 16, 2026)
- `docs/legal/` (`pipeline/pages_legal.py`): privacy, terms, medical disclaimer, academic honesty, AI notice, independence,
  copyright/takedown, accessibility statement, report a problem. Footer "Legal" row on every page; medical note on drug sheets.
- "Delete all my data" (legal page) and "Reset progress" (settings) are press-and-hold (`dpasHold`, `dpasHoldify`); so are
  exam reset, flashcard reset and grade-calculator clear. Delete removes only this site's keys, never other github.io sites'.
- Links to other sites open in a new tab with a ↗ and a screen-reader note. Sidekick has a spend guard (8/min, 150/day).
- Skip link + `<main>` on every page; empty table corners are `<td>`; unique landmark labels; 24 px tap targets
  (carousel dots); answer marks are a drawn check / cross, not color alone. Sweep used: axe WCAG 2.2 AA + best practice,
  keyboard Tab walk (first stop = skip link, visible focus), 320 px reflow on every page.

## Polish layer (`site_src/assets/polish.js`, end of site.css)
Toasts (`dpasToast`), button text swap (`dpasSwap`), confetti on a perfect quiz (`dpasConfetti`, ≥5 questions), pill glide
on every `.seg`, magnetic primary buttons and 3D tilt on cards (mouse only), stack hover on practice bentos, velocity tilt on
Sidekick flip cards, settings panel grows from the gear, self-drawing checkboxes, squishy toggles, search clear that
dissolves, shimmer + skeleton while the AI thinks, bookmark any self-test question (Insight → Your collections → Saved).
All of it stops under reduced motion or the Animations switch.

## Pharmacology 2 goes live (Dec 24, 2026)
- Periods 1–4 (Pulmonary, Autonomic, Sedative-hypnotics and alcohol, Psychiatric): guide, deck, PDF, practice quiz, cram page,
  drug cards, diagrams. Home, syllabus, quizzes and grades speak in Periods (`pipeline/sem.py`).
- The professor's slides stay private, so every figure is our own: `pathway` diagrams, with still versions drawn by
  `pipeline/draw_pathways.py` for the deck and PDF.
- Leaner decks (`pipeline/build_deck.js`): section cards pack into columns, short tables, hooks and high-yield points share
  slides. `check` runs its independent tests side by side.
- Calm by default: weekly quizzes get a one-page "Period recap" with a spread-out week plan; cram mode (home and Prepare
  panel, 2-hour plan) appears only in the week of the midterm or final. Test it by faking the date (Mar 1, Apr 18).
- Computers first: 3 or 4 cards share one row, the week plan reads left to right, two-column lists line up, top bars are more
  solid. 3D structures for 119 more drugs (`pipeline/tools/make_mol3d.py` only adds missing ones).
- Part-number discs are darker so two-digit numbers pass contrast.
- All 48 Period 1–4 diagrams now happen on drawn anatomy (`work/scenes_p2.py`), 12 of them new, so every part has one. New backdrops in
  `scenes.js`: `synapse`, `membrane`, `airway`, `brain`, `autonomic`. `ANAT` entries can also set `icons`. `tests/diagrams.py`
  fails a part with no diagram or a pathway left as plain boxes.

## Rules of the road
- Diagram facts come only from the slide the figure cites. Never infer a downstream effect: list it in `work/scenes.py`.
- `./run.sh site` (current semester; the Pharm 1 archive stays frozen), then `./run.sh check` before every commit.

## Spring opener and home page rework (Dec 2026)
- **Opener:** until the first class (Jan 7) the home page greets students with "Break finished?" and a semester track. It switches itself off; preview it later with `?opener` (`_opener` in `pipeline/pages_course.py`).
- **Semester menu:** a small dropdown between search and settings replaces the slider (`sem_switch`). The Pharm 1 archive was left untouched, so its pages still show the old slider.
- **Home page:** one spacing scale, one heading size per level, and a 5-across grid of all 13 periods plus both exams. A period that is not posted yet links to the schedule, never to `L0x/` (those addresses forward to last semester).
- **Syllabus:** each week lists its topic and textbook chapters.
- **Harder quizzes:** every period can have a second set (`P1B`…, 30 questions, 36 minutes). The question count must be a multiple of 5.

## Periods 5–7 and the midterm mock (Dec 2026)
- **Diagrams:** an `ANAT` entry can set `badge` (what a chosen step says instead of "happens", e.g. "✓ treated") and `normal`.
- **Reading listed in one week but taught in another:** `"also_read"` on a lecture in `syllabus.json` makes the chapter available to that
  lecture's checks; the public reading list stays as the syllabus states it.
- **Midterm practice exam:** `semesters/pharm2/work/exams/MID/bank.py` = 30 new questions that need two periods + 40 drawn from the period quizzes
  (`PER_PERIOD`). It shows on Prepare, and it is the first card in the week of the midterm.
- **Report a problem:** the legal page also has a write-and-copy box for people without a GitHub account. Nothing typed there is sent or saved.
- **3D structures:** 75 more. Still missing (no trusted source reachable): daridorexant, deutetrabenazine, ubrogepant, zavegepant, atogepant. PubChem refuses the cloud machine’s address. **Closed: the owner chose to leave these five out (Dec 26, 2026); do not raise it again.**

## Pharm 2 layouts, and EKGs in Sketch mode (Dec 2026)
- **Layouts sized for Pharm 2:** the last block group in `site.css` ("layouts sized for Pharmacology 2's own counts"). Grade calculator: even score
  boxes, projected grade and chart centered. Outcomes, period cards, Anki, Prepare and lecture summaries fill their rows at 13 periods and 5 practice cards.
- **Prepare order:** current period, then earlier ones (newest first), then the ones still to come.
- **Sketch mode:** EKG trainer first, with sub-tabs (Learn, Practice, 12-lead, Drugs & the EKG, Cheat sheets), then question of the day, then
  head-to-head, Kahoot and Jeopardy. Sketchy, recall drill and memory hooks are gone. Lecture pickers fill whole rows for any number of lectures.
- **EKG trainer** (`docs/sketch/ekg/`, built by `pipeline/ekg.py` from `site_src/ekg/`): every strip is ECG paper in both themes, the heart is a
  rendered hologram, and it shares the site's light/dark setting, lock, backup and "delete my data". While Sketch mode is on, 15 drug sheets link to the
  matching EKG page (`EKG` in `drugs.js`). `tests/pages.mjs` checks every link into the trainer.
- **Potassium, drugs and QTc** (`#/effects` in the trainer; `js/effects.js`, shapes in `js/effects-model.js`): one slider bends the beat, the strip and the 3D heart
  together. Every fact comes from the trainer's electrolyte and interval sheets, and no potassium level is ever shown, because a strip cannot give one.
  `tools/check_effects.mjs` measures every setting. 22 drug sheets now link to EKG pages.

## Feedback round (Dec 25, 2026)
- **Home, Prepare, Syllabus:** section titles sit in a bar with their note on the right (`.bar-head`), so no title leaves an empty half. Weeks run in two
  columns, the grade is one bar with a letter ruler under it, and the syllabus opens on a ring of the semester.
- **Insight:** a forecast ("what you will still know" on quiz day, with a plan and without), parts ranked by what one session adds, a daily goal, and
  charts of your own memory, speed and time of day. The model is at the top of `review.js` (`fadeAt`, `levelAt`, `gain`). A tip names a winner only when a
  two-proportion test backs it. It stays an estimate and says so. Practice and "Timed quiz" use the real quiz length (20) in Pharm 2.
- **Anki builder:** `tidy()` in `anki.js` splits long passages, turns lists into one blank each and joins cards with the same front; "Deck check" lists what is
  left. Drug cards ask one question per field (`DRUG_Q` in `pages_anki.py`) and use this semester's facts only. The first visit starts on the next lecture.
- **Lean decks:** `build_deck.js`. About a third fewer slides; the limit is now 1.4x the lecture for current semesters.
- **Speed:** cards appear through an IntersectionObserver in `motion.js` (ScrollTrigger measured every tile and froze Drugs), and drug tiles off screen are not
  drawn (`content-visibility`). Check with a 3x slower CPU: no step should stall longer than about 0.2 s.
- **EKG trainer:** a real 3D heart (WebGL, built from an open anatomy scan by `tools/heart/bake_mesh.py` in `pa-ekg`). Wall thickness, activation order and timing
  are measured from the model and checked against published ranges by `tools/heart/check.mjs`, part of `npm run check`; the About page shows the table.
  Also: Practice (endless multiple choice), a machine printout header that can be turned off, calipers on any tracing, a cram sheet and a pocket sheet.

## EKG trainer: cut-open heart, electrodes, make it yours (Dec 25, 2026)
- **Heart:** halfway between a scan and a diagram (owner's decision). Opens cut through all four chambers: the back half drawn like a diagram, the front half
  faint glass, conduction bright on top, names that light up as the impulse passes. A true coronal slice misses the left atrium, so the cut is tilted 35 degrees.
  Toolbar: Cut open / Glass / Whole, and Customize (labels, colors, front half, angle, vessels). Papillary muscles and chordae
  are left out (owner's decision, cleaner chambers), and the moderator band went with them; only the valve leaflets stay.
- **Heart, blended look (owner's decision):** colors and cut edges flow into each other, no speckle, soft light on the walls. The impulse is one gold light that
  glides SA node, atria, AV node (pause), His, bundle branches, Purkinje fibers, then washes through the muscle. Only the look changed; the timing did not.
- **Patient header** on every ECG is one on/off switch; every patient is John or Jane Doe.
- **Clean path by default:** home = next step, the path, question of the day. "All tools" pins tools to the menu, switches presets (Clean path, Practice first,
  Everything) and turns home sections on or off.
- **Artifact** lessons live inside the path units; the old links still work. **Question of the day** replaces sketch of the day (the trainer's page in a frame).

## Rhythm accuracy pass and the re-entry lesson (Dec 26, 2026)
- **Every rhythm rechecked in the 3D heart** (`tools/heart/vectors.mjs` in `pa-ekg`, 47 rhythms): the gold wave must cross the scanned muscle in the direction the P and QRS say, start in the right
  place and stop at the right level. Fixed: where PVCs, VT, escape and paced beats start, upside-down P waves from below, block in the AV node or below it, the flutter ring, torsades wording. An impulse
  that meets a node still recovering says "still recovering", not "blocked". The About page lists each path with its source.
- **Re-entry lesson** (`#/reentry`): map, heart and strip share one clock; Back / Play / Next at the top, one screen at 1440 x 900, nothing shifts between steps. `tools/check_reentry.mjs` guards the timing.
- The glow must have no ragged edge: outside and lining are split along a smoothed border, and only the see-through front half fades at its openings.
- **Insight:** the research section is one quiet line under Saved ("Research behind this page"), closed by default and not in the page menu (owner's decision).

## Student user test and full visual check (Dec 26, 2026)
Walked the site as a new student (Mon Feb 8, 2027) at 1440 and 1920 px, light and dark. Found and fixed:
- **Links that missed.** "Part 6" landed up to 2,500 px past its heading, because figures above it change height while they load. Every same-page link, search result and
  page load with a `#` now goes through `dpasGo` in `site.js`: hop close, glide, and hold the heading in place until the page settles. Do not go back to plain smooth scrolling.
- **Search:** a drug's name opens its card first; an empty box offers the main pages (entries with `"k": "go"` in `pages_tools.search_index`).
- **Welcome card** is one slim line at the bottom with one button, and it never comes back.
- **Lecture guides** list their parts by name beside the title (`.gd-toc`); the part links in the bar show the name on hover.
- **Prepare:** full cards for the current period, one slim row for each other period (`#pr-units.slim`).
- **Quiz start sheet** is two columns, so Start is on screen; "Exam conditions" dims the pickers it ignores.
- **Anki builder:** "This week's quiz" is the quiz that is really next, and starts from Essentials when it is under five days away.
- **Even rows:** midterm and final sit among the readings on Syllabus; the Insight map picks a column count that fills its rows; one-line notes use the full card.
- **Quiz pages** are rebuilt by `./run.sh site`, so they no longer fall behind the rest. `tests/looks.mjs` now also covers this semester's main pages.
- **EKG trainer:** potassium, drugs and QTc quiz (`js/effects-quiz.js`, Practice → "Potassium, drugs & QTc"); even case grid; answer keys read 1, 2, 3; "All tools" keeps its name.
- **Second midterm practice exam:** `exams/MIDB/bank.py`, 30 new questions + 40 drawn, none shared with the first.
- **Periods 8–13:** a private head start lives in `dpas-textbook/pharm2/drafts/` (Period 8 done). Nothing from it goes on the site before the slides arrive.

## Home page centerpiece, EKG answer cards, SA to AV (Dec 27, 2026)
- **Home hero** (`pipeline/home_hero.py`, `site_src/assets/home.js`): the current period's signature drug as a constellation (its real 3D structure, heavy atoms from `mol3d.json`) that turns, can be dragged, and
  rearranges into the next drug when a period is pointed at. Its caption is the drug card's own first fact, cited. Pick a period's drug in `semesters/pharm2/work/home_stars.json`; without an entry
  the lecture's first drug with a structure is used, so a new period works by itself.
- **The semester is laid out by month** (see Dec 28); the first version, a drug-level curve, was dropped.
- **Period cards** get a color (`COLORS`) and their molecule the day they are posted; until then a plain ring. Number discs pick the brightest version of the color that still passes contrast (`disc`).
- `.first-screen.hs` is the new layout. Check it with `?opener` off by faking the date with a running clock (a frozen clock also freezes the headline's fade-in).
- **EKG practice answers** end on a short card (Giveaway, Your pick, Means, Do, Look-alike) instead of a link out (owner's decision). Text lives in `js/summary.js` of `pa-ekg`; `tools/check_summaries.mjs` checks every answer pair.
- **SA to AV:** a dotted trail shows the way the wave takes through ordinary atrial muscle (a route, never a cable), a ring fills while the AV node holds the beat, and the trainer's home page plays one beat in
  six slow, named steps (`js/heart-beat.js`; "Follow the beat" in the simulator). Trail and Bachmann's bundle are traced by `tools/heart/pathways.py`, to be run after `bake_mesh.py`.
- **Valve leaflets** are faint and sit behind the chambers' names (owner's decision).

## Release check for all students (Dec 27, 2026)
- **Medical proofread** of every guide, quiz, midterm, drug card (both semesters' cards), figure note and EKG lesson. Corrections are in the sources, so rebuilds keep them.
- **EKG lead figure** redrawn: the reference point sits at the heart, the right-leg wire is only the ground. Resuscitation targets follow the 2025 guidance.
- **Six still pictures** (slides and PDF of L06, L07) no longer chain unrelated organs together: draw cause → effects side by side, never organ → organ unless one causes the next.
- **Drug cards:** a drug taught in several lectures shows each line once with all its citations (end of `work/drugs.py`). TB screening belongs on biologic and JAK cards, not hydroxychloroquine or sulfasalazine.
- **Home title:** opener "Welcome back. Let's raise the bar."; from January 7 "Good to see you. Let's raise the bar."
- **Grade calculator:** boxes take percents. A quiz score of 1 to 20 offers a one-tap "18 of 20? Use 90%". Out-of-range numbers snap to 0 or 100, and grades are cut, never rounded up.
- **404 page** carries its own styles and full links, because it can be served from any depth.

## Constellations, months timeline, Follow the beat (Dec 28, 2026)
- **Every chemical structure is a constellation** (owner's decision): thin lines and glowing points, never shaded balls and never colored atoms. Home hero (`home.js`), period cards (`mol_svg`), Drug of the day,
  drug cards and flashcards (`mol3d.js`) all share the look.
- **Home timeline** (owner picked it from three): January to April side by side, one slim bar per class. A bar gets its period's color once the lecture is posted; exams are named and wider; the next class's date is
  blue. Pointing at a bar still changes the drug above it.
- **Follow the beat** is its own lesson in the EKG trainer (`#/beat`, `js/follow.js`, words and timing in `js/follow-model.js`): heart, strip and six steps at the same instant, eight rhythms, slow to real time, and
  a six-question check. It is in the menu, on the trainer's home, in the simulator, in units 1, 3 and 6 of the path, and first on the sketch page. A step a beat never went through is crossed out.
  `tools/check_follow.mjs` compares every step with the heart and the strip (part of `npm run check`).

## Clean-up and easier use (Dec 28, 2026)
A pass over every main page as a student would use it: say things once, put the teaching first, hide what is empty.
- **Study guides:** the six points come first. The bar at the top holds a contents menu with the real part names (`.toc`), arrows to the part before or
  after, and the part you are in. The study plan is one strip. Objectives, "about", source differences and the legend are folded (`.fold`); a jump
  into a fold opens it, and printing opens them all. Each part has one toolbar, and ends with "Practice this part" and a link to the next one.
- **Drugs:** the search bar stays on screen, with one tap to any period (`.dx-jump`). Card counts show only when sorting by them.
- **Insight:** a student with no answers yet sees only what works on day one (`body.rv-fresh`); the rest appears with the first answer.
- **Prepare:** each later period is one bar of five links. **Syllabus:** objectives sit inside their week (no second list).
- **Sketch mode:** the three games share one section with tabs (`#h2h`, `#jeo`, `#kahoot` still work as links).
- **Everywhere:** a lighter footer (every legal line kept), and the welcome note leaves by itself.
- **Build:** PDFs print three at a time and the Drug of the day step no longer rescans every drug, so a full build takes about 20 seconds.

## Finishing touches checked before every publish (Dec 28, 2026)
From the owner's list of 17 polish tips. New work keeps to these; `tests/qc.mjs` checks the ones a machine can see.
1. **Few edges:** blocks share the left edges of the row above or below (`.qp`, `.dotd`, `.bar-head` line up with the cards near them).
2. **Link previews:** `share_meta` + `pipeline/previews.py` (one picture per lecture, drawn once). Sketch mode and the EKG trainer get none, so they stay hidden.
3. **Motion** runs on every screen refresh. 4. **Neutrals** lean the same blue; no plain grays. 5. **Buttons** stay on one line (`.wide` drops the extra words on phones).
6. **Fades** ease out over several stops. 7. **Slashed zeros** in keys, codes and EKG read-outs. 8. **Overlaps fade as one picture** (group or canvas opacity, never part by part).
9. **Highlights** reach a little past the words. 10. **Design system:** tokens only. 11. **Focus ring** on every control. 12. **Nothing scrolls sideways:** strips wrap, wide tables
turn into cards on phones (`table.stack`). 13. **Small text** is 12 px or more and never thin. 14. **Urgency in words** ("Due tomorrow", "under 5 min left"), color second.
15. **Full screens in `svh`.** 16. **Shadows** use `rgb(var(--shade) / …)`, never black. 17. **Quote marks hang** (`.hang`, added by `page()`).

## Sketch lock and visit counter (Dec 28, 2026)
- The Sketch page has one lock: a small padlock pill at the end of the section bar, where Focus sits on other pages. Other pages keep the padlock icon.
- Buttons and fields use the site's typeface everywhere (some fell back to the browser's own).
- A visit counter without cookies or names is built in but off until its code is in `site.json`. Settings then shows "Count my visits".

## Sidekick answers like an assistant (Dec 30, 2026)
- **Ask is one conversation.** Question bubbles, answers under them, the question box pinned at the bottom, follow-up chips, "quiz me" inside the chat.
- **Without an AI key** it puts an answer together from the guides and drug cards (`docs/drugs/cards.json`): right drug, right kind of fact, two-part questions, "it", comparisons,
  "can I take X with Y", grades and dates. Every fact keeps its source and nothing is generated. When it finds nothing it says it *couldn't find* it, never that it isn't there.
  Students' shorthand (MAOI, TCA, birth control…) is in `SAME`; add to it when a question fails. Table rows with two columns keep both headings, or they can read backwards.
- **With the student's own key** Claude answers; answers built from the guides are never sent along. Instructions follow the owner's three confirmed problems only: act like a tutor, stay short (200 words), leave nothing important out.
- `tests/qc.mjs` asks it eight real questions on every run; `tests/ai.mjs` now tests this semester's Sidekick as well as the archive's.
- With Sidekick open, a lecture's title and its contents card stack instead of overlapping.
- **Boxed warnings** (Periods 1–7): a red line at the top of Adverse Effects on the drug card, a "Boxed warning" tag for the filter, and one open table per recap page (drugs that share a warning sit on one row). The recap's drug rows keep the everyday side effects.
