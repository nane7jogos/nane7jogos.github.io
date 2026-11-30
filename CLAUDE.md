# Regras dos jogos da Nane7jogos (ler antes de mexer)

Todos os jogos ficam no mesmo endereço (nane7jogos.github.io). Por isso eles dividem o
mesmo armazenamento no celular. Para um jogo nunca atrapalhar o outro:

1. **Cada jogo na sua pasta ou no seu repositório.** O manifesto do jogo usa
   `start_url` e `scope` = `"./"`. O jogo da raiz (Quick Duel) usa `scope` = `"./index.html"`.
2. **Service worker só do próprio jogo.**
   - O nome do cache começa com o prefixo do jogo.
   - No `activate`, apagar **só** os caches com o próprio prefixo.
   - O service worker da raiz só cuida dos arquivos da raiz, nunca das subpastas.
3. **Saves com nome próprio.**
   - Toda chave do localStorage começa com o prefixo do jogo.
   - Nunca usar `localStorage.clear()`.
   - Nunca apagar chaves nem caches de outro jogo.
4. **Atualizar nunca pode exigir desinstalar.**
   - Os arquivos do jogo são buscados na rede primeiro.
   - Um save antigo é sempre convertido para o formato novo, nunca apagado.
   - O progresso das jogadoras não pode se perder.
5. **Prefixos em uso:**

   | Jogo | Saves | Cache |
   |---|---|---|
   | Quick Duel (raiz) | `qgd-` (perfis Jogo/Teste: `qgd-prof-`) | `qgd-` |
   | SeteCraft | `setecraft`, `ilhaCfg`, `ilhaLenhador3d` | `setecraft-` |
   | Parkour STAR | `pulapula3d` | `parkourstar-` (cópia antiga em /parkour: `pulapula-`) |

   Um jogo novo ganha um prefixo novo, que entra nesta tabela.
6. **Ao desinstalar um app do celular, nunca marcar "apagar dados".** Isso apagaria o
   progresso de todos os jogos ao mesmo tempo.
