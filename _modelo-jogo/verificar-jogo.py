#!/usr/bin/env python3
"""Confere os pontos que já deram problema nos jogos da Nane7jogos.
Uso:  python3 verificar-jogo.py PASTA_DO_JOGO [OUTRA_PASTA ...]
Passe todas as pastas de uma vez para também conferir se algum 'id' se repete.
Resultado: OK, AVISO (olhar) ou ERRO (corrigir antes de dizer que está pronto)."""
import json, os, re, sys

def ler(p):
    try:
        return open(p, encoding='utf-8').read()
    except Exception:
        return None

def png_tam(p):
    try:
        with open(p, 'rb') as f:
            h = f.read(24)
        return int.from_bytes(h[16:20], 'big'), int.from_bytes(h[20:24], 'big')
    except Exception:
        return None

def verificar(pasta):
    r = []  # (nivel, texto)
    ok = lambda t: r.append(('OK', t))
    av = lambda t: r.append(('AVISO', t))
    er = lambda t: r.append(('ERRO', t))
    mf = next((n for n in ('manifest.webmanifest', 'manifest.json') if os.path.exists(os.path.join(pasta, n))), None)
    mid = None
    if not mf:
        er('Não achei manifest.webmanifest nem manifest.json')
    else:
        try:
            m = json.loads(ler(os.path.join(pasta, mf)))
        except Exception as e:
            m = None; er(f'{mf} não é um JSON válido: {e}')
        if m:
            mid = m.get('id')
            if not mid: er('Falta o "id" no manifesto')
            elif mid == './': av('"id" é "./": o Chrome lê isso como a raiz do site e pode confundir com outro jogo. Usar "/nomedojogo/" (trocar exige reinstalar: só com a combinação da Marilane)')
            elif mid == './index.html': ok('id = ./index.html (vira /index.html: é o do Quick Duel, na raiz do site)')
            elif not mid.startswith('/'): er(f'"id" ({mid}) deve começar com "/"')
            else: ok(f'id = {mid}')
            for k in ('start_url', 'scope'):
                v = m.get(k)
                (ok if v in ('./', './index.html') else er)(f'{k} = {v!r} (esperado "./" ou "./index.html" no Quick Duel)')
            if m.get('display') in ('fullscreen', 'standalone'): ok(f'display = {m.get("display")}')
            else: av(f'display = {m.get("display")!r}')
            if m.get('orientation') in ('landscape', 'portrait'): ok(f'orientation = {m["orientation"]}')
            else: av(f'orientation = {m.get("orientation")!r}: definir se o jogo é deitado ou em pé')
            tem = {'192': False, '512': False, 'mask': False}
            for ic in m.get('icons', []):
                arq = os.path.join(pasta, ic.get('src', '').split('?')[0])
                t = png_tam(arq)
                if not os.path.exists(arq): er(f'Ícone não existe: {ic.get("src")}'); continue
                if ic.get('purpose') == 'maskable': tem['mask'] = True
                if t and t[0] == t[1] == 192: tem['192'] = True
                if t and t[0] == t[1] == 512: tem['512'] = True
            (ok if tem['192'] and tem['512'] else er)('Ícones 192 e 512 ' + ('ok' if tem['192'] and tem['512'] else 'faltando'))
            (ok if tem['mask'] else av)('Ícone maskable ' + ('ok' if tem['mask'] else 'faltando'))
    sw = ler(os.path.join(pasta, 'sw.js'))
    if sw is None: er('Não achei sw.js')
    else:
        pref = re.search(r"(?:PREFIX\s*=\s*|const\s+C(?:ACHE)?\s*=\s*)['\"]([a-z0-9]+-)", sw)
        ok(f'prefixo do cache: {pref.group(1)}') if pref else av('Não achei o prefixo do cache (ex.: "nomedojogo-")')
        if 'caches.delete' in sw:
            (ok if 'startsWith' in sw else er)('Ao apagar caches antigos, filtra só os do próprio prefixo (startsWith)' if 'startsWith' in sw else 'caches.delete sem filtro startsWith: pode apagar cache de outro jogo!')
        else: av('sw.js não apaga caches antigos')
        (ok if re.search(r"fetch\(", sw) and ('no-cache' in sw or 'no-store' in sw) else av)('Rede primeiro com no-cache/no-store' if 'no-cache' in sw or 'no-store' in sw else 'Não vi "no-cache" no fetch: o jogo pode ficar preso numa versão antiga')
        if 'localStorage' in sw and 'clear' in sw: er('sw.js usa localStorage.clear')
    ix = ler(os.path.join(pasta, 'index.html'))
    if ix is None: er('Não achei index.html')
    else:
        (er if 'localStorage.clear' in ix else ok)('localStorage.clear() ' + ('ENCONTRADO: proibido!' if 'localStorage.clear' in ix else 'não usado'))
        (ok if 'rel="manifest"' in ix or "rel='manifest'" in ix else er)('link do manifesto' + ('' if 'rel="manifest"' in ix or "rel='manifest'" in ix else ' faltando'))
        (ok if 'serviceWorker' in ix else er)('registro do service worker' + ('' if 'serviceWorker' in ix else ' faltando'))
        (ok if 'beforeinstallprompt' in ix else av)('botão "Instalar como app"' + ('' if 'beforeinstallprompt' in ix else ' (beforeinstallprompt) não encontrado'))
        (ok if 'og:image' in ix else av)('imagem de compartilhamento (og:image)' + ('' if 'og:image' in ix else ' faltando'))
        chaves = sorted(set(re.findall(r"localStorage\.(?:get|set|remove)Item\(\s*['\"]([^'\"]+)['\"]", ix)))
        if chaves: ok('chaves de save literais (conferir o prefixo): ' + ', '.join(chaves[:12]))
    return r, mid

def main():
    pastas = sys.argv[1:]
    if not pastas: print(__doc__); return 2
    ids = {}; falhas = 0
    for p in pastas:
        r, mid = verificar(p)
        print(f'\n=== {p}')
        for n, t in r:
            print(f'  [{n}] {t}')
            falhas += n == 'ERRO'
        if mid: ids.setdefault(mid, []).append(p)
    for mid, ps in ids.items():
        if len(ps) > 1:
            print(f'\n[AVISO] id repetido {mid!r}: {", ".join(ps)}')
    print(f'\n{"TUDO CERTO (sem ERRO)" if not falhas else str(falhas) + " ERRO(S): corrigir antes de avisar que está pronto"}')
    return 1 if falhas else 0

sys.exit(main())
