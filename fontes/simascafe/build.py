#!/usr/bin/env python3
"""Monta public/jogos/simascafe/index.html a partir de template.html + src/*.js.
Uso: python3 fontes/simascafe/build.py   (troca o <meta name="build"> sozinho)"""
import glob, os, time

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
SAIDA = os.path.join(RAIZ, 'public', 'jogos', 'simascafe', 'index.html')

tpl = open(os.path.join(AQUI, 'template.html'), encoding='utf-8').read()
js = '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(AQUI, 'src', '*.js'))))
if 'panela' in (tpl + js).lower():
    raise SystemExit('tem a palavra proibida no código')
html = tpl.replace('/*JS*/', js).replace('__BUILD__', str(int(time.time())))
os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
open(SAIDA, 'w', encoding='utf-8').write(html)
print('ok', SAIDA, len(html), 'bytes')
