# Parkour Geométrico (pasta /parkourgeometrico/)

Jogo de corrida automática em 3D (three.js): o cubo corre sozinho, toque pula, segurar pula sem parar.
Antes de mexer, ler o `CLAUDE.md` da raiz do site (regras de todos os jogos e tabela de prefixos) e o `NOVO-JOGO.md`.

- **Prefixo:** `parkourgeometrico-` (save `parkourgeometrico-save`, código `parkourgeometrico-bk`, hora da cópia `parkourgeometrico-bkT`, músicas no IndexedDB `parkourgeometrico-musica`). Cache do sw: `parkourgeometrico-`.
- **Nuvem:** `rooms/salvo-parkourgeometrico-<código>/b.json`.
- **Versão:** `window.N7VER` no index.html = `VERSION` do `sw.js`. Subir os dois juntos.
- **Fases:** ficam no bloco `<script id="logica">` (função `fis()` sem tela). Ao mudar uma fase, conferir com um robô que ela passa e dá as 3 estrelas nas velocidades 1.0 a 1.3.
- **Save:** campo novo entra em `fresh()`; o save da versão de teste (só `best`) vira o recorde da Fase 1.
- **Skills dos jogos:** `.claude/skills/` do repositório do site: `nane7jogos-jogos` (cuidar dos jogos) e `fabrica-de-jogos` (criar jogo novo). Ler antes de mudar.

Tabela de prefixos de todos os jogos: ver `CLAUDE.md` da raiz.
