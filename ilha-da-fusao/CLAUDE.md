# Regras da Ilha da Fusão

- Save só com o prefixo `ilhafusao-` (`ilhafusao-save-v1`, `ilhafusao-settings-v1`); cache `ilhafusao-`. Nunca `localStorage.clear()` nem apagar dados de outro jogo.
- Three.js sempre embutido no `index.html`, nunca CDN. Arquivo único, offline.
- Manifesto: `id` `/ilha-da-fusao/`, orientação `"any"`, nunca travada. Sem fullscreen forçado dentro do jogo.
- PixelRatio máximo 1,5; renderização pausa com a aba oculta; geometrias/materiais compartilhados.
- Botão Sair fixo em todas as telas. Missões só dentro do painel 🎯 Missões (selo 🎁 quando há recompensa).
- Atualizações nunca exigem desinstalar; saves antigos são convertidos, nunca apagados.
- Ícones PNG são enviados pela Marilane no site do GitHub (o caminho do Muse só envia texto UTF-8). No repositório eles ficaram com os nomes `Ícone 192.png`, `Ícone 512.png` e `Ícone maskable.png`; manifesto, HTML e service worker apontam para esses nomes em URL codificada.
