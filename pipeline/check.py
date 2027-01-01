"""./run.sh check — run before every update. Fails loudly if something is wrong:
  1. every page loads with no JavaScript errors, missing files, or broken links/anchors (headless browser)
  2. practice-exam answer letters are balanced (no guessable pattern)
  3. every number in a textbook-cited fact appears on the page it cites (needs the private textbook PDF)
  4. Sidekick's AI chat and podcast work end to end against a fake API (no key, no cost)
  5. accessibility: automated WCAG 2 A/AA audit of every page (light + dark) and the panels people open
"""
import collections, glob, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
from sem import WORK, INPUTS, OUTPUTS, SHARED, DOCS  # this semester's folders (semesters.json)
CFG = json.loads((ROOT / "config.json").read_text())


def answers():
    ok = True
    for f in sorted(DOCS.glob("exams/*/quiz.json")):
        qs = json.loads(f.read_text())
        c = collections.Counter(q["answer"] for q in qs)
        share = {L: c.get(L, 0) / len(qs) for L in "ABCDE"}
        flag = [L for L, v in share.items() if v < .12 or v > .28]
        print(f"  answers {f.parent.name}: " + " ".join(f"{L}{c.get(L, 0)}" for L in "ABCDE") + ("  ✗ unbalanced: " + ",".join(flag) if flag else "  ✓"))
        ok &= not flag
    return ok


def textbook():
    pdf = next(iter(glob.glob(str((ROOT / CFG.get("textbook_dir", "../dpas-textbook")).resolve() / "*.pdf"))), None)
    if not pdf:
        print("  textbook: skipped (private textbook PDF not on this machine)")
        return True
    off = json.loads((SHARED / "textbook_meta.json").read_text())["pdf_page_offset"]
    cache = {}
    def page(n):
        if n not in cache:
            cache[n] = subprocess.run(["pdftotext", "-f", str(n + off), "-l", str(n + off), "-layout", pdf, "-"], capture_output=True, text=True).stdout
        return cache[n]
    norm = lambda t: re.sub(r"\s+", " ", t.replace("–", "-").replace("−", "-")).lower()
    facts = []
    sys.path.insert(0, str(SHARED))
    import drugs
    facts += [(d["name"], f["text"], f["src"]) for d in drugs.DRUGS for f in d["facts"] if f["tb"] and f["src"] != "FDA label"]  # a label has no textbook page; those were checked against the label itself
    for f in sorted((WORK).glob("L*/textbook_L*.py")):
        facts += [(f.parent.name, t, p) for t, p in re.findall(r'["\']([^"\']{25,400}?)["\'],\s*["\'](p\. ?\d+(?:[;,–-] ?p?\.? ?\d+)*)["\']', f.read_text())]
    bad = 0
    for who, txt, src in facts:
        hay = norm(" ".join(page(int(p)) + page(int(p) + 1) for p in re.findall(r"\d+", src)))
        nums = re.findall(r"\d+(?:\.\d+)?", re.sub(r"(CYP\w+|HLA-[\w*:]+|VKORC1|MDR1|NAT2|t½|\w+₅₀|[A-Z]{2,}\d\w*)", "", txt))
        miss = [n for n in nums if not re.search(r"(?<![\d.])" + re.escape(n) + r"(?!\d)", hay)]
        if miss:
            bad += 1
            print(f"  ✗ [{who}] {src}: {miss} not on the page — {txt[:90]}")
    print(f"  textbook: {len(facts)} cited facts checked, {bad} with numbers not found on the cited page")
    return not bad


def content_checks():
    """Checks that read one semester's sources (run once per semester that has lectures)."""
    ok = answers()
    ok &= textbook()
    for t in ("data_qc.py", "diagrams.py", "content_kept.py"):
        ok &= subprocess.run([sys.executable, str(ROOT / "tests" / t)]).returncode == 0
    return ok


def main():
    import os
    from sem import ALL
    print("Checking the site…")
    # each semester's content, and the whole site (both semesters) in the browser. The parts don't depend on each other,
    # so they run side by side; each one's output is printed whole, in this order.
    import tempfile
    jobs = [(f"{s['name']}: content", [sys.executable, __file__, "--content"], {"DPAS_SEM": s["id"]})
            for s in ALL if (ROOT / s["work"] / "syllabus.json").exists()]
    jobs += [(f"website: {t}", ["node", str(ROOT / "tests" / t)], {}) for t in ("pages.mjs", "ai.mjs", "a11y.mjs", "qc.mjs", "visits.mjs")]
    running = []
    for name, cmd, env in jobs:
        f = tempfile.TemporaryFile("w+")
        running.append((name, f, subprocess.Popen(cmd, env={**os.environ, **env}, stdout=f, stderr=subprocess.STDOUT)))
    ok = True
    for name, f, p in running:
        ok &= p.wait() == 0
        f.seek(0)
        print(f"\n== {name}\n{f.read().rstrip()}", flush=True)
    subprocess.run(["node", str(ROOT / "tests" / "looks.mjs")])  # reports screens whose look changed; never blocks
    print("All checks passed." if ok else "Some checks FAILED — fix before publishing.")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    if "--content" in sys.argv:
        sys.exit(0 if content_checks() else 1)
    main()
