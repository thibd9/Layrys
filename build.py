#!/usr/bin/env python3
"""Assemble src/ in two forms of the same app:
   index.html   one file, pictures included: it opens with a double click, without a server or a network
   site/        the same app in several files (page, style, engine, interface, pictures): the form that is published"""
import base64, json, pathlib, re, shutil, urllib.parse
root = pathlib.Path(__file__).parent
src = root / "src"
head = (src / "head.html").read_text()
# the dark tokens are written once and emitted for the system preference and for the explicit choice
m = re.search(r"/\*DARK\{\*/(.*?)/\*\}DARK\*/", head, re.S)
if m:
    d = m.group(1)
    head = head[:m.start()] + '@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) {' + d + '}\n}\n:root[data-theme="dark"] {' + d + '}' + head[m.end():]
body = (src / "body.html").read_text()
modules = [(f, (src / f).read_text()) for f in ["shader.js", "data.js", "assets.js", "engine.js", "pics.js", "film.js", "shapes.js", "mock3d.js", "clear3.js", "mock3t.js", "dielines.js", "pdf.js", "print.js", "app.js", "extras.js", "glare.js", "mockups.js", "thumbs.js", "label.js", "mock_ui.js", "gallery.js", "create.js", "help.js", "stack.js", "moves.js", "stagefx.js", "video.js", "studio.js", "undo.js", "tour.js", "home.js"]]
# three.js (MIT, see vendor/THREE-LICENSE) is taken as it is, in its own script, so the page still works without a network
three = (root / "vendor" / "three.min.js").read_text()
assert "</script" not in three
meta, css = head.split("<style>", 1)
css = css.split("</style>", 1)[0]
icon = '<link rel="icon" href="data:image/svg+xml,' + urllib.parse.quote((src / 'icon.svg').read_text()) + '">\n'
top = '<!doctype html>\n<html lang="fr" class="is-loading">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'

# shown until the scripts have arrived; a file that does not arrive is said, instead of a page that never opens
boot = '<p class="boot" id="boot" role="status">Ouverture de LAYRIS…</p>\n'
watch = """<script>(() => {
  const root = document.documentElement; let said = "";
  const say = t => { said = said || t; const b = document.getElementById("boot"); if (b && root.classList.contains("is-loading")) { b.textContent = said; b.classList.add("is-off"); } };
  addEventListener("error", e => { if (e.target && e.target.tagName === "SCRIPT") { root.dataset.off = "1"; say("Un fichier de l'application n'est pas arrivé. Vérifie ta connexion, puis recharge la page."); } }, true);
  addEventListener("DOMContentLoaded", () => { if (said) say(said); });
  addEventListener("load", () => setTimeout(() => say(root.classList.contains("is-loading") ? "L'application n'a pas démarré. Recharge la page, ou essaie avec un navigateur à jour." : ""), 6000));
})();</script>
"""

# ---- one file
script = "<script>\n" + three + "\n</script>\n<script>\n(() => {\n  \"use strict\";\n" + "\n".join(t for _, t in modules) + "\n})();\n</script>\n"
standalone = top + watch + icon + meta + "<style>" + css + "</style>\n</head>\n<body>\n" + boot + body + script + "</body>\n</html>\n"
(root / "index.html").write_text(standalone)

# ---- several files
site = root / "site"
if site.exists(): shutil.rmtree(site)
def put(path, data):
    p = site / path; p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(data if isinstance(data, bytes) else data.encode())
text = dict(modules)
DATA = r'data:image/webp;base64,([A-Za-z0-9+/=]+)'
def picture(path, b64): put(path, base64.b64decode(b64)); return path
text["assets.js"] = re.sub(r'(id: "([a-z0-9]+)"[^\n]*?src: ")' + DATA, lambda m: m.group(1) + picture(f"img/{m.group(2)}.webp", m.group(3)), text["assets.js"])
text["assets.js"] = re.sub(r'(BACK_OFFICIAL_SRC = ")' + DATA, lambda m: m.group(1) + picture("img/dos.webp", m.group(2)), text["assets.js"])
text["thumbs.js"] = re.sub(r'"([a-z0-9]+)":\s*"' + DATA, lambda m: f'"{m.group(1)}":"' + picture(f"img/maquettes/{m.group(1)}.webp", m.group(2)), text["thumbs.js"])
# the engine: these modules only need the browser, each other and three functions of the interface (tools/scope.js checks it). Each one is a script of its own;
# the interface keeps its names to itself, as in the single file, and hands over those three functions, read when they are called
ENGINE = ["shader.js", "data.js", "engine.js", "pics.js", "film.js", "shapes.js", "mock3d.js", "clear3.js", "mock3t.js", "dielines.js", "pdf.js", "label.js", "moves.js", "stagefx.js", "video.js"]
SHARED = ["fmtDims", "paceScale", "paceLevel"]
put("js/three.min.js", three)
for f in ENGINE: put("js/" + f, '"use strict";\n' + text[f])
put("js/interface.js", '(() => {\n  "use strict";\n  Object.defineProperties(globalThis, { ' + ", ".join(f"{n}: {{ get: () => {n} }}" for n in SHARED) + " });\n" + "\n".join(text[f] for f, _ in modules if f not in ENGINE) + "\n})();\n")
put("css/layris.css", css.strip() + "\n")
# the artifact's frame gives a page these few rules when it is a fragment; a complete page brings its own
frame = ":root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}"
scripts = "".join(f'<script defer src="js/{f}"></script>\n' for f in ["three.min.js", *ENGINE, "interface.js"])
put("index.html", top + watch + icon + meta + f'<style>{frame}</style>\n<link rel="stylesheet" href="css/layris.css">\n' + scripts + "</head>\n<body>\n" + boot + body + "</body>\n</html>\n")
files = sorted((p.stat().st_size, str(p.relative_to(site))) for p in site.rglob("*") if p.is_file())
left = [n for _, n in files if n.endswith((".js", ".html")) and "data:image/webp" in (site / n).read_text()]
assert not left or left == ["js/interface.js"], left
print("index.html", len(standalone), "| site", len(files), "fichiers,", sum(s for s, _ in files) // 1024, "Ko, le plus gros :", files[-1][1], files[-1][0] // 1024, "Ko")
