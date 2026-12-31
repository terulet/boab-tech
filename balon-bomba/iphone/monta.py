#!/usr/bin/env python3
# Mete el juego dentro de la app:  python3 monta.py CARPETA_DEL_JUEGO   (se ejecuta dentro del proyecto iPhone)
# Se para si el juego pide algo a internet: en la app todo tiene que ir dentro (librerías, letras, modelos y sonidos).
import pathlib, re, shutil, sys
aqui = pathlib.Path(__file__).resolve().parent
juego = pathlib.Path(sys.argv[1]).resolve()
if not (juego / 'index.html').exists(): sys.exit(f'No veo index.html en {juego}')
FUERA = re.compile(r'''(?:<(?:script|link|img|audio|video|source)\b[^>]*?(?:src|href)\s*=\s*["']|url\(\s*["']?|\bfrom\s*["']|\bimport\s*\(?\s*["']|\bfetch\(\s*["'`])(https?://[^"'`)\s>]+)''', re.I)
mal = []
for p in juego.rglob('*'):
    if p.suffix.lower() in ('.html', '.css', '.js', '.mjs') and not p.name.startswith('._') and not {'taller', 'ios', 'node_modules'} & set(p.relative_to(juego).parts):
        mal += [f'{p.relative_to(juego)}: {u}' for u in FUERA.findall(p.read_text('utf-8', 'ignore'))]
if mal: sys.exit('Trae estos archivos dentro del juego antes de montar:\n  ' + '\n  '.join(sorted(set(mal))))
pub, www = aqui / 'ios/App/App/public', aqui / 'www'
for d in (www, pub):
    shutil.rmtree(d, ignore_errors=True)
    shutil.copytree(juego, d, ignore=shutil.ignore_patterns('taller', 'horno', 'ios', 'node_modules', '*.md', '._*', '.DS_Store', '.git*'))
    for f in ('cordova.js', 'cordova_plugins.js'): (d / f).write_text('')
n = [p for p in pub.rglob('*') if p.is_file()]
print('Juego montado:', len(n), 'archivos,', round(sum(p.stat().st_size for p in n) / 1e6, 1), 'MB')
