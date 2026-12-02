# Racha Nitro — regras desta pasta

Jogo de corrida 3D da Nane7jogos. Endereço: https://nane7jogos.github.io/rachanitro/

Antes de mexer em qualquer coisa, leia e siga estas regras. Elas valem para todos os jogos da Nane7jogos e nunca mudam.

## Regras obrigatórias

1. **Pasta e escopo próprios.** O jogo vive só na pasta `/rachanitro/` do repositório nane7jogos.github.io. Nada fora desta pasta pertence a ele. O manifesto usa `start_url` e `scope` = `"./"`.
2. **Service worker só deste jogo** (`sw.js`):
   - o nome do cache começa com `rachanitro-`;
   - no `activate`, apaga SÓ caches que começam com `rachanitro-`;
   - só responde a arquivos de dentro desta pasta (e às bibliotecas de CDN que o jogo usa). Nunca toca em arquivos ou caches de outros jogos.
3. **Saves com nome próprio:**
   - toda chave do localStorage começa com `rachanitro-` (hoje só existe `rachanitro-save`);
   - nunca usar `localStorage.clear()`;
   - nunca apagar chaves nem caches de outro jogo.
4. **Atualizar nunca pode exigir desinstalar:**
   - os arquivos do jogo são buscados na rede primeiro (network-first, `no-store`);
   - save antigo é sempre convertido para o formato novo, nunca apagado (o save antigo `rachaNitro` é só lido e mantido);
   - o progresso dos jogadores não pode se perder.
5. **Prefixos deste jogo:** saves `rachanitro-` · cache `rachanitro-`.
6. Ao desinstalar o app do celular, NUNCA marcar "apagar dados" (apagaria o progresso de todos os jogos do site).
7. **Id do manifesto único e começando com "/":** `"/rachanitro/"`. Não trocar para `"./"`.
8. Ao publicar uma versão nova, aumentar `VERSION` em `sw.js` (ex.: `v1` → `v2`). O jogo recarrega sozinho só na tela inicial, nunca no meio de uma corrida.

## Arquivos

- `index.html` — o jogo inteiro (Three.js r128 via CDN).
- `manifest.webmanifest` — app instalável, abre deitado (`landscape`) em tela cheia.
- `sw.js` — service worker com as regras acima.
- `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` — ícones do app (carro azul de trás, avenida ao entardecer).
- `share.png` (1200×630) — imagem do link compartilhado; `feature-graphic-1024x500.png` — destaque para a Play Store.

## Save (`rachanitro-save`)

Objeto JSON com moedas, recordes (`best`, `bestMap`), carros e pilotos comprados, pintura (`paint`), peças compradas (`ownParts`) e montadas por carro (`fit`), volumes (`volMenu`, `volGame`, `sfx`), brilho, gráficos, câmera, botões, nome e `lastPrize` (hora do último prêmio do campeonato). Campos novos sempre ganham valor padrão quando faltam; nada é apagado.

## Online

- No link do Claude, o online usa a sala do Claude.
- Neste site, o online usa o Firebase do mesmo projeto do Quick Duel (`quick-duel-b29fe`), mas só no caminho `/rachanitro/salas/<sala>/p/<jogador>`. Nunca ler nem gravar em `rooms` ou `saves` (são do Quick Duel).
- Salas: `racha-<código>` (livre, até 6) e `camp-<código>` (campeonato, até 3). Cada jogador grava `{p: presença, t: hora do servidor}` e apaga o próprio nó ao sair; nós com mais de 1 hora são limpos ao entrar.
- Prêmio do campeonato (24 h): conferido pela hora do servidor em `/rachanitro/salas/premio-<pid>/` (`agora` e `ultimo`, com `{'.sv':'timestamp'}`); `pid` = 10 letras guardadas no save. Dentro do Claude, usa o relógio do celular.
- Regra necessária no Firebase (Realtime Database → Regras), junto das que já existem:
  `"rachanitro": { "salas": { "$sala": { ".read": true, ".write": true } } }`

- Para criar jogo novo ou resolver problema de instalação, ler o `NOVO-JOGO.md` do repositório do site: https://github.com/nane7jogos/nane7jogos.github.io/blob/main/NOVO-JOGO.md
