# Como criar jogo novo e resolver instalação (Nane7jogos)

Ler junto com o CLAUDE.md. Regra de ouro: nunca pedir para desinstalar e nunca marcar "apagar dados".
Última revisão: 01/12/2026. A Parte 3 e a Parte 4 têm informações que mudam: conferir de novo antes de agir.

## Parte 1: criar um jogo novo sem erros

**Atalho:** a pasta `_modelo-jogo/` deste repositório já traz tudo isto pronto (manifesto, service worker, save, código de recuperação, botão de instalar, diagnóstico). Copiar e seguir o `_modelo-jogo/LEIA-ME.md`. Depois rodar `python3 _modelo-jogo/verificar-jogo.py <pastas dos jogos>`: tem que dar "TUDO CERTO (sem ERRO)". Os passos abaixo explicam o porquê de cada item.

1. **Nome e prefixo.** Escolher um prefixo que não está na tabela do CLAUDE.md. Vale para chaves de save (localStorage) e para o nome do cache. Ex.: Racha Nitro usa `rachanitro-`.
2. **Lugar.** Pasta do site principal (`nane7jogos.github.io/nomedojogo/`) ou repositório próprio. Nunca misturar arquivos de dois jogos.
3. **Manifesto.**
   - `id`: `"/nomedojogo/"` (único, começa com `/`). Nunca `"./"`.
   - `start_url` e `scope`: `"./"`. `display`: `"fullscreen"`.
   - `orientation`: `"any"` (o jogo funciona em pé e deitado, ou mostra "Gire o celular"). NUNCA `"landscape"`: com o deitado travado, o Android mostra o ícone do Chrome nos recentes (descoberto em 02/12/2026). `"portrait"` (em pé) funciona.
   - Ícones 192, 512 e maskable 512.
4. **Service worker (`sw.js`).** Cache com o prefixo do jogo e número de versão; arquivos do jogo buscados na rede primeiro (`no-cache`); no `activate` apagar SÓ caches do próprio prefixo; nunca tocar em outros jogos; subir a versão a cada mudança.
5. **Save seguro.** Toda chave começa com o prefixo; nunca `localStorage.clear()`; save antigo é convertido, nunca apagado; "Código de recuperação" (cópia na nuvem) na Config.
6. **Instalação.** Botão "Instalar como app" na Config (`beforeinstallprompt`) e um texto dizendo se está aberto como app ou no navegador.
7. **Divulgação.** `share.png` e `og:title`, `og:description`, `og:image`, `og:url`.
8. **Documentação.** CLAUDE.md do jogo com as regras e a tabela de prefixos; adicionar o prefixo novo à tabela de TODOS os repositórios.
9. **Testes antes de dizer "pronto".**
   - Instalar pelo Chrome (menu ⋮, "Instalar app").
   - `chrome://webapks`: o jogo deve estar na lista, com o Manifest Id certo.
   - Abrir pelo ícone do app: nos recentes deve aparecer o ícone do jogo, não o do Chrome.
   - Atualizar o jogo e conferir que o save continua.

## Parte 2: "não instalou direito" (diagnóstico, nesta ordem)

1. É a tela "Gire o celular" do próprio jogo? (celular em pé num jogo deitado). Girar ou ligar o giro automático.
2. O ícone da tela inicial é um **atalho antigo do Chrome**? (nos recentes aparece o ícone do Chrome). Remover o atalho (nunca "apagar dados"), abrir a lista de apps, segurar o ícone do jogo e arrastar para a tela inicial.
3. Conferir em `chrome://webapks`. Se o jogo está na lista, o app existe. Se não está, é atalho.
4. No Chrome, o menu ⋮ deve mostrar "Instalar app". Se só mostra "Criar atalho" ou "Adicionar à tela inicial", há problema no manifesto ou no service worker.
5. Se ainda não resolveu, colocar uma faixa de diagnóstico temporária (modo `fullscreen`/`standalone`/`browser`, tela em pé ou deitada, service worker ativo) e depois tirar.
6. Só depois de tudo isso, mexer no código.

Fatos já descobertos:
- Mudar o `id` do manifesto NÃO atualiza apps já instalados: só vale para quem instalar de novo. Quem não reinstalar continua funcionando, sem perder nada.
- `id` igual entre jogos não mistura saves nem caches, mas o Chrome pode confundir os apps.
- O progresso fica no Chrome (mesmo endereço), não dentro do app: desinstalar sem "apagar dados" mantém tudo.

## Parte 3: Google Play (conferido em 01/12/2026)

1. Escolher o jogo que vai primeiro (sugestão: Quick Duel).
2. Definir o público (só crianças ou todas as idades). Isso decide anúncios e dados.
3. Política de privacidade para cada jogo que guarda dados.
4. Firebase: as regras hoje estão abertas (`.read` e `.write` true). Restringir antes de divulgar para muita gente.
5. Conta de desenvolvedora: taxa única de US$ 25; o Google pode pedir documento oficial e cartão no nome da titular.
6. Conta pessoal criada depois de 13/11/2023: teste fechado com no mínimo 12 testadores inscritos por 14 dias seguidos, antes de liberar ao público.
7. Gerar o app com PWABuilder ou Bubblewrap (TWA).
8. Colocar `assetlinks.json` em `nane7jogos.github.io/.well-known/assetlinks.json` (um só arquivo para todos os apps do site).
9. Teste fechado, 14 dias, pedir acesso de produção, publicar.
10. O app TWA usa o armazenamento do Chrome: o progresso continua.
11. Para apps voltados a menores de 13 anos, as regras de famílias do Google podem conflitar com o TWA. Conferir antes.

Fontes: [taxa](https://support.google.com/googleplay/android-developer/answer/6112435), [teste de 12 testadores](https://support.google.com/googleplay/android-developer/answer/14151465), [PWA no Android](https://web.dev/articles/using-a-pwa-in-your-android-app).

## Parte 4: ganhar dinheiro (conferir antes de agir)

- Anúncios para crianças ou idade desconhecida (Google Play): só redes autorizadas para famílias, sem anúncios personalizados, sem tela cheia ao abrir, anúncio com recompensa fechável em 5 segundos. Fonte: [política para famílias](https://support.google.com/googleplay/android-developer/answer/9893335).
- AdSense para jogos de navegador: anúncio em tela cheia só entre fases ou telas, nunca durante a partida. Não ficou claro se jogos infantis podem participar. Fonte: [AdSense](https://support.google.com/adsense/answer/9959170).
- Enquanto os jogos forem para crianças, o mais simples e seguro é sem anúncios.
- Outras ideias: itens de enfeite pagos, versão paga única, doação. Na Play Store, vender itens segue as regras de pagamento do Google (conferir).
- Separar sempre moeda do jogo de dinheiro de verdade. Com renda, perguntar a um contador sobre MEI e impostos.

## Registro de erros resolvidos (acrescentar aqui a cada problema novo: sintoma, causa, solução)

- SeteCraft "não instalava como app": era a tela "Gire o celular" do jogo (celular em pé). Solução: girar o celular; `orientation` "landscape" no manifesto.
- Racha Nitro com ícone do Chrome nos recentes: era atalho antigo do Chrome. Solução: remover o atalho e arrastar o ícone do app (lista de apps) para a tela inicial.
- Racha Nitro com ícone do Chrome nos recentes, mesmo com o app instalado (01/12/2026): desinstalar o app NÃO remove o atalho antigo do Chrome ("Criar atalho"/versão antiga), que abre em tela cheia mas é tratado como Chrome. Prova de que o app é de verdade: aparece como app próprio em Configurações > Apps ("Apps abertos recentemente"), a faixa de diagnóstico mostra `modo: fullscreen`, `tela cheia pelo jogo (API): nao` e `historico: 1`, e o jogo está em chrome://webapks. Solução: remover os atalhos antigos e abrir pela lista de apps. Obs.: `display-mode: fullscreen` também liga quando o próprio jogo usa a API de tela cheia, então o aviso de modo não pode afirmar "app instalado" só por isso.
- Botão com atributo `hidden` aparecendo mesmo "oculto" (visto no Parkour STAR em 01/12/2026): o CSS do botão (`display`) sobrepõe o `hidden`. Solução: acrescentar `#idDoBotao[hidden]{display:none!important}` ao CSS.
- Vida na Cidade RP e Parkour STAR com o mesmo `id`: Vida na Cidade RP passou para `"/Vida-na-Cidade-RP/"` em 01/12/2026.
- Racha Nitro, ícone do Chrome nos recentes, SEM solução de código (01/12/2026, ainda em aberto): o app de verdade está instalado e correto (lista de apps, chrome://webapks, menu do ícone com "Informações do app" e "Configurações do site", ícone sem selinho do Chrome, tela cheia, progresso intacto), mas o cartão dos recentes mostra o ícone do Chrome e uma linha azul fina no topo, ao contrário do SeteCraft. Já feito e sem efeito: `display_override`, texto de modo honesto, remover atalhos antigos, reinstalar, alinhar o `sw.js` ao do SeteCraft (repassa `e.request` com `cache:'no-cache'`, sw v11) e o viewport (`maximum-scale=1,user-scalable=no`). Manifesto, ícones e registro do service worker já são iguais aos do SeteCraft. Conclusão: parece detalhe do aparelho, só estético (save e instalação não são afetados). NÃO ficar reinstalando nem trocando arquivos às cegas. Se voltar ao assunto, a única ideia que resta é uma faixa de diagnóstico mais completa (endereço aberto, existência de app instalado), que mede mas não corrige.
- Como entrar nos recentes (explicar assim para a Marilane): 3 botões embaixo → tocar no ■; só a barrinha → deslizar de baixo para cima e segurar um instante. Com o jogo em tela cheia e deitado, a barra some: deslizar a partir da borda, ou girar o celular para em pé. Cartões de recentes têm o ícone do app no topo; a tela da conversa do Claude NÃO é a tela de recentes.
- Teste do menu do ícone: segurar o ícone na tela inicial. "Informações do app" + "Configurações…" do site = app de verdade (WebAPK). Só "Remover" = atalho antigo do Chrome. Atalhos antigos aparecem nas pastas com o selinho do Chrome no cantinho.
- Regra de trabalho: antes de pedir novos testes à Marilane, olhar o que ela já mandou (capturas) e perguntar uma coisa só por vez. Ela usa só o celular.
- Racha Nitro ganhou cópia na nuvem com código de 8 letras (01/12/2026, sw v12): chaves `rachanitro-bk` e `rachanitro-bkT`, caminho `rooms/salvo-rachanitro-<código>/b.json`, igual ao modelo. Recuperar grava o save e recarrega a página. Só funciona no site (https), nunca dentro do Claude.

- Link de outro jogo abrindo dentro do Quick Duel (01/12/2026, link do Vida na Cidade RP mandado para a filha): o Quick Duel instalado ANTES de 29/11 ficou com `scope` "./" = o site todo, e o app instalado continua "pegando" todos os links nane7jogos.github.io/... Mudar o manifesto não atualiza o app já instalado. Solução sem perder nada, no celular que tem o problema: Configurações > Apps > Quick Duel > Abrir por padrão > desligar "Abrir links compatíveis" (ou reinstalar o Quick Duel SEM marcar "apagar dados"). Depois o link abre no Chrome e dá para instalar o outro jogo. Na prática (celular da filha, 01/12/2026): a tela "Abrir por padrão" desse celular só mostrava "Limpar padrões: nenhum padrão definido", sem o botão de links. O que resolveu: anotar o código do Quick Duel, desinstalar o Quick Duel SEM "apagar dados" e instalar o Vida na Cidade RP pelo Chrome (⋮ > Instalar app). Sintomas antes: tela vermelha do Quick Duel ao abrir o Vida, tela cheia não funcionava e botões da Config pareciam falhar.

- Racha Nitro com música falhando e demorando a começar (02/12/2026, sw v19): o 3D pesado deixava o som sem fôlego e a música só tocava depois de gravar (alguns segundos). Solução: `AudioContext({latencyHint:'playback'})` (buffer maior), motor do carro atualizado a cada 90 ms (não a cada quadro), e as músicas gravadas uma vez ficam guardadas no IndexedDB `rachanitro-musica` (chave `m1-menu`/`m1-game`), então nas próximas aberturas tocam na hora. Sem toque, o som só sai no app instalado; no navegador, no 1º toque.

- Racha Nitro mostrando "Versão 18" com o site já na v19 (02/12/2026): o número dos Ajustes vem de `window.N7VER` no index.html, que não subiu junto com o `sw.js`. Solução: subir os dois (v20). O `verificar-jogo.py` agora dá ERRO quando N7VER e o sw.js não batem.
- Ícone redondo (maskable) cortando o "RACHA NITRO" na tela de abertura do app: a marca-d'água passava da área segura (círculo central de 80%). Solução: marca-d'água menor e mais baixa só no ícone maskable.

- Nome do jogo "com letras simples" logo ao abrir o app (02/12/2026, Racha Nitro): a tela de abertura do Android (ícone + nome) é desenhada pelo próprio Android com a fonte do sistema e não dá para mudar. Solução: logo depois dela, o jogo mostra uma abertura própria (#intro, 1,8 s, some ao tocar) com o nome em imagem igual ao do ícone.

- Prêmio de 24 h do campeonato do Racha Nitro liberava de novo mudando a hora do celular (02/12/2026, v22): agora a hora vem do servidor do Firebase (`{'.sv':'timestamp'}`) em `rachanitro/salas/premio-<pid>/`, dentro da regra que já existia (sem regra nova). Dentro do Claude continua pelo relógio do celular.

- Fábrica de Jogos instalável (02/12/2026, pasta /fabrica/, sw fabrica-v1): é a ferramenta de criar e ajustar jogos, a mesma que existe como artefato dentro do Claude. Fora do Claude ela ainda não tem IA (criar, mudar pelo ✏️, conversar e conferir avisam isso); funcionam o 🎨 Ajustar visual, o ícone, a prateleira (lê os jogos direto do site, versão pelo N7VER) e o 📦. Os jogos dela ficam no IndexedDB `fabrica-jogos`, nunca no localStorage (o espaço do localStorage é dividido com os saves das crianças). Os jogos abertos nela rodam num iframe sandbox (origem separada): não leem nem apagam o save de verdade de nenhum jogo. Para ter IA aqui, falta a API paga do Claude com um servidor no meio para esconder a chave.

- Pista nova sobre o Racha Nitro com ícone do Chrome nos recentes (02/12/2026): a Fábrica (/fabrica/), instalada pela primeira vez no MESMO celular, aparece nos recentes com o ícone dela, como SeteCraft, Parkour STAR e Vida na Cidade RP. Então não é o aparelho em geral. O que a Fábrica tem de diferente do Racha Nitro: instalação nova, sem atalho antigo nem app anterior no mesmo endereço; sem `display_override`; sem chamar a tela cheia por código ao abrir (o Racha Nitro chama `requestFullscreen` na partida e no 1º toque); `orientation` "portrait". SeteCraft e Vida também chamam `requestFullscreen` e acertam, então o mais provável é o histórico de instalação do Racha Nitro nesse celular. Ainda sem mexer no código: só com a combinação da Marilane.

- RESOLVIDO (02/12/2026): ícone do Chrome nos recentes do Racha Nitro = `"orientation": "landscape"` no manifesto. Achado com cópias de teste instaladas do zero no celular da Marilane: o jogo inteiro (Teste 1), página simples com a instalação do Racha Nitro (Teste 2) e página simples com a instalação do SeteCraft (Teste 3) mostraram o Chrome; o Teste 3 só com `"orientation": "any"` (Teste 4) mostrou o ícone certo, em pé e deitado. A Fábrica (`portrait`) e o Vida na Cidade RP (`any`) sempre acertaram. O SeteCraft (`landscape`) acerta no celular dela provavelmente porque o app foi criado antes de ele virar `landscape`: se um dia mostrar o Chrome, a solução é a mesma. Correção: Racha Nitro com `"any"` (v23). O app já instalado recebe o manifesto novo sozinho com o tempo (o Chrome confere quando o app abre); se demorar, reinstalar SEM "apagar dados". Confirmado no mesmo dia: reinstalado sem "apagar dados", ícone certo nos recentes e progresso intacto (1.097 moedas). As pastas de teste foram apagadas.

## Links para compartilhar (testados em 02/12/2026 pelo WhatsApp, nos celulares das duas filhas)
- Quick Duel: https://nane7jogos.github.io/
- SeteCraft: https://nane7jogos.github.io/setecraft/
- Parkour STAR: https://nane7jogos.github.io/Parkour-STAR-/
- Vida na Cidade RP: https://nane7jogos.github.io/Vida-na-Cidade-RP/
- Racha Nitro: https://nane7jogos.github.io/rachanitro/
- Fábrica de Jogos: https://nane7jogos.github.io/fabrica/
- Parkour Geométrico: https://nane7jogos.github.io/parkourgeometrico/ (novo em 07/12/2026, ainda não testado pelo WhatsApp)
Como instalar: abrir o link no Chrome (se abrir dentro do WhatsApp, "Abrir no Chrome"), menu ⋮ > Instalar app. Nunca "Criar atalho".
No WhatsApp a imagem do jogo aparece sozinha (og:image = share.png de cada jogo).

- Ronco do motor do Racha Nitro parecendo "abelha" e "peido" (02/12/2026, v26): osciladores puros soam falsos. Solução: laços gravados por pulsos de escape (cada explosão = pulso + ressonâncias do escapamento), 6 giros por motor, trocados e acelerados conforme o giro (`EngineSynth` no index.html). Antes de pôr no jogo, mandar amostra em MP3 para ela aprovar.

## Resumo da conversa sobre a skill de jogos (01/12/2026)

- A skill `nane7jogos-jogos` existe. Versão nova proposta: mais curta (sem tabela de prefixos nem pendências, manda ler `CLAUDE.md`, este arquivo e `_modelo-jogo/`), descrição com as palavras da Marilane, roteiro fixo de entrega e parte de segurança das crianças.
- Feito (01/12/2026): `verificar-jogo.py` agora confere CSS do `hidden` (ERRO), `sw.js` repassando `e.request` (AVISO), "Modo de abertura" + "Instalar como app" na Config (AVISO), código de recuperação com o nome do jogo (AVISO), restos de `modelojogo` (ERRO) e prefixo na tabela do CLAUDE.md (ERRO). O `sw.js` do modelo passou a repassar `e.request` (v2).
- "Modo de abertura" na Config de todos os jogos (01/12/2026): Quick Duel (sw qgd-v39, também em espanhol), SeteCraft (v15, ganhou botão Instalar como app na Config e a linha `[hidden]`), Parkour STAR (v10) e Vida na Cidade RP (v3). O texto agora é honesto: tela cheia ligada pelo botão do jogo NÃO conta como app (igual ao Racha Nitro). Saves não foram mexidos.
- Verificação de todos os jogos (01/12/2026): `python3 _modelo-jogo/verificar-jogo.py . rachanitro parkour <setecraft> <Vida-na-Cidade-RP> <Parkour-STAR->` deu TUDO CERTO (sem ERRO). O `hidden` só é ERRO quando o CSS tem `display` que vence o `hidden` (o caso do Parkour STAR é pego); sem isso é AVISO. A ferramenta também avisa quando um CLAUDE.md não cita o prefixo de outro jogo (tabelas do SeteCraft, Parkour STAR e Vida na Cidade RP acertadas). Avisos que ficaram, para decidir com a Marilane: falta "Modo de abertura" na Config (Quick Duel, SeteCraft, Parkour STAR, Vida na Cidade RP); Quick Duel sem código de recuperação; `orientation` "any" (Parkour STAR, Vida na Cidade RP); SeteCraft sem a linha `[hidden]{display:none!important}` (hoje funciona); `id` "./" no Parkour STAR e na cópia antiga /parkour.
- Feito (01/12/2026): `_modelo-jogo/testar-nuvem.js` testa a cópia na nuvem sem internet de verdade (gera o código, envia, recupera em outro aparelho, código errado não mexe no save). Passou no modelo e no Racha Nitro.
- Teste da skill com casos reais (01/12/2026): "instalou como Chrome" e "criar jogo novo" são cobertos. "Subir fase do Quick Duel" não era: faltava dizer como mudar regras e fases sem perder o save (campo novo em `fresh()`, nunca renomear chave de save, testar com save antigo). Acrescentado à skill.
- Conectores/plugins avaliados: Firebase (Google) para apertar as regras do banco antes de divulgar; Pwa2play (comunidade) para Play Store, analisar antes de usar. Nada deixa ver a tela do celular da Marilane.
- Casos em aberto: Racha Nitro com ícone do Chrome nos recentes (estético); Quick Duel fases 11+ (testar para 4 jogadores); Parkour STAR com `id` `./` (só trocar com a combinação dela); Play Store e anúncios adiados; regras do Firebase abertas.
- Parkour Geométrico criado (07/12/2026, v1) a partir do `_modelo-jogo/`: 3 fases + rodadas sem fim (10% mais rápidas, estrelas em dobro, até 1,3x), loja com prévia 3D, escudo com teste grátis, 3 câmeras, músicas gravadas no IndexedDB. As fases são conferidas por um robô (`fis()` fica no bloco `<script id="logica">`, sem tela): todas passam e dão as 3 estrelas em todas as velocidades. Ao mudar fase, rodar o robô de novo.
