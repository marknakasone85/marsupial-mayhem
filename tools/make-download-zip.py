#!/usr/bin/env python3
"""Packs the game to download and play offline on a Mac, Windows or Linux computer.

    python3 tools/make-download-zip.py            makes dist/marsupial-mayhem.zip
    python3 tools/make-download-zip.py --release  also publishes it on GitHub as the newest release

The zip holds one folder, "Marsupial Mayhem", with "Play Marsupial Mayhem.html" (index.html with the
WI-FI button hidden: Wi-Fi games need the full folder and share-on-network.command), a "How to play.txt",
css/ and js/. Nothing else: no tools, docs, tests or hidden files. Before writing it, the script checks
that every file name works on Windows and Linux too (no case clashes, no characters Windows refuses,
short paths) and that every file the page loads is in the zip with exactly that spelling.

--release needs everything committed and pushed. It tags the pushed commit vYYYY.MM.DD (-2, -3 for a
second release that day) and uploads the zip, so the README's link to
releases/latest/download/marsupial-mayhem.zip always gets the newest one.
"""
import datetime
import pathlib
import re
import subprocess
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPO = "marknakasone85/marsupial-mayhem"
ZIP_NAME = "marsupial-mayhem.zip"
FOLDER = "Marsupial Mayhem"
PAGE = "Play Marsupial Mayhem.html"
LINK = f"https://github.com/{REPO}/releases/latest/download/{ZIP_NAME}"
WIFI_OFF = '  <script>window.MG_WEB_ONLY = true; // the download has no Wi-Fi share: that needs the full game folder</script>\n'

HOW_TO = """Marsupial Mayhem™
A comical cartoon brawler starring marsupials.

HOW TO PLAY
1. Unzip the download first. On Windows: right-click the zip and choose Extract All.
2. In the unzipped "Marsupial Mayhem" folder, double-click "Play Marsupial Mayhem".
   It opens in your web browser (Chrome, Edge, Firefox or Safari). Nothing gets installed,
   and it works without the internet.
3. Keep the js and css folders next to it: the game needs them.

YOUR PROGRESS
Progress, stickers, coins and settings are saved in that web browser on this computer.
Open the game the same way each time (same browser, same folder) to carry on where you left off.

CONTROLS
Every key is shown on screen while you play, and Pause > Controls lists them all.
Settings lets you change the keys. A game controller works too, and 2 players can share one keyboard.

WHAT'S IN IT
The whole game except Wi-Fi games, which need the full game folder (see the README on GitHub).

MORE
Play online: https://marknakasone85.github.io/marsupial-mayhem/
The game on GitHub: https://github.com/marknakasone85/marsupial-mayhem

The game collects no personal information and loads nothing from the internet.
Cartoon blood is on by default: Settings > Blood: OFF turns it into confetti.

Marsupial Mayhem™ is a trademark of Mark A. Nakasone.
Copyright © 2026 Mark A. Nakasone. All rights reserved.
Please don't copy, publish or sell the game, its characters or its artwork without permission.
"""

NOTES = f"""**Download `{ZIP_NAME}` below** (not "Source code") to play Marsupial Mayhem™ on a computer, even without the internet: Mac, Windows or Linux.

1. Unzip it. On Windows: right-click it and choose **Extract All**.
2. In the **{FOLDER}** folder, double-click **Play Marsupial Mayhem**. It opens in your web browser (Chrome, Edge, Firefox or Safari).

Everything works except Wi-Fi games, which need the full game folder (see the README). Progress is saved in that browser on that computer.

Or play it online: https://marknakasone85.github.io/marsupial-mayhem/

© 2026 Mark A. Nakasone. All rights reserved."""

BAD_CHARS = re.compile(r'[<>:"|?*\\\x00-\x1f]')
RESERVED = {"con", "prn", "aux", "nul", *(f"com{i}" for i in range(1, 10)), *(f"lpt{i}" for i in range(1, 10))}


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, check=True, capture_output=True, text=True).stdout


def game_files():
    """The tracked files under css/ and js/, spelled exactly as git has them."""
    return sorted(f for f in git("ls-files", "css", "js").splitlines() if f)


def download_page(index_html):
    """index.html with the WI-FI button hidden."""
    at = index_html.find('  <script src="js/')
    if at < 0:
        raise SystemExit("index.html has no game scripts")
    return index_html[:at] + WIFI_OFF + index_html[at:]


def problems(names, page):
    """What would break on Windows, Linux or a Mac: the zip's names (inside FOLDER) and the page's text."""
    out = []
    seen = {}
    for n in names:
        if len(FOLDER) + 1 + len(n) > 120:
            out.append(f"{n}: path too long for Windows")
        for part in n.split("/"):
            if BAD_CHARS.search(part) or part != part.rstrip(" .") or part.split(".")[0].lower() in RESERVED:
                out.append(f"{n}: Windows can't use the name {part!r}")
        low = n.lower()
        if low in seen:
            out.append(f"{n} and {seen[low]} differ only in capital letters (a Mac or Windows keeps just one)")
        seen[low] = n
    # every file the page loads must be in the zip, spelled exactly (Linux cares about capitals)
    have = set(names)
    for ref in re.findall(r'(?:src|href)="([^"]+)"', page):
        if re.match(r"^(data:|https?:|#)", ref):
            continue
        if ref not in have:
            out.append(f"the page loads {ref}, which isn't in the zip with that spelling")
    for css in (n for n in names if n.endswith(".css")):
        for ref in re.findall(r"url\(['\"]?([^'\")]+)", (ROOT / css).read_text(encoding="utf-8")):
            if not re.match(r"^(data:|https?:)", ref):
                target = str(pathlib.PurePosixPath(css).parent / ref)
                if target not in have:
                    out.append(f"{css} loads {ref}, which isn't in the zip with that spelling")
    return out


def build(out_path):
    index_html = (ROOT / "index.html").read_text(encoding="utf-8")
    page = download_page(index_html)
    files = game_files()
    extra = {PAGE: page.encode("utf-8"), "How to play.txt": ("﻿" + HOW_TO).replace("\n", "\r\n").encode("utf-8")}
    names = list(extra) + files
    bad = problems(names, page)
    if bad:
        raise SystemExit("Can't make the download:\n  " + "\n  ".join(bad))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    stamp = datetime.datetime.now().timetuple()[:6]

    def entry(name, is_dir=False):
        info = zipfile.ZipInfo(f"{FOLDER}/{name}", stamp)
        info.create_system = 3  # Unix, so the permissions below apply on Macs and Linux
        info.external_attr = ((0o40755 if is_dir else 0o100644) << 16) | (0x10 if is_dir else 0)
        info.compress_type = zipfile.ZIP_STORED if is_dir else zipfile.ZIP_DEFLATED
        return info

    dirs = sorted({str(p) for f in files for p in pathlib.PurePosixPath(f).parents if str(p) != "."})
    with zipfile.ZipFile(out_path, "w") as z:
        z.writestr(entry("", True), b"")
        for d in dirs:
            z.writestr(entry(d + "/", True), b"")
        for name, data in extra.items():
            z.writestr(entry(name), data)
        for f in files:
            z.writestr(entry(f), (ROOT / f).read_bytes())
    return names


def release(zip_path):
    if git("status", "--porcelain", "--untracked-files=no").strip():
        raise SystemExit("Commit everything first: the release is made from the pushed commit.")
    git("fetch", "-q", "origin", "main")
    head, pushed = git("rev-parse", "HEAD").strip(), git("rev-parse", "origin/main").strip()
    if head != pushed:
        raise SystemExit("Push first: this computer's commit isn't on GitHub yet.")
    today = datetime.date.today()
    taken = set(re.findall(r"refs/tags/(\S+)", git("ls-remote", "--tags", "origin")))
    tag, n = f"v{today:%Y.%m.%d}", 1
    while tag in taken:
        n += 1
        tag = f"v{today:%Y.%m.%d}-{n}"
    title = f"Marsupial Mayhem™ ({today.day} {today:%B %Y})"
    subprocess.run(["gh", "release", "create", tag, str(zip_path), "--repo", REPO, "--target", head,
                    "--title", title, "--notes", NOTES, "--latest"], cwd=ROOT, check=True)
    git("fetch", "-q", "--tags", "origin")
    print(f"Released {tag}. Download link: {LINK}")


def main():
    out = ROOT / "dist" / ZIP_NAME
    names = build(out)
    print(f"Made dist/{ZIP_NAME} ({out.stat().st_size / 1e6:.1f} MB, {len(names)} files in \"{FOLDER}/\")")
    if "--release" in sys.argv[1:]:
        release(out)


if __name__ == "__main__":
    main()
