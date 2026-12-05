---
name: "nane7jogos-jogos"
description: "Use quando a Marilane falar dos jogos dela (Quick Duel, SeteCraft, Parkour STAR, Vida na Cidade RP, Racha Nitro, Fábrica de Jogos, jogo novo): instalar, ícone do Chrome, recentes, perdeu progresso, atualizar, Play Store, anúncios."
---

# Jogos da Nane7jogos (Marilane Fernandes)

Gatilhos típicos nas palavras dela: "meu jogo deu o mesmo problema", "não instalou", "ícone do Google/Chrome", "tela de recentes", "perdeu o progresso", "atualizar sem desinstalar", "jogo novo", "Play Store", "propaganda", "subir fase".

## Quem é e como falar
Ela faz jogos web para as filhas e o sobrinho jogarem no celular. Usa só o celular, fala e escreve em português e não é programadora. Frases curtas, um passo e uma pergunta de cada vez, sem jargão solto. Antes de pedir novo teste, olhar as capturas e mensagens que ela já mandou.
- Quando ela disser "para": parar na hora. O que estava pela metade não é publicado, e só volta se ela pedir.
- Rascunho dela em foto ou papel: passar a limpo corrigindo só a escrita, sem mudar as ideias, e NÃO executar até ela mandar.
- Links para ela copiar: cada link num bloco de código separado, com o nome do jogo em cima. Emojis: ⚡ Quick Duel (nunca 🃏, que é palhaço), 🪓 SeteCraft, 🏃 Parkour STAR, 🏙️ Vida na Cidade RP, 🏎️ Racha Nitro, 🏭 Fábrica.

## Onde está a verdade (ler, não copiar de memória)
Esta skill NÃO guarda tabelas nem pendências, porque ficam velhas. Ler:
1. `CLAUDE.md` do repositório do jogo: regras e tabela de prefixos (saves, cache, id) de todos os jogos.
2. `NOVO-JOGO.md` no repositório do site (https://github.com/nane7jogos/nane7jogos.github.io/blob/main/NOVO-JOGO.md): criar jogo novo, diagnóstico de instalação na ordem certa, Play Store, monetização e o registro de erros já resolvidos (inclui casos ainda em aberto).
3. Pasta `_modelo-jogo/` do mesmo repositório: jogo modelo, `LEIA-ME.md`, `verificar-jogo.py` e `testar-nuvem.js`.
Repositórios: o site (Quick Duel na raiz, /setecraft/, /rachanitro/) e, separados, Parkour-STAR- e Vida-na-Cidade-RP. Se faltar algum, anexar com add_repo.
O progresso não passa de um lugar para outro: o que foi jogado pelo link do Claude não aparece no site, e um celular não vê o de outro. Só o código de recuperação de 8 letras leva o progresso. Avisar isso quando ela trocar de link ou de celular.

## Regras de ouro (nunca quebrar)
- Cada jogo na sua pasta ou repositório, com prefixo próprio de save e de cache, e `id` de manifesto único começando com `/`.
- Service worker só do próprio jogo; `activate` apaga SÓ caches do próprio prefixo; arquivos do jogo pela rede primeiro (`fetch(e.request,{cache:'no-cache'})`).
- Nunca `localStorage.clear()`. Save antigo é convertido (`Object.assign(fresh(),salvo)`), nunca apagado.
- Atualizar nunca exige desinstalar nem faz perder progresso. Nunca pedir para marcar "apagar dados" ao desinstalar (apagaria todos os jogos).
- Atualização automática só com o jogo parado (`window.__safe()`), nunca no meio da partida.
- Cópia na nuvem com código de 8 letras (Firebase `quick-duel-b29fe`, `rooms/salvo-<jogo>-<código>/b.json`), só no site em https, nunca dentro do Claude.
- Todo jogo tem na Config a linha "Modo de abertura" e o botão "Instalar como app" quando der. Botão com `hidden` precisa de `#id[hidden]{display:none!important}`.
- `orientation` do manifesto: `"any"` (ou `"portrait"` se o jogo é só em pé). NUNCA `"landscape"`: com o deitado travado, o Android mostra o ícone do Chrome nos recentes (Racha Nitro, resolvido em 02/12/2026). Jogo deitado usa `"any"` + aviso "Gire o celular". O SeteCraft ainda está `landscape`: se mostrar o Chrome, a solução é a mesma.

## O padrão que ela sempre quer (já vir pronto em jogo novo e manter nos antigos)
Quando ela diz "todos os jogos" ou "os que não tiver, coloca": aplicar nos 5 jogos de uma vez e verificar todos.
- **Botão 💾 Sair fixo em TODAS as telas** (menu, loja, ajustes e partida): pequeno, só o ícone, sem quadrado, no canto de cima à esquerda; se o jogo tiver algo ali, fica logo abaixo, alinhado, sem mexer nos outros botões (âncora `window.__n7anch`). Ao tocar: salva na hora (celular e nuvem), pausa e tenta `window.close()` (funciona no app instalado); se não fechar, mostra "Jogo salvo! Para sair, aperte o botão de início". Salvar também em `visibilitychange`. Conferir que não cobre botão com o celular em pé (a barra pode quebrar em 2 linhas).
- **Música**: original, gerada no jogo e gravada uma vez (não engasga); uma calma no menu e outra mais animada na partida; começa ao abrir o jogo, sem toque (no app instalado o Chrome deixa; senão, no 1º toque); botão de ligar/desligar na tela da partida. Para não falhar nem demorar: `new AudioContext({latencyHint:'playback'})`, efeitos contínuos (ex.: motor) atualizados a cada ~90 ms e não a cada quadro, e as músicas gravadas guardadas no IndexedDB com o prefixo do jogo (ex.: `rachanitro-musica`) para tocar na hora nas próximas aberturas.
- **Telas**: 3 páginas que deslizam da direita para a esquerda: Jogo, Loja, Ajustes. Tela cheia ao abrir (o aviso do Chrome não dá para tirar; só some no app instalado).
- **Loja**: provar qualquer item de graça antes de comprar, com o boneco 3D inteiro girando (arrastar, zoom, ver costas); preços em estrelas; poderes a 50 com teste de graça numa partida que não vale estrelas; itens exclusivos da rodada 2 (pode provar, só compra na rodada 2).
- **Avatar**: menina e menino bem diferentes; nome em cima da cabeça; cores de roupa (2), cabelo e pele; vários olhos, sobrancelhas, bocas, cabelos (tranças, solto, coque...), roupas femininas e masculinas, chapéus, óculos, costas.
- **Progressão**: fases com cadeado (só a 1ª de cada dificuldade aberta; vencer abre a próxima, com qualquer número de estrelas); repetir só dá as estrelas que faltam; recorde de tempo e de quedas por fase com "🏆 Novo recorde!"; ao terminar tudo, nova rodada sem perder nada (10% mais difícil, moedas em dobro, loja exclusiva).
- **Câmera** (jogos 3D): 1ª pessoa, 3ª pessoa e de cima, com zoom, tudo num botão só.
- **Ícone do app**: personagem do jogo em ação, quadrado cheio (sem cantos brancos). No ícone maskable, nome e detalhes importantes dentro do círculo central de 80% (o Android corta o resto). Mostrar o ícone para ela aprovar antes de subir.
- **Abertura com o nome bonito**: a primeira tela do app instalado (ícone + nome na fonte do celular) é do Android e não dá para mudar nem tirar (só pela Play Store, que deixa escolher a imagem). Logo depois dela, o jogo mostra a própria abertura (~2 s, some ao tocar) com o nome em imagem nas mesmas letras do ícone, e o mesmo nome no menu.
- **Versão à vista**: em Ajustes, a linha "Versão N" com o mesmo número do `sw.js` (subir junto: o número mostrado vem de `window.N7VER` no index.html; esquecer de subir faz ela achar que não atualizou; o verificador dá ERRO se não bater). Para saber se o celular pegou a atualização, pedir que ela olhe esse número.
- **Celular primeiro**: botões grandes, joystick à esquerda, PULAR à direita, funcionar em pé e deitado (manifesto com `"orientation": "any"`).
- **Nome do jogo** é ela quem escolhe; não usar nomes de personagens famosos nos itens (ex.: "Duas tranças", não "da Anna"). Vale também para carros, marcas, logos e placas: tudo inventado (ex.: no Racha Nitro, carros e pilotos próprios no lugar dos de Velozes e Furiosos); dizer isso em 1 frase e já entregar a versão original.
- **Prêmios com tempo** (ex.: 1 vez a cada 24 h): conferir pela hora do servidor do Firebase (`{'.sv':'timestamp'}`), nunca só pelo relógio do celular, que a criança pode adiantar.

## Para sair mais rápido e sem erro
- Partir SEMPRE da versão do GitHub (git pull), nunca de cópia guardada na conversa.
- Se o pedido não diz o jogo e não está claro, perguntar só "em qual jogo?" (com opções), uma vez.
- Quando algo é impossível (minimizar sozinho, tirar aviso do Chrome, tocar som sem permissão), dizer em 1 frase e oferecer o mais perto que dá; se ela pedir para tentar, tentar (o fechar pelo 💾 deu certo assim).
- Depois de mudar: `node --check` em todos os scripts, verificador sem ERRO, subir versão do `sw.js`, push. Pedir UM teste e, se ela mandar print, olhar o print antes de pedir outro.
- Se existir cópia do jogo no Claude (artefato), publicar a mesma versão do GitHub lá também.
- Online de jogo novo no site: mesmo Firebase, mas num caminho só do jogo (ex.: `rachanitro/salas/<sala>`), nunca em `rooms` ou `saves` de outro jogo; ela precisa acrescentar a regra desse caminho no Firebase (mandar o arquivo de regras inteiro pronto para colar e conferir pela leitura do caminho depois). Pedir o "pode enviar" dela antes do push que liga o online.
- Jogos 3D (three.js) que ficam brancos no Android: reflexo PMREM não funciona em alguns celulares; usar CubeTexture feita de canvas. Pista/chão compridos precisam de muitos segmentos se o jogo curva o mundo no shader, senão os carros "flutuam" fora da pista.

## Fábrica de Jogos (app dela no Claude)
Artefato "Fábrica de Jogos", slug f9f74cf9-2ca6-4f73-84e3-34999b46b765 (código em /home/claude/fabrica se ainda existir; senão ler com read_artifact/list_files).
- Prateleira "Jogos do site": arquivos `estante/lista.json` (lista com slug, nome, versao, icone, arquivo) e `estante/<slug>.html` (jogo num arquivo só, com scripts e estilos locais embutidos).
- SEMPRE que publicar uma versão nova de um jogo no site, atualizar a prateleira: copiar o index.html novo (embutindo arquivos locais, se houver) para `estante/<slug>.html`, subir `versao` no lista.json e publicar com publish_files em modo patch (só esses arquivos).
- Quando ela trouxer um .zip feito na Fábrica: o LEIA-ME diz de qual versão do site ele partiu. Comparar com a versão atual do site antes de publicar, para não perder mudanças feitas depois.
- O progresso dentro da Fábrica é separado do site.
- Versão instalável no site em `/fabrica/` (prefixo `fabrica-`, jogos no IndexedDB `fabrica-jogos`, sem IA fora do Claude). É o mesmo código do artefato: para atualizar, `python3 _ferramentas/montar-fabrica.py <index do artefato> <versão>`, subir `fabrica/sw.js` para o mesmo número, verificador e push. A prateleira do site (`fabrica/estante/lista.json`) lê os jogos direto do site; ao publicar versão nova de um jogo, subir o número dele lá também.
- Na Fábrica, jogo grande (>70 KB) é mudado por partes (a IA procura, lê e troca trechos); jogo pequeno é reescrito inteiro. Mudanças viram rascunho: 💾 salvar versão ou ✖ descartar. Cópias da prateleira continuam a numeração do site (v45 salva vira 46).
- Não mexer em nada de propaganda (anúncios) dos jogos nem da Fábrica sem ela pedir.
- O que a Fábrica já tem: criar por moldes e conversa; ✏️ mudar e 💬 conversar; 🎨 Ajustar visual (dois toques escolhe, um dedo move a tela, só o escolhido se arrasta, linhas do centro, ↶ ↷, ✏️ texto, 🔍 ver tudo, parar animações de verdade); ícone pela IA, da galeria ou desenhado; 🔍 IA confere antes de salvar; 📦 pacote .zip; música própria calma (gospel, sax e teclado, guardada no IndexedDB `fabrica-musica`; dentro do Claude o celular só deixa tocar depois do 1º toque; para nos jogos); idiomas PT/EN/ES (a IA responde e cria no idioma escolhido). O 📤 "Mandar para o Claude" foi pausado por ela: não publicar sem ela pedir.
- A Fábrica dentro do Claude usa a assinatura dela, não a API paga. API: mínimo US$ 5 em créditos pré-pagos; só é preciso para a Fábrica ter IA fora do Claude (app instalado ou Play Store), com um servidor no meio para esconder a chave. Conferir preços na internet antes de falar deles.

## Links para compartilhar (testados pelo WhatsApp nos celulares das filhas, 02/12/2026)
Quick Duel `https://nane7jogos.github.io/` · SeteCraft `https://nane7jogos.github.io/setecraft/` · Parkour STAR `https://nane7jogos.github.io/Parkour-STAR-/` · Vida na Cidade RP `https://nane7jogos.github.io/Vida-na-Cidade-RP/` · Racha Nitro `https://nane7jogos.github.io/rachanitro/` · Fábrica `https://nane7jogos.github.io/fabrica/`.
Instalar: abrir no Chrome (do WhatsApp, "Abrir no Chrome") > ⋮ > Instalar app. No WhatsApp a imagem do jogo aparece sozinha. Trocar o nome do jogo é fácil; trocar o nome do link vira app novo (só combinado, com a pasta antiga levando para a nova).

## Segurança das crianças
Não pedir nem guardar dados pessoais. Moderar o online (nomes, chat). As regras do Firebase estão abertas: restringir antes de divulgar muito. Política de privacidade antes da Play Store. Público infantil: o mais seguro é sem anúncios.

## Roteiro de qualquer mudança
1. Ler o CLAUDE.md do jogo e, se for instalação ou jogo novo, o NOVO-JOGO.md.
2. Mudar o mínimo. Jogo novo: copiar `_modelo-jogo/` e seguir o `LEIA-ME.md`.
3. Teste com o save antigo (em QUALQUER mudança, não só de fases): guardar o save de antes, carregar a versão nova com ele e confirmar que estrelas, moedas, compras, fases e recordes continuam iguais.
4. Print automático antes de avisar: abrir o jogo no Chrome sem tela (`google-chrome --headless --screenshot --window-size=412,915` em pé e `915,412` deitado, servindo a pasta com `python3 -m http.server`) e olhar se algum botão cobre outro (ex.: o 💾 em cima do 🎵). Se o 3D não carregar ali (three.js vem de CDN), conferir pelo menos menus, loja e ajustes.
5. Verificar: `python3 _modelo-jogo/verificar-jogo.py <pastas dos jogos>` tem que dar "TUDO CERTO (sem ERRO)"; `node --check` nos scripts; se mexeu na cópia na nuvem, `node _modelo-jogo/testar-nuvem.js <pasta> <chave do save> <nome na nuvem>`; testar a lógica nova isolada (jogos 3D não carregam localmente, o three.js vem de CDN). As pastas de Parkour STAR e Vida na Cidade RP são outros repositórios: dar `git pull` neles antes de verificar, senão o verificador lê cópia velha.
4. Se mudou arquivo do jogo, subir a versão do `sw.js`. Commit com a atribuição pedida pela sessão e push.
5. Atualizar `NOVO-JOGO.md` (registro de erros) e, se houver prefixo novo, a tabela de TODOS os CLAUDE.md.
6. Avisar a Marilane, em poucas frases: o que mudou, que o progresso não foi mexido, como pegar a versão nova (abrir o jogo uma vez e esperar uns 10 s; se ainda estiver velho: Informações do app > Forçar parada e abrir de novo) e uma coisa só para conferir.

## Mudar regras, fases ou itens de um jogo (ex.: subir fase do Quick Duel)
- Campo novo de save entra em `fresh()` com valor inicial; nunca renomear nem apagar chave de save existente; se o formato mudar, converter o antigo.
- Testar com um save antigo (de antes da mudança) e confirmar que o progresso continua.
- Quick Duel: as regras das fases 11 em diante ela vai mandar; testar para 4 jogadoras.
- Subir a versão do `sw.js` e avisar como pegar a versão nova.

## Problema de instalação (ordem)
1. É a tela "Gire o celular" do próprio jogo?
2. O ícone é atalho antigo do Chrome? (nos recentes aparece o ícone do Chrome; menu do ícone só com "Remover"; selinho do Chrome no canto.) Desinstalar o app não remove o atalho antigo; remover o atalho e abrir pela lista de apps.
3. `chrome://webapks`: se o jogo está na lista, o app existe. Menu do ícone com "Informações do app" e "Configurações…" do site = app de verdade.
4. Menu ⋮ do Chrome deve oferecer "Instalar app".
5. Faixa de diagnóstico temporária, depois tirar.
6. Conferir o `orientation` do manifesto: `"landscape"` causa o ícone do Chrome nos recentes; trocar para `"any"`, subir a versão e, se o app instalado demorar a pegar, reinstalar SEM "apagar dados" (antes, anotar o código de recuperação).
7. Problema que não se explica: testar com CÓPIA, nunca no jogo de verdade. Pasta nova (`/<jogo>-teste/`) com `id`, prefixo de save e de cache próprios (o save de verdade só pode ser LIDO), faixa "TESTE" no ícone e prefixo na tabela do CLAUDE.md enquanto existir. Separar uma coisa por vez: jogo inteiro → página simples com a mesma instalação → instalação de um jogo que funciona → uma diferença só. Ela pode deixar os testes instalados até o fim; depois apagar as pastas e pedir para desinstalar sem "apagar dados".
8. Só depois mexer no código. Não reinstalar nem trocar arquivos às cegas.
Fatos: mudar o `id` não atualiza apps já instalados; `display-mode: fullscreen` também liga com a API de tela cheia, então não prova app instalado; o progresso fica no Chrome, não no app.

## Como entrar nos recentes (explicar a ela)
3 botões: tocar no ■. Só barrinha: deslizar de baixo para cima e segurar. Jogo em tela cheia deitado esconde a barra: deslizar da borda ou girar o celular. A conversa do Claude não é a tela de recentes.

## Play Store e dinheiro
Conferir de novo na internet antes de agir, porque muda (última conferência em 01/12/2026, registrada no NOVO-JOGO.md, partes 3 e 4).