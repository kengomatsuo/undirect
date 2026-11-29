"""Builds review.html: one page holding every ASG282 piece as it will go out, for the owner's go.

Reads pieces/*.md (split per idea), embeds the pictures, and renders markdown in the page with marked.
Run: python3 build_review.py  ->  review.html beside this file.
"""
import base64, json, pathlib, re, subprocess, tempfile

HERE = pathlib.Path(__file__).parent
P = HERE / "pieces"


def split(md, level):
    """Split a markdown file at '# Idea N' (level 1) or '## Idea N' (level 2) headings."""
    mark = "#" * level + " Idea "
    out, cur, key = {}, [], None
    for line in md.splitlines():
        m = re.match(re.escape(mark) + r"(\d+)", line)
        if m:
            if key: out[key] = "\n".join(cur)
            key, cur = int(m.group(1)), [line]
        elif line.startswith("#" * level + " ") and not line.startswith("#" * (level + 1)) and key:
            out[key] = "\n".join(cur); key, cur = None, []
        elif key:
            cur.append(line)
    if key: out[key] = "\n".join(cur)
    return out


def img(path, width=1400):
    with tempfile.TemporaryDirectory() as t:
        o = pathlib.Path(t) / "x.jpg"
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "78", "-Z", str(width), str(path), "--out", str(o)],
                       check=True, capture_output=True)
        return "data:image/jpeg;base64," + base64.b64encode(o.read_bytes()).decode()


pitches = P.joinpath("pitches.md").read_text()
listings = P.joinpath("listings-and-posts.md").read_text()
zenn = P.joinpath("zenn-fake-close.md").read_text() if P.joinpath("zenn-fake-close.md").exists() else "_Still being written._"
sec = {**split(pitches, 1), **split(listings, 2), 15: "# Idea 15: the Japanese fake × teardown on Zenn\n\n" + zenn}
pre_pitch = pitches.split("# Idea 7")[0]
pre_list = listings.split("## Idea 14")[0]
tail_pitch = pitches[pitches.find("# What was not checked"):] if "# What was not checked" in pitches else ""
tail_list = listings[listings.find("## Not checked"):] if "## Not checked" in listings else ""

IDEAS = [
    # id, title, recipients, can go, state
    (7, "Holiday “fix your parents’ phone” writers", "CyberGuy, Jamey Tucker, Larry Magid, AARP Tech Guru, The Gadgeteer, Kim Komando (your call)", "Dec 1, when Undirect is $1.99 again and its site is back (each message links /demo/)", "wait"),
    (9, "Free clipboard-manager seekers → Cutling’s free Mac app", "awesome-mac pull request, MacUpdate, AlternativeTo", "When GitHub and cutling.matsuokengo.com are back: every piece links the free download there", "blocked"),
    (14, "Maker account on Mastodon and Bluesky", "iosdev.space (@monholtco), Bluesky (matsuokengo.com)", "Now: sign-up tab open in Chrome, you type the password", "now"),
    (15, "Japanese fake × teardown", "Zenn (Tech), then Hatena Bookmark finds it", "When the GitHub source link works again, and after one iPhone check of the code", "blocked"),
    (19, "One-page e-safety guide for parents", "Knowsley CLCs, Parent Zone, Childnet, Internet Matters, PTO Today", "When undirect.matsuokengo.com is back (the guide went live, then the site went down)", "blocked"),
    (21, "Ring of indie Safari extensions", "Wipr 2, Noir, Vinegar, Hush, Amplosion, Sink It makers", "When undirect.matsuokengo.com is back: the ring block switches on, then the emails go", "blocked"),
    (22, "Three free Shortcuts on RoutineHub", "routinehub.co (needs a free account)", "Dec 10, when Cutling is free to download", "wait"),
    (23, "Cutling 2.0 to the indie columns", "9to5Mac Indie App Spotlight (Michael Burkhardt), Indie Dev Monday", "9to5Mac when 2.0 is live; Indie Dev Monday Dec 10; both once cutling.matsuokengo.com is back", "wait"),
    (24, "Public TestFlight betas on Departures", "departures.to (email link, no password)", "After Apple’s Beta App Review of each public link", "wait"),
]

ALERT = ("GitHub suspended the kengomatsuo account on Nov 29 (checked 21:25 WIB). undirect.matsuokengo.com and cutling.matsuokengo.com return 404, "
         "including the App Store support and privacy pages, the free Mac download and the new /parents guide, and nothing can be pushed. "
         "Pieces that link those pages are marked blocked. The appeal is yours at support.github.com; moving both sites to Cloudflare Pages is its own job.")

pics = {
    19: [("The guide, as printed (A4)", img(P / "esafety-guide-preview.png", 1200))],
    21: [("Ring block on Undirect’s English home, desktop (built, switched off until your go)", img(P / "ring-block-desktop.png")),
         ("Same block at phone width", img(P / "ring-block-phone.png", 800))],
}

extra = {
    15: "**Settle before publishing:** the article links the GPL source on GitHub, dead while the account is suspended. Its code was run only in headless WebKit; a six-page kit in pieces/zenn-fake-close-repro/ is ready for one pass on your iPhone with Block Pop-ups on. The top box says the author makes an extension against this trick, so it does not read as a hidden ad; the owner notes under the article say which two sentences to delete if you would rather not.",
    9: "**Done already:** Cutling’s README said “All Rights Reserved” while its LICENSE is GPL-3.0, and its clone URL was a placeholder. Both fixed, and it now points to the free Mac download, so awesome-mac reviewers see the truth.",
    14: "**At your go:** the iosdev.space sign-up tab is open in Chrome on the server’s rules. You press Accept; I fill username, email (hello@monholt.com) and the reason; you type the password. Bluesky: I fill the email, you type the password and date of birth and pass its captcha; I then set the matsuokengo.com handle by DNS.",
    19: "**Built and deployed:** /parents and its A4 PDF returned 200 at 21:1x WIB, then the whole site went to 404 when GitHub suspended the account.",
    21: "**Built:** the block is in the site generator behind RING_LIVE = False. Your go flips it, deploys, then the six emails go. The heading says “I use”, so it assumes you install them ($11.96 for the four paid ones).",
    22: "**Built:** the three Shortcuts are signed (anyone can import) in shortcuts/. RoutineHub needs each as an iCloud link, made from your Shortcuts library at your go. Not yet checked: import into the Shortcuts app with Cutling installed (the Mac access card timed out).",
    24: "**Ready to run at your go:** Support/AppStore/testflight_public.py makes an external “Public” group with a capped public link for Cutling 2.0 (build 63.2) and Undirect 1.1.3 (build 27) and sends each to Beta App Review. Neither app has a public link today. A TestFlight build expires after 90 days, so the listing needs a fresh build by then.",
}

data = {
    "ideas": [dict(id=i, title=t, to=r, when=w, state=s) for i, t, r, w, s in IDEAS],
    "sections": {str(k): v for k, v in sec.items()},
    "alert": ALERT,
    "pre": pre_pitch + "\n\n" + pre_list,
    "tail": tail_pitch + "\n\n" + tail_list,
    "pics": {str(k): v for k, v in pics.items()},
    "extra": {str(k): v for k, v in extra.items()},
}

html = (HERE / "review.tpl.html").read_text().replace("/*DATA*/null", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
(HERE / "review.html").write_text(html)
print("review.html", len(html) // 1024, "KB; ideas with text:", sorted(k for k in sec))
