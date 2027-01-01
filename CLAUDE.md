# PA–S Rx — rules for every session

The owner is not a programmer: explain in plain language, keep replies short, and do the work end to end.

## Semesters (read first)
`semesters.json` lists them. **Pharmacology 2 is current** (site root, sources in `semesters/pharm2/`); **Pharmacology 1
(Fall 2026) is the archive** (`docs/pharm-1/`, sources in the original `work/`, `inputs/`, `outputs/`). Every command builds
the current semester; `./run.sh --sem pharm1 …` targets the archive; `./run.sh site all` rebuilds both. Paths below like `work/L05/` mean the semester's own work folder
(`semesters/pharm2/work/L05/` for Pharm 2). Shared by all semesters: `work/drugs.py` (drug library), diagram engines,
`work/textbook_meta.json`. Each semester saves student progress separately (Pharm 2 keys are prefixed `p2:` in the
browser; settings, AI key, drug library and drug flashcards are shared). Lecture numbers restart at L01 each semester.
- **Leave the Pharm 1 archive as it is** (owner's decision): do not rebuild or edit `docs/pharm-1/`. Use `./run.sh site`, not
  `site all`, unless the owner asks for the archive to change.
- **Pharm 2 originals are private.** The professor's slides, slide pictures, extracted slide text, author briefs and audits
  never go in this public repo or on the site (`.gitignore` blocks them; the originals live in `dpas-textbook/pharm2/`).
  Our own decks, guides and diagrams are public. Teach every slide line, but in our own words: only lines the slides show
  fully in bold stay word for word (the audit needs them).
- Pharm 2 is organized by **Period** (one class = one Period = one lecture; weekly quiz), not Unit. `sem.py` holds the wording
  (`UNIT`, `TAG`, `FINAL_PREP`). Its practice quizzes are listed in `semesters/pharm2/work/exams/catalog.json`.
- **No cramming on normal weeks** (owner's decision): with a quiz every week the site says "recap" and "review sheet". Cram content
  (the 2-hour plan, the exam-week panel) shows by itself only from 7 days before the midterm or final through exam day
  (`.when-cram` / `.when-calm`, set by `EXAM_WEEK` in `build_site.py`; dates come from `syllabus.json`).
- **Sketch mode** (hidden page, Ctrl+Alt+S; never rename it) runs: EKG trainer with sub-tabs, question of the day (the trainer's own page in a frame), then the games at the
  bottom. The EKG trainer is its own app at `docs/sketch/ekg/`: change it in the private `pa-ekg` repo, run `npm run check`,
  `node tools/smoke.cjs` and `tools/build_site.sh` there, then `./run.sh ekg` here. Keep its scripts and styles separate from the site's,
  keep its data credits and "study aid only" footer, and take EKG facts and doses only from the trainer's own sheets and cases. Its 3D heart is a
  teaching model between a scan and a diagram (cut open by default, faint glass front, one color per chamber, bright conduction), and it must stay anatomically right (owner's top priority): after any change to it, `tools/heart/check.mjs` compares wall thickness, activation order and
  timing with published ranges, `tools/heart/vectors.mjs` checks every rhythm's direction and path, and
  `tools/check_reentry.mjs` checks the re-entry lesson (all part of `npm run check`).
- Pharm 2 drug cards go in `work/drugs_p2.py` (set `LEC = "L05"`, then `card(period, name, …)`; `S(8, 9)` cites the slides).
  They join the shared library only when Pharm 2 is built; Pharm 1 citations then read `P1 L01 …`.
- **Boxed warnings** live in the `boxed([...])` table at the end of `work/drugs_p2.py` (from the course drug guide, each one checked against the current FDA label;
  `label=True` marks wording that comes from the label). The red line on the card, the tag and the recap page's "Boxed warnings" table follow by themselves. When the guide
  and the label disagree, follow the label and tell the owner (metoprolol: no longer boxed).
- Pharm 2 author files use the helpers in `semesters/pharm2/work/authoring.py` (copy the shape of `L04/`: `names_`, `author_`,
  `guide_`, `textbook_L04.py`). Diagrams are `"type": "pathway"` (`"chart": True` for ladders and decision charts), named
  `P2L04_*.png`; `pipeline/draw_pathways.py` draws the still pictures (delete a png to redraw it).
- **Every part of every lecture gets at least one interactive diagram, drawn on its anatomy** (owner's decision; `check` enforces it).
  Write the pathway in the author or guide file (`FIGURES = {"part name": [figure]}` in `guide_L05.py`), then place it in
  `work/scenes_p2.py`: `ANAT` puts the pathway on a backdrop (`synapse`, `membrane`, `airway`, `brain`, `autonomic`, `cell`, `gut`,
  `body`, `bladder`, `stairs`, `plain` with lanes…), `SCENES` swaps in a body map or the nephron. Then look at every one.
- A new semester after that: add an entry to `semesters.json` (status current, new `ns` prefix), set the old one to
  archive with a `path` like `pharm-2/`, and build both.

## When a new lecture is uploaded ("author L05", "new lecture is up")
1. `./run.sh new L05` — extracts the slides and assigned reading and writes `work/L05/AUTHOR_BRIEF.md`
   (every slide, every reading section, every figure, and the standard). Read it first.
2. Write `work/L05/author_L05.py`, `guide_L05.py`, `textbook_L05.py` following `templates/AUTHORING_GUIDE.md`
   (copy the shape of the L02 files; Units 2–6 use the `drug_class` template). Run `python3 work/L05/author_L05.py`.
   Periods 8–13: look in `dpas-textbook/pharm2/drafts/` first. It holds private notes and drug cards from the assigned reading; match them to the slides, and
   publish nothing from them before the slides arrive (owner's decision).
3. Add every drug the lecture names to `work/drugs.py` as a full card (class, mechanism, indications, contraindications, adverse
   effects, interactions, distinguishing / patient-specific factors, extra — from the slides and assigned pages). Add the unit's practice questions to `work/exams/U?/`
   (a new unit also needs an entry in the semester's exam list: `semesters/pharm2/work/exams/catalog.json`).
4. `./run.sh new L05` again until the report card is all PASS. Then commit and push (see Commits below).

Never weaken a gate to make it pass. Fix the content. `audit_skip` / `READING_SKIP` only with a true reason
(teaching instruction, taught in another session, or beyond PA scope — say why).

## The standard
- **Sources only:** slides (with notes), the assigned textbook pages, the syllabus, the course study guide. No internet facts.
  Everything is cited (`S12`, `S12 (notes)`, `p. 245`, `SG U1-R3`). Textbook-only facts are tagged TB.
- **Nothing missed:** every slide line and every assigned-reading section is taught (the audit enforces both).
- **PA-student depth: no more, no less.** PA students are short on time. Teach what a PA needs to prescribe safely and pass
  the exam/PANCE: mechanism → clinical use → adverse effects → interactions → monitoring → traps. Leave out chemistry,
  molecular-biology and drug-industry detail with no prescribing decision attached (skip that reading section as
  "Beyond PA scope"; the guide's Go deeper link opens the pages). Never drop anything the slides teach, and never cut a
  fact that a practice-exam question tests (grep the exam banks for it first; `./run.sh check` also flags exam answers the
  guide doesn't teach).
- **Lean, not dense:** one idea per bullet (≤25 words, gate at 40), merge repeats, prefer one table over five bullets.
  Gates: textbook-only bullets ≤30% of the guide; lean decks (owner's decision), ≤1.4× the lecture's slide count (Pharm 1's
  archive keeps 2.25×): each part opens on its high-yield points, several sections share a slide, textbook-only detail sits in the notes
  under a slide (safety facts stay on it), and one question per part plus an answer key closes the deck.
- **Easier to learn:** a student with only the guide, or only the deck, can answer any exam question on the lecture.
  Make it easier through order, short bullets, discriminator tables, flows, why-hooks and interactive figures.
- Textbook facts are `("text", "p. N")` with ’ for apostrophes so `./run.sh check` can verify every number on its page.
- Questions: ~50/50 vignette/mechanism, 5 balanced options, every slide quick-check rebuilt.
- Every figure has a caption and an interactive version (`"viz": {"type": …}`; types listed in the brief).
- Diagrams teach the mechanism: normal pathway first, then where the drug acts and what changes after it, ending on the
  clinical result. Every effect shown comes from the figure's own slide; never infer one (rules in the authoring guide).
- **Computers first** (owner's decision): design and review at 1440 and 1920 px wide; use the width (columns, no stranded cards).
  Phones are second priority: they must work and stay readable, but don't spend design time there first.
- Design: Apple-like, minimal, sleek, professional, smooth motion, never cartoonish. Diagrams rich but readable.
  Interactive figures use the site palette, reset after 30 s idle, and have Try-it steps.

## Never
- Commit the textbook PDF, extracted textbook text, or raw Sketchy material (they live in the private `dpas-textbook` repo).
- Publish the instructor's real quizzes or checkpoints. They live in `dpas-textbook/quizzes/` (private) with `STYLE.md`,
  which describes how she writes questions; use it to shape our own quiz-prep questions, never copy them onto the site.
- Edit the original course files in `inputs/` (they are fingerprinted).
- Put school, course-director or instructor names on the site.
- Use the owner's API key: AI chat runs on each student's own key, in their browser.
- Put model names in commits.

## Visit counter
`site.json` holds the owner's GoatCounter site code (`visit_counter`; empty = no counter anywhere). The numbers are for the owner only: never show them
on the site, and students never need an account. It never runs on Sketch mode, the EKG trainer or last semester. The privacy page and the "Count my visits"
switch follow `site.json` by themselves; set `UPDATED` in `pipeline/pages_legal.py` the day it goes on. `tests/visits.mjs` proves what is sent.

## Site design
`REDESIGN.md` is the running log of the design overhaul: what is done, what is next, and the rules of the road. Read it
before changing layout, motion or diagrams, and update it when you finish.

## Commands
`./run.sh status` · `./run.sh new L05` · `./run.sh L05` (lecture only) · `./run.sh site` · `./run.sh ekg` (EKG trainer) · `./run.sh exam U1` · `./run.sh check`
(`check` takes a few minutes: run it in the background).
`check` also proves no fact left a study-guide page, checks every diagram's wiring and sources, and reports screens whose
look changed (`./run.sh looks accept` once a change is intended). After diagram work also run `node tests/figures_legible.mjs`.

## Commits
Every commit is authored by the owner: `bishwokrit <bishwokrit@gmail.com>` (set in this repo's git config).
No `Co-Authored-By` or session-link lines in commit messages.
