"""Checks the download zip (tools/make-download-zip.py): what's in it, and that it works on Mac, Windows
and Linux. Run by tools/run-tests.sh (python3 -I tools/tests/test_download.py)."""
import importlib.util
import pathlib
import re
import tempfile
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("make_download", ROOT / "tools" / "make-download-zip.py")
dl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dl)

passed = failed = 0


def check(ok, what):
    global passed, failed
    if ok:
        passed += 1
    else:
        failed += 1
    print(("  PASS  " if ok else "  FAIL  ") + what)


with tempfile.TemporaryDirectory() as tmp:
    out = pathlib.Path(tmp) / dl.ZIP_NAME
    dl.build(out)
    with zipfile.ZipFile(out) as z:
        names = z.namelist()
        files = [n for n in names if not n.endswith("/")]
        check(z.testzip() is None, "the zip opens and every file reads back")
        check(all(n.startswith("Marsupial Mayhem/") for n in names), "everything is inside one \"Marsupial Mayhem\" folder")
        inside = [n[len("Marsupial Mayhem/"):] for n in files]
        check("Play Marsupial Mayhem.html" in inside and "How to play.txt" in inside, "the page to double-click and How to play.txt are at the top")
        check(not any(n.startswith(("tools/", "docs/", "data/", ".")) or "/." in n or n.endswith((".md", ".command", ".py"))
                      for n in inside), "no tools, docs, notes, hidden files or the Wi-Fi share in it")
        tracked = dl.game_files()
        check(sorted(n for n in inside if n.startswith(("js/", "css/"))) == tracked, "every game file is in it, spelled as git has it")
        check(len({n.lower() for n in names}) == len(names), "no two names differ only in capital letters (Mac and Windows)")
        check(not any(dl.BAD_CHARS.search(p) for n in names for p in n.rstrip("/").split("/")), "no characters Windows refuses in any name")
        check(max(len(n) for n in names) <= 120, "short paths, so Windows can unzip it deep in a folder")
        perms = {n: (z.getinfo(n).external_attr >> 16) for n in names}
        check(all(perms[n] & 0o444 == 0o444 for n in names) and all(perms[n] & 0o111 for n in names if n.endswith("/")),
              "files readable and folders openable after unzipping on a Mac or Linux")

        page = z.read("Marsupial Mayhem/Play Marsupial Mayhem.html").decode("utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        srcs = re.findall(r'<script src="([^"]+)"', page)
        check(srcs == re.findall(r'<script src="([^"]+)"', index), "the page loads the same scripts as index.html, in order")
        check(all(s in inside for s in srcs) and "css/style.css" in inside, "every script and the stylesheet it loads is in the zip")
        check("window.MG_WEB_ONLY = true" in page and page.index("MG_WEB_ONLY") < page.index('<script src="js/'),
              "the WI-FI button is hidden (set before the game loads)")
        check("load its game files" in page and "Extract All" in page, "it says to unzip first if the game files are missing")
        check(not re.search(r'(?:src|href)="(?:https?:)?//', page), "it loads nothing from other websites")

        how = z.read("Marsupial Mayhem/How to play.txt").decode("utf-8")
        check(how.startswith("﻿") and "\r\n" in how and "\n" not in how.replace("\r\n", ""), "How to play.txt reads right in Windows Notepad (BOM, CRLF)")
        check("Extract All" in how and "Play Marsupial Mayhem" in how and "All rights reserved" in how, "How to play.txt: unzip, which file to open, copyright")
        check("Marsupial Mayhem™" in how, "the name carries ™")

# the name checks catch what would break on another computer
bad = dl.problems(["js/a.js", "js/A.js", "js/con.js", "js/what?.js", "js/end.", "x/" + "y" * 130], '<script src="js/missing.js"></script>')
check(any("capital" in b for b in bad), "spots names that differ only in capitals")
check(any("'con.js'" in b for b in bad) and any("what?" in b for b in bad) and any("'end.'" in b for b in bad), "spots names Windows refuses")
check(any("too long" in b for b in bad), "spots paths too long for Windows")
check(any("js/missing.js" in b for b in bad), "spots a script the page loads that isn't in the zip")
check(dl.problems(["js/Engine.js"], '<script src="js/engine.js"></script>') != [], "spots a script spelled with different capitals (breaks on Linux)")

readme = (ROOT / "README.md").read_text(encoding="utf-8")
check(dl.LINK in readme, "the README links to the newest download")

print(f"download: {passed} passed, {failed} failed")
