"""ASG300: Cutling on MacPip's chart of all 888 Mac apps. Seven pictures from one data file.

The idea: MacPip's chart is left as drawn, set back to a pale field, and one icon is lifted out of it in
full colour with a black tag tied on. The tag is the shape on Cutling's own icon, so the only thing added
to the chart is the app's own mark. Slides zoom in: all 888, the "worth paying for" corner, the one icon.

Run: python3 build.py <work dir> [ship]
Every picture renders into the work dir; "ship" also copies them next to this folder (../).
Values come from set.json only. chart.jpg is MacPip's chart (Justinas Rolando, x.com/JustinasRoland0/status/2127267126415102296).
"""
import json, pathlib, shutil, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
SET = json.loads((HERE / "set.json").read_text())
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
C = SET["chart"]; BG = C["bg"]; INK = SET["ink"]


def render(im, work):
    W, H = im["w"], im["h"]
    v = im["view"]; s = W / v["span"]; x0, y0 = v["x0"], v["y0"]

    def fx(x): return (x - x0) * s
    def fy(y): return (y - y0) * s

    def chart(left, top, extra=""):
        return (f'<img src="{C["file"]}" style="position:absolute;left:{left}px;top:{top}px;'
                f'width:{C["w"]*s}px;height:{C["h"]*s}px;{extra}">')

    def window(rect, cls=""):
        a, b, c, d = rect
        return (f'<div class="{cls}" style="position:absolute;left:{fx(a)}px;top:{fy(b)}px;width:{(c-a)*s}px;'
                f'height:{(d-b)*s}px;overflow:hidden">{chart(-a*s, -b*s)}</div>')

    blur = f'filter:blur({im["blur"]}px);' if im.get("blur") else ""
    parts = [chart(-x0 * s, -y0 * s, blur)]
    parts.append(f'<div style="position:absolute;inset:0;background:{BG};opacity:{im["fade"]}"></div>')
    for m in im.get("mask", []):
        a, b, c, d = m
        parts.append(f'<div style="position:absolute;left:{fx(a)}px;top:{fy(b)}px;width:{(c-a)*s}px;height:{(d-b)*s}px;background:{BG}"></div>')
    for k in im.get("keep", []):
        r = C["keep"][k]
        if any(m[0] <= r[0] and m[1] <= r[1] and m[2] >= r[2] and m[3] >= r[3] for m in im.get("mask", [])):
            continue
        parts.append(window(r))

    cx, cy = fx(C["cutling"][0]), fy(C["cutling"][1])
    hs = im["hero"]["size"]

    # the tag: hole centre sits at (cx+dx, cy+dy); the body runs right from the hole and turns about it
    t = im["tag"]; hx, hy = cx + t["dx"], cy + t["dy"]
    big = t["lines"][0]["px"]; pad = t.get("pad", 1.0)
    hole = round(big * 0.30); padl = round(big * 0.34 * pad); padr = round(big * 0.56 * pad)
    padv = round(big * (0.24 if len(t["lines"]) == 1 else 0.36)); gap = round(big * 0.30)
    lines = ""
    for i, ln in enumerate(t["lines"]):
        lines += (f'<span style="display:block;font-size:{ln["px"]}px;font-weight:{ln.get("weight", 600)};'
                  f'letter-spacing:{"-.025em" if i == 0 else "-.005em"};line-height:{1.0 if i == 0 else 1.2};'
                  f'margin-top:{ln.get("gap", 0)}px;color:rgba(255,255,255,{ln.get("alpha", 1)})">{ln["t"]}</span>')
    multi = len(t["lines"]) > 1
    align = "flex-start" if multi else "center"
    hole_top = f'margin-top:{round(big*0.36)}px;' if multi else ""
    # for a tag of several lines the hole sits beside the first line, so the turn point is measured from the top
    origin_y = f'{padv + round(big*0.36) + hole/2}px' if multi else "50%"
    top = f'top:{hy - (padv + round(big*0.36) + hole/2)}px;' if multi else f'top:{hy}px;translate:0 -50%;'
    parts.append(
        f'<div class="tag" style="left:{hx - padl - hole/2}px;{top}padding:{padv}px {padr}px {padv + round(big*0.06)}px {padl}px;'
        f'gap:{gap}px;align-items:{align};border-radius:{round(big*0.36)}px;transform:rotate({t["rot"]}deg);'
        f'transform-origin:{padl + hole/2}px {origin_y}">'
        f'<i style="width:{hole}px;height:{hole}px;flex:none;{hole_top}"></i><div>{lines}</div></div>')

    # the cord: two strands from behind the icon to the hole, drawn over the tag and under the icon
    cd = t["cord"]
    ex, ey = cx + hs * cd["from"][0], cy + hs * cd["from"][1]
    sw = cd.get("w", 3)
    def strand(o):
        a = (ex + cd["c1"][0] + o, ey + cd["c1"][1] + o)
        b = (hx + cd["c2"][0] - o, hy + cd["c2"][1] + o)
        return (f'<path d="M {ex:.1f} {ey:.1f} C {a[0]:.1f} {a[1]:.1f}, {b[0]:.1f} {b[1]:.1f}, {hx:.1f} {hy:.1f}" '
                f'fill="none" stroke="{INK}" stroke-width="{sw}" stroke-linecap="round"/>')
    parts.append(f'<svg style="position:absolute;left:0;top:0" width="{W}" height="{H}">{strand(0)}{strand(cd.get("spread", 6))}'
                 f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="{sw*0.95:.1f}" fill="{INK}"/></svg>')

    parts.append(f'<img src="{SET["icon"]}" style="position:absolute;left:{cx-hs/2}px;top:{cy-hs/2}px;width:{hs}px;height:{hs}px;'
                 f'filter:drop-shadow(0 {hs*0.08:.1f}px {hs*0.14:.1f}px rgba(16,48,38,.30)) drop-shadow(0 {max(1,hs*0.015):.1f}px {max(1.5,hs*0.025):.1f}px rgba(16,48,38,.28))">')

    def place(o):
        css = ""
        for side in ("left", "right", "top", "bottom"):
            if side in o: css += f"{side}:{o[side]}px;"
        return css

    if "stat" in im:
        st = im["stat"]
        parts.append(f'<div class="chip" style="{place(st)}font-size:{st["px"]}px;padding:{round(st["px"]*0.34)}px {round(st["px"]*0.7)}px {round(st["px"]*0.4)}px">{st["text"]}</div>')
    if "credit" in im:
        cr = im["credit"]; a, b, c, d = C["logo"]; ls = cr["logo_h"] / (d - b)
        logo = (f'<span style="position:relative;display:block;width:{(c-a)*ls:.1f}px;height:{cr["logo_h"]}px;overflow:hidden;flex:none">'
                f'<img src="{C["file"]}" style="position:absolute;left:{-a*ls:.1f}px;top:{-b*ls:.1f}px;width:{C["w"]*ls:.1f}px;height:{C["h"]*ls:.1f}px"></span>')
        parts.append(f'<div class="credit" style="{place(cr)}font-size:{cr["px"]}px;padding:{round(cr["px"]*0.42)}px {round(cr["px"]*0.5)}px {round(cr["px"]*0.42)}px {round(cr["px"]*0.8)}px"><span>{cr["text"]}</span>{logo}</div>')
    if "byline" in im:
        by = im["byline"]
        parts.append(f'<div style="position:absolute;right:{W - fx(by["chart_right"])}px;top:{fy(by["chart_top"])}px;font-size:{by["px"]}px;font-weight:500;color:rgba(20,20,20,.62);letter-spacing:.005em">{by["text"]}</div>')

    html = f'''<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:"Instrument Sans";src:url("{SET["font"]}") format("woff2");font-weight:400 700}}
html,body{{margin:0;background:{BG}}}
#stage{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:{BG};font-family:"Instrument Sans","Helvetica Neue",sans-serif;-webkit-font-smoothing:antialiased}}
.tag{{position:absolute;display:flex;white-space:nowrap;color:#fff;background:linear-gradient(158deg,#343434 0%,#1a1a1a 38%,#0a0a0a 100%);
 box-shadow:0 .22em .5em rgba(10,20,16,.20),0 .04em .08em rgba(10,20,16,.34),inset 0 1.5px 0 rgba(255,255,255,.16);font-size:{big}px}}
.tag i{{display:block;border-radius:50%;background:{BG};box-shadow:inset 0 2px 3px rgba(0,0,0,.55),0 1px 0 rgba(255,255,255,.14)}}
.chip{{position:absolute;white-space:nowrap;font-weight:600;color:{INK};background:{BG};border:3px solid {INK};border-radius:999px;letter-spacing:-.005em;line-height:1}}
.credit{{position:absolute;display:flex;align-items:center;gap:.5em;white-space:nowrap;font-weight:500;color:rgba(20,20,20,.72);background:{BG};border-radius:999px;line-height:1;box-shadow:0 0 0 1.5px rgba(20,20,20,.12)}}
</style><div id="stage">{"".join(parts)}</div>'''
    src = work / (im["file"].rsplit(".", 1)[0] + ".html")
    src.write_text(html)
    out = work / im["file"]
    # its own profile folder, so the render never touches the Chrome that is open on this Mac; one retry
    cmd = [CHROME, "--headless=new", f"--user-data-dir={work / 'chrome-profile'}", "--no-first-run", f"--screenshot={out}",
           f"--window-size={W},{H}", "--hide-scrollbars", "--force-device-scale-factor=1", "--disable-gpu",
           "--virtual-time-budget=5000", f"file://{src}"]
    for attempt in (1, 2, 3):
        out.unlink(missing_ok=True)
        r = subprocess.run(cmd, capture_output=True)
        if r.returncode == 0 and out.exists():
            return out
    raise SystemExit(f"Chrome did not render {out.name}: {r.stderr.decode()[-400:]}")


if __name__ == "__main__":
    work = pathlib.Path(sys.argv[1]).resolve(); work.mkdir(parents=True, exist_ok=True)
    for f in (C["file"], SET["font"], SET["icon"]):
        shutil.copy(HERE / f, work / f)
    only = [a for a in sys.argv[2:] if a != "ship"]
    for im in SET["images"]:
        if only and not any(o in im["file"] for o in only):
            continue
        out = render(im, work)
        size = subprocess.run(["magick", "identify", "-format", "%wx%h", str(out)], capture_output=True, text=True).stdout
        print(out.name, size)
        if "ship" in sys.argv:
            shutil.copy(out, HERE.parent / out.name)
