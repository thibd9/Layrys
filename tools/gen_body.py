#!/usr/bin/env python3
"""Generate src/body.html (v12) from a template, reusing the settings blocks of the v11 body."""
import re
import os
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src") + os.sep
old = open(SRC + "v11/body.html", encoding="utf8").read().split("\n")
def L(a, b): return "\n".join(old[a - 1:b])
def LN(i): return next(x for x in old[143:163] if 'id="%s"' % i in x)  # one slider of the v11 body, by its id
def SL(ids): return '            <div class="kv">\n' + "\n".join(LN(i) for i in ids.split()) + "\n            </div>"

ICONS = {
 "atelier": '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M12 8.5l1.1 2.4 2.4 1.1-2.4 1.1L12 15.5l-1.1-2.4L8.5 12l2.4-1.1z"/>',
 "ruler": '<rect x="9" y="3" width="11" height="15" rx="2"/><path d="M4.5 3v15M3 3h3M3 18h3M9 21.5h11M9 20v3M20 20v3"/>',
 "film": '<rect x="3" y="6" width="12" height="12" rx="2.5"/><path d="M15 10.5l6-3v9l-6-3"/>',
 "more": '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
 "serie": '<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M5 7v12a2 2 0 0 0 2 2h8"/>',
 "scissors": '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/>',
 "cube": '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
 "undo": '<path d="M8 5L3 10l5 5"/><path d="M3 10h11a6 6 0 0 1 0 12h-3"/>',
 "redo": '<path d="M16 5l5 5-5 5"/><path d="M21 10H10a6 6 0 0 0 0 12h3"/>',
 "help": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8"/><path d="M12 17h.01"/>',
 "download": '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
 "upload": '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
 "plus": '<path d="M12 5v14M5 12h14"/>', "minus": '<path d="M5 12h14"/>',
 "trash": '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
 "type": '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
 "eye": '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 "eyeoff": '<path d="M4 4l16 16M10 6a9 9 0 0 1 2-.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.8M6.5 7.5A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 3.5-.7"/>',
 "up": '<path d="M6 14l6-6 6 6"/>', "down": '<path d="M6 10l6 6 6-6"/>', "left": '<path d="M14 6l-6 6 6 6"/>', "right": '<path d="M10 6l6 6-6 6"/>',
 "flip": '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
 "zoomin": '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M11 8.5v5M8.5 11h5"/>',
 "zoomout": '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M8.5 11h5"/>',
 "search": '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
 "fit": '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>',
 "play": '<path d="M8 5.5v13l11-6.5z"/>', "pause": '<path d="M8.5 5.5v13M15.5 5.5v13"/>', "image": '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 17.5l5-5 4 4 2.5-2.5 4.5 4.5"/>', "hand": '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
 "compare": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 3v18"/>',
 "proof": '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
 "copy": '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 "edit": '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 "expand": '<path d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"/>', "shrink": '<path d="M4 9h5V4M20 9h-5V4M15 20v-5h5M9 20v-5H4"/>', "panel": '<path d="M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zM14.5 4.5v15"/>',
 "close": '<path d="M6 6l12 12M18 6L6 18"/>', "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 "layers": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
 "sliders": '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
 "target": '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3"/>',
 "swatch": '<path d="M5 4h6v13a3 3 0 0 1-6 0z"/><path d="M11 7.5l4.2-2.4 3 5.2L11 14.5"/><path d="M12.5 17.5H20v-6h-2.2"/><path d="M8 17h.01"/>',
 "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
 "moon": '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
 "auto": '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
 "rotate": '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
 "home": '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
 "camera": '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 "sparkle": '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
 "palette": '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.9 2-2 0-1.4 1-2 2.2-2H18a3 3 0 0 0 3-3c0-6-4-9-9-9z"/><path d="M7.5 12h.01M9.5 7.5h.01M14.5 7h.01"/>',
 "brush": '<path d="M14 4l6 6-8 8H6v-6z"/><path d="M6 18l-2.5 2.5"/>',
 "wand": '<path d="M5 19L16 8M14 6l4 4"/><path d="M18 3v3M16.5 4.5h3M6 5v2M5 6h2"/>',
 "rect": '<rect x="4" y="6" width="16" height="12" rx="1" stroke-dasharray="3 2.5"/>',
 "shuffle": '<path d="M3 7h3.5c3 0 4.5 2 6 5s3 5 6 5H21M21 17l-3-3M21 17l-3 3M3 17h3.5c1.4 0 2.5-.5 3.4-1.300M21 7h-2.500c-1.400 0-2.500.5-3.400 1.300M21 7l-3-3M21 7l-3 3"/>',
 "card": '<rect x="6" y="3" width="12" height="18" rx="2"/>',
 "fan": '<rect x="9.5" y="4" width="8" height="12" rx="1.5" transform="rotate(16 13.5 18)"/><rect x="8" y="4" width="8" height="12" rx="1.5"/><rect x="6.500" y="4" width="8" height="12" rx="1.5" transform="rotate(-16 10.5 18)"/>',
 "row": '<rect x="2.5" y="6" width="5.5" height="12" rx="1"/><rect x="9.25" y="6" width="5.5" height="12" rx="1"/><rect x="16" y="6" width="5.5" height="12" rx="1"/>',
 "grid": '<rect x="4" y="3" width="4.600" height="5.400" rx=".8"/><rect x="9.700" y="3" width="4.600" height="5.400" rx=".8"/><rect x="15.400" y="3" width="4.600" height="5.400" rx=".8"/><rect x="4" y="9.300" width="4.600" height="5.400" rx=".8"/><rect x="9.700" y="9.300" width="4.600" height="5.400" rx=".8"/><rect x="15.400" y="9.300" width="4.600" height="5.400" rx=".8"/><rect x="4" y="15.600" width="4.600" height="5.400" rx=".8"/><rect x="9.700" y="15.600" width="4.600" height="5.400" rx=".8"/><rect x="15.400" y="15.600" width="4.600" height="5.400" rx=".8"/>',
 "case": '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="7.500" y="5.500" width="9" height="13" rx="1"/>',
 "slab": '<rect x="5" y="2" width="14" height="20" rx="2"/><rect x="7.500" y="9" width="9" height="11" rx="1"/><path d="M8 5.500h8"/>',
 "block": '<rect x="3" y="4" width="18" height="16" rx="1.5"/><rect x="8.500" y="7" width="7" height="10" rx="1"/><path d="M5.500 6.500h.01M18.500 6.500h.01M5.500 17.500h.01M18.500 17.500h.01" stroke-width="2.200"/>',
 "frame": '<rect x="3" y="3" width="18" height="18" rx="1"/><rect x="6" y="6" width="12" height="12"/><rect x="9" y="8" width="6" height="8" rx="1"/>',
 "booster": '<path d="M7 5h10v14H7z"/><path d="M7 5l1-2h8l1 2M7 19l1 2h8l1-2"/>',
 "mat": '<rect x="2.500" y="6" width="19" height="12" rx="2"/><rect x="6" y="9" width="4" height="6" rx=".8"/><path d="M13 12h5"/>',
 "coin": '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="5.200"/><path d="M12 9.800v4.400M10.200 12h3.600"/>',
 "boxo": '<path d="M3 9l2-4h14l2 4v10H3z"/><path d="M3 9h18M9 13h6"/>',
 "tin": '<rect x="3" y="7" width="18" height="12" rx="3"/><path d="M3 11h18M9 5h6"/>',
 "book": '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><path d="M9 8h6"/>',
 "pile": '<path d="M4 16l8 3 8-3M4 13l8 3 8-3"/><path d="M12 5l8 3-8 3-8-3z"/>',
}
def ic(n, small=False):
    return '<svg class="ic%s" aria-hidden="true"><use href="#i-%s"/></svg>' % (" s" if small else "", n)
SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">' + "".join('<symbol id="i-%s" viewBox="0 0 24 24">%s</symbol>' % (k, v) for k, v in ICONS.items()) + "</svg>"

tile = '<span class="logo__tile"><svg viewBox="0 0 88 100" aria-hidden="true"><path d="M79.124 10.5768C80.8385 10.5768 82.3303 11.143 83.1102 12.0824C83.593 12.6673 83.7601 13.333 83.6116 14.1294L74.5683 63.641C74.3702 64.7111 73.7451 65.6754 72.8414 66.2789L44.2322 85.5161C40.4255 88.0795 35.9874 89.4482 31.4008 89.4855L9.01241 89.6597H8.94432C7.16786 89.6597 5.70088 89.0936 4.90859 88.1106C4.37627 87.4511 4.20915 86.6298 4.40722 85.6841L15.0722 35.5255C15.295 34.4865 15.8954 33.5906 16.7744 32.9995L43.248 15.1995C47.7418 12.1758 52.9784 10.5768 58.3882 10.5768H79.124ZM79.124 6.22168H58.3882C52.1427 6.22168 46.0334 8.08816 40.8402 11.5785L14.3666 29.3785C12.5591 30.598 11.2902 32.4707 10.8384 34.6109L0.179604 84.7758C-0.903607 89.8651 3.03928 94.0149 8.95051 94.0149C8.98146 94.0149 9.01241 94.0149 9.04955 94.0149L31.438 93.8407C36.854 93.7971 42.1401 92.1608 46.6462 89.1371L75.2554 69.8999C77.1371 68.6369 78.4245 66.6647 78.8331 64.4311L87.8763 14.9195C88.7491 10.1289 84.8124 6.2279 79.124 6.2279V6.22168Z" fill="#fff"/><path d="M68.9789 99.8197C74.884 99.7761 80.4672 95.5641 81.3956 90.481L84.3791 74.1431L45.9282 100L68.9789 99.8197Z" fill="#fff"/><path d="M21.1318 0C15.3815 0 9.84168 3.93206 8.81417 8.74759L5.3479 25.0544L42.6103 0H21.1256H21.1318Z" fill="#fff"/><path d="M39.658 71.0882C39.2433 65.7127 39.8375 61.1336 37.1635 56.9527C34.3162 52.498 29.4387 50.6937 23.9421 49.8165C38.1662 47.3154 43.9475 41.7595 48.7879 28.1155C48.986 33.3354 48.3237 38.3003 50.7996 42.6367C53.4797 47.3278 58.5368 48.7837 64.0642 49.804C50.4096 52.2678 45.0307 58.253 39.6642 71.0882H39.658Z" fill="#fff"/></svg></span>'
# the LAYRIS wordmark, read from the brand file (src/logo-layris.svg): its second group holds the six letters
import re as _re, pathlib as _pl
_logo = (_pl.Path(__file__).resolve().parent.parent / "src" / "logo-layris.svg").read_text()
_groups = _re.findall(r'<g clip-path[^>]*>(.*?)</g>', _logo, _re.S)
word = '<svg class="logo__word" viewBox="26.66 5.775 76.33 11.873" role="img" aria-label="Layris" fill="currentColor">' + "".join('<path d="%s"/>' % d for d in _re.findall(r' d="([^"]+)"', _groups[1])) + '</svg>'
mark = '<svg class="brand__mark" viewBox="0 0 53 60" aria-hidden="true" fill="currentColor"><path d="M47.6542 6.34599C48.6868 6.34599 49.5852 6.68569 50.0549 7.24937C50.3457 7.60027 50.4464 7.99969 50.3569 8.47751L44.9104 38.1845C44.7911 38.8265 44.4146 39.4052 43.8703 39.7673L26.6398 51.3096C24.3471 52.8476 21.6742 53.6688 18.9118 53.6912L5.42788 53.7958H5.38687C4.31696 53.7958 3.43344 53.4561 2.95626 52.8662C2.63566 52.4705 2.535 51.9778 2.6543 51.4104L9.07752 21.3152C9.21173 20.6918 9.57334 20.1542 10.1027 19.7996L26.0471 9.11958C28.7535 7.30536 31.9074 6.34599 35.1656 6.34599H47.6542ZM47.6542 3.73291H35.1656C31.4041 3.73291 27.7246 4.8528 24.5969 6.947L8.65254 17.627C7.56398 18.3587 6.79976 19.4823 6.52762 20.7664L0.108121 50.8654C-0.544267 53.9189 1.83042 56.4088 5.3906 56.4088C5.40924 56.4088 5.42788 56.4088 5.45025 56.4088L18.9342 56.3043C22.1961 56.2782 25.3798 55.2964 28.0937 53.4822L45.3242 41.9398C46.4575 41.182 47.2329 39.9987 47.4789 38.6586L52.9255 8.9516C53.4511 6.07721 51.0801 3.73664 47.6542 3.73664V3.73291Z"/><path d="M41.5441 59.8918C45.1005 59.8657 48.4631 57.3384 49.0223 54.2886L50.8192 44.4858L27.6613 60.0001L41.5441 59.8918Z"/><path d="M12.7272 0C9.26392 0 5.92743 2.35924 5.30859 5.24855L3.22095 15.0327L25.6631 0H12.7234H12.7272Z"/><path d="M23.8849 42.653C23.6351 39.4277 23.993 36.6803 22.3825 34.1717C20.6677 31.4989 17.7301 30.4163 14.4197 29.89C22.9865 28.3893 26.4684 25.0558 29.3836 16.8694C29.5029 20.0013 29.104 22.9803 30.5952 25.5821C32.2094 28.3968 35.2551 29.2703 38.5841 29.8825C30.3603 31.3608 27.1207 34.9519 23.8886 42.653H23.8849Z"/></svg>'
add_kind = re.search(r'<select id="addKind".*?</select>', old[200]).group(0).replace('<option value="text">', '<option value="finish">Couche de finition sur l\'image</option><option value="text">')

GLYPHS = [("⤓ ", ic("download", True) + " "), ("⤒ ", ic("upload", True) + " "), ("✦ ", ic("sparkle", True) + " "), ("⛶ ", ic("fit", True) + " "), ("✎ ", ic("brush", True) + " "), ("⚙ ", ""), ("↶ ", ic("undo", True) + " "), ("▭ ", ic("rect", True) + " "), ("⌗ ", ic("scissors", True) + " ")]
def clean(s):
    for a, b in GLYPHS: s = s.replace(a, b)
    s = re.sub(r'<p class="kicker"[^>]*>\s*\d+ / ([^<]*)</p>', r'<h2>\1</h2>', s)
    s = s.replace('class="cols"', 'class="work"').replace('<aside class="col">', '<aside class="col side">')
    return s

help_inner = clean(L(16, 25)).replace(
    "1. Importe ton illustration (ou dépose-la sur la carte). 2. Choisis une finition dans le nuancier. 3. Indique où l'appliquer : partout, bordure, contours, sujet, ou peins la zone dans l'éditeur. 4. Ajoute d'autres cartes dans « Série », décline les raretés. 5. Vérifie le contrôle avant impression, puis exporte le dossier pour l'imprimeur.",
    "Carte : choisis le format, importe ton illustration, puis pose une finition et indique sa zone. Série : ajoute tes cartes et décline les raretés. Impression : vérifie le contrôle, puis exporte le dossier pour l'imprimeur. Présenter : place la carte dans un bloc acrylique, un cadre ou un slab, ou filme-la dans le Studio.")
editor = clean(L(410, 438)).replace('<div><p class="kicker" style="margin:0">Éditeur de zone</p><h2 id="meTitle">—</h2></div>', '<div><h2>Éditeur de zone</h2><p class="note" id="meTitle">—</p></div>').replace('✦ Baguette', ic("wand", True) + ' Baguette').replace(ic("sparkle", True) + ' Baguette', ic("wand", True) + ' Baguette')
plans = '    <div class="plans plx">\n      <div class="panel plx__main">\n        <div class="plx__head">\n          <div class="plx__ttl"><div><h2>Ce que reçoit l\'imprimeur</h2><p class="note" id="plShown">Le visuel du recto, avec ses repères.</p></div></div>\n          <div class="seg" id="dielineOpts"></div>\n        </div>\n        <div class="plx__tools">\n          <b class="plx__name" id="dlTitle">Carte</b>\n          <div class="seg" id="plMode" role="group" aria-label="Affichage d\'un masque"><button type="button" data-plmode="over" aria-pressed="true" title="Le masque en couleur, posé sur le visuel">Sur le visuel</button><button type="button" data-plmode="alone" aria-pressed="false" title="Le fichier tel que l\'imprimeur le reçoit">Fichier seul</button></div>\n          <span class="spacer"></span>\n          <div class="seg" id="dlArtSeg"><button type="button" data-art="1" aria-pressed="true">Avec le visuel</button><button type="button" data-art="0" aria-pressed="false">Lignes seules</button></div>\n        </div>\n        <div class="sheet" id="dielineView"></div>\n        <div class="sheet__foot"><span id="dlFoot"></span></div>\n      </div>\n      <div class="plx__side">\n        <section class="panel plx__sec" aria-labelledby="plH2">\n          <div class="plx__ttl"><div><h2 id="plH2">Calques envoyés à l\'imprimeur</h2><p class="note">Un fichier par ligne. Clique sur une ligne pour la voir sur la feuille, décoche-la pour ne pas l\'exporter.</p></div></div>\n          <div class="pll" id="plLayers"></div>\n          <p class="note" id="plNote"></p>\n        </section>\n        <section class="panel plx__sec" id="preAcc" aria-labelledby="plH3">\n          <div class="plx__ttl"><div><h2 id="plH3">Contrôle avant impression <span class="badge" id="preBadge">—</span></h2><p class="note">Ce que l\'application vérifie pour toi avant l\'envoi.</p></div></div>\n          <div class="pre" id="preflight"></div>\n        </section>\n        <section class="panel plx__sec" aria-labelledby="plH4">\n          <div class="plx__ttl"><div><h2 id="plH4">Autres fichiers</h2><p class="note">Un seul document à la fois, sans le dossier complet.</p></div></div>\n          <div class="plx__exp">\n            <button type="button" class="btn" data-export="pdf" id="plPdf">[[download.s]] PDF prêt à imprimer</button>\n            <button type="button" class="btn" data-export="impose" id="plImpose">[[grid.s]] Planche d\'imposition (PDF)</button>\n          </div>\n          <div class="plx__exp plx__exp--sub">\n            <button type="button" class="link-btn" id="dlExportSvg">[[scissors.s]] Plan de découpe (SVG)</button>\n            <button type="button" class="link-btn" id="dlPrint">Imprimer le plan à 100 %</button>\n            <button type="button" class="link-btn" id="dlExportPng">Visuel à plat (PNG)</button>\n          </div>\n        </section>\n        <section class="panel plx__sec plx__sec--set" aria-labelledby="plH5">\n          <div class="plx__ttl"><span class="plx__n plx__n--muted">[[sliders.s]]</span><div><h2 id="plH5">Réglages</h2><p class="note"><b id="dlDims">—</b> <span id="dlDimsNote"></span></p></div></div>\n          <details class="acc"><summary>Marges, résolution et dimensions</summary><div class="inner">\n            <div class="kv">\n              <label class="field">Fond perdu (mm)<input type="number" id="bleed" min="0" max="10" step="0.5" value="3"></label>\n              <label class="field">Zone sûre (mm)<input type="number" id="safe" min="0" max="10" step="0.5" value="3"></label>\n              <label class="field">Résolution des fichiers<select id="dpi"><option value="300">300 dpi</option><option value="600">600 dpi</option><option value="150">150 dpi (aperçu)</option></select></label>\n              <label class="field">Boosters par display<input type="number" id="packsPerBox" min="1" max="60" value="36"></label>\n            </div>\n            <div class="kv"><label class="field">Cartes par booster (toujours 12)<input type="number" id="cardsPerPack" value="12" readonly></label></div><p class="note" id="stackNote"></p>\n            <div class="kv" id="dlBooster">\n              <label class="field">Booster · largeur (mm)<input type="number" id="boosterW" min="40" max="120" step="0.5" value="67"></label>\n              <label class="field">Booster · hauteur (mm)<input type="number" id="boosterH" min="60" max="200" step="0.5" value="117"></label>\n              <label class="field">Sertissage (mm)<input type="number" id="crimp" min="5" max="20" step="0.5" value="10"></label>\n              <label class="field">Soudure dorsale (mm)<input type="number" id="fin" min="6" max="25" step="0.5" value="12"></label>\n            </div>\n            <div class="kv" id="dlBox">\n              <label class="field">Boîte · largeur (mm)<input type="number" id="boxW" min="30" max="400" step="0.5" value="135"></label>\n              <label class="field">Boîte · hauteur (mm)<input type="number" id="boxH" min="30" max="400" step="0.5" value="122"></label>\n              <label class="field">Boîte · profondeur (mm)<input type="number" id="boxD" min="10" max="300" step="0.5" value="74"></label>\n              <button type="button" class="btn small" id="boxAuto" style="align-self:end">Selon le nombre de boosters</button>\n            </div>\n          </div></details>\n          <details class="acc"><summary>Habillage du booster et de la boîte</summary><div class="inner">\n            <p class="note">Le recto de la carte sert de visuel principal ; le verso habille le dos du booster.</p>\n            <div class="kv"><label class="field">Titre du packaging<input type="text" id="packTitle" value="SÉRIE 01" maxlength="24"></label><label class="field">Sous-titre<input type="text" id="packSub" value="BOOSTER" maxlength="32"></label><label class="field">Couleur de boîte<input type="color" id="boxColor" value="#1b1d2a"></label><label class="field">Finition du sachet<select id="packFinish"><option value="h-oil">Film holographique</option><option value="h-silver">Métallisé argent</option><option value="h-secret">Holo diagonales</option><option value="h-cosmic">Holo cosmos</option><option value="i-none">Mat imprimé</option></select></label></div>\n          </div></details>\n          <details class="acc"><summary>Fabrication</summary><div class="inner">\n            <p class="note" style="font-weight:600;color:var(--ink)">Passes de fabrication de cette carte</p><ol class="passes" id="passes"></ol>\n            <p class="note">Carton 300 g, épaisseur 0,33 mm, quadri CMJN. Le dossier contient le recto et le verso avec fond perdu, un masque noir et blanc par procédé (dorure, holographique, vernis, embossage, encre), les plans SVG à l\'échelle 1:1 et une fiche technique.</p>\n            <p class="note">Booster : film imprimé à plat (deux demi-dos, recto, soudure dorsale), sertissages haut et bas non imprimés. Display : boîte à rabats « straight tuck end », collage 15 mm.</p>\n          </div></details>\n        </section>\n        <div class="panel plx__bar"><div class="plx__bart"><button type="button" class="badge" id="plBarBadge" title="Voir le contrôle avant impression">—</button><p class="note" id="plSummary"></p></div><button type="button" class="btn accent big" data-export="print" id="plZip">[[download.s]] Dossier pour l\'imprimeur (ZIP)</button></div>\n      </div>\n    </div>'
serie_p1 = clean(L(263, 271)); serie_p2 = clean(L(274, 283))

T = '''<script>(function(){try{var d=document.documentElement,t=localStorage.getItem("layrys-theme")||"light",f=localStorage.getItem("layrys-font")||"";if(t==="dark"||t==="light")d.dataset.theme=t;if(f)d.dataset.font=f;if(localStorage.getItem("layrys-rail")==="min")d.dataset.rail="min";}catch(e){}})();</script>
@@SPRITE@@
<div class="app">
  <aside class="rail">
    <button type="button" class="brand rail__brand" data-go="accueil" aria-label="LAYRIS : aller à l'accueil" title="Accueil">@@MARK@@@@WORD@@</button>
    <nav class="nav nav--pages" aria-label="Pages">
      <p class="nav__cap" id="navA">Carte</p>
      <button type="button" data-page="format" aria-pressed="false" title="Format : la taille de la carte et son carton">[[ruler]]<span>Format</span></button>
      <button type="button" data-page="image" aria-pressed="false" title="Illustration : choisir, cadrer et ajuster l'image">[[image]]<span>Illustration</span></button>
      <button type="button" data-page="atelier" aria-pressed="false" title="Finitions : les effets d'impression et leurs zones">[[sparkle]]<span>Finitions</span></button>
      <button type="button" data-page="creation" aria-pressed="false" title="Cadre et texte : en option, une bordure, un nom, des textes">[[type]]<span>Cadre et texte</span></button>
      <p class="nav__cap">Jeu</p>
      <button type="button" data-page="serie" aria-pressed="false" title="Série : les cartes du jeu, leurs raretés, leurs exemplaires">[[serie]]<span>Série</span></button>
      <button type="button" data-page="plans" aria-pressed="false" title="Impression : planche, calques, contrôle et fichiers pour l'imprimeur">[[scissors]]<span>Impression</span></button>
      <p class="nav__cap">Présentation</p>
      <button type="button" data-page="maquettes" aria-pressed="false" title="Maquettes : la carte en volume dans un booster, un slab, un cadre">[[cube]]<span>Maquettes</span></button>
      <button type="button" data-page="studio" aria-pressed="false" title="Studio : filmer la carte, mouvements, décors, effets, vidéo">[[film]]<span>Studio</span></button>
    </nav>
    <nav class="nav nav--spaces" aria-label="Espaces de travail">
      <button type="button" data-space="carte" aria-pressed="false" title="Carte : format, illustration, finitions, cadre et texte">[[card]]<span>Carte</span><small>Format, image, finitions</small></button>
      <button type="button" data-space="serie" aria-pressed="false" title="Série : les cartes du jeu, leurs raretés, leurs exemplaires">[[serie]]<span>Série</span><small>Les cartes du jeu</small></button>
      <button type="button" data-space="plans" aria-pressed="false" title="Impression : planche, calques, contrôle et fichiers pour l'imprimeur">[[scissors]]<span>Impression</span><small>Fichiers pour l'imprimeur</small></button>
      <button type="button" data-space="presenter" aria-pressed="false" title="Présenter : maquettes 3D et vidéo">[[cube]]<span>Présenter</span><small>Maquettes et vidéo</small></button>
    </nav>
    <div class="nav nav--low"><button type="button" id="tourBtn" data-page="guide" aria-pressed="false" title="Le tutoriel complet et les repères pour réussir une carte">[[book]]<span>Tutoriel</span></button></div>
    <button type="button" class="rail__proj" data-go="serie" title="Ouvrir la série"><span class="rail__thumb" id="railThumb"></span><span class="rail__pt"><b id="railTitle">Ma série</b><small id="railMeta"></small></span></button>
    <div class="rail__foot">
      <div class="menu"><button type="button" id="lookBtn" aria-label="Apparence : thème et police" title="Apparence">[[palette]]</button>
        <div class="pop" id="lookPop" hidden>
          <h3>Thème</h3>
          <div class="seg theme-seg" id="themeSeg"><button type="button" data-theme-set="auto">[[auto.s]] Auto</button><button type="button" data-theme-set="light">[[sun.s]] Clair</button><button type="button" data-theme-set="dark">[[moon.s]] Sombre</button></div>
          <h3>Police de l'interface</h3>
          <div class="fontlist" id="fontList"></div>
          <p class="note">Le choix est mémorisé sur cet appareil.</p>
        </div>
      </div>
      <div class="menu"><button type="button" id="helpBtn" aria-label="Aide et références" title="Aide et références">[[help]]</button>
        <div class="pop help-pop" id="helpPop" hidden>
@@HELP@@
        </div>
      </div>
      <button type="button" id="railToggle" aria-label="Réduire le menu" title="Réduire le menu">[[left]]</button>
    </div>
  </aside>

  <div class="main">
  <header class="top">
    <button type="button" class="brand top__brand" data-go="accueil" aria-label="LAYRIS : aller à l'accueil" title="Accueil">@@MARK@@@@WORD@@</button>
    <div class="top__title"><h1 id="pageTitle">Carte</h1><p id="pageSub">Choisis une finition et sa zone. Incline la carte pour examiner le reflet.</p></div>
    <nav class="seg ptabs" id="pageTabs" aria-label="Pages de cet espace" hidden>
      <button type="button" data-page="format" data-sp="carte" aria-pressed="false" title="La taille de la carte et son carton">Format</button>
      <button type="button" data-page="image" data-sp="carte" aria-pressed="false" title="Choisir, cadrer et ajuster l'image">Illustration</button>
      <button type="button" data-page="atelier" data-sp="carte" aria-pressed="false" title="Les effets d'impression et leurs zones">Finitions</button>
      <button type="button" data-page="creation" data-sp="carte" aria-pressed="false" title="En option : une bordure, un nom, des textes">Cadre et texte</button>
      <button type="button" data-page="maquettes" data-sp="presenter" aria-pressed="false" title="La carte en volume : booster, slab, cadre">Maquettes</button>
      <button type="button" data-page="studio" data-sp="presenter" aria-pressed="false" title="Filmer la carte : mouvements, décors, effets, vidéo">Studio</button>
    </nav>
    <span class="top__gap"></span>
    <div class="top__right">
      <button type="button" class="btn small" id="pageNext" hidden><span class="nx__l">Continuer vers </span><span class="nx__s">Vers </span><span id="pageNextT"></span> [[right.s]]</button>
      <span id="saveState" role="status" data-st="ok" title="Ton travail est enregistré sur cet appareil">Enregistré</span>
      <span class="sep"></span>
      <button type="button" class="btn icon ghost" id="undo" title="Annuler (Ctrl Z)" aria-label="Annuler">[[undo]]</button>
      <button type="button" class="btn icon ghost" id="redo" title="Rétablir (Ctrl Y)" aria-label="Rétablir">[[redo]]</button>
      <button type="button" class="btn icon ghost" id="themeBtn" title="Passer en mode sombre" aria-label="Passer en mode sombre">[[moon]]</button>
      <div class="menu"><button type="button" class="btn primary" id="exportBtn">[[download.s]] Exporter</button>
        <div class="menu__list" id="exportMenu" hidden>
@@EXPORT@@
        </div>
      </div>
    </div>
  </header>
  <div class="emptynote" id="emptyNote" role="status" hidden>[[image]]<span id="emptyNoteT"></span><button type="button" class="btn small primary" id="emptyNoteGo" data-go="image">Choisir une illustration [[right.s]]</button><label class="btn small primary" id="emptyNoteImp" for="file" hidden>[[upload.s]] Importer mon image</label></div>

  <div class="emptynote emptynote--warn" id="softNote" role="status" hidden><span id="softNoteT"></span><button type="button" class="btn small" id="softNoteOk">J'ai compris</button></div>

  <!-- ===== Accueil ===== -->
  <section class="page" id="page-accueil" hidden>
    <div class="home">
      <div class="hero" id="hero">
        <div class="hero__txt">
          <p class="hero__eye">Série en cours : <b id="homeTitle">Ma série</b><span id="homeState"></span></p>
          <h2 class="hero__title">Tes cartes, telles qu'elles sortiront de l'imprimerie.</h2>
          <p class="hero__lead">Pose de l'holo, de la dorure, du vernis ou du relief, incline la carte pour voir le reflet, puis envoie des fichiers propres à l'imprimeur.</p>
          <div class="hero__acts">
            <button type="button" class="btn primary big" id="homeGo" data-go="format"><span id="homeGoT">Commencer ma carte</span> [[right.s]]</button>
            <button type="button" class="btn big hero__alt" data-tour>[[book.s]] <span data-tour-t>Commencer le tutoriel</span></button>
          </div>
          <div class="hero__try" id="heroTry" role="group" aria-label="Essayer une finition sur la carte">
            <span class="hero__tryl">Essaie une finition</span>
            <button type="button" data-try="" aria-pressed="true">La tienne</button><button type="button" data-try="h-rainbow" aria-pressed="false">Holo</button><button type="button" data-try="f-gold" aria-pressed="false">Dorure</button><button type="button" data-try="h-lava" aria-pressed="false">Holo lave</button><button type="button" data-try="h-starfoil" aria-pressed="false">Starfoil</button><button type="button" data-try="h-shatter" aria-pressed="false">Éclats de verre</button>
          </div>
          <p class="hero__hint">Passe le pointeur sur la carte : la finition réagit à la lumière.</p>
        </div>
        <div class="hero__stage" aria-hidden="true">
          <div class="hero__cards" id="heroCards">
            <span class="hero__card hero__card--back" id="heroBack"></span>
            <span class="hero__card hero__card--mid" id="heroMid"></span>
            <canvas class="hero__card hero__card--front" id="heroCard" width="560" height="782"></canvas>
          </div>
          <span class="hero__demo" id="heroDemo" hidden>Carte d'exemple</span>
        </div>
      </div>
      <div class="home__mine" id="homeMine">
      <div class="home__sec home__sec--row"><h3>Tes cartes</h3><button type="button" class="link-btn" data-go="serie">Ouvrir la série [[right.s]]</button></div>
      <div class="hstrip" id="homeCards"></div>
      </div>
      <div class="home__sec home__sec--row"><div><h3>Les finitions</h3><p id="homeFxP">Ta carte avec dix finitions. Clique sur l'une d'elles pour la poser et la régler.</p></div><button type="button" class="link-btn" data-go="atelier">Toutes les finitions [[right.s]]</button></div>
      <div class="fxrow" id="homeFx"></div>
      <div class="home__sec"><h3>Ce que tu peux faire</h3><p>Les mêmes pages que dans le menu de gauche. Tu passes de l'une à l'autre quand tu veux, dans l'ordre qui te convient.</p></div>
      <div class="spaces">
        <article class="space"><span class="jv jv--image" aria-hidden="true"><span class="jc jthumb"></span></span><h4>Carte</h4><p>Son format, son illustration, ses finitions, et un cadre ou un texte si tu en veux.</p><div class="space__tabs"><button type="button" class="link-btn" data-go="format">Format</button><button type="button" class="link-btn" data-go="image">Illustration</button><button type="button" class="link-btn" data-go="atelier">Finitions</button><button type="button" class="link-btn" data-go="creation">Cadre et texte</button></div><button type="button" class="btn small" data-open-space="carte">Ouvrir la carte [[right.s]]</button></article>
        <article class="space"><span class="jv jv--serie" aria-hidden="true"><span class="jc jthumb" data-k="1"></span><span class="jc jthumb" data-k="2"></span><span class="jc jthumb"></span></span><h4>Série</h4><p>La liste des cartes du jeu : leurs noms, leurs raretés, le nombre d'exemplaires.</p><button type="button" class="btn small" data-open-space="serie">Ouvrir la série [[right.s]]</button></article>
        <article class="space"><span class="jv jv--print" aria-hidden="true"><span class="jprint"><span class="jc jthumb"></span></span></span><h4>Impression</h4><p>La planche et ses repères, les calques pour l'imprimeur, le contrôle, puis les fichiers.</p><button type="button" class="btn small" data-open-space="plans">Préparer l'impression [[right.s]]</button></article>
        <article class="space"><span class="jv jv--show" aria-hidden="true"><span class="slab"><span class="slab__lab"></span><span class="jc jthumb"></span></span></span><h4>Présenter</h4><p>Ta carte en volume ou en vidéo, avant même de l'imprimer.</p><div class="space__tabs"><button type="button" class="link-btn" data-go="maquettes">Maquettes</button><button type="button" class="link-btn" data-go="studio">Studio</button></div><button type="button" class="btn small" data-open-space="presenter">Présenter la carte [[right.s]]</button></article>
      </div>
      <ul class="facts" aria-label="LAYRIS en chiffres">
        <li><b id="factFx">–</b><span>finitions d'impression simulées</span></li>
        <li><b id="factMk">–</b><span>maquettes 3D à faire tourner</span></li>
        <li><b id="factFmt">–</b><span>formats de carte</span></li>
        <li><b>PDF · PNG</b><span>fichiers et masques pour l'imprimeur</span></li>
      </ul>
    </div>
  </section>

  <!-- ===== Format ===== -->
  <section class="page" id="page-format" hidden>
    <div class="work">
      <div class="work__main">
        <div class="panel fmtmain">
          <div class="fmtmain__head"><h2 id="fmtName">Format</h2><span id="formatVal">63 × 88 mm</span></div>
          <div class="fmtviz" id="fmtViz"></div>
          <div class="fmtlegend"><span><i></i>Coupe : le bord de la carte finie</span><span class="is-bleed"><i></i>Fond perdu : l'image déborde jusque-là</span><span class="is-safe"><i></i>Zone sûre : textes et éléments importants</span><span class="is-crop"><i></i>Traits de coupe, hors du visuel</span></div>
          <dl class="fmtfacts" id="fmtFacts"></dl>
          <p class="fmtstock" id="stockBtn">Carton <small>0,33 mm</small></p>
        </div>
      </div>
      <aside class="panel insp" id="fmtSide" aria-label="Format et carton">
        <div class="tabpane">
          <div><h2>Format de la carte</h2><p class="note">Choisis le format de ta carte. Le cadrage, les plans de découpe et les maquettes s'y adaptent.</p></div>
@@FORMATPOP@@
          <div><h2>Carton et laminage</h2><p class="note">Le carton, sa teinte, le laminage et la tranche se voient sur la carte et sont reportés dans la fiche pour l'imprimeur.</p></div>
@@STOCKPOP@@
        </div>
      </aside>
    </div>
  </section>

  <!-- ===== Illustration ===== -->
  <section class="page" id="page-image" hidden>
    <div class="work">
      <div class="work__main"><div id="imageStageHost"><div class="panel split" id="splitPanel" hidden><div class="stagebar"><b id="splitName">Verso</b><span class="spacer"></span><button type="button" class="btn small" id="splitSwap" title="Passe sur cette face pour la modifier">[[flip.s]] Travailler sur cette face</button></div><div class="split__stage"><canvas id="splitCv" width="640" height="894" aria-label="L'autre face de la carte"></canvas></div></div></div></div>
      <aside class="panel insp" id="imgSide" aria-label="Choisir, cadrer et ajuster l'illustration">
        <div class="tabpane">
          <section class="imgsec">
            <div class="imgsec__h"><h2 id="imgPickT">Choisir l'image</h2><div class="seg" id="splitSeg" role="group" aria-label="Affichage de la carte"><button type="button" data-split="0" aria-pressed="true">Une face</button><button type="button" data-split="1" aria-pressed="false" title="Affiche le recto et le verso en même temps">[[compare.s]] Recto et verso</button></div></div>
            <p class="note" id="crFormat"></p>
            <div class="notice" id="crNoArt" hidden>[[help.s]]<span>Aucune illustration sur cette face pour l'instant. Importe la tienne ou clique sur un exemple.</span></div>
            <div class="row"><label class="btn" id="imgImport" for="file">[[upload.s]] Importer mon image</label><button type="button" class="btn" id="crLib" title="Ouvrir la bibliothèque d'illustrations">[[grid.s]] Bibliothèque</button></div>
            <div class="imggrid" id="imgGrid"></div>
          </section>
          <section class="imgsec" id="crImg" hidden>
            <div class="imgsec__h"><h2>Cadrer</h2><label class="check" id="crImgLockLbl" title="L'image ne peut pas laisser de carton visible : elle couvre toujours la carte et son fond perdu. Décoche pour la placer librement."><input type="checkbox" id="crImgLock" checked> Carte toujours couverte</label></div>
            <p class="note">Glisse l'image sur la carte. Molette : sa taille. Flèches du clavier : réglage fin.</p>
            <div class="row" role="group" aria-label="Ajustement automatique"><button type="button" class="chip" id="crImgCover" title="Remplit la carte et son fond perdu">Remplir la carte</button><button type="button" class="chip" id="crImgContain" title="Montre toute l'image, quitte à laisser des marges">Image entière</button><button type="button" class="chip" id="crImgAuto" title="Remplit la carte et place le sujet au centre">Centrer le sujet</button></div>
            <div class="slider small"><span>Taille de l'image</span><output id="o-crImgS">100 %</output><input type="range" id="crImgS" min="20" max="300" value="100"></div>
            <div class="kv"><div class="slider small"><span>Décalage horizontal</span><output id="o-crImgX">0 %</output><input type="range" id="crImgX" min="-60" max="60" value="0"></div><div class="slider small"><span>Décalage vertical</span><output id="o-crImgY">0 %</output><input type="range" id="crImgY" min="-60" max="60" value="0"></div></div>
            <div class="imgrot"><div class="slider small"><span>Rotation</span><output id="o-crImgR">0°</output><input type="range" id="crImgR" min="-45" max="45" step="0.5" value="0"></div><div class="imgrot__q" role="group" aria-label="Quart de tour"><button type="button" class="chip" id="crImgRL" title="Quart de tour vers la gauche" aria-label="Quart de tour vers la gauche">[[undo.s]] 90°</button><button type="button" class="chip" id="crImgRR" title="Quart de tour vers la droite" aria-label="Quart de tour vers la droite">[[redo.s]] 90°</button></div></div>
            <div class="row" role="group" aria-label="Miroir"><span class="imglab">Miroir</span><button type="button" class="chip" id="crImgFH" aria-pressed="false" title="Retourne l'image de gauche à droite">[[flip.s]] Horizontal</button><button type="button" class="chip" id="crImgFV" aria-pressed="false" title="Retourne l'image de haut en bas">Vertical</button><span class="spacer"></span><button type="button" class="link-btn" id="crImgReset" title="Remet l'image droite, centrée et à la taille de la carte">Réinitialiser</button></div>
            <div class="notice" id="crImgWarn" hidden>[[help.s]]<span>L'image ne couvre plus toute la carte et son fond perdu : le carton, ou la couleur de fond, restera visible sur un bord.</span></div>
          </section>
          <section class="imgsec" id="crAdj" hidden>
            <div class="imgsec__h"><h2>Ajuster</h2><button type="button" class="link-btn" id="crAdjReset" title="Remet les réglages de l'image à zéro">Réinitialiser</button></div>
            <div class="kv"><div class="slider small"><span>Luminosité</span><output id="o-crAdjB">0</output><input type="range" id="crAdjB" min="-100" max="100" value="0"></div><div class="slider small"><span>Contraste</span><output id="o-crAdjC">0</output><input type="range" id="crAdjC" min="-100" max="100" value="0"></div></div>
            <div class="kv"><div class="slider small"><span>Saturation</span><output id="o-crAdjS">0</output><input type="range" id="crAdjS" min="-100" max="100" value="0"></div><div class="slider small"><span>Température</span><output id="o-crAdjT">neutre</output><input type="range" id="crAdjT" min="-100" max="100" value="0"></div></div>
            <div class="slider small"><span>Netteté</span><output id="o-crAdjN">70 %</output><input type="range" id="crAdjN" min="0" max="100" value="70"></div>
            <div class="imgfill"><span class="imglab">Fond derrière l'image</span><input type="color" id="crFill" value="#ffffff" aria-label="Couleur de fond derrière l'image" title="Couleur imprimée là où l'image ne couvre pas la carte"><button type="button" class="chip" id="crFillNone" aria-pressed="true" title="Pas de couleur : le carton reste nu là où l'image ne couvre pas">Carton nu</button></div>
          </section>
        </div>
      </aside>
    </div>
  </section>

  <!-- ===== Studio ===== -->
  <section class="page" id="page-studio" hidden>
    <div class="work">
      <div class="work__main">
        <div class="panel studio" id="stPanel">
          <div class="stagebar">
            <div class="cardnav"><button type="button" id="stPrev" aria-label="Carte précédente">[[left.s]]</button><span id="stName">Carte</span><button type="button" id="stNext" aria-label="Carte suivante">[[right.s]]</button></div>
            <span class="spacer"></span>
            <div class="seg" id="stFormat" aria-label="Format de la vidéo"><button type="button" data-fmt="1:1" aria-pressed="false" title="Carré, 1080 × 1080">1:1</button><button type="button" data-fmt="4:5" aria-pressed="true" title="Portrait, 1080 × 1350">4:5</button><button type="button" data-fmt="9:16" aria-pressed="false" title="Vertical, 1080 × 1920">9:16</button><button type="button" data-fmt="16:9" aria-pressed="false" title="Paysage, 1920 × 1080">16:9</button></div>
            <button type="button" class="btn small" id="stFull" aria-pressed="false" title="Plein écran (F)">[[expand.s]] Plein écran</button>
          </div>
          <div class="studio__view" id="stView"><canvas id="stCanvas" aria-label="Aperçu de l'animation"></canvas><div class="notice" id="stNoGl" hidden>[[help.s]]<span>Le Studio a besoin de WebGL, indisponible dans ce navigateur.</span></div></div>
          <div class="studio__bar">
            <button type="button" class="btn icon" id="stPlay" title="Mettre en pause" aria-label="Mettre en pause">[[pause]]</button>
            <input type="range" id="stSeek" min="0" max="1000" value="0" aria-label="Position dans l'animation">
            <output id="stTime">0 / 8 s</output>
            <label class="check"><input type="checkbox" id="stLoop" checked> Boucle</label>
          </div>
        </div>
      </div>
      <aside class="panel insp insp--flow" id="stSide" aria-label="Réglages du Studio">
        <nav class="inspnav" id="stTabs" role="tablist" aria-label="Réglages du Studio">
          <button type="button" role="tab" data-sttab="move" aria-selected="true" aria-pressed="true"><span>Mouvement</span></button>
          <button type="button" role="tab" data-sttab="cards" aria-selected="false" aria-pressed="false"><span>Cartes</span></button>
          <button type="button" role="tab" data-sttab="cam" aria-selected="false" aria-pressed="false"><span>Caméra</span></button>
          <button type="button" role="tab" data-sttab="set" aria-selected="false" aria-pressed="false"><span>Décor</span></button>
          <button type="button" role="tab" data-sttab="fx" aria-selected="false" aria-pressed="false"><span>Effets</span></button>
        </nav>
        <div class="inspflow" id="stFlow">
          <div class="stpane" data-stpane="move">
            <div class="row"><div class="chips" id="stCats" aria-label="Familles de mouvements"></div></div>
            <div class="stgrid" id="stAnims"></div>
            <div class="slider small" id="stCountW" hidden><span>Nombre de cartes</span><output id="o-stCount">5 cartes</output><input type="range" id="stCount" min="2" max="24" step="1" value="5"></div>
            <p class="note" id="stMultiNote" hidden></p>
            <details class="disc" id="stMoveMore" open><summary>Régler le mouvement</summary><div class="inner">
              <div class="kv"><label class="field">Rythme<select id="stRhythm" data-sto="rhythm"></select></label><label class="field">Sens<select id="stDir" data-sto="dir"></select></label></div>
              <label class="field">Cadence<select id="stCad" data-sto="cad"></select></label>
              <div class="slider small"><span>Répétitions dans le film</span><output id="o-stRep">1</output><input type="range" id="stRep" data-sto="rep" min="1" max="4" step="1" value="1"></div>
              <div class="slider small"><span>Pause à la fin</span><output id="o-stHold">0 s</output><input type="range" id="stHold" data-sto="hold" min="0" max="4" step="0.5" value="0"></div>
              <div class="slider small"><span>Ampleur</span><output id="o-stAmp">100 %</output><input type="range" id="stAmp" data-sto="amp" min="20" max="180" step="5" value="100"></div>
              <div class="slider small"><span>Espacement des cartes</span><output id="o-stGap">100 %</output><input type="range" id="stGap" data-sto="gap" min="100" max="160" step="5" value="100"></div>
              <div class="slider small"><span>Ouverture de l'éventail</span><output id="o-stOpen">100 %</output><input type="range" id="stOpen" data-sto="open" min="40" max="130" step="5" value="100"></div>
              <div class="slider small"><span>Décalage entre les cartes</span><output id="o-stLag">100 %</output><input type="range" id="stLag" data-sto="lag" min="40" max="160" step="5" value="100"></div>
              <div class="slider small"><span>Imprécision des piles</span><output id="o-stMess">30 %</output><input type="range" id="stMess" data-sto="mess" min="0" max="100" step="5" value="30"></div>
              <div class="kv"><div class="slider small"><span>Souplesse</span><output id="o-stFlex">100 %</output><input type="range" id="stFlex" data-sto="flex" min="0" max="220" step="5" value="100"></div><div class="slider small"><span>Courbure naturelle</span><output id="o-stCurl">18 %</output><input type="range" id="stCurl" data-sto="curl" min="0" max="100" step="2" value="18"></div></div>
              <div class="stmore" id="stPoseMore">
                <div class="kv"><div class="slider small"><span>Tours en plus</span><output id="o-stTurns">0</output><input type="range" id="stTurns" data-sto="turns" min="0" max="5" step="1" value="0"></div><div class="slider small"><span>Hauteur</span><output id="o-stLift">0 %</output><input type="range" id="stLift" data-sto="lift" min="0" max="35" step="1" value="0"></div></div>
                <div class="kv"><div class="slider small"><span>Orientation</span><output id="o-stYawO">0°</output><input type="range" id="stYawO" data-sto="yawO" min="-60" max="60" step="1" value="0"></div><div class="slider small"><span>Inclinaison</span><output id="o-stPitO">0°</output><input type="range" id="stPitO" data-sto="pitO" min="-30" max="30" step="1" value="0"></div></div>
                <div class="kv"><div class="slider small"><span>Penchée</span><output id="o-stRolO">0°</output><input type="range" id="stRolO" data-sto="rolO" min="-25" max="25" step="1" value="0"></div><div class="slider small"><span>Balancement</span><output id="o-stSway">0 %</output><input type="range" id="stSway" data-sto="sway" min="0" max="100" step="5" value="0"></div></div>
                <div class="slider small"><span>Allers-retours du balancement</span><output id="o-stSwayN">2</output><input type="range" id="stSwayN" data-sto="swayN" min="1" max="6" step="1" value="2"></div>
              </div>
              <div class="row"><button type="button" class="link-btn muted" data-strst="move" hidden>Revenir aux réglages de départ</button></div>
            </div></details>
            <label class="check"><input type="checkbox" id="stSeqOn"> Enchaîner plusieurs mouvements</label>
            <div class="crsub" id="stSeqBox" hidden>
              <div class="chips" id="stSeq" aria-label="Mouvements de l'enchaînement, dans l'ordre"></div>
              <p class="note" id="stSeqHint"></p>
              <div class="row"><button type="button" class="link-btn muted" id="stSeqClear">Vider l'enchaînement</button></div>
            </div>
            <div class="crsub" id="stCustom" hidden>
              <div class="chips" id="stKeys" aria-label="Poses du mouvement, dans l'ordre"></div>
              <div class="row"><button type="button" class="btn small" id="stKeyAdd">[[plus.s]] Ajouter une pose</button><button type="button" class="link-btn muted" id="stKeyDel">Supprimer cette pose</button></div>
              <div class="kv">
                <div class="slider small"><span>Rotation</span><output id="o-stKyaw">0°</output><input type="range" id="stKyaw" min="-360" max="360" step="1" value="0"></div>
                <div class="slider small"><span>Inclinaison</span><output id="o-stKpitch">0°</output><input type="range" id="stKpitch" min="-80" max="80" step="1" value="0"></div>
                <div class="slider small"><span>Roulis</span><output id="o-stKroll">0°</output><input type="range" id="stKroll" min="-180" max="180" step="1" value="0"></div>
                <div class="slider small"><span>Rapprochement</span><output id="o-stKz">0 %</output><input type="range" id="stKz" min="-150" max="120" step="1" value="0"></div>
                <div class="slider small"><span>Position horizontale</span><output id="o-stKx">0 %</output><input type="range" id="stKx" min="-150" max="150" step="1" value="0"></div>
                <div class="slider small"><span>Position verticale</span><output id="o-stKy">0 %</output><input type="range" id="stKy" min="-150" max="150" step="1" value="0"></div>
              </div>
              <label class="check"><input type="checkbox" id="stKeyLoop" checked> Revenir à la première pose à la fin</label>
              <p class="note">Choisis une pose, puis règle-la : fais glisser la carte dans l'aperçu pour la tourner, Maj + glisser pour la déplacer, molette pour l'approcher. Les poses s'enchaînent en douceur, huit au plus.</p>
            </div>
            <div class="row"><button type="button" class="btn small" id="stRandom">[[shuffle.s]] Surprends-moi</button><label class="check"><input type="checkbox" id="stFlip"> Inverser le sens</label></div>
          </div>
          <div class="stpane" data-stpane="cards" hidden>
            <div class="stcards" id="stCards"></div>
            <p class="note" id="stCardsNote"></p>
            <div class="row"><button type="button" class="btn small" id="stCardsAll">Revenir à toute la série</button><button type="button" class="btn small" id="stCardsNew" title="Ajoute à la série une carte avec une autre illustration">[[plus.s]] Nouvelle carte</button></div>
            <label class="check"><input type="checkbox" id="stRotate"> Changer de carte à chaque passage</label>
          </div>
          <div class="stpane" data-stpane="cam" hidden>
            <div class="slider small"><span>Durée</span><output id="o-stDur">8 s</output><input type="range" id="stDur" min="2" max="20" step="0.5" value="8"></div>
            <div class="kv"><div class="slider small"><span>Cadrage</span><output id="o-stZoom">100 %</output><input type="range" id="stZoom" min="65" max="150" step="1" value="100"></div><div class="slider small"><span>Hauteur de vue</span><output id="o-stCam">+4°</output><input type="range" id="stCam" min="-12" max="60" step="1" value="4"></div></div>
            <div class="kv"><div class="slider small"><span>Focale</span><output id="o-stFocal">48 mm</output><input type="range" id="stFocal" data-sto="focal" min="24" max="110" step="1" value="48"></div><div class="slider small"><span>Angle de côté</span><output id="o-stSide2">0°</output><input type="range" id="stSide2" data-sto="side" min="-70" max="70" step="1" value="0"></div></div>
            <label class="field">Mouvement de caméra<select id="stCm" data-sto="cm"></select></label>
            <div class="slider small"><span>Ampleur du mouvement de caméra</span><output id="o-stCmA">100 %</output><input type="range" id="stCmA" data-sto="cmA" min="20" max="200" step="5" value="100"></div>
            <div class="slider small"><span>Allers-retours de la caméra</span><output id="o-stCmN">1</output><input type="range" id="stCmN" data-sto="cmN" min="1" max="4" step="1" value="1"></div>
            <div class="slider small"><span>Coup de zoom au moment fort</span><output id="o-stPunch">0 %</output><input type="range" id="stPunch" data-sto="punch" min="0" max="100" step="5" value="0"></div>
            <label class="field">Début et fin du film<select id="stFade" data-sto="fade"></select></label>
            <details class="disc"><summary>Composition</summary><div class="inner"><div class="kv"><div class="slider small"><span>Décalage horizontal</span><output id="o-stOffx">0 %</output><input type="range" id="stOffx" data-sto="offx" min="-30" max="30" step="1" value="0"></div><div class="slider small"><span>Décalage vertical</span><output id="o-stOffy">0 %</output><input type="range" id="stOffy" data-sto="offy" min="-30" max="30" step="1" value="0"></div></div><div class="slider small"><span>Horizon penché</span><output id="o-stRoll">0°</output><input type="range" id="stRoll" data-sto="roll" min="-20" max="20" step="1" value="0"></div></div></details>
            <div class="row"><button type="button" class="link-btn muted" data-strst="cam" hidden>Revenir aux réglages de départ</button></div>
            <p class="q" style="margin:4px 0 0">Images par seconde de la vidéo</p>
            <div class="seg" id="stFps" aria-label="Images par seconde de la vidéo"><button type="button" data-fps="24" aria-pressed="false">24, cinéma</button><button type="button" data-fps="30" aria-pressed="true">30</button><button type="button" data-fps="60" aria-pressed="false">60, plus fluide</button></div>
          </div>
          <div class="stpane" data-stpane="set" hidden>
            <p class="q" style="margin:0">Ambiances</p>
            <div class="chips" id="stLooks"></div>
            <div class="stkeep"><input type="text" id="stLookName" maxlength="28" placeholder="Nom de ton ambiance" aria-label="Nom de l'ambiance à enregistrer"><button type="button" class="btn small" id="stLookSave" title="Garde le décor, la lumière, la caméra et les effets actuels">[[plus.s]] Enregistrer</button></div>
            <p class="q" style="margin:4px 0 0">Fond</p>
            <div class="chips" id="stBacks"></div>
            <div class="kv" id="stColors" hidden><label class="field">Centre<input type="color" id="stC1" value="#3b1d4a"></label><label class="field">Bords<input type="color" id="stC2" value="#0c0612"></label></div>
            <p class="q" style="margin:4px 0 0">Sol</p>
            <div class="chips" id="stFloor" role="group" aria-label="Type de sol"></div>
            <p class="note" id="stFloorNote"></p>
            <div class="row" id="stFcW" hidden><label class="check"><input type="checkbox" id="stFcOn" data-sto="fcOn"> Choisir la couleur du sol</label><input type="color" id="stFc" data-sto="fc" value="#7a4a2a" aria-label="Couleur du sol" hidden></div>
            <div class="kv"><div class="slider small"><span>Zone éclairée</span><output id="o-stPool">100 %</output><input type="range" id="stPool" data-sto="pool" min="40" max="200" step="5" value="100"></div><div class="slider small"><span>Reflet du sol</span><output id="o-stMir">100 %</output><input type="range" id="stMir" data-sto="mir" min="0" max="250" step="5" value="100"></div></div>
            <div class="slider small"><span>Douceur des ombres</span><output id="o-stShS">100 %</output><input type="range" id="stShS" data-sto="shS" min="30" max="250" step="5" value="100"></div>
            <div class="row"><button type="button" class="link-btn muted" data-strst="floor" hidden>Revenir aux réglages de départ</button></div>
            <p class="q" style="margin:4px 0 0">Lumière</p>
            <div class="chips" id="stLights" role="group" aria-label="Éclairages prêts à l'emploi"></div>
            <details class="disc" id="stLightMore"><summary>Régler la lumière</summary><div class="inner">
              <div class="kv"><div class="slider small"><span>Direction</span><output id="o-stLAz">0°</output><input type="range" id="stLAz" data-sto="lAz" min="-180" max="180" step="5" value="0"></div><div class="slider small"><span>Hauteur</span><output id="o-stLEl">0°</output><input type="range" id="stLEl" data-sto="lEl" min="-35" max="30" step="1" value="0"></div><div class="slider small"><span>Puissance</span><output id="o-stLPow">100 %</output><input type="range" id="stLPow" data-sto="lPow" min="40" max="180" step="5" value="100"></div><div class="slider small"><span>Chaleur</span><output id="o-stLWarm">0</output><input type="range" id="stLWarm" data-sto="lWarm" min="-100" max="100" step="5" value="0"></div><div class="slider small"><span>Lumière d'appoint</span><output id="o-stLFill">100 %</output><input type="range" id="stLFill" data-sto="lFill" min="0" max="220" step="5" value="100"></div><div class="slider small"><span>Contre-lumière</span><output id="o-stLRim">100 %</output><input type="range" id="stLRim" data-sto="lRim" min="0" max="300" step="5" value="100"></div></div>
              <div class="slider small"><span>Elle suit le mouvement</span><output id="o-stLSwing">100 %</output><input type="range" id="stLSwing" data-sto="lSwing" min="0" max="250" step="5" value="100"></div>
              <label class="check"><input type="checkbox" id="stLcOn" data-sto="lcOn"> Deux lumières de couleur</label>
              <div class="kv" id="stLcW" hidden><label class="field">Appoint<input type="color" id="stLc1" data-sto="lc1" value="#ff3d9a"></label><label class="field">Contre-lumière<input type="color" id="stLc2" data-sto="lc2" value="#23c8ff"></label></div>
              <div class="row"><button type="button" class="link-btn muted" data-strst="light" hidden>Revenir aux réglages de départ</button></div>
            </div></details>
          </div>
          <div class="stpane" data-stpane="fx" hidden>
            <div class="stfx" id="stFx"></div>
            <div class="crsub" id="stTiBox" hidden><p class="q" style="margin:0">Titre</p>
              <label class="field">Texte<input type="text" id="stTiText" data-sto="tiText" maxlength="60" placeholder="Nom de la carte"></label><label class="field">Ligne du dessous<input type="text" id="stTiSub" data-sto="tiSub" maxlength="60" placeholder="Nom de la série"></label>
              <div class="kv"><label class="field">Police<select id="stTiFont" data-sto="tiFont"></select></label><label class="field">Place<select id="stTiPos" data-sto="tiPos"></select></label></div>
              <label class="field">Apparition<select id="stTiAnim" data-sto="tiAnim"></select></label>
              <div class="row"><label class="check"><input type="checkbox" id="stTiOwn" data-sto="tiOwn"> Choisir la couleur</label><label class="stcol"><input type="color" id="stTiCol" data-sto="tiCol" value="#ffffff" aria-label="Couleur du titre"></label></div>
            </div>
            <label class="field">Teinte de l'image<select id="stGrade" data-sto="grade"></select></label>
            <div class="kv"><div class="slider small"><span>Saturation</span><output id="o-stSat">100 %</output><input type="range" id="stSat" data-sto="sat" min="0" max="180" step="5" value="100"></div><div class="slider small"><span>Contraste</span><output id="o-stCon">100 %</output><input type="range" id="stCon" data-sto="con" min="70" max="145" step="5" value="100"></div></div>
            <div class="slider small"><span>Intensité des effets</span><output id="o-stFxAmt">100 %</output><input type="range" id="stFxAmt" min="40" max="170" step="5" value="100"></div>
            <div class="row"><button type="button" class="link-btn muted" data-strst="fx" hidden>Revenir aux réglages de départ</button></div>
          </div>
        </div>
        <div class="stbar"><div class="row"><button type="button" class="btn primary" id="stRec">[[film.s]] <span id="stRecT">Créer la vidéo</span></button><button type="button" class="btn" id="stShot">[[download.s]] Image PNG</button></div><progress id="stRecBar" max="1" value="0" aria-label="Avancement de la vidéo" hidden></progress><p class="note" id="stRecNote"></p></div>
      </aside>
    </div>
  </section>

  <!-- ===== Création ===== -->
  <section class="page" id="page-creation" hidden>
    <div class="work">
      <div class="work__main"><div id="creationStageHost"></div></div>
      <aside class="panel insp" id="crSide" aria-label="Composer la carte">
        <div class="tabpane">
          <div><h2>Cadre et texte</h2><p class="note">Une option. Si ton illustration a déjà son cadre et ses textes, tu n'as rien à faire ici. Sinon, ajoute seulement ce qui manque.</p></div>
          <div class="crstep"><h3>Bordure</h3>
            <label class="field">Type de bordure<select id="cr-border"><option value="none">Aucune bordure</option><option value="thin">Simple</option><option value="double">Double filet</option><option value="ornate">Ornée, avec coins</option></select></label>
            <div class="crsub" id="crBorderOpts" hidden>
              <div class="slider small"><span>Épaisseur</span><output id="o-cr-bw">—</output><input type="range" id="cr-bw" min="0.5" max="10" step="0.25" value="3"></div>
              <label class="field">Position<select id="cr-pos"><option value="edge">Au bord de la carte</option><option value="in">À l'intérieur, en retrait du bord</option></select></label>
              <div class="slider small" id="crGapW" hidden><span>Retrait depuis le bord</span><output id="o-cr-gap">—</output><input type="range" id="cr-gap" min="1" max="14" step="0.25" value="4"></div>
              <p class="note" id="crCutNote" hidden>Au bord de la carte, une bordure de moins de 2,5 mm laisse voir le moindre décalage de coupe. Épaissis-la ou place-la en retrait.</p>
              <label class="field">Finition de la bordure<select id="cr-finish"></select></label>
              <p class="note" id="crFinNote" hidden>Le métal ou le film remplace la couleur sur la bordure. Tu pourras affiner la finition dans Finitions, calque « Bordure ».</p>
            </div>
            <label class="field">Couleur de la bordure et du sous-titre<input type="color" id="cr-accent" value="#e8b44a"></label>
          </div>
          <div class="crstep"><h3>Textes</h3>
            <label class="field">Fond derrière les textes<select id="cr-panel"><option value="none">Aucun fond</option><option value="band">Bandeau dégradé en bas de carte</option><option value="boxes">Cartouches : nom en haut, texte en bas</option></select></label>
            <label class="field">Nom du personnage<input type="text" id="cr-name" maxlength="28" placeholder="Ex. Séraphine"></label>
            <label class="field">Type ou sous-titre<input type="text" id="cr-type" maxlength="34" placeholder="Ex. Gardienne céleste"></label>
            <label class="field">Texte d'effet<textarea id="cr-effect" rows="3" maxlength="320" placeholder="Ce que fait la carte en jeu, ou une phrase d'ambiance"></textarea></label>
            <p class="note">Laisse un champ vide pour ne pas l'afficher. Glisse un texte sur la carte pour le placer ; clique dessus puis sur la croix, ou touche Suppr, pour l'enlever.</p>
          </div>
          <div class="crstep"><h3>Collection</h3>
            <div class="kv"><label class="field">Rareté<select id="cr-rarity"><option value="">Non définie</option></select></label><label class="field">Artiste<input type="text" id="cr-artist" maxlength="30" placeholder="Nom de l'illustrateur"></label></div>
            <div class="row"><label class="check"><input type="checkbox" id="cr-showRar"> Imprimer la rareté</label><label class="check"><input type="checkbox" id="cr-showNum"> Imprimer le numéro</label></div>
            <p class="note">Le numéro est repris de la série : place de la carte sur le nombre total.</p>
          </div>
          <div class="crstep"><h3>Sur la carte</h3>
            <div class="crlist" id="crList"></div>
            <p class="note" id="crEmpty" hidden>La carte est vide.</p>
            <div class="row"><button type="button" class="btn small" id="crReplace">[[rotate.s]] Replacer les textes</button><button type="button" class="btn small" id="crClear">[[trash.s]] Tout effacer et recommencer</button></div>
            <p class="note">La corbeille retire un élément. « Tout effacer » retire la bordure et les textes, pas l'illustration. Ctrl + Z annule.</p>
          </div>
          <div class="row"><button type="button" class="link-btn" data-go="guide">[[book.s]] Où placer chaque élément ?</button></div>
        </div>
      </aside>
    </div>
  </section>

  <!-- ===== Tutoriel ===== -->
  <section class="page" id="page-guide" hidden>
    <div class="guide">
      <div class="panel tutoblock"><div class="panel__in">
        <div class="tutoblock__h"><div><h2>Tutoriel complet</h2><p class="note">Tu fabriques une carte pour de vrai, de la carte vide aux fichiers pour l'imprimeur, puis tu la présentes. À chaque geste, il te montre le bon bouton et remarque quand c'est fait. Tu peux t'arrêter, reprendre plus tard ou ouvrir un seul chapitre.</p><p class="tutoblock__st" id="tutoState"></p></div>
          <div class="row"><button type="button" class="btn primary" data-tour>[[play.s]] <span data-tour-t>Commencer le tutoriel</span></button><button type="button" class="link-btn" data-tour-redo hidden>Recommencer</button></div></div>
        <ol class="tutochaps" id="tutoChaps" aria-label="Chapitres du tutoriel"></ol>
      </div></div>
      <div class="panel"><div class="panel__in">
        <h2>Anatomie d'une carte</h2>
        <p class="note">Une carte à collectionner suit presque toujours le même plan. Voici où va chaque élément et pourquoi.</p>
        <div class="anat">
          <svg viewBox="0 0 252 352" role="img" aria-label="Schéma d'une carte avec ses zones numérotées">
            <rect x="1.500" y="1.500" width="249" height="349" rx="14" class="a-bleed"/><rect x="13.500" y="13.500" width="225" height="325" rx="12" class="a-cut"/><rect x="25.500" y="25.500" width="201" height="301" rx="6" class="a-safe"/>
            <rect x="32" y="32" width="150" height="22" rx="4" class="a-box"/><circle cx="206" cy="43" r="11" class="a-box"/>
            <rect x="32" y="60" width="188" height="138" rx="4" class="a-art"/><path d="M32 170l46-44 34 30 28-22 80 52v12H32z" class="a-hill"/>
            <rect x="32" y="204" width="188" height="16" rx="3" class="a-box"/><rect x="32" y="226" width="188" height="70" rx="4" class="a-box"/>
            <path d="M40 240h150M40 252h172M40 264h130M40 276h160" class="a-line"/><path d="M32 308h70M160 308h60M90 320h72" class="a-line"/>
            <g class="a-num"><circle cx="44" cy="43" r="8"/><text x="44" y="46.500">1</text><circle cx="206" cy="43" r="8"/><text x="206" y="46.500">2</text><circle cx="126" cy="104" r="8"/><text x="126" y="107.500">3</text><circle cx="13.500" cy="130" r="8"/><text x="13.500" y="133.500">4</text><circle cx="44" cy="212" r="8"/><text x="44" y="215.500">5</text><circle cx="126" cy="262" r="8"/><text x="126" y="265.500">6</text><circle cx="212" cy="308" r="8"/><text x="212" y="311.500">7</text><circle cx="168" cy="308" r="8"/><text x="168" y="311.500">8</text><circle cx="44" cy="308" r="8"/><text x="44" y="311.500">9</text><circle cx="126" cy="320" r="8"/><text x="126" y="323.500">10</text></g>
          </svg>
          <ol class="anat__list">
            <li><b>Nom du personnage.</b> En haut, bien lisible : c'est ce qu'on lit en premier.</li>
            <li><b>Coût ou symbole.</b> Dans un coin du haut : coût, élément, niveau, selon ton jeu.</li>
            <li><b>Illustration.</b> Le cœur de la carte. Elle remplit toute la carte (full art) ou la fenêtre du cadre.</li>
            <li><b>Cadre.</b> La bordure qui tient l'ensemble. Sa couleur indique souvent le type ou la faction.</li>
            <li><b>Type ou sous-titre.</b> Une ligne courte sous l'illustration : classe, famille, rôle.</li>
            <li><b>Texte d'effet.</b> Ce que fait la carte. Reste court, 6 pt au minimum pour rester lisible.</li>
            <li><b>Rareté.</b> Un code ou un symbole en bas : C, U, R, SR, UR…</li>
            <li><b>Numéro de collection.</b> La place dans la série, par exemple 012/100.</li>
            <li><b>Artiste.</b> « Illus. » suivi du nom, en petit, en bas à gauche.</li>
            <li><b>Mentions.</b> © et année, tout en bas.</li>
          </ol>
        </div>
        <p class="note"><span class="a-key a-key--bleed"></span> Fond perdu : l'image doit aller jusque-là. <span class="a-key a-key--cut"></span> Coupe : le bord de la carte finie. <span class="a-key a-key--safe"></span> Zone de sécurité : aucun texte en dehors.</p>
      </div></div>
      <div class="panel"><div class="panel__in">
        <h2>Formats et marges</h2>
        <table class="gtable"><thead><tr><th>Format</th><th>Carte finie</th><th>Fichier à préparer</th><th>En pixels, 300 dpi</th></tr></thead>
          <tbody><tr><td>TCG / Poker (la plupart des jeux)</td><td>63 × 88 mm</td><td>69 × 94 mm</td><td>815 × 1110 px</td></tr><tr><td>Japonais, plus étroit</td><td>59 × 86 mm</td><td>65 × 92 mm</td><td>768 × 1087 px</td></tr><tr><td>Bridge</td><td>56 × 87 mm</td><td>62 × 93 mm</td><td>732 × 1098 px</td></tr><tr><td>Tarot</td><td>70 × 120 mm</td><td>76 × 126 mm</td><td>898 × 1488 px</td></tr><tr><td>Carré</td><td>70 × 70 mm</td><td>76 × 76 mm</td><td>898 × 898 px</td></tr></tbody></table>
        <ul class="gtips"><li>Ajoute 3 mm de fond perdu de chaque côté : la coupe n'est jamais parfaite au dixième près.</li><li>Garde les textes et logos à 3 mm au moins du bord : c'est la zone de sécurité.</li><li>Travaille à 300 dpi. En dessous, l'image sera floue une fois imprimée.</li><li>Le format se choisit dans la page Format. La planche exacte, avec ses repères, est dans Impression.</li></ul>
      </div></div>
      <div class="panel"><div class="panel__in">
        <h2>Où faire quoi</h2>
        <ul class="gwhere">
          <li><b>Carte</b><span>Son format, son illustration (une carte neuve est vide), ses finitions avec leurs zones, et en option un cadre ou des textes.</span><span class="row"><button type="button" class="link-btn" data-go="format">Format [[right.s]]</button><button type="button" class="link-btn" data-go="image">Illustration [[right.s]]</button><button type="button" class="link-btn" data-go="atelier">Finitions [[right.s]]</button><button type="button" class="link-btn" data-go="creation">Cadre et texte [[right.s]]</button></span></li>
          <li><b>Série</b><span>Les autres cartes du jeu, leur rareté, le nombre d'exemplaires.</span><span class="row"><button type="button" class="link-btn" data-go="serie">Ouvrir Série [[right.s]]</button></span></li>
          <li><b>Impression</b><span>La planche et ses repères, les fichiers à envoyer, le contrôle, l'export.</span><span class="row"><button type="button" class="link-btn" data-go="plans">Ouvrir Impression [[right.s]]</button></span></li>
          <li><b>Présenter</b><span>Ta carte en volume ou en mouvement.</span><span class="row"><button type="button" class="link-btn" data-go="maquettes">Maquettes [[right.s]]</button><button type="button" class="link-btn" data-go="studio">Studio [[right.s]]</button></span></li>
        </ul>
      </div></div>
      <div class="panel"><div class="panel__in">
        <h2>Bien placer les effets</h2>
        <ul class="gtips"><li>Le holo va sur l'illustration ou le fond, pas sur les textes : il les rend difficiles à lire.</li><li>La dorure sert aux petits éléments : nom, cadre, contours. Sur de grandes surfaces, elle coûte cher et marque.</li><li>Le vernis sélectif fait ressortir le sujet sur un fond mat.</li><li>Le relief suit le dessin : utilise « Détecter » puis corrige la zone si besoin.</li><li>Plus une carte est rare, plus elle cumule de finitions. Garde les communes simples.</li></ul>
      </div></div>
    </div>
  </section>

  <!-- ===== Atelier ===== -->
  <section class="page" id="page-atelier">
    <div class="work">
      <div class="work__main">
        <div id="atelierStageHost">
          <div class="panel" id="stagePanel">
            <div class="stagebar">
              <div class="seg seg--keep"><button type="button" data-face="front" aria-pressed="true">Recto</button><button type="button" data-face="back" aria-pressed="false">Verso</button></div>
              <div class="cardnav" id="cardNav"><button type="button" id="cardPrev" aria-label="Carte précédente">[[left.s]]</button><button type="button" id="cardNavName" title="Ouvrir la série">Carte 1</button><button type="button" id="cardNext" aria-label="Carte suivante">[[right.s]]</button></div>
              <span class="spacer"></span>
              <div class="stage__mode seg" id="stageMode" hidden role="group" aria-label="Ce que déplace la souris"><button type="button" data-stmode="img" aria-pressed="true" aria-label="Déplacer l'image" title="Glisser déplace l'image sur la carte, la molette change sa taille">[[image.s]] <span>Déplacer l'image</span></button><button type="button" data-stmode="view" aria-pressed="false" aria-label="Déplacer la vue" title="Glisser déplace la vue, la molette zoome (ou maintiens Espace)">[[hand.s]] <span>Déplacer la vue</span></button></div>
              <div class="seg" id="viewsRow" aria-label="Vue">
                <button type="button" data-view="0" aria-pressed="true">Rendu</button>
                <button type="button" data-view="3" aria-pressed="false" title="La zone de la finition choisie, teintée sur l'illustration">Zone</button>
                <button type="button" data-view="9" aria-pressed="false" title="Le masque noir et blanc envoyé à l'imprimeur">Masque</button>
              </div>
              <div class="menu" id="viewsMenu"><button type="button" class="btn small" id="viewsBtn" title="Autres vues, comparaison, épreuve"><span id="viewsBtnT">Autres vues</span> [[down.s]]</button>
                <div class="menu__list" id="viewsPop" hidden>
                  <button type="button" data-view="1" aria-pressed="false">Illustration seule <small>sans finition</small></button>
                  <button type="button" data-view="4" aria-pressed="false">Carte du relief <small>clair = haut</small></button>
                  <button type="button" data-view="7" aria-pressed="false">Sujet détecté</button>
                  <div class="sep"></div>
                  <button type="button" id="cmpBtn" aria-pressed="false">[[compare.s]] Comparer avant et après <small>C</small></button>
                  <button type="button" id="proofBtn" aria-pressed="false">[[proof.s]] Couleurs imprimées <small>P</small></button>
                  <button type="button" id="shimBtn">[[sparkle.s]] Faire miroiter <small>M</small></button>
                </div>
              </div>
            </div>
            <div class="notice" id="strayNote" role="status" hidden>[[help.s]]<span id="strayText"></span><span class="notice__acts"><button type="button" class="btn small accent" id="strayFix">Retirer ce calque</button><button type="button" class="btn small ghost" id="strayKeep">Le garder</button></span></div>
            <div class="stage" id="bench">
              <div class="stage__tag" id="fxTag"><i></i><span id="fxname"></span></div>
              <div class="cmpbar" id="cmpBar" hidden><label for="cmpWith">Comparer avec</label><select id="cmpWith"></select><button type="button" id="cmpStop" title="Arrêter la comparaison (C)" aria-label="Arrêter la comparaison">[[close.s]]</button></div>
              <div class="stage__zoom"><button type="button" id="stageDark" title="Scène sombre ou claire" aria-label="Scène sombre" aria-pressed="true">[[moon.s]]</button><button type="button" id="panMode" title="Déplacer la vue (ou maintenir Espace)" aria-label="Déplacer la vue" aria-pressed="false">[[hand.s]]</button><button type="button" id="zoomOut" title="Zoom arrière" aria-label="Zoom arrière">[[minus.s]]</button><output id="zoomOutp">100 %</output><button type="button" id="zoomIn" title="Zoom avant" aria-label="Zoom avant">[[plus.s]]</button><button type="button" id="zoomFit" title="Recentrer la carte à 100 %" aria-label="Recentrer la carte">[[home.s]]</button><button type="button" id="stageFull" title="Plein écran" aria-label="Plein écran" aria-pressed="false">[[expand.s]]</button></div>
              <div class="stagewrap" id="stagewrap">
                <div class="tilt" id="tiltRoot"><div class="tilt__in" id="tiltIn">
                  <div class="protect" id="protect" data-mode="none">
@@CARD@@
                  </div>
                </div></div>
              </div>
              <div class="brush-cursor" id="brushCursor"></div>
              <span class="stage__info" id="dims"></span>
              <span class="stage__hint" id="hint">Glisser pour incliner · Molette pour zoomer</span>
            </div>
            <div class="maskbar" id="maskBar" hidden>
              <span class="maskbar__t" id="maskBarT">Masque</span>
              <div class="slider small" id="mbThrW" title="Déplace la limite : plus ou moins de surface dans la zone"><span>Seuil</span><output id="o-mbThr">—</output><input type="range" id="mbThr" min="10" max="90" value="50"></div>
              <div class="slider small" id="mbSoftW" title="Bord net ou fondu"><span>Bord</span><output id="o-mbSoft">—</output><input type="range" id="mbSoft" min="1" max="50" value="15"></div>
              <div class="slider small" id="mbGrowW" title="Élargit ou resserre la zone autour du sujet"><span>Étendre / réduire</span><output id="o-mbGrow">—</output><input type="range" id="mbGrow" min="-100" max="100" value="0"></div>
              <button type="button" class="btn small" id="mbInvert" aria-pressed="false">Inverser</button>
              <button type="button" class="btn small primary" id="mbEdit">[[brush.s]] <span id="mbEditT">Retoucher la zone</span></button>
              <button type="button" class="link-btn muted" id="mbReset" hidden>Détection automatique</button>
              <button type="button" class="link-btn" id="mbZone">Changer de zone</button>
            </div>
            <div class="lightbar" id="lightBar" role="group" aria-label="Réglages de la lumière et des reflets" hidden>
              <div class="lightbar__top"><div class="seg seg--mini" id="lbTabs"><button type="button" data-lb="glare" aria-pressed="true">Reflets blancs</button><button type="button" data-lb="lamp" aria-pressed="false">Lampe</button><button type="button" data-lb="move" aria-pressed="false">Mouvement</button></div><span class="spacer"></span><label class="field gts__z">Où<select id="glZone"><option value="0">Toute la carte</option><option value="2">Derrière le personnage</option><option value="1">Sur la finition seulement</option></select></label><button type="button" class="link-btn muted" id="mlReset">Réinitialiser</button></div>
              <div class="lbpane" data-lbp="glare">
                <svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="gtc"><rect x="1.5" y="1.5" width="19" height="25" rx="2.6"/></clipPath></svg>
                <div class="gts" id="glKinds" role="group" aria-label="Forme du reflet"><button type="button" class="gt" data-gk="1" aria-pressed="true"><svg viewBox="0 0 22 28" aria-hidden="true"><rect x="1.5" y="1.5" width="19" height="25" rx="2.6" class="gt__c"/><g clip-path="url(#gtc)"><path d="M10 0h5L7 28H2zM17.6 0h1.9l-8 28H9.600z"/></g></svg>Bandes</button><button type="button" class="gt" data-gk="2" aria-pressed="false"><svg viewBox="0 0 22 28" aria-hidden="true"><rect x="1.5" y="1.5" width="19" height="25" rx="2.6" class="gt__c"/><g clip-path="url(#gtc)"><path d="M7 6h4v5H7zM12 6h4v5h-4zM7 12h4v5H7zM12 12h4v5h-4zM7 18h4v4H7zM12 18h4v4h-4z"/></g></svg>Fenêtre</button><button type="button" class="gt" data-gk="3" aria-pressed="false"><svg viewBox="0 0 22 28" aria-hidden="true"><rect x="1.5" y="1.5" width="19" height="25" rx="2.6" class="gt__c"/><g clip-path="url(#gtc)"><path d="M14.200 4.500l1.900.7-7.300 18.300-1.900-.7z"/></g></svg>Néon</button><button type="button" class="gt" data-gk="4" aria-pressed="false"><svg viewBox="0 0 22 28" aria-hidden="true"><rect x="1.5" y="1.5" width="19" height="25" rx="2.6" class="gt__c"/><g clip-path="url(#gtc)"><rect x="6" y="6.500" width="10" height="13" rx="2.500" opacity=".85"/></g></svg>Softbox</button><button type="button" class="gt" data-gk="5" aria-pressed="false"><svg viewBox="0 0 22 28" aria-hidden="true"><rect x="1.5" y="1.5" width="19" height="25" rx="2.6" class="gt__c"/><g clip-path="url(#gtc)"><path d="M6 6h10v1.900H6zM6 9.400h10v1.900H6zM6 12.800h10v1.900H6zM6 16.200h10v1.900H6zM6 19.600h10v1.900H6z"/></g></svg>Store</button><button type="button" class="gt" data-gk="6" aria-pressed="false"><svg viewBox="0 0 22 28" aria-hidden="true"><rect x="1.5" y="1.5" width="19" height="25" rx="2.6" class="gt__c"/><g clip-path="url(#gtc)"><path fill-rule="evenodd" d="M11 7.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zm0 2.300a4.200 4.200 0 1 1 0 8.400 4.200 4.200 0 0 1 0-8.400z"/></g></svg>Anneau</button></div>
                <div class="slider small"><span>Intensité</span><output id="o-glK">—</output><input type="range" id="glK" min="5" max="100" step="1" value="88"></div>
                <div class="slider small"><span>Largeur</span><output id="o-glW">—</output><input type="range" id="glW" min="30" max="250" step="1" value="100"></div>
                <div class="slider small"><span>Netteté</span><output id="o-glS">—</output><input type="range" id="glS" min="0" max="100" step="1" value="90"></div>
                <div class="slider small"><span>Inclinaison</span><output id="o-glA">—</output><input type="range" id="glA" min="-90" max="90" step="1" value="20"></div>
                <div class="slider small"><span>Position</span><output id="o-glX">—</output><input type="range" id="glX" min="-120" max="120" step="1" value="40"></div>
                <div class="slider small"><span>Hauteur</span><output id="o-glY">—</output><input type="range" id="glY" min="-120" max="120" step="1" value="0"></div>
                <div class="slider small"><span>Suit la carte</span><output id="o-glM">—</output><input type="range" id="glM" min="0" max="200" step="1" value="100"></div>
              </div>
              <div class="lbpane" data-lbp="lamp" hidden>
                <div class="slider small"><span>Éclat de la lampe</span><output id="o-glH">—</output><input type="range" id="glH" min="0" max="250" step="1" value="100"></div>
                <div class="slider small"><span>Diffusion</span><output id="o-mlS">20 %</output><input type="range" id="mlS" min="0" max="100" value="20"></div>
                <div class="slider small"><span>Intensité</span><output id="o-mlP">100 %</output><input type="range" id="mlP" min="30" max="180" value="100"></div>
                <div class="slider small"><span>Hauteur de la lampe</span><output id="o-mlZ">100 %</output><input type="range" id="mlZ" min="25" max="300" value="100"></div>
                <div class="slider small"><span>Température</span><output id="o-mlW">0</output><input type="range" id="mlW" min="-100" max="100" value="0"></div>
              </div>
              <div class="lbpane lbpane--row" data-lbp="move" hidden>
                <label class="check" id="hoverTiltLbl" title="La carte s'incline vers le pointeur quand tu la survoles"><input type="checkbox" id="hoverTilt" checked> Inclinaison</label><label class="check" id="autoRotLbl" title="La carte tourne doucement toute seule, pour voir vivre la finition"><input type="checkbox" id="autoRot"> Rotation auto</label>
              </div>
            </div>
            <div class="lightpanel" id="lightPanel" hidden>
              <div class="slider small"><span>Position horizontale</span><output id="o-mlX">30 %</output><input type="range" id="mlX" min="-40" max="140" value="30"></div>
              <div class="slider small"><span>Position verticale</span><output id="o-mlY">22 %</output><input type="range" id="mlY" min="-40" max="140" value="22"></div>
              <p class="note">Tu peux aussi glisser le point lumineux directement sur la carte.</p>
            </div>
            <div class="lights" id="lightMenu" role="group" aria-label="Lumière" hidden></div>
            <div class="stagebar stagefoot">
              <label class="lampsel" title="Type de lumière">[[sun.s]]<select id="lightSel" aria-label="Type de lumière"></select></label>
              <button type="button" class="btn small" id="lightMore" aria-expanded="false" aria-controls="lightBar" title="Forme et réglages des reflets blancs, lampe, inclinaison et rotation">[[sliders.s]] Lumière et reflets</button>
              <label class="check" id="beamsLbl" title="Affiche ou enlève les reflets blancs sur la carte (G). Ils servent à l'aperçu et aux vidéos, jamais aux fichiers d'impression."><input type="checkbox" id="beams"> <span>Reflets<i class="xw"> blancs</i></span></label>
              <span class="spacer"></span>
              <span class="note" id="footHint"></span>
              <div class="angle"><button type="button" id="angPrev" aria-label="Angle précédent">[[left.s]]</button><span id="angName">De face</span><button type="button" id="angNext" aria-label="Angle suivant">[[right.s]]</button></div>
              <button type="button" class="link-btn" id="flipBtn" title="Retourner la carte (F)">[[flip.s]] Retourner</button>
              <label class="check" id="marksLbl"><input type="checkbox" id="marks"> Repères</label>
              <span id="lightName" hidden></span>
            </div>
          </div>
        </div>

        <div class="panel dock" id="atelierDock" hidden>
          <div class="dock__bar"><div class="seg" id="dockTabs"><button type="button" data-dock="lib" aria-pressed="true">Illustrations</button><button type="button" data-dock="cards" aria-pressed="false">Cartes de la série</button></div><span class="spacer"></span><button type="button" class="btn icon ghost small" id="dockToggle" aria-expanded="true" aria-label="Replier le tiroir" title="Replier le tiroir">[[down.s]]</button></div>
          <div class="dock__body" data-dockpane="lib">
        <div class="panel" id="libPanel">
          <div class="panel__bar"><h2>Illustrations <span class="note" id="libCount"></span></h2><div class="row"><button type="button" class="link-btn" id="fitBtn">[[fit.s]] Recadrer</button><button type="button" class="link-btn" id="sample">[[sparkle.s]] Exemple</button><button type="button" class="btn small" id="libOpen">[[grid.s]] Ouvrir la bibliothèque</button><label class="btn small accent" for="file">[[upload.s]] Importer<input type="file" id="file" accept="image/*" multiple></label></div></div>
          <div class="lib__strip" id="libStrip"></div>
@@FITROW@@
        </div>
          </div>
          <div class="dock__body" data-dockpane="cards" hidden>
          <div class="panel" id="cardsPanel">
            <div class="panel__bar"><h2>Cartes de la série <span class="note" id="cardsCount"></span></h2><div class="row"><button type="button" class="link-btn" id="cardsNew">[[plus.s]] Nouvelle</button><label class="link-btn" for="cardsFiles">[[upload.s]] Une par image<input type="file" id="cardsFiles" accept="image/*" multiple></label><button type="button" class="link-btn" id="cardsRarity" title="Créer cinq variantes de la carte active, de la commune à la secrète">[[sparkle.s]] Raretés</button></div></div>
            <div class="cardlist" id="cardList"></div>
            <div class="panel__foot"><span class="note">Clic : ouvrir la carte. La pastille indique si elle est prête pour l'impression.</span><button type="button" class="link-btn" id="cardsAll">Planche contact [[right.s]]</button></div>
          </div>
          </div>
        </div>
      </div>


      <aside class="panel insp insp--flow" id="insp" aria-label="Finitions de la carte">
        <nav class="inspnav" id="inspTabs" role="tablist" aria-label="Finitions de la carte">
          <button type="button" role="tab" data-tab="fx" aria-pressed="true" aria-selected="true">Finition</button>
          <button type="button" role="tab" data-tab="zone" aria-pressed="false" aria-selected="false">Zone</button>
          <button type="button" role="tab" data-tab="set" aria-pressed="false" aria-selected="false">Réglages</button>
          <button type="button" role="tab" data-tab="layers" aria-pressed="false" aria-selected="false">Calques <span class="inspnav__n" id="layerCount">0</span></button>
          <button type="button" role="tab" data-tab="sheet" aria-pressed="false" aria-selected="false">Fiche</button>
        </nav>
        <div class="inspctx" id="inspCtx"><span class="inspctx__l">Calque</span>
          <div class="menu"><button type="button" class="inspctx__b" id="layerBtn" title="Changer de calque"><span id="layerBtnName">Illustration</span>[[down.s]]</button><div class="menu__list left" id="layerMenu" hidden></div></div>
          <span class="inspctx__f" id="ctxFx"></span>
        </div>
        <div class="inspflow" id="inspFlow">
          <section class="isec" data-pane="layers" id="layersPanel" hidden>
            <div class="isec__h"><h3 title="Un calque par élément : l'illustration, chaque finition avec sa zone, les textes et le cadre. Celui du haut est au-dessus.">Sur la carte <span class="note" id="stackDoc"></span></h3><div class="row"><button type="button" class="btn small" id="stackAdd" title="Ajoute une finition avec sa propre zone, sur la même illustration">[[plus.s]] Finition</button>@@ADDKIND@@</div></div>
            <div class="stack__list" id="stackList" role="listbox" aria-label="Calques de la carte"></div>
            <div class="pfiles" id="printFiles"></div>
            <details class="disc" id="layerProps"><summary>Nom, fusion et contenu du calque choisi</summary><div class="inner">
@@LAYERS@@
              <div class="row"><button type="button" class="btn small" id="layerDel" title="Retirer ce calque">[[trash.s]] Supprimer ce calque</button></div>
            </div></details>
          </section>
          <section class="isec" data-pane="fx">
            <span id="fxFor" hidden></span>
            <div class="fxnow">
              <div class="fx-title"><div><h2 id="fxTitle">—</h2><p class="fx-sub"><span class="proc-dot" id="fxDot"></span><span id="fxSub"></span><button type="button" class="link" id="noteBtn">Fiche procédé</button></p></div><button type="button" class="btn small" id="fxNone" title="Retire la finition de ce calque, la zone est gardée">Retirer</button></div>
              <p class="note" id="fxNote" hidden></p>
              <div class="slider"><span>Intensité du rendu</span><output id="o-foil">—</output><input type="range" id="foil" min="0" max="150" value="80"></div>
            </div>
            <div class="fx-search">[[search.s]]<input type="search" id="fxSearch" placeholder="Chercher : or, mosaïque, UV, lin…" aria-label="Chercher une finition"></div>
            <div class="pills" id="catTabs"></div>
            <p class="fx-hint">Survole une finition pour la voir sur la carte, clique pour la poser.</p>
            <div class="fxgrid" id="effects"></div>
            <button type="button" class="link-btn" id="seeAll" hidden></button>
          </section>
          <section class="isec" data-pane="zone" hidden>
            <div class="isec__h"><h3>Zone <span class="note" id="zoneNow"></span></h3><div class="seg seg--mini" id="zoneViews" aria-label="Voir la zone sur la carte"><button type="button" data-zview="0" aria-pressed="true">Rendu</button><button type="button" data-zview="3" aria-pressed="false">Zone teintée</button><button type="button" data-zview="9" aria-pressed="false">Masque</button></div></div>
            <p class="isec__lead">Où la finition se pose. « Masque » montre le fichier noir et blanc que recevra l'imprimeur : blanc = finition.</p>
@@ZONES@@
@@ZONETOOLS@@
            <div class="zonectl" id="growRow" hidden>
              <div class="slider small"><span>Étendre ou réduire le sujet</span><output id="o-maskGrow">0%</output><input type="range" id="maskGrow" min="-100" max="100" value="0"></div>
              <div class="row"><button type="button" class="btn small" id="subjEdit">[[brush.s]] Corriger le sujet détecté</button><button type="button" class="link-btn muted" id="subjReset" hidden>Revenir à la détection automatique</button></div>
              <p class="note">Le sujet est détecté une fois pour l'illustration. Corrige-le par formes ou au pinceau : toutes les finitions posées sur « Sujet » ou « Fond » suivent.</p>
            </div>
            <div class="zonectl" id="refineRow">
              <p class="q" style="margin:0">Bord de la zone</p>
              <div class="kv">
                <div class="slider small" id="maskEdgeW" title="Bord net ou fondu, pour toutes les zones"><span>Fondu du bord</span><output id="o-maskEdge">0%</output><input type="range" id="maskEdge" min="0" max="100" value="0"></div>
                <div class="slider small" id="maskShiftW" title="Élargit ou resserre la zone de quelques dixièmes de millimètre"><span>Élargir ou resserrer</span><output id="o-maskShift">0%</output><input type="range" id="maskShift" min="-100" max="100" value="0"></div>
              </div>
              <div class="row"><button type="button" class="link-btn muted" id="refineReset">Remettre le bord à zéro</button></div>
            </div>
            <div class="row"><button type="button" class="btn" id="zoneEdit">[[brush.s]] Retoucher cette zone à la main</button></div>
          </section>
          <section class="isec" data-pane="set" hidden>
          <details class="disc" open><summary>Relief</summary><div class="inner">
          <div class="reliefzone">
            <label class="field">Zone du relief<select id="reliefZone"><option value="0">Toute la finition</option><option value="1">Sujet détecté</option><option value="2">Contours détectés</option><option value="3">Zone peinte</option></select></label>
            <button type="button" class="btn small" id="reliefDetect" title="Détecte le sujet, puis ouvre l'éditeur pour corriger">[[wand.s]] Détecter</button>
            <button type="button" class="btn small" id="reliefPaint" title="Peindre la zone au pinceau ou par formes">[[brush.s]] Peindre</button>
          </div>
          <p class="note">Le relief ne s'applique que dans cette zone. « Détecter » repère le sujet et t'ouvre l'éditeur pour ajuster, au pinceau ou par formes.</p>
@@ADV1@@
          </div></details>
          <details class="disc"><summary>Motif</summary><div class="inner">
@@ADV2@@
          </div></details>
          <details class="disc"><summary>Couleur et éclat</summary><div class="inner">
@@ADVC@@
          </div></details>
          <details class="disc"><summary>Lumière et qualité d'affichage</summary><div class="inner">
@@ADV3@@
          </div></details>
          <details class="disc" id="accentPanel"><summary>Second procédé superposé</summary><div class="inner">
@@ACCENT@@
          </div></details>
          </section>
          <section class="isec" data-pane="sheet" hidden>
          <div class="row" style="justify-content:space-between"><h3>Fiche de la carte</h3><span class="badge" id="sheetBadge">—</span></div>
          <div class="kv"><label class="field">Nom<input type="text" id="sheetName" maxlength="40"></label><label class="field">Rareté<select id="sheetRarity"><option value="">Non définie</option><optgroup label="Générique"><option>Commune</option><option>Peu commune</option><option>Rare</option><option>Super rare</option><option>Ultra rare</option><option>Secrète</option><option>Hyper rare</option><option>Promo</option></optgroup><optgroup label="Pokémon"><option>Double rare</option><option>Illustration rare</option><option>Illustration spéciale rare</option><option>ACE SPEC</option></optgroup><optgroup label="Yu-Gi-Oh!"><option>Ultimate rare</option><option>Ghost rare</option><option>Starlight rare</option><option>Collector's rare</option><option>Quarter Century Secret</option></optgroup><optgroup label="One Piece"><option>Leader</option><option>Special (SP)</option><option>Treasure rare (TR)</option><option>Manga rare</option></optgroup><optgroup label="Lorcana"><option>Légendaire</option><option>Enchantée</option><option>Épique</option><option>Iconique</option></optgroup><optgroup label="Magic"><option>Mythique</option></optgroup></select></label></div>
          <label class="field">Notes pour l'imprimeur<textarea id="sheetNotes" rows="2" maxlength="400" placeholder="Ex. dorure or mat sur le nom, vernis 3D sur le sujet"></textarea></label>
          <div><p class="q" style="margin:0 0 6px">Procédés utilisés</p><div class="procs" id="sheetProcs"></div></div>
          <div><p class="q" style="margin:0 0 6px">Passes de fabrication</p><ol class="passes" id="sheetPasses"></ol></div>
          <div><p class="q" style="margin:0 0 6px">Contrôle avant impression</p><div class="pre" id="sheetPre"></div></div>
          <div class="row"><button type="button" class="btn small" id="sheetToPlans">[[scissors.s]] Plans et contrôle complet</button><button type="button" class="btn small" id="sheetPdf">[[download.s]] PDF prêt à imprimer</button></div>
          </section>
        </div>
      </aside>
    </div>
  </section>

  <!-- ===== Série ===== -->
  <section class="page" id="page-serie" hidden>
    <div class="serie">
      <header class="panel serie__head">
        <div class="serie__intro">
          <label class="serie__title"><span>Nom de la série</span><input type="text" id="serieTitle" maxlength="40" autocomplete="off"></label>
          <p class="serie__lead">Une série, c'est la liste des cartes de ton jeu. Ici, tu ajoutes des cartes, tu les nommes, tu leur donnes une rareté et tu indiques combien d'exemplaires imprimer.</p>
        </div>
        <dl class="serie__sum" id="serieSum" aria-label="Résumé de la série"></dl>
        <div class="serie__acts"><button type="button" class="btn primary big" id="serieNew">[[plus.s]] Ajouter une carte</button><button type="button" class="btn big" id="serieExport" title="Un dossier ZIP avec les fichiers d'impression de toutes les cartes">[[download.s]] Dossier de la série</button></div>
      </header>
      <div class="panel serie__list">
        <div class="panel__bar"><h2>Les cartes <span class="note" id="serieCount"></span></h2><span class="note serie__key"><i class="sdot ok"></i> prête à imprimer <i class="sdot warn"></i> à vérifier <i class="sdot none"></i> sans illustration</span></div>
        <div class="stable" id="contact"></div>
        <p class="serie__hint" id="serieHint" role="status"></p>
      </div>
      <div class="serie__sec"><h3>Gagner du temps</h3><p>Trois raccourcis qui partent de la carte active : <b id="serieCurName"></b>.</p></div>
      <div class="sbatch">
        <div class="sbatch__it">[[upload]]<b>Une carte par image</b><span>Choisis plusieurs images d'un coup : chacune devient une carte, avec les finitions de la carte active.</span><label class="btn small" for="serieFiles">Choisir des images<input type="file" id="serieFiles" accept="image/*" multiple></label></div>
        <div class="sbatch__it">[[sparkle]]<b>Décliner en raretés</b><span>Crée sept versions de la carte active, de Commune à Hyper rare, avec des finitions de plus en plus riches. Chacune reste modifiable.</span><button type="button" class="btn small" id="rarityBtn">Créer les sept versions</button></div>
        <div class="sbatch__it">[[copy]]<b>Mêmes finitions partout</b><span>Copie les finitions, les zones et les réglages de la carte active sur toutes les autres. Les illustrations ne changent pas.</span><button type="button" class="btn small" id="syncFx">Appliquer à toutes les cartes</button></div>
      </div>
      <div class="serie__sec"><h3>Pour aller plus loin</h3><p>Deux outils facultatifs. Tu peux imprimer ta série sans les ouvrir.</p></div>
      <details class="sadv" id="advPull">
        <summary><span class="sadv__t"><b>Boosters et tirage</b><span>Si ton jeu se vend en boosters : combien de cartes de chaque rareté par paquet, et combien d'exemplaires cela demande.</span></span></summary>
        <div class="sadv__in">
          <p class="note">Un booster est le paquet de cartes scellé. Un display est la boîte de boosters vendue en boutique. Un booster contient toujours 12 cartes : indique combien de chaque rareté en moyenne : 1 pour une par booster, 0,33 pour une fois sur trois.</p>
          <div class="kv"><label class="field">Cartes par booster (toujours 12)<input type="number" id="pullCards" value="12" readonly></label><label class="field">Displays à produire<input type="number" id="pullDisplays" min="1" max="100000"></label></div>
          <div class="pull" id="pullTable"></div>
          <p class="note" id="pullSum" role="status"></p>
          <div class="row"><button type="button" class="btn small" id="pullApply" title="Écrit, pour chaque carte, le nombre d'exemplaires calculé ici dans la colonne Exemplaires">Reporter ces quantités dans la colonne Exemplaires</button><button type="button" class="link-btn" id="csvBtn">[[download.s]] Liste des cartes (CSV)</button></div>
        </div>
      </details>
      <details class="sadv" id="advImp">
        <summary><span class="sadv__t"><b>Planche d'imposition</b><span>Plusieurs cartes rangées sur une grande feuille, comme l'imprimeur les monte avant de couper. À fournir seulement s'il te la demande.</span></span></summary>
        <div class="sadv__in sadv__in--imp">
          <div>
            <div class="kv">
              <label class="field">Feuille<select id="impSheet"><option value="A4">A4 · 210 × 297 mm</option><option value="A3" selected>A3 · 297 × 420 mm</option><option value="SRA3">SRA3 · 320 × 450 mm</option><option value="LETTER">Lettre US · 216 × 279 mm</option></select></label>
              <label class="field">Cartes à monter<select id="impWhat"><option value="serie">Toute la série</option><option value="card">Carte active seulement</option></select></label>
              <label class="field">Fois chaque carte sur la planche<input type="number" id="impCopies" min="1" max="200" value="1"></label>
              <label class="check" style="align-self:end;padding-bottom:8px"><input type="checkbox" id="impBack" checked> Feuilles verso</label>
            </div>
            <p class="note" id="impNote"></p>
            <div class="row"><button type="button" class="btn accent" id="impExport">[[download.s]] Planche d'imposition (PDF)</button></div>
          </div>
          <div class="imp-preview" id="impPreview"></div>
        </div>
      </details>
    </div>
  </section>

  <!-- ===== Plans de découpe ===== -->
  <section class="page" id="page-plans" hidden>
@@PLANS@@
  </section>

  <!-- ===== Maquettes ===== -->
  <section class="page" id="page-maquettes" hidden>
    <div class="work">
      <div class="work__main">
        <div class="panel" id="mkStagePanel">
          <div class="stagebar mkbar">
            <div class="mknav"><button type="button" class="btn icon small" id="mkPrev" title="Maquette précédente" aria-label="Maquette précédente">[[left.s]]</button><div class="mknav__t"><h2 id="mkTitle">Maquette</h2><span class="note" id="mkPos"></span></div><button type="button" class="btn icon small" id="mkNext" title="Maquette suivante" aria-label="Maquette suivante">[[right.s]]</button></div>
            <span class="spacer"></span>
            <select id="mkMotion" class="mini" aria-label="Animation de la maquette" title="Animation de la maquette"><option value="">Sans animation</option><option value="spin">Rotation</option><option value="sway">Balancement</option><option value="float">Flottement</option><option value="tour">Tour avec pauses</option><option value="fast">Rotation rapide</option><option value="rise">Rotation et bascule</option><option value="nod">Bascule avant et arrière</option><option value="near">Approche et recul</option><option value="eight">Grand huit</option><option value="gleam">Jeu de reflets</option><option value="hand">Caméra à l'épaule</option></select>
            <button type="button" class="btn small" id="mkShot" title="Enregistrer l'image de la maquette">[[camera.s]] Image PNG</button>
            <button type="button" class="btn icon small" id="mkSideToggle" aria-pressed="true" aria-controls="mkSide" title="Masquer le panneau des produits et des réglages" aria-label="Masquer le panneau des produits et des réglages">[[panel.s]]</button>
          </div>
          <div class="mock__stage" id="mkStage">
            <canvas id="mkCanvas" aria-label="Maquette en volume, manipulable"></canvas><div class="mock__wait" id="mkWait" aria-hidden="true"><span>Préparation de la maquette…</span></div>
            <div class="mock__cap" id="mkCaption"></div>
            <div class="stage__zoom"><button type="button" id="mkZoomOut" title="Zoom arrière" aria-label="Zoom arrière">[[minus.s]]</button><button type="button" id="mkZoomIn" title="Zoom avant" aria-label="Zoom avant">[[plus.s]]</button><button type="button" id="mkReset" title="Recentrer la vue" aria-label="Recentrer la vue">[[home.s]]</button><button type="button" id="mkFull" title="Plein écran (F)" aria-label="Plein écran" aria-pressed="false">[[expand.s]]</button></div>
            <div class="mock__foot"><div class="seg" id="mkViews" aria-label="Angle de vue"><button type="button" data-mv="three">3/4</button><button type="button" data-mv="front">Face</button><button type="button" data-mv="side">Profil</button><button type="button" data-mv="top">Dessus</button><button type="button" data-mv="under">Dessous</button><button type="button" data-mv="back">Dos</button></div><span class="mock__hint">Glisser : tourner · Molette : zoomer · Maj + glisser : déplacer · Double-clic : recentrer</span></div>
          </div>
          <div class="lights" id="mkLights" role="group" aria-label="Lumière"></div>
        </div>
      </div>
      <aside class="panel insp" id="mkSide" aria-label="Réglages de la maquette">
        <div class="mkmode"><div class="seg" id="mkMode" aria-label="Contenu du panneau"><button type="button" data-mkmode="prod" aria-pressed="true">[[cube.s]] Produits</button><button type="button" data-mkmode="set" aria-pressed="false">[[sliders.s]] Réglages</button></div></div>
        <div class="mkpane" data-mkmodepane="prod">
          <div class="mkfind"><div class="fx-search">[[search.s]]<input type="search" id="mkSearch" placeholder="Chercher : slab, booster, cadre…" aria-label="Chercher une maquette"></div><div class="pills" id="mkCats" role="group" aria-label="Famille de produits"></div></div>
          <div class="mkgrid" id="mkProducts" aria-label="Produits"></div>
        </div>
        <div class="mkpane mkset" data-mkmodepane="set" hidden>
        <div class="mkset__head"><div><p class="note">Réglages de</p><b id="mkSetName">Maquette</b></div><button type="button" class="link-btn muted" id="mkOptReset" title="Remettre les options et les cartes de ce produit comme au départ">[[rotate.s]] Réinitialiser</button></div>
        <div class="tabs" id="mkTabs" aria-label="Aller à une rubrique">
          <button type="button" data-mktab="opt" aria-selected="true">[[sliders]]<span>Options</span></button>
          <button type="button" data-mktab="label" aria-selected="false" hidden>[[proof]]<span>Étiquette</span></button>
          <button type="button" data-mktab="art" aria-selected="false">[[upload]]<span>Visuels</span></button>
          <button type="button" data-mktab="cards" aria-selected="false">[[serie]]<span>Cartes<span id="mkTabCount"></span></span></button>
          <button type="button" data-mktab="light" aria-selected="false">[[sun]]<span>Lumière</span></button>
        </div>
        <div class="mkset__body" id="mkSetBody">
        <div class="tabpane" data-mkpane="opt">
          <h2 class="mksec">Options du produit</h2>
          <div id="mkFields" style="display:grid;gap:10px"></div>
          <input type="file" id="mkLabelFile" accept="image/*">
          <label class="field">Décor<select id="mkFloor"><option value="studio">Studio, selon le thème</option><option value="light">Studio clair</option><option value="dark">Studio sombre</option><option value="wood">Table en bois</option><option value="felt">Tapis de jeu</option><option value="slate">Ardoise</option><option value="marble">Marbre</option><option value="stone">Béton</option><option value="color">Couleur au choix</option></select></label><label class="field" id="mkFloorCW" hidden>Couleur du décor<input type="color" id="mkFloorC" value="#3b2a5c"></label>
          <h2 class="mksec">Animation</h2>
          <div class="kv"><div class="slider small"><span>Vitesse</span><output id="o-mkMoSpeed">100 %</output><input type="range" id="mkMoSpeed" min="30" max="250" step="5" value="100"></div><div class="slider small"><span>Ampleur</span><output id="o-mkMoAmp">100 %</output><input type="range" id="mkMoAmp" min="30" max="200" step="5" value="100"></div></div>
          <label class="check"><input type="checkbox" id="mkMoRev"> Tourner dans l'autre sens</label>
          <p class="note">Le mouvement se choisit au-dessus de la maquette.</p>
          <button type="button" class="btn" id="toPlans">[[scissors.s]] Ouvrir les plans de découpe</button>
        </div>
        <div class="tabpane" data-mkpane="label" hidden>
          <h2 class="mksec">Étiquette du slab</h2>
          <div id="mkLabel" style="display:grid;gap:10px"></div>
        </div>
        <div class="tabpane" data-mkpane="art" hidden>
          <h2 class="mksec">Visuels du produit</h2>
          <div id="mkArt" style="display:grid;gap:10px"></div>
        </div>
        <div class="tabpane" data-mkpane="cards" id="mkCardsPanel">
          <div class="panel__bar"><h2>Cartes dans la maquette <span class="note" id="mkSlotsNote"></span></h2>
            <div class="row"><span class="stepper" id="mkCountWrap"><button type="button" id="mkLess" aria-label="Une carte de moins">[[minus.s]]</button><output id="mkCount">5</output><button type="button" id="mkMore" aria-label="Une carte de plus">[[plus.s]]</button></span><button type="button" class="link-btn" id="mkDiff" title="Une carte différente à chaque emplacement">[[grid.s]] Toutes différentes</button><button type="button" class="link-btn" id="mkSame" title="La carte active partout">[[copy.s]] Même carte</button><button type="button" class="link-btn" id="mkShuffle">[[rotate.s]] Mélanger</button></div>
          </div>
          <div class="slots" id="mkSlots"></div>
          <div class="panel__bar" style="padding-top:0;min-height:0"><p class="q" style="margin:0" id="mkPickTitle">Choisir la carte de l'emplacement 1</p></div>
          <div class="picker" id="mkPicker"></div>
        </div>
        <div class="tabpane" data-mkpane="light">
          <div class="row" style="justify-content:space-between"><h2>Éclairage</h2><button type="button" class="link-btn muted" id="mkLightReset">Réinitialiser</button></div>
          <p class="note">Choisis une ambiance sous la maquette, puis déplace la lumière principale. Les ombres et les reflets des cartes suivent.</p>
          <div class="kv">
            <div class="slider small"><span>Direction</span><output id="o-mkAz">0°</output><input type="range" id="mkAz" min="-180" max="180" value="-35"></div>
            <div class="slider small"><span>Hauteur</span><output id="o-mkEl">50°</output><input type="range" id="mkEl" min="12" max="88" value="52"></div>
            <div class="slider small"><span>Intensité</span><output id="o-mkPower">100 %</output><input type="range" id="mkPower" min="40" max="170" value="100"></div>
            <div class="slider small"><span>Ombres portées</span><output id="o-mkShadow">100 %</output><input type="range" id="mkShadow" min="0" max="160" value="100"></div>
            <div class="slider small"><span>Reflet au sol</span><output id="o-mkMirror">100 %</output><input type="range" id="mkMirror" min="0" max="250" value="100"></div>
            <div class="slider small"><span title="Reflets des protections : plastique et plexiglas">Reflets du plastique</span><output id="o-mkRefl">100 %</output><input type="range" id="mkRefl" min="0" max="200" value="100"></div>
            <div class="slider small"><span>Flou d'arrière-plan</span><output id="o-mkBlur">0 %</output><input type="range" id="mkBlur" min="0" max="100" value="0"></div>
          </div>
        </div>
        </div>
        </div>
      </aside>
    </div>
  </section>
  </div>
</div>
@@EDITOR@@
<div class="editor gallery" id="gallery" hidden role="dialog" aria-modal="true" aria-label="Bibliothèque d'illustrations">
  <div class="editor__bar">
    <div><h2>Bibliothèque d'illustrations</h2><p class="note">Clique sur une image pour l'utiliser sur la carte active. Le bouton + l'ajoute comme calque, la corbeille la retire.</p></div>
    <div class="row"><div class="fx-search" style="width:min(260px,60vw)">[[search.s]]<input type="search" id="galSearch" placeholder="Chercher une image" aria-label="Chercher une image"></div><label class="btn accent" for="file">[[upload.s]] Importer des images</label><button type="button" class="btn" id="galClose">[[close.s]] Fermer</button></div>
  </div>
  <div class="gallery__body" id="galBody">
    <section><h3>Mes images <span class="note" id="galMineCount"></span></h3><div class="gallery__grid" id="galMine"></div></section>
    <section><div class="row" style="justify-content:space-between"><h3>Exemples fournis</h3><button type="button" class="link-btn" id="galRestore" hidden>Réafficher les exemples masqués</button></div><div class="gallery__grid" id="galLib"></div></section>
  </div>
</div>
<div class="capture" id="captureBox" hidden><div class="capture__box"><img id="captureImg" alt="Capture du rendu"><p class="note">Clic droit ou appui long sur l'image pour l'enregistrer.</p><button type="button" class="btn" id="captureClose">Fermer</button></div></div>
<div class="toast" id="toast" role="status" hidden></div>
'''
rep = {
 "@@SPRITE@@": SPRITE, "@@WORD@@": word, "@@MARK@@": mark, "@@HELP@@": help_inner, "@@FORMATPOP@@": L(62, 66), "@@STOCKPOP@@": L(50, 57), "@@EXPORT@@": L(30, 39),
 "@@CARD@@": L(370, 378), "@@FITROW@@": L(80, 88), "@@ZONES@@": clean(L(105, 120)), "@@ZONETOOLS@@": clean(L(121, 142)),
 "@@ADV1@@": SL("imgRelief bump relief cavity detail blur"), "@@ADV2@@": L(164, 173) + "\n" + SL("scale angle bands sparkle depth"), "@@ADVC@@": SL("glare sat ink edgeFoil specPow warm"), "@@ADV3@@": L(174, 175) + "\n" + LN("lightZ") + "\n" + L(176, 178), "@@ACCENT@@": L(185, 197), "@@ADDKIND@@": add_kind, "@@LAYERS@@": L(202, 245),
 "@@PLANS@@": plans, "@@EDITOR@@": editor,
}
out = T
for k, v in rep.items():
    assert k in out, k
    out = out.replace(k, v)
# v67: the brush gets a hardness and its own undo; the zone chips are named for what they select
ZONES_NEW = '''<div class="zones" id="zones">
            <div class="zgrp"><span class="zgrp__t">Forme simple</span><div class="chips"><button type="button" class="chip" data-mask="0">Toute la carte</button><button type="button" class="chip" data-mask="1">Intérieur</button><button type="button" class="chip" data-mask="2">Bordure</button></div></div>
            <div class="zgrp"><span class="zgrp__t">D'après l'illustration</span><div class="chips"><button type="button" class="chip" data-mask="9">Sujet</button><button type="button" class="chip" data-mask="7">Fond</button><button type="button" class="chip" data-mask="10">Contours</button><button type="button" class="chip" data-mask="5">Clairs</button><button type="button" class="chip" data-mask="6">Sombres</button><button type="button" class="chip" data-mask="12">Couleurs vives</button><button type="button" class="chip" data-mask="8">Une couleur…</button><button type="button" class="chip" data-mask="13">Motif</button></div></div>
            <div class="zgrp"><span class="zgrp__t">À la main</span><div class="chips"><button type="button" class="chip ztool" id="brushBtn">[[brush.s]] Pinceau</button><button type="button" class="chip ztool" id="meOpen">[[fit.s]] Formes et baguette</button><label class="chip ztool" for="maskfile" title="Un masque noir et blanc préparé ailleurs : blanc = finition">[[upload.s]] Importer un masque</label></div></div>
            <div class="zgrp zgrp--row"><button type="button" class="chip ztool" id="invertChip" aria-pressed="false">[[flip.s]] Inverser la zone</button></div>
          </div>'''
n0 = len(out); out = re.sub(r'<div class="chips zones" id="zones">.*?</div>', lambda m: ZONES_NEW, out, count=1, flags=re.S); assert len(out) != n0
for a_, b_ in [
    ('<div class="slider small"><span>Taille du pinceau</span><output id="o-brushSize">8%</output><input type="range" id="brushSize" min="1" max="30" value="8"></div>',
     '<div class="kv"><div class="slider small"><span>Taille du pinceau</span><output id="o-brushSize">8%</output><input type="range" id="brushSize" min="1" max="30" value="8"></div><div class="slider small" title="Bord net ou fondu du trait"><span>Dureté</span><output id="o-brushHard">80%</output><input type="range" id="brushHard" min="0" max="100" value="80"></div></div><div class="row"><button type="button" class="btn small" id="brushUndo" disabled>[[undo.s]] Annuler le trait</button><span class="note" id="brushHint">Ctrl + Z annule aussi le dernier trait.</span></div>'),
]:
    assert out.count(a_) == 1, a_[:60]
    out = out.replace(a_, b_)
out = re.sub(r"\[\[([a-z]+)(\.s)?\]\]", lambda m: ic(m.group(1), bool(m.group(2))), out)
for m in re.findall(r'href="#i-([a-z]+)"', out): assert m in ICONS, m
assert "@@" not in out, re.findall(r"@@\w+@@", out)
left = [g for g in "⤓⤒✦⛶✎⚙↶▭⌗🗑↷☼▣◐◧▤✋⟳🖼⌄" if g in out]
print("glyphs left:", left)
for a_, b_ in [
    ('<div class="chips" id="meTools"><button type="button" class="chip" data-tool="brush" aria-pressed="true">', '<div class="chips" id="meTools"><button type="button" class="chip" data-tool="shape" aria-pressed="true" title="Clique ou glisse sur l\'image : chaque région délimitée par les contours est ajoutée d\'un coup">' + ic("target", True) + ' Formes</button><button type="button" class="chip" data-tool="brush" aria-pressed="false">'),
    ('<span>Tolérance de la baguette</span>', '<span>Tolérance (formes et baguette)</span>'),
    ("<kbd>M</kbd> repères d'impression", "<kbd>M</kbd> faire miroiter la carte"),
    ("<span><kbd>L</kbd> lumière suivante</span>", "<span><kbd>G</kbd> afficher ou enlever les reflets blancs</span><span><kbd>L</kbd> lumière suivante</span>"),
]:
    assert out.count(a_) == 1, a_[:60]; out = out.replace(a_, b_)
_coat = '<div class="slider small"><span>Brillance du laminage</span><output id="o-coat">60%</output><input type="range" id="coat" min="0" max="150" value="60"></div>'
assert out.count(_coat) == 1
out = out.replace(_coat, _coat + '<h4 class="grainh">Texture cartonnée</h4><div class="grainf"><label class="check" title="Le grain du carton sur la face imprimée"><input type="checkbox" id="grainFront" checked> Recto</label><select id="grainT" class="mini" aria-label="Texture, recto"><option value="0">Fibres</option><option value="1">Toilé</option><option value="2">Velouté</option><option value="3">Gros grain</option></select><div class="slider small"><span>Intensité</span><output id="o-grain">50%</output><input type="range" id="grain" min="0" max="100" value="50" aria-label="Intensité de la texture, recto"></div></div><div class="grainf"><label class="check" title="Le grain du carton au dos de la carte"><input type="checkbox" id="grainBack" checked> Verso</label><select id="grainTV" class="mini" aria-label="Texture, verso"><option value="0">Fibres</option><option value="1">Toilé</option><option value="2">Velouté</option><option value="3">Gros grain</option></select><div class="slider small"><span>Intensité</span><output id="o-grainV">60%</output><input type="range" id="grainV" min="0" max="100" value="60" aria-label="Intensité de la texture, verso"></div></div>')
# v68: one fluidity setting in the display menu; the four-level quality list of the Finitions panel is gone
_q = '<label class="field">Qualité du rendu<select id="quality"><option value="1.5">Haute</option><option value="1">Standard</option><option value="0.6">Économique</option><option value="0.45">Minimale</option></select></label>'
assert out.count(_q) == 1; out = out.replace(_q, "")
_n = '<p class="note">Le choix est mémorisé sur cet appareil.</p>'
assert out.count(_n) == 1
out = out.replace(_n, '<h3>Fluidité</h3><div class="seg perf-seg" id="perfSeg"><button type="button" data-perf-set="auto">Automatique</button><button type="button" data-perf-set="quality">Qualité</button><button type="button" data-perf-set="fluid">Fluide</button></div><p class="note" id="perfNote" aria-live="polite"></p><details class="perf-diag"><summary>Diagnostic de fluidité</summary><pre id="perfInfo" tabindex="0"></pre><button type="button" class="btn small" id="perfCopy">Copier le diagnostic</button></details>' + _n.replace("Le choix est mémorisé", "Ces choix sont mémorisés"))
for _a, _b in [('aria-label="Apparence : thème et police" title="Apparence"', 'aria-label="Affichage : thème, police et fluidité" title="Affichage"')]:
    assert out.count(_a) == 1, _a; out = out.replace(_a, _b)
for _a, _b in [("ouvrir dans l'atelier", "ouvrir dans Finitions"), ("Ouvrir dans l'atelier", "Ouvrir dans Finitions"), ("modifiable dans l'atelier", "modifiable dans Finitions"), ("dans l'atelier", "dans Finitions")]: out = out.replace(_a, _b)
for _a, _b in [("<span>Intensité globale de la lumière</span>", "<span>Force de la lumière</span>"), ("<span>Inclinaison max au glisser</span>", "<span>Inclinaison maximale</span>"), ("<span>Foil sous les encres sombres</span>", "<span>Foil sous le noir</span>")]:
    assert out.count(_a) == 1, _a; out = out.replace(_a, _b)
# v78: the generated back can be tuned: size of the pattern, border, emblem, second line
_b = 'id="backText" value="" maxlength="24" placeholder="(aucun)"></label>'
assert out.count(_b) == 1
_r = '<div class="row"><label class="field grow">Texte<input type="text" ' + _b
assert out.count(_r) == 1
out = out.replace(_r, '<div id="backMore" class="backmore"><div class="kv"><label class="field">Bordure<select id="backFrame"></select></label><label class="field">Emblème<select id="backEmblem"></select></label></div><div class="slider small"><span>Taille du motif</span><output id="o-backScale">100 %</output><input type="range" id="backScale" min="50" max="200" step="5" value="100"></div><label class="field">Ligne sous le texte<input type="text" id="backSub" maxlength="32" value="TRADING CARD"></label></div>' + _r)
# v80: after the interface audit. One word for one thing, French number formats, landmarks, named parts
for _a, _b in [
    ('<div class="main">', '<div class="main" role="main">'),
    ("Fichiers d'impression <small>zip</small>", "Dossier pour l'imprimeur <small>zip</small>"),
    ('Plan de découpe <small>svg</small>', 'Plan de découpe <small><span data-plankind>carte</span> · svg</small>'),
    ('Maquette à plat <small>png</small>', 'Visuel à plat <small><span data-plankind>carte</span> · png</small>'),
    ("<h3>Raccourcis clavier</h3>", '<h3 class="kbdh">Raccourcis clavier</h3>'),
    ("<kbd>P</kbd> épreuve papier", "<kbd>P</kbd> couleurs imprimées"),
]:
    assert out.count(_a) == 1, _a; out = out.replace(_a, _b)
_m = re.search(r'<div class="tabs" id="mkTabs" aria-label="Aller à une rubrique">(.*?)</div>', out, re.S); assert _m
out = out.replace(_m.group(0), '<div class="tabs" id="mkTabs" role="group" aria-label="Aller à une rubrique">' + _m.group(1) + '</div>')
out = out.replace("<kbd>Ctrl</kbd> <kbd>", "<kbd>Ctrl</kbd> + <kbd>")
out = re.sub(r'(<output[^>]*>[+−-]?[\d,.]+)%', r'\1 %', out)
out = re.sub(r'(<output[^>]*>\d+)\.(\d+</output>)', r'\1,\2', out)
out = out.replace(' Zone sûre : textes', ' Zone de sécurité : textes').replace('Zone sûre (mm)', 'Zone de sécurité (mm)').replace('Zone sûre', 'Zone de sécurité')
_t = "Texte d'effet<textarea id=\"cr-effect\""
assert out.count(_t) == 1; out = out.replace(_t, "Texte d'effet<output class=\"countn\" id=\"crEffN\" hidden></output><textarea id=\"cr-effect\"")
open(SRC + "body.html", "w", encoding="utf8").write(out)
print(len(out))
