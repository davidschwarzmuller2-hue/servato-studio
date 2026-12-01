"""Baut den Ordner _site/ für Cloudflare (seit 01.12.2026, vorher Netlify).

Aufruf:  python cloudflare_bauen.py   danach:  npx wrangler@4 deploy

- nimmt nur Dateien, die in Git stehen (wie Netlify mit publish = ".")
- lässt Arbeitsdateien weg (worker/, wrangler.jsonc, README, netlify.toml ...)
- schreibt interne Links ohne .html, so wie Netlify sie ausgeliefert hat
  (die kanonischen Adressen in den Seiten sind schon ohne .html)
"""
import os, re, shutil, subprocess, sys

WURZEL = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(WURZEL, "_site")
WEG = {"README.md", "netlify.toml", "wrangler.jsonc", "cloudflare_bauen.py", ".gitignore", ".assetsignore"}
WEG_ORDNER = ("worker/", ".wrangler/", "_site/")

dateien = subprocess.run(["git", "ls-files"], cwd=WURZEL, capture_output=True, text=True, check=True).stdout.split("\n")
# Neue, noch nicht eingecheckte Dateien auch mitnehmen (außer ignorierten)
dateien += subprocess.run(["git", "ls-files", "--others", "--exclude-standard"], cwd=WURZEL, capture_output=True, text=True, check=True).stdout.split("\n")
dateien = sorted({d for d in dateien if d and d not in WEG and not d.startswith(WEG_ORDNER)})

if os.path.exists(ZIEL):
    shutil.rmtree(ZIEL)
seiten = {d[:-5] for d in dateien if d.endswith(".html") and "/" not in d}

def kurz(m):
    name, rest = m.group(1), m.group(2) or ""
    if name not in seiten:
        return m.group(0)
    return 'href="/' + ("" if name == "index" else name) + rest + '"'

n = 0
for d in dateien:
    q = os.path.join(WURZEL, d)
    if not os.path.isfile(q):
        continue
    z = os.path.join(ZIEL, d)
    os.makedirs(os.path.dirname(z), exist_ok=True)
    if d.endswith(".html") and "/" not in d:
        t = open(q, encoding="utf-8").read()
        t = re.sub(r'href="(?:\./)?([a-z0-9-]+)\.html([?#][^"]*)?"', kurz, t)
        open(z, "w", encoding="utf-8", newline="").write(t)
    else:
        shutil.copy2(q, z)
    n += 1

rest = sum(len(re.findall(r'href="(?:\./)?(?:%s)\.html' % "|".join(map(re.escape, seiten)), open(os.path.join(ZIEL, s + ".html"), encoding="utf-8").read())) for s in seiten)
print(f"_site: {n} Dateien, {len(seiten)} Seiten, übrige .html-Links: {rest}")
sys.exit(1 if rest else 0)
