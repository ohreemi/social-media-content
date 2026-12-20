import json, re, sys, os
P = sys.argv[1]
# speech segments per line (seconds in the file), measured with silencedetect
LINES = [
  (0.15, [(0.04, 0.98, "You've got one second."), (1.25, 2.98, "Here are three hooks that stop the scroll.")]),
  (4.00, [(0.04, 1.33, "One. Lead with the result."), (1.66, 3.15, "Show the after, before the before.")]),
  (7.90, [(0.04, 0.37, "Two."), (0.46, 1.56, "Ask a burning question."), (1.99, 3.96, "Why does no one watch past three seconds?")]),
  (12.50, [(0.04, 1.05, "Three. Break the pattern."), (1.52, 2.19, "A sudden cut,"), (2.35, 4.10, "move, or sound resets attention.")]),
  (17.40, [(0.04, 0.63, "Save this,"), (0.74, 2.15, "and use one on your next post.")]),
]
words = []
for off, segs in LINES:
    for s, e, text in segs:
        ws = text.split()
        w8 = [len(re.sub(r"[^\w']", "", w)) + 1.5 for w in ws]  # weight by letters, small floor per word
        tot = sum(w8); t = s
        for w, k in zip(ws, w8):
            d = (e - s) * k / tot
            words.append({"text": w, "start": round(off + t, 3), "end": round(off + t + d, 3)})
            t += d
for i, w in enumerate(words): w["id"] = f"w{i}"
json.dump(words, open(os.path.join(P, "assets/transcript.json"), "w"), indent=1)
# groups: 2-3 words, break after punctuation, max 14 letters
import math
phrases, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r"[.,?!]$", w["text"]): phrases.append(cur); cur = []
if cur: phrases.append(cur)
groups = []
for ph in phrases:
    n = len(ph); k = math.ceil(n / 3)
    while True:
        sizes = [n // k + (1 if i < n % k else 0) for i in range(k)]
        chunks, i = [], 0
        for z in sizes: chunks.append(ph[i:i+z]); i += z
        if all(len(" ".join(x["text"] for x in c)) <= 17 for c in chunks) or k == n: break
        k += 1
    groups += chunks
html_groups, js = [], []
for gi, g in enumerate(groups):
    gs = max(0.1, g[0]["start"] - 0.06)
    nxt = groups[gi + 1][0]["start"] - 0.06 if gi + 1 < len(groups) else g[-1]["end"] + 0.6
    ge = round(min(g[-1]["end"] + 0.35, nxt), 3)
    spans = " ".join(f'<span id="cap-{w["id"]}" class="cw">{w["text"]}</span>' for w in g)
    long = " long" if len(" ".join(w["text"] for w in g)) > 14 else ""
    html_groups.append(f'    <div id="cap-g{gi}" class="cg{long}"><span class="cp">{spans}</span></div>')
    js.append(f'    tl.fromTo("#cap-g{gi}", {{ opacity: 0, scale: 0.86 }}, {{ opacity: 1, scale: 1, duration: 0.12, ease: "back.out(2)" }}, {gs:.3f});')
    for w in g:
        js.append(f'    tl.fromTo("#cap-{w["id"]}", {{ color: "#ffffff" }}, {{ color: "#ffd23f", duration: 0.05 }}, {w["start"]:.3f});')
    js.append(f'    tl.to("#cap-g{gi}", {{ opacity: 0, duration: 0.08, ease: "power2.in" }}, {ge - 0.08:.3f});')
    js.append(f'    tl.set("#cap-g{gi}", {{ opacity: 0, visibility: "hidden" }}, {ge:.3f});')
cap = f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cg {{
      position: absolute; left: 120px; top: 1120px; width: 768px; opacity: 0;
      text-align: center; overflow: visible; transform-origin: 50% 50%;
      font-family: "Archivo Black"; font-size: 64px; line-height: 1.1; letter-spacing: -0.01em;
    }}
    .cg.long {{ font-size: 54px; }}
    .cp {{ display: inline-block; padding: 10px 26px 14px; border-radius: 22px; background: rgba(14, 14, 16, 0.88); }}
    .cw {{ color: #fff; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(html_groups)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
'''
open(os.path.join(P, "compositions/captions.html"), "w").write(cap)
print(len(words), "words,", len(groups), "groups:", [" ".join(w["text"] for w in g) for g in groups])
