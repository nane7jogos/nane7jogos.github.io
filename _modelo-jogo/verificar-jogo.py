#!/usr/bin/env python3
"""Confere os pontos que já deram problema nos jogos da Nane7jogos.
Uso:  python3 verificar-jogo.py PASTA_DO_JOGO [OUTRA_PASTA ...]
Passe todas as pastas de uma vez para também conferir se algum 'id' se repete.
Resultado: OK, AVISO (olhar) ou ERRO (corrigir antes de dizer que está pronto).
Também confere (lições de 01/12/2026): botão com `hidden` protegido no CSS, sw.js repassando
e.request, bloco "Modo de abertura" + "Instalar como app" na Config, código de recuperação
(cópia na nuvem) com o nome certo e o prefixo do jogo na tabela do CLAUDE.md."""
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

def achar_claude_md(pasta):
    """Sobe as pastas até achar o CLAUDE.md da raiz do repositório (onde fica a tabela de prefixos)."""
    d = os.path.abspath(pasta); achado = None
    while True:
        c = os.path.join(d, 'CLAUDE.md')
        if os.path.exists(c): achado = c
        if os.path.isdir(os.path.join(d, '.git')) or os.path.dirname(d) == d: return achado
        d = os.path.dirname(d)

def prefixos_da_tabela(cm):
    """Tudo que está entre crases nas linhas da tabela de prefixos do CLAUDE.md."""
    t = ler(cm) or ''
    tab = set(re.findall(r'`([^`]+)`', '\n'.join(l for l in t.splitlines() if l.strip().startswith('|'))))
    return tab or set(re.findall(r'`([^`]+)`', t))  # CLAUDE.md sem tabela (ex.: Vida na Cidade RP): vale a lista em texto

def verificar(pasta):
    r = []  # (nivel, texto)
    ok = lambda t: r.append(('OK', t))
    av = lambda t: r.append(('AVISO', t))
    er = lambda t: r.append(('ERRO', t))
    modelo = os.path.basename(os.path.abspath(pasta)) == '_modelo-jogo'
    pref = None; chaves = []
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
            if m.get('orientation') in ('any', 'portrait'): ok(f'orientation = {m["orientation"]}')
            elif m.get('orientation') == 'landscape': av('orientation = "landscape": com o deitado travado o Android mostra o ícone do Chrome nos recentes (02/12/2026). Usar "any" e o aviso "Gire o celular"')
            else: av(f'orientation = {m.get("orientation")!r}: usar "any" (ou "portrait" se o jogo é só em pé)')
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
        alias = set(re.findall(r'(?:const|let|var)\s+(\w+)\s*=\s*(?:e|ev|evt|event)\.request\b', sw)) | {'e.request', 'ev.request', 'evt.request', 'event.request'}
        chamadas = re.findall(r'fetch\(\s*([\w.]+)', sw)
        if any(c in alias for c in chamadas): ok('sw.js repassa o pedido original (e.request) ao fetch')
        elif any(c.endswith('.url') for c in chamadas): av('sw.js busca pelo endereço (req.url) em vez de repassar e.request: usar fetch(e.request,{cache:\'no-cache\'}) como no SeteCraft e no Racha Nitro')
        else: av('Não vi o sw.js repassar e.request ao fetch')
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
        # Botão/elemento com hidden: o CSS com display pode vencer o hidden (Parkour STAR, 01/12/2026)
        css = ' '.join(re.findall(r'<style[^>]*>(.*?)</style>', ix, re.S)); css = re.sub(r'\s', '', css)
        geral = re.search(r'(?:^|[},])\[hidden\]\{[^}]*display:none!important', css)
        ids = set(re.findall(r'<[a-zA-Z]+[^>]*\bid=["\']([\w-]+)["\'][^>]*\shidden(?=[\s>=/])', ix))
        ids |= set(re.findall(r'<[a-zA-Z]+[^>]*\shidden\b[^>]*\bid=["\']([\w-]+)["\']', ix))
        ids |= set(re.findall(r"(?:\$|getElementById)\(\s*['\"]([\w-]+)['\"]\s*\)\.hidden\s*=", ix))
        if ids or re.search(r'\.hidden\s*=', ix):
            if geral: ok('elementos com hidden protegidos ([hidden]{display:none!important})')
            else:
                regras = re.findall(r'([^{}]+)\{([^}]*)\}', css)
                def tem_display(i):
                    tag = re.search(r'<([a-zA-Z]+)([^>]*\bid=["\']' + re.escape(i) + r'["\'][^>]*)>', ix)
                    nome, attrs = (tag.group(1).lower(), tag.group(2)) if tag else ('', '')
                    cls = re.search(r'class=["\']([^"\']*)', attrs)
                    alvos = [r'#' + re.escape(i) + r'(?![\w-])'] + [r'\.' + re.escape(c) + r'(?![\w-])' for c in (cls.group(1).split() if cls else [])]
                    for sel, corpo in regras:
                        if 'display:' not in corpo or 'display:none' in corpo: continue
                        for parte in sel.split(','):
                            if any(re.search(a, parte) for a in alvos) or (nome and re.fullmatch(r'(?:[\w.#\[\]="-]*\s*[>+~ ]\s*)?' + nome, parte)):
                                if '[hidden]' not in parte: return True
                    return False
                prot = lambda i: re.search(r'#' + re.escape(i) + r'\[hidden\][^{]*\{[^}]*display:none!important', css)
                ruins = sorted(i for i in ids if not prot(i) and tem_display(i))
                soltos = sorted(i for i in ids if not prot(i) and not tem_display(i))
                if ruins: er('hidden vencido pelo CSS (o elemento aparece mesmo oculto): ' + ', '.join(ruins[:8]) + '. Acrescentar [hidden]{display:none!important}')
                if soltos: av('hidden sem a proteção [hidden]{display:none!important} (hoje funciona, mas é bom pôr): ' + ', '.join(soltos[:8]))
                if not ruins and not soltos: ok('elementos com hidden protegidos (#id[hidden])')
        # Bloco da Config
        tem_modo, tem_inst = 'Modo de abertura' in ix, 'Instalar como app' in ix
        (ok if tem_modo and tem_inst else av)('Config com "Modo de abertura" e "Instalar como app"' if tem_modo and tem_inst else
            'Falta na Config: ' + ' e '.join(x for x, t in (('"Modo de abertura"', tem_modo), ('botão "Instalar como app"', tem_inst)) if not t) + ' (copiar do _modelo-jogo)')
        # Código de recuperação (cópia na nuvem)
        nomes = set(re.findall(r'rooms/salvo-([a-z0-9]+)-', ix))
        sem_nome = "rooms/salvo-'+" in ix.replace(' ', '') or 'rooms/salvo-"+' in ix.replace(' ', '')
        if not nomes and sem_nome and ('{8}' in ix or 'i<8' in ix.replace(' ', '')):
            ok('código de recuperação de 8 letras (caminho salvo-<código>, sem o nome do jogo: padrão antigo do SeteCraft)')
        elif not nomes: av('Sem "Código de recuperação" (cópia na nuvem rooms/salvo-<jogo>-<código>): copiar do _modelo-jogo')
        else:
            (ok if '{8}' in ix or 'i<8' in ix.replace(' ', '') else av)('código de recuperação com 8 letras' if '{8}' in ix or 'i<8' in ix.replace(' ', '') else 'não vi o código de 8 letras na cópia na nuvem')
            doc = ler(achar_claude_md(pasta) or '') or ''
            if pref and not modelo and any(n + '-' != pref.group(1) and f'salvo-{n}-' not in doc for n in nomes):
                av(f'nome na nuvem (salvo-{"/".join(sorted(nomes))}-) diferente do prefixo {pref.group(1)}: conferir')
            else: ok('cópia na nuvem: salvo-' + '/'.join(sorted(nomes)) + '-<código>')
    # Número "Versão N" dos Ajustes igual ao do sw.js
    ixh = ler(os.path.join(pasta, 'index.html')) or ''
    nv = re.search(r"N7VER\s*=\s*(\d+)", ixh)
    sv = re.search(r"VERSION\s*=\s*['\"]v(\d+)", sw or '') or re.search(r"['\"][a-z0-9]+-v(\d+)['\"]", sw or '')
    if nv and sv: (ok if nv.group(1) == sv.group(1) else er)(f'Versão nos Ajustes = {nv.group(1)} e sw.js = v{sv.group(1)}' + ('' if nv.group(1) == sv.group(1) else ': subir os dois juntos!'))
    elif nv: av('Não achei o número da versão no sw.js para comparar com N7VER')
    # Restos do modelo esquecidos num jogo de verdade
    if not modelo:
        restos = [n for n in ('index.html', 'sw.js', 'manifest.webmanifest', 'manifest.json') if 'modelojogo' in (ler(os.path.join(pasta, n)) or '') or 'Nome do Jogo' in (ler(os.path.join(pasta, n)) or '')]
        (er if restos else ok)('Sobrou "modelojogo"/"Nome do Jogo" do modelo em: ' + ', '.join(restos) if restos else 'nada esquecido do modelo')
    # Prefixo na tabela do CLAUDE.md
    cm = achar_claude_md(pasta)
    if modelo: pass
    elif not cm: av('Não achei o CLAUDE.md (tabela de prefixos): criar e pôr o prefixo do jogo')
    elif sw is not None and pref:
        tab = prefixos_da_tabela(cm)
        (ok if pref.group(1) in tab else er)(f'prefixo {pref.group(1)} ' + ('está na tabela do CLAUDE.md' if pref.group(1) in tab else f'NÃO está na tabela de {cm}: acrescentar em TODOS os CLAUDE.md'))
        fora = [c for c in chaves if not any(c.startswith(t.rstrip('*')) for t in tab)] if ix else []
        if fora: av('chaves de save fora da tabela do CLAUDE.md: ' + ', '.join(fora[:8]))
    return r, mid, (pref.group(1) if pref else None), (None if modelo else achar_claude_md(pasta))

def main():
    pastas = sys.argv[1:]
    if not pastas: print(__doc__); return 2
    ids = {}; falhas = 0; prefs = {}; cms = set()
    for p in pastas:
        r, mid, pf, cm = verificar(p)
        if pf and cm: prefs[pf] = p; cms.add(cm)
        print(f'\n=== {p}')
        for n, t in r:
            print(f'  [{n}] {t}')
            falhas += n == 'ERRO'
        if mid: ids.setdefault(mid, []).append(p)
    for mid, ps in ids.items():
        if len(ps) > 1:
            print(f'\n[AVISO] id repetido {mid!r}: {", ".join(ps)}')
    # A tabela de prefixos tem que estar igual em TODOS os CLAUDE.md
    for cm in sorted(cms):
        tab = prefixos_da_tabela(cm)
        falta = sorted(pf for pf in prefs if pf not in tab)
        if falta: print(f'\n[AVISO] {cm} não cita o prefixo de: ' + ', '.join(f'{prefs[pf]} ({pf})' for pf in falta))
    print(f'\n{"TUDO CERTO (sem ERRO)" if not falhas else str(falhas) + " ERRO(S): corrigir antes de avisar que está pronto"}')
    return 1 if falhas else 0

sys.exit(main())
