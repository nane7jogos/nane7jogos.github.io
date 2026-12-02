"""Monta a Fábrica de Jogos instalável (pasta /fabrica/) a partir do index.html do artefato do Claude.

Uso: python3 _ferramentas/montar-fabrica.py <index.html do artefato> <número da versão>
Depois: subir VERSION no fabrica/sw.js para o MESMO número e rodar o verificador.
O artefato e o site usam o mesmo código; só o cabeçalho (manifesto, ícones, og, N7VER) muda.
"""
import sys, os
src_path, ver = sys.argv[1], int(sys.argv[2])
src = open(src_path, encoding='utf-8').read()
cab = f'''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-192.png">
<meta name="theme-color" content="#ff5b3a">
<meta name="description" content="Crie e ajuste jogos para jogar no celular.">
<meta property="og:title" content="Fábrica de Jogos">
<meta property="og:description" content="Crie e ajuste jogos para jogar no celular.">
<meta property="og:image" content="https://nane7jogos.github.io/fabrica/share.png">
<meta property="og:url" content="https://nane7jogos.github.io/fabrica/">
<script>window.N7VER={ver};</script>
'''
assert src.count('<title>Fábrica de Jogos</title>') == 1, 'não achei o <title> da Fábrica'
out = src.replace('<title>Fábrica de Jogos</title>', '<title>Fábrica de Jogos</title>\n' + cab)
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fabrica', 'index.html')
open(dst, 'w', encoding='utf-8').write(out)
print('ok', dst, len(out))
