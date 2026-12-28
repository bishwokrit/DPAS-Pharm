"""docs/legal/: one plain-language page for everything that protects the owner and the students: privacy, terms of use,
medical disclaimer, academic honesty, AI notice, independence and trademarks, copyright and takedown, accessibility,
and how to report a problem. Every footer links here. Written in plain words; not a substitute for a lawyer's review."""
import html

from build_site import DOCS, SITE_NAME, VISITS, page

# Where reports go. A public GitHub issue needs a (free) GitHub account; swap this for a form link any time.
REPORT_URL = "https://github.com/bishwokrit/DPAS-Pharm/issues/new"
UPDATED = "December 27, 2026"  # set to the day the visit counter goes on (site.json), or any day these pages change

# The privacy promise follows the switch in site.json: with the visit counter on, the page says exactly what is counted.
PRIVACY_TOP = """<p><strong>The short version: we don't collect anything about you.</strong></p>""" if not VISITS else (
    """<p><strong>The short version: we don't know who you are. We only count visits, without names.</strong></p>""")
PRIVACY_TRACK = """<li><strong>No cookies, no analytics, no ads, no trackers.</strong> Nothing on this site reports what you do to anyone.</li>""" if not VISITS else (
    """<li><strong>No cookies, no ads, and nothing that follows you around the web.</strong></li>
<li><strong>A visit counter, without names.</strong> We use GoatCounter to see how many visits each page gets. It counts the page, the date and hour,
the type of browser and device system, the browser's language, the country or region, and the website that linked here, if any. Your internet address is used for a moment to tell
visits apart and isn't saved by the counter. Your scores, answers, searches, notes and grades are never sent.</li>
<li><strong>You can turn it off.</strong> Settings (the gear) → <em>Count my visits</em>. It is also off if your browser asks sites not to track you.
GoatCounter's <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener">privacy page</a> has the details.</li>""")

SECTIONS = [
    ("privacy", "Privacy", PRIVACY_TOP + """
<ul>
<li><strong>No accounts, no sign-up, no email list.</strong></li>
""" + PRIVACY_TRACK + """
<li><strong>Your progress stays in your own browser</strong> (quiz scores, misses, flashcards, grades you type into the calculator,
settings). It never leaves your device unless you choose <em>Back up</em>, which saves a file to your own computer.</li>
<li><strong>AI chat (Sidekick) is optional</strong> and uses <em>your own</em> Anthropic API key. Your key and your questions go
straight from your browser to Anthropic; they never pass through us. Anthropic's own privacy policy covers that traffic.
Your key is stored only in your browser, and you can remove it in Sidekick's settings.</li>
<li><strong>Hosting.</strong> The site is served by GitHub Pages. Like any web host, GitHub may keep basic server logs
(for example IP addresses) for security; we don't see or use them.</li>
<li><strong>Delete everything, any time.</strong> The button below erases everything this site saved in this browser.
Hold it down to confirm.</li>
</ul>
<p class="lg-del"><button type="button" class="btn ghost lg-hold" data-wipe><span class="lg-hold-fill" aria-hidden="true"></span><span class="lg-hold-t">Hold to delete all my data on this device</span></button></p>
<p class="small muted">This covers every semester on this site, settings and AI key included. Back up first if you might want it.</p>
"""),
    ("terms", "Terms of use", """
<ul>
<li><strong>A free study aid.</strong> PA–S Rx is a free, non-commercial study tool made by a PA student for fellow PA students. No ads, nothing for sale.</li>
<li><strong>Not the official course.</strong> Your course materials, syllabus and instructors are the official source.
Where this site and the course differ, <strong>the course wins.</strong></li>
<li><strong>No guarantees.</strong> We work hard to get every fact right and cite it, but the site is provided "as is",
without warranties of any kind. You use it at your own risk, and we aren't responsible for grades, decisions or outcomes based on it.</li>
<li><strong>Personal study use.</strong> Use it to study. Please don't copy, resell or republish the site or its content.</li>
<li><strong>Changes.</strong> The site and these terms can change at any time. The date at the top says when they last did.</li>
</ul>
"""),
    ("medical", "Medical disclaimer", """
<p><strong>This site is for learning, not for patient care.</strong></p>
<ul>
<li>Nothing here is medical advice, and nothing here replaces clinical judgment, a pharmacist, official prescribing
information or current guidelines.</li>
<li>Doses, indications, interactions and warnings are simplified for studying and can be incomplete or out of date.
<strong>Always confirm with an official, current source before any real clinical decision.</strong></li>
<li>If you have a health question about yourself or someone else, ask a licensed clinician.</li>
</ul>
"""),
    ("honesty", "Academic honesty", """
<ul>
<li><strong>Our questions are our own.</strong> Practice questions, quick checks and mock exams are written for this site.
They are not real quiz or exam questions, and we never publish them.</li>
<li><strong>Don't use this site during a quiz, exam or any graded work</strong> unless your instructor says you can.
Follow your program's academic integrity policy.</li>
<li>Predictions (like "what the final will look like") are estimates from patterns, not leaked information.</li>
</ul>
"""),
    ("ai", "AI notice", """
<ul>
<li>Study guides, questions and diagrams are written with the help of AI, then built only from the course's own sources
and cited line by line (slide numbers, textbook pages, study-guide items), with automatic checks for missing or unsupported facts.</li>
<li>Sidekick's AI answers can still be wrong. Check anything important against the cited source.</li>
</ul>
"""),
    ("independent", "Independence and trademarks", """
<ul>
<li>Student-made and independent. <strong>Not affiliated with or endorsed by</strong> any school, program, instructor,
hospital, publisher or drug company.</li>
<li>Drug brand names, product names and trademarks belong to their owners and are used only to identify the drugs.</li>
<li>Textbook references point to the publisher's own pages for cross-reference; we don't host the textbook.</li>
</ul>
"""),
    ("copyright", "Copyright and takedown", """
<ul>
<li>The study guides, questions, diagrams and design are original work.</li>
<li>Some pages show small images of course slides so students can find their place in the lecture. They remain the
property of their authors and are used for non-commercial study.</li>
<li><strong>If you own something on this site and want it changed or removed, tell us and we'll take it down promptly</strong>,
no argument needed. Use the report link below and say what and where.</li>
</ul>
"""),
    ("accessibility", "Accessibility", """
<p>We want every student to be able to use this site, including with a keyboard only, a screen reader, zoom, or reduced motion.
Our goal is the <strong>WCAG 2.2 AA</strong> standard.</p>
<ul>
<li><strong>What we test before every release:</strong> every page in light and dark mode with automated accessibility checks
(contrast, labels, headings, landmarks, tap-target size); keyboard-only use (a "Skip to content" link comes first, and
everything you can reach shows a visible focus ring); and pages at a phone width of 320 pixels, the same as 400% zoom,
with no sideways scrolling.</li>
<li>Right and wrong answers are marked with a check or a cross, not only with color.</li>
<li>Figures have written captions, and interactive diagrams can be stepped through with the keyboard.</li>
<li>Animations can be turned off in settings (the gear icon), and the site follows your device's "reduce motion" setting.
Nothing flashes. Timers only run in modes you choose (timed exams), and untimed versions are always available.</li>
<li>Text size and spacing can be changed in settings.</li>
<li><strong>Known limits:</strong> automated tests can't catch everything; the optional AI chat's answers are written by the AI
and may not always be formatted perfectly for screen readers; slide images inside the guides are pictures of the original
slides, with their content written out in the guide text.</li>
<li>Found something hard to use? Please tell us with the link below and we'll fix it as soon as we can.</li>
</ul>
"""),
    ("contact", "Report a problem", f"""
<p>Found a wrong fact, a broken page, something hard to use, or content you want removed?</p>
<p><a class="btn" href="{REPORT_URL}" target="_blank" rel="noopener noreferrer">Report it on GitHub<span class="sr-only"> (opens an outside site)</span></a></p>
<p class="small muted">Reports there are public and need a free GitHub account, so please don't include personal or health information.</p>
<h3>No GitHub account?</h3>
<p>Write it here, then copy it and send it to the classmate who shared the site with you. Nothing you type here is sent or saved by the site.</p>
<p><label for="rp-t"><strong>What's wrong?</strong></label></p>
<textarea id="rp-t" class="rp-t" rows="4" placeholder="Which page, what it says, and what it should say"></textarea>
<p><button type="button" class="btn ghost" id="rp-copy">Copy my report</button> <span id="rp-ok" class="small" role="status"></span></p>
<script>(function(){{var r=document.referrer,t=document.getElementById("rp-t"),k=document.getElementById("rp-ok");
document.getElementById("rp-copy").addEventListener("click",function(){{if(!t.value.trim()){{k.textContent="Write a line first.";t.focus();return}}
var from=r&&r.indexOf(location.origin)===0?"\\nPage: "+r.split("?")[0]:"";
var no=function(){{t.select();k.textContent="Select the text and copy it yourself."}};
if(!navigator.clipboard)return no();
navigator.clipboard.writeText("PA\u2013S Rx report\\n"+t.value.trim()+from).then(function(){{k.textContent="Copied. Paste it into a message."}},no)}})}})()</script>
"""),
]


def legal_page():
    toc = "".join(f'<a href="#{k}">{html.escape(t)}</a>' for k, t, _ in SECTIONS)
    secs = "".join(f'<section class="lg-sec" id="{k}" aria-labelledby="{k}-h"><h2 id="{k}-h">{html.escape(t)}</h2>{body}</section>' for k, t, body in SECTIONS)
    body = f"""<header class="hero wrap"><p class="eyebrow appear">The fine print, in plain words</p>
<h1 class="appear" style="--d:.05s">Privacy, terms and disclaimers</h1>
<p class="lede appear" style="--d:.1s">Short version: free and student-made, for studying only, not medical advice, {"visits are counted without names" if VISITS else "nothing about you is collected"}, and the course is always the official source.</p>
<p class="small muted">Last updated {UPDATED}</p></header>
<section class="section" style="border-top:0;padding-top:0"><div class="wrap lg-wrap">
<nav class="lg-toc" aria-label="On this page">{toc}</nav>
<div class="lg-body">{secs}</div></div></section>"""
    return page(f"Privacy, terms and disclaimers · {SITE_NAME}", body, depth=1, subtitle="Legal")


def legal_pages():
    (DOCS / "legal").mkdir(parents=True, exist_ok=True)
    (DOCS / "legal" / "index.html").write_text(legal_page())
    print("  legal: privacy, terms and disclaimers -> docs/legal/")
