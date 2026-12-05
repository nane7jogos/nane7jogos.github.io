# Modelo de jogo novo (Nane7jogos)

Esta pasta é um jogo de exemplo (um contador) com TUDO que já deu problema nos outros jogos já feito do jeito certo:
manifesto com `id` único, service worker só do próprio jogo, save que converte o formato antigo, código de recuperação na nuvem,
botão "Instalar como app", aviso de "Gire o celular", atualização automática fora da partida e faixa de diagnóstico (`?diag=1`).

O nome da pasta começa com `_`, então o GitHub Pages **não publica** o modelo. Ele só serve de ponto de partida.

## Como criar um jogo novo a partir dele

1. Escolher o nome e o prefixo (ver a tabela no `CLAUDE.md`). Ex.: jogo "Super Pizza" -> pasta `superpizza`, prefixo `superpizza-`.
2. Copiar esta pasta para o lugar do jogo (`/superpizza/` no repositório do site, ou repositório próprio) com o nome certo.
3. Trocar nestes arquivos (buscar e substituir `modelojogo` e `Nome do Jogo`):
   - `manifest.webmanifest`: `id` (`/superpizza/`), `name`, `short_name`, `description`, `orientation` (`landscape` deitado ou `portrait` em pé), cores.
   - `sw.js`: `PREFIX` (`superpizza-`).
   - `index.html`: `PREFIX`, os dois endereços `og:` (title, description, url, image), o texto do título, e no `bkUrl` o nome do jogo no caminho da nuvem.
4. Trocar os 3 ícones (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) e criar `share.png` (1200x630).
5. Trocar o jogo de exemplo (contador) pelo jogo de verdade. Manter: `const fresh=()=>({...})` com todos os campos (valor inicial de cada um), `load()`, `save()` e o restante do script (instalação, nuvem, service worker). Se o jogo é em pé, apagar o aviso `#rot`.
6. No jogo de verdade, fazer `window.__safe` devolver `false` durante a partida (assim a atualização automática não recarrega no meio do jogo).
7. Conferir:  `python3 _modelo-jogo/verificar-jogo.py pastaDoJogo pastaOutroJogo ...` (passar também as pastas dos outros jogos para detectar `id` repetido). Tem que dar "TUDO CERTO (sem ERRO)".
8. Adicionar o prefixo novo à tabela do `CLAUDE.md` de TODOS os repositórios e criar o `CLAUDE.md` do jogo. No `CLAUDE.md` do jogo, incluir o item das skills (`.claude/skills/` do repositório do site), copiando do `CLAUDE.md` da raiz.
9. Testar a cópia na nuvem sem internet de verdade: `node _modelo-jogo/testar-nuvem.js pastaDoJogo chaveDoSave nomeDoJogo` (ex.: `node _modelo-jogo/testar-nuvem.js superpizza superpizza-save superpizza`). Tem que dar "TUDO CERTO". Precisa dos ids `bkCode`, `bkMsg`, `bkIn`, `bkNow`, `bkGet`.
10. No celular: Chrome, menu ⋮, "Instalar app" (nunca "Criar atalho"); `chrome://webapks` deve listar o jogo; abrir pelo ícone novo e ver o ícone do jogo nos recentes.

Diagnóstico no celular: abrir o jogo com `?diag=1` no fim do endereço mostra por 20 segundos o modo (fullscreen/standalone/browser), a orientação e o service worker.

## Lembretes
- Toda chave de save começa com o prefixo; nunca `localStorage.clear()`.
- Toda mudança importante: subir `VERSION` no `sw.js`.
- Nunca pedir para desinstalar nem marcar "apagar dados".
