---
name: "fabrica-de-jogos"
description: "Use quando a Marilane quiser criar um jogo novo do zero a partir de uma ideia (2D ou 3D, celular primeiro): da conversa ao jogo jogável, com o padrão de qualidade dela."
---

# Fábrica de Jogos

Transforma uma ideia falada em um jogo web pronto para jogar no celular.
É o começo do produto "Fábrica de Jogos da Família": tudo aqui deve servir também, no futuro, para outras mães, pais e professores.

Para manutenção, instalação, Play Store e publicação no site nane7jogos, usar a skill `nane7jogos-jogos`. Esta skill cuida só de CRIAR.

## Como falar
- Português, frases curtas, um passo e uma pergunta por vez.
- Sem jargão. Se precisar de termo técnico, explicar em meia frase.
- Ela usa só o celular e não programa: nunca pedir para ela mexer em código.

## Etapa 1 — Entender a ideia (no máximo 4 perguntas, uma por vez, com opções)
1. Para quem é? (idade da criança)
2. Qual tipo? Usar os moldes abaixo.
3. Qual o objetivo do jogador? (chegar, juntar, vencer, sobreviver)
4. Nome do jogo: ela escolhe. Se não tiver, sugerir 3 opções.
Se a ideia já responde algo, não perguntar de novo.
Personagens, marcas, carros e logos famosos: dizer em 1 frase que serão inventados e já seguir com a versão original.

## Etapa 2 — Escolher o molde
| Molde | 2D/3D | Exemplos dela |
|---|---|---|
| Cartas / tabuleiro rápido | 2D | Quick Duel, Duelo Relâmpago |
| Plataforma / parkour | 3D | Parkour STAR |
| Corrida desviando | 3D | Racha Nitro |
| Construção e sobrevivência | 3D | SeteCraft |
| Vida na cidade / mundo aberto leve | 3D | Vida na Cidade RP |
| Quiz / perguntas | 2D | — |
| Toque e reflexo (casual) | 2D | — |
Para 1º jogo de uma criança pequena, preferir 2D: carrega rápido e funciona em qualquer celular.

## Etapa 3 — Fazer a versão 1 (pequena e jogável)
- Um único `index.html` (HTML + CSS + JS juntos). 3D com three.js.
- Começar com 3 fases. Melhor um jogo pequeno que funciona do que um grande quebrado.
- Publicar como artefato para ela testar no celular na hora.
- Pedir UM teste e uma opinião: "o que mudaria primeiro?"

## Padrão de qualidade (vem pronto em todo jogo)
- **Celular primeiro**: botões grandes; joystick à esquerda, ação/PULAR à direita; funciona em pé e deitado.
- **Telas**: Jogo, Loja, Ajustes, deslizando da direita para a esquerda.
- **Botão 💾 Sair** fixo no canto de cima à esquerda, em todas as telas: salva e pausa.
- **Salvar sempre**: progresso no `localStorage` com prefixo próprio do jogo (ex.: `nomejogo-save`). Nunca `localStorage.clear()`. Campo novo entra com valor inicial; save antigo é convertido, nunca apagado.
- **Música** original gerada no jogo: calma no menu, animada na partida, botão de ligar/desligar.
- **Progressão**: fases com cadeado; vencer abre a próxima; estrelas como moeda; recordes com "🏆 Novo recorde!"; ao terminar tudo, nova rodada mais difícil sem perder nada.
- **Loja**: provar qualquer item de graça antes de comprar; preços em estrelas.
- **Avatar** (quando tiver personagem): menina e menino; cores de roupa, cabelo e pele; vários cabelos, olhos, roupas e chapéus.
- **Câmera** (3D): 1ª pessoa, 3ª pessoa e de cima, num botão só.
- **Abertura** de ~2 s com o nome do jogo; some ao tocar.
- **Versão N** visível em Ajustes.
- **Ícone**: personagem em ação, quadrado cheio; o importante dentro do círculo central de 80%. Mostrar para ela aprovar.

## Segurança das crianças
- Não pedir nem guardar dados pessoais.
- Sem chat aberto por padrão. Online só com nomes moderados.
- Sem anúncios em jogo infantil.
- Prêmios com tempo conferidos pela hora do servidor, não do celular.

## Antes de entregar
1. `node --check` no script do jogo.
2. Print sem tela no Chrome, em pé (412x915) e deitado (915x412): nenhum botão cobrindo outro.
3. Testar salvar, fechar e abrir: o progresso continua.
4. Avisar em poucas frases: o que tem no jogo e UMA coisa para ela conferir.

## Depois que ela aprovar
Seguir a skill `nane7jogos-jogos` para colocar o jogo na pasta/repositório próprio, com prefixo de save, cache e `id` únicos, e publicar no site.

## Ideias para virar produto (anotar o que ela decidir)
- Cada molde vira um "modelo" que a família personaliza com botões, sem código.
- O jogo pronto vira um link para compartilhar.
- Começar como site; Play Store só quando outras famílias usarem.