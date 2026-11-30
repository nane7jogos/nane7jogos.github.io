# Guia do Quick Duel

O jogo inteiro é **um único arquivo: `index.html`**. Os outros arquivos são o que faz o app instalável.

## Arquivos
- `index.html`: o jogo (regras, fases, visual, textos, tudo).
- `sw.js`: guarda o jogo para abrir rápido. **Sempre que mudar o `index.html`, troque o número em `const C="qgd-v15"` (ex.: `qgd-v16`)** para os aparelhos pegarem a versão nova.
- `manifest.webmanifest`, `icon-*.png`: nome e ícone do app instalado.
- `privacidade.html`: política de privacidade (link exigido pela Play Store).

## Como editar pelo celular
1. No GitHub, abra o arquivo, toque no lápis (editar), mude e toque em **Commit changes**.
2. Espere 1 a 2 minutos. No celular, feche e abra o jogo para ver a mudança.
3. Dica: dentro do arquivo, use a busca do navegador para achar o nome indicado abaixo.

## Onde mudar cada coisa (procure este texto no `index.html`)
- **Endereço do Firebase (modo Online):** `const NET_URL=`
- **Preço da caixa surpresa:** `const BOX_PRICE`
- **Moedas por fase (facílimo, fácil, difícil, muito difícil, extremamente difícil):** `const COIN_T=`
- **Fases 1 a 10 (tutorial) e poderes de cada uma:** `const PA=` (lista de poderes) e logo abaixo os textos das regras.
- **Fases 11 em diante:** `function buildLevels2` → listas `E` (fácil), `H` (difícil), `V` (muito difícil) e `X` (extremamente difícil). Cada fase é algo como `{cards:7,rev:1,margin:2,head:1}`:
  - `cards`: quantas cartas · `rev:1`: menor carta vence · `noPow:1`: você sem poderes · `margin:2`: vencer por 2 pontos · `head:1`: o robô começa com 1 ponto.
  - A inteligência do robô por dificuldade fica em `const SMT=`.
  - Fases extras: `const EXTRA=[]`.
- **Chance de vitória mostrada em cada fase:** `const WIN=` (números aproximados; precisam ser refeitos se mudar as regras).
- **Textos em português, inglês e espanhol:** `const L={` (e os blocos `Object.assign(L.pt`, `L.en`, `L.es`).
- **Cores da tela, avatares, letras e estampas:** `COL_POOL`, `AV_POOL`, `FONT_IDS`, `CS_POOL`.

## Atenção
- Se o jogo ficar em branco depois de uma edição, quase sempre é uma vírgula, aspas ou chave apagada. Desfaça a edição em **Commits → Revert** e tente de novo.
- Não apague o `sw.js` nem o `manifest.webmanifest`.
- O modo Online usa o Firebase (projeto `quick-duel-b29fe`). As regras do banco ficam no console do Firebase → Realtime Database → Regras.

## Play Store
Para publicar, use https://www.pwabuilder.com com o endereço https://quickgameduel.github.io . A política de privacidade fica em https://quickgameduel.github.io/privacidade.html

## Online (2, 3 ou 4 jogadores) e páginas
Procure `ONLINE PARA 4 JOGADORES` no `index.html`. A regra de cada rodada fica em `function g4resolve` (cartas iguais se anulam, 1 vence 10, Dobro/Inverter/Escudo) e os textos em `const L4`. Quem vence leva 3 Quickpay (procure `coins+=3` em `function g4end`). As salas são separadas por tamanho (`qgd2-`, `qgd3-`, `qgd4-` + código).
As páginas que deslizam (Online, Loja, Configurações) ficam em `PÁGINAS: deslizar`. O jogo abre offline (Evento, Robô e Mesmo aparelho) graças ao `sw.js`.

## Rodada 2
Procure `NOVA RODADA (RODADA 2)` no `index.html`. Quem zera as 56 fases vê o botão "Nova rodada": volta para a fase 1 trancada, mantém tudo que ganhou, robô +10% (`smart+.1` em `start()`), Quickpay em dobro (`COIN_T*2` em `end()`) e libera avatares exclusivos (lista `EXC`), que só entram nas caixas depois de terminar a 1ª rodada.

## Atualização automática e backup
No fim do `index.html` (perto de `serviceWorker.register`): o app procura versão nova ao abrir, a cada 10 min e ao voltar para ele, e recarrega sozinho (só fora de partida). O progresso fica em `localStorage` (chaves `qgd-`), preservado nas atualizações. Em Configurações há "Backup do progresso" (copiar/restaurar código).

## Salvamento na nuvem
Em Configurações, "Salvamento automático": gera um código secreto (QD-XXXX-XXXX-XXXX) e envia o progresso ao Firebase em `/saves/<código>` a cada mudança (verifica a cada 15 s). Precisa da regra `saves` no Firebase (veja LEIA-ME.txt).

## Perfis (Jogo de verdade / Teste)
Em Configurações, "Perfil neste celular": guarda o progresso de cada perfil em `qgd-prof-1` e `qgd-prof-2` (o perfil ativo fica em `qgd-prof-cur`) e troca o conteúdo de `qgd-*` ao mudar. Idioma, tema e música são comuns aos dois. O perfil Teste tem botões "Liberar todas as fases" e "+100 moedas".
O perfil Teste também tem: abrir/fechar 1 fase, fechar todas, liberar/trancar toda a loja e alternar Rodada 1/2 (lista `X` no bloco de perfis).

## Bolinhas de pelúcia e corações de times
Procure `AVATARES NOVOS` no `index.html`. São desenhos SVG (cores e siglas, sem escudos oficiais) ligados a caracteres especiais (U+E001–E01D) que entram nas caixas como avatares comuns. Para acrescentar um time, ponha uma linha na lista `TM` (sigla, padrão h/v/s/d, cores, cor da letra) e aumente o limite `` se passar de E01F.

## Estampas = avatares, contorno e cadeados
As estampas das cartas agora incluem todos os avatares (`CS_POOL` é preenchida a partir de `AV_POOL`). Itens da Rodada 2 (avatares exclusivos e corações de time) ficam no conjunto `R2` e só entram nas caixas depois de zerar o jogo; cadeado "🔒1" = 1ª rodada, "🔒2" = 2ª rodada. O contorno fino branco+preto vem do CSS em `AVATARES NOVOS`.

## Fundo das cartas (cores bebê)
Procure `FUNDO DAS CARTAS` no `index.html`: lista `BG` com 18 cores clarinhas, que entram nas caixas (tipo "b") e pintam as costas das cartas (CSS `:root[data-bg]`). Salvo em `qgd-ubg` (liberadas) e `qgd-bg` (escolhida).
