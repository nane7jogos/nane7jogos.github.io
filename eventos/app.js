// Eventos — v1
// Dados: Firebase Realtime Database, nó "familia-app" (regras em regras-banco.json).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, onValue, update, push, set, remove, get, off } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const RAIZ = "familia-app";
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O e 1/I, para não confundir
const DIAS_LIXEIRA = 30;

const app = initializeApp(window.CONFIG_FIREBASE);
const auth = getAuth(app);
const db = getDatabase(app);

const estado = {
  uid: null,
  grupo: localStorage.getItem("encontrosfam-grupo"),
  pessoa: null,
  dados: null,
  aba: "encontros",
  tela: null,      // null = lista da aba; ou { tipo: "encontro", id } etc.
  ouvindo: null,
  sorteioMax: 100, // "de 1 até" da aba Sorteio (só na memória, p/ não perder ao redesenhar)
  avulsoNome: "",  // nome avulso sendo digitado na aba Sorteio (só na memória, idem)
};

const $ = (s) => document.querySelector(s);
const tela = $("#tela");

// ---------- tema (tela clara / tela escura) ----------
// Escolha salva só neste aparelho, na chave própria do Eventos
// ("encontrosfam-tema") — não mexe nos dados de nenhum outro app/jogo.
// O script no <head> já aplica o tema salvo antes de desenhar;
// aqui a gente confirma o estado, acerta o botão e liga o toque.
const TEMA_CHAVE = "encontrosfam-tema";
function aplicaTema(t) {
  document.documentElement.dataset.theme = t;
  const b = $("#tema");
  if (b) b.textContent = t === "escuro" ? "☀️ Claro" : "🌙 Escuro";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", t === "escuro" ? "#251a30" : "#ff7a59");
}
let temaSalvo = null;
try { temaSalvo = localStorage.getItem(TEMA_CHAVE); } catch {}
aplicaTema(temaSalvo === "escuro" || document.documentElement.dataset.theme === "escuro" ? "escuro" : "claro");
$("#tema").onclick = () => {
  const novo = document.documentElement.dataset.theme === "escuro" ? "claro" : "escuro";
  try { localStorage.setItem(TEMA_CHAVE, novo); } catch {}
  aplicaTema(novo);
};

// ---------- utilidades ----------
function esc(t) {
  return String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function sorteia(n) {
  const v = new Uint32Array(n);
  crypto.getRandomValues(v);
  return Array.from(v, (x) => LETRAS[x % LETRAS.length]).join("");
}
function avisa(texto) {
  const m = $("#msg");
  m.textContent = texto;
  m.hidden = false;
  clearTimeout(avisa.t);
  avisa.t = setTimeout(() => (m.hidden = true), 2600);
}
// Sinal central grande de sucesso/falha — o ✅ ou o ❌ que ela pediu,
// bem grandes no meio da tela, com a palavra curta e a mensagem da ação.
// Sucesso some sozinho em ~2s; falha fica até ela tocar para fechar (ou ~6s).
function fechaSinal() {
  clearTimeout(fechaSinal.t);
  $("#sinal-acao").hidden = true;
}
function mostrarSinal(deuCerto, texto) {
  const caixa = $("#sinal-acao");
  $("#sinal-icone").textContent = deuCerto ? "✅" : "❌";
  $("#sinal-titulo").textContent = deuCerto ? "Feito!" : "Não deu certo";
  $("#sinal-texto").textContent = texto || (deuCerto ? "Pronto!" : "Confira a internet e toque de novo. Nada foi perdido.");
  $("#sinal-fechar").hidden = deuCerto;
  caixa.hidden = false;
  clearTimeout(fechaSinal.t);
  fechaSinal.t = setTimeout(fechaSinal, deuCerto ? 2000 : 6000);
}
function mostrarSucesso(texto) { mostrarSinal(true, texto); }
function mostrarFalha(texto) { mostrarSinal(false, texto); }
$("#sinal-acao").addEventListener("click", (e) => {
  if (e.target === e.currentTarget || e.target.closest(".sinal-cartao, #sinal-fechar")) fechaSinal();
});
function caminho(p = "") {
  return `${RAIZ}/grupos/${estado.grupo}${p ? "/" + p : ""}`;
}
function nomeDe(p) {
  return estado.dados?.membros?.[p]?.nome || "Alguém";
}
function quando(txt) {
  if (!txt) return "Data a combinar";
  const d = new Date(txt);
  if (isNaN(d)) return esc(txt);
  return d.toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" });
}
function formataCodigo(c) {
  return c.replace(/(.{4})(?=.)/g, "$1-");
}
function limpaCodigo(c) {
  return (c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}
async function erroAmigavel(promessa, ok, opcoes) {
  try {
    await promessa;
    if (!opcoes?.semSucesso) mostrarSucesso(ok);
    return true;
  } catch (e) {
    console.error(e);
    mostrarFalha("Confira a internet e toque de novo. Nada foi perdido.");
    return false;
  }
}

// ---------- entrada ----------
onAuthStateChanged(auth, async (u) => {
  if (!u) {
    signInAnonymously(auth).catch(() => (tela.innerHTML = `<p class="vazio">Sem internet. Abra de novo quando tiver conexão.</p>`));
    return;
  }
  estado.uid = u.uid;
  if (!estado.grupo) return telaInicio();
  ouvirGrupo();
});

function telaInicio() {
  $("#abas").hidden = true;
  $("#quem").textContent = "";
  tela.innerHTML = `
    <div class="cartao">
      <h2>Bem-vindo! 👋</h2>
      <p>Aqui a família combina os encontros, as festas e as reuniões. Todo mundo pode opinar e anotar.</p>
      <label>Recebeu o código da família?</label>
      <input id="cod" placeholder="Ex.: ABCD-EFGH-JK" autocomplete="off" autocapitalize="characters">
      <button class="grande" id="entrar">Entrar na família</button>
    </div>
    <div class="cartao">
      <h3>Ainda não tem grupo?</h3>
      <p class="miudo">Crie um e mande o código para os outros. Quem cria não vira chefe: todos têm os mesmos direitos.</p>
      <button class="grande sec" id="criar">Criar o grupo da família</button>
    </div>`;
  $("#entrar").onclick = async () => {
    const c = limpaCodigo($("#cod").value);
    if (c.length < 10) return mostrarFalha("O código tem 10 letras e números. Confira e toque de novo.");
    const existe = await get(ref(db, `${RAIZ}/grupos/${c}/info`)).catch(() => null);
    if (!existe || !existe.exists()) return mostrarFalha("Não achei esse código. Confira com quem te mandou.");
    estado.grupo = c;
    localStorage.setItem("encontrosfam-grupo", c);
    mostrarSucesso("Você entrou na família!");
    ouvirGrupo();
  };
  $("#criar").onclick = async () => {
    const c = sorteia(10);
    const deu = await erroAmigavel(set(ref(db, `${RAIZ}/grupos/${c}/info`), { criadoEm: Date.now() }), "Grupo criado!");
    if (!deu) return; // sem grupo criado, não entra em grupo nenhum
    estado.grupo = c;
    localStorage.setItem("encontrosfam-grupo", c);
    ouvirGrupo();
  };
}

function ouvirGrupo() {
  if (estado.ouvindo) off(estado.ouvindo);
  estado.ouvindo = ref(db, caminho());
  onValue(estado.ouvindo, (snap) => {
    estado.dados = snap.val() || {};
    estado.pessoa = estado.dados.uids?.[estado.uid] || null;
    if (!estado.pessoa) return telaQuemSou();
    $("#abas").hidden = false;
    $("#quem").textContent = `Olá, ${nomeDe(estado.pessoa)}!`;
    atualizaSinal();
    desenha();
  }, () => {
    tela.innerHTML = `<p class="vazio">Não consegui abrir este grupo. Confira o código.</p>
      <button class="grande sec" id="trocar">Usar outro código</button>`;
    $("#trocar").onclick = sairDoAparelho;
  });
}

function telaQuemSou() {
  $("#abas").hidden = true;
  const membros = Object.entries(estado.dados.membros || {});
  tela.innerHTML = `
    <div class="cartao">
      <h2>Qual é o seu nome?</h2>
      <p class="miudo">É assim que a família vai ver você.</p>
      <input id="nome" maxlength="40" placeholder="Ex.: Tia Rosa">
      <button class="grande ok" id="sou-novo">Pronto, entrar</button>
    </div>
    ${membros.length ? `
    <div class="cartao">
      <h3>Já usava em outro celular?</h3>
      <p class="miudo">Escolha o seu nome e digite o seu código pessoal.</p>
      ${membros.map(([p, m]) => `<button class="sec" data-p="${esc(p)}" style="margin:4px">${esc(m.nome)}</button>`).join("")}
    </div>` : ""}`;
  $("#sou-novo").onclick = async () => {
    const nome = $("#nome").value.trim();
    if (!nome) return avisa("Escreva o seu nome.");
    const u = estado.uid;
    await erroAmigavel(update(ref(db, caminho()), {
      [`uids/${u}`]: u,
      [`membros/${u}`]: { nome, desde: Date.now() },
    }), "Pronto, você entrou!");
    await criaCodigoPessoal(u); // silencioso de propósito: um sinal só por ação
  };
  tela.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => recuperar(b.dataset.p)));
}

async function recuperar(p) {
  const s = limpaCodigo(prompt(`Código pessoal de ${nomeDe(p)}:`));
  if (!s) return;
  const u = estado.uid;
  try {
    // A prova (código digitado) vai para "provas", FORA do grupo: lá ninguém
    // consegue ler (nem outro membro), e a regra de "uids" confere a prova
    // contra "recuperacao" na mesma gravação. Dentro do grupo, a leitura é
    // aberta aos membros e vazaria o código pessoal de todos (achado 4a).
    await update(ref(db, RAIZ), {
      [`provas/${estado.grupo}/${u}`]: s,
      [`grupos/${estado.grupo}/uids/${u}`]: p,
    });
    localStorage.setItem("encontrosfam-segredo", s);
    mostrarSucesso("Pronto! Este celular agora é seu.");
  } catch {
    mostrarFalha("Código pessoal errado. Confira e tente de novo.");
  }
}

async function criaCodigoPessoal(p) {
  const s = sorteia(12);
  await set(ref(db, `${RAIZ}/recuperacao/${estado.grupo}/${s}`), p).catch(() => null);
  localStorage.setItem("encontrosfam-segredo", s);
  return s;
}

function sairDoAparelho() {
  if (estado.pessoa && !confirm("Antes de sair, anote o seu código pessoal (em Família → Mudar de celular). Sair agora?")) return;
  cancelaSorteioSuspenso();
  if (estado.ouvindo) off(estado.ouvindo);
  localStorage.removeItem("encontrosfam-grupo");
  localStorage.removeItem("encontrosfam-segredo");
  Object.assign(estado, { grupo: null, pessoa: null, dados: null, tela: null, ouvindo: null });
  telaInicio();
}

// ---------- abas ----------
const ABAS_ORDEM = ["encontros", "avisos", "familia", "sorteio"];

function irParaAba(nome) {
  if (!ABAS_ORDEM.includes(nome) || nome === estado.aba) return;
  cancelaSorteioSuspenso(); // trocou de aba no meio do suspense: não sorteia
  estado.aba = nome;
  estado.tela = null;
  document.querySelectorAll("#abas button").forEach((x) => x.classList.toggle("ativa", x.dataset.aba === nome));
  window.scrollTo(0, 0);
  desenha();
}

document.querySelectorAll("#abas button").forEach((b) => {
  b.onclick = () => irParaAba(b.dataset.aba);
});

// Deslize entre as abas principais: direita→esquerda = próxima aba,
// esquerda→direita = aba anterior; para nas pontas (sem dar a volta).
// Só nas telas principais (não em formulário nem dentro de um encontro)
// e só com movimento horizontal claro, pra não brigar com a rolagem.
let toqueInicio = null;
tela.addEventListener("touchstart", (e) => {
  toqueInicio = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
}, { passive: true });
tela.addEventListener("touchend", (e) => {
  if (!toqueInicio) return;
  const dx = e.changedTouches[0].clientX - toqueInicio.x;
  const dy = e.changedTouches[0].clientY - toqueInicio.y;
  toqueInicio = null;
  if (estado.tela || !estado.pessoa || !estado.dados) return; // só nas telas principais das abas
  if (e.target.closest("input, textarea, select")) return;
  if (Math.abs(dx) <= 60 || Math.abs(dx) <= Math.abs(dy)) return;
  const i = ABAS_ORDEM.indexOf(estado.aba);
  const j = dx < 0 ? i + 1 : i - 1;
  if (j < 0 || j >= ABAS_ORDEM.length) return; // ponta: para, não dá a volta
  irParaAba(ABAS_ORDEM[j]);
}, { passive: true });

function desenha() {
  if (!estado.dados || !estado.pessoa) return;
  const t = estado.tela;
  if (t?.tipo === "encontro") return telaEncontro(t.id);
  if (t?.tipo === "novo-encontro") return telaFormEncontro(t.id);
  if (t?.tipo === "lixeira") return telaLixeira();
  if (t?.tipo === "aviso") return telaFormAviso(t.id);
  if (estado.aba === "avisos") return telaAvisos();
  if (estado.aba === "familia") return telaFamilia();
  if (estado.aba === "sorteio") return telaSorteio();
  return telaEncontros();
}
function vai(t) {
  cancelaSorteioSuspenso(); // saiu da tela no meio do suspense: não sorteia
  estado.tela = t;
  window.scrollTo(0, 0);
  desenha();
}

// ---------- encontros ----------
function listaEncontros(apagados) {
  const tudo = Object.entries(estado.dados.encontros || {}).filter(([, e]) => e.dados);
  const limite = Date.now() - DIAS_LIXEIRA * 864e5;
  return tudo
    .filter(([, e]) => (apagados ? e.dados.apagadoEm && e.dados.apagadoEm > limite : !e.dados.apagadoEm))
    .sort(([, a], [, b]) => (a.dados.quando || "9999").localeCompare(b.dados.quando || "9999"));
}

function telaEncontros() {
  const lista = listaEncontros(false);
  const lixo = listaEncontros(true).length;
  tela.innerHTML = `
    <h2>📅 Encontros</h2>
    ${lista.length ? lista.map(([id, e]) => {
      const pres = Object.values(e.presenca || {});
      const vou = pres.filter((x) => x === "vou").length;
      return `<div class="cartao clica" data-id="${esc(id)}">
        <div class="titulo-cartao">${esc(e.dados.titulo)}</div>
        <div>🗓️ ${quando(e.dados.quando)}</div>
        ${e.dados.lugar ? `<div>📍 ${esc(e.dados.lugar)}</div>` : ""}
        <div class="miudo">✅ ${vou} vão</div>
      </div>`;
    }).join("") : `<p class="vazio">Nenhum encontro ainda. Toque no ➕ para criar o primeiro!</p>`}
    ${lixo ? `<button class="sec grande" id="lixeira">🗑️ Lixeira (${lixo})</button>` : ""}
    <button class="flutuante" id="novo" aria-label="Novo encontro">➕</button>`;
  tela.querySelectorAll("[data-id]").forEach((c) => (c.onclick = () => vai({ tipo: "encontro", id: c.dataset.id })));
  $("#novo").onclick = () => vai({ tipo: "novo-encontro" });
  if (lixo) $("#lixeira").onclick = () => vai({ tipo: "lixeira" });
}

function telaFormEncontro(id) {
  const e = id ? estado.dados.encontros?.[id]?.dados || {} : {};
  tela.innerHTML = `
    <button class="voltar" id="voltar">← Voltar</button>
    <h2>${id ? "Editar encontro" : "Novo encontro 🎉"}</h2>
    <div class="cartao">
      <label>O que é?</label>
      <input id="f-titulo" maxlength="80" placeholder="Ex.: Aniversário da vó" value="${esc(e.titulo)}">
      <label>Quando? <span class="miudo">(pode deixar em branco e votar depois)</span></label>
      <input id="f-quando" type="datetime-local" value="${esc(e.quando)}">
      <label>Onde?</label>
      <input id="f-lugar" maxlength="120" placeholder="Ex.: Casa da tia Rosa" value="${esc(e.lugar)}">
      <label>Anotações</label>
      <textarea id="f-notas" maxlength="2000" placeholder="Qualquer coisa que a família precise saber">${esc(e.notas)}</textarea>
      <button class="grande ok" id="salvar">Salvar</button>
    </div>`;
  $("#voltar").onclick = () => vai(id ? { tipo: "encontro", id } : null);
  $("#salvar").onclick = async () => {
    const titulo = $("#f-titulo").value.trim();
    if (!titulo) return avisa("Escreva o que é o encontro.");
    const novo = {
      ...e,
      titulo,
      quando: $("#f-quando").value || "",
      lugar: $("#f-lugar").value.trim(),
      notas: $("#f-notas").value.trim(),
      criadoEm: e.criadoEm || Date.now(),
      criadoPor: e.criadoPor || estado.pessoa,
      mudadoPor: estado.pessoa,
      mudadoEm: Date.now(),
    };
    const chave = id || push(ref(db, caminho("encontros"))).key;
    const deu = await erroAmigavel(set(ref(db, caminho(`encontros/${chave}/dados`)), novo), "Salvo!");
    if (!deu) return; // fica no formulário, com tudo preenchido, p/ tentar de novo
    vai({ tipo: "encontro", id: chave });
  };
}

function telaEncontro(id) {
  const e = estado.dados.encontros?.[id];
  if (!e?.dados) return vai(null);
  const d = e.dados;
  const eu = estado.pessoa;
  const pres = e.presenca || {};
  const conta = (v) => Object.values(pres).filter((x) => x === v).length;
  const nomesCom = (v) => Object.entries(pres).filter(([, x]) => x === v).map(([p]) => esc(nomeDe(p))).join(", ");
  const opcoes = Object.entries(e.opcoes || {}).filter(([, o]) => o.info);
  const blocoEnquete = (tipo, titulo) => {
    const lista = opcoes.filter(([, o]) => o.info.tipo === tipo);
    const max = Math.max(0, ...lista.map(([, o]) => Object.keys(o.votos || {}).length));
    return `<h3>${titulo}</h3>
      ${lista.map(([oid, o]) => {
        const n = Object.keys(o.votos || {}).length;
        const votei = !!o.votos?.[eu];
        return `<div class="voto ${n && n === max ? "lider" : ""}">
          <span class="valor">${tipo === "data" ? quando(o.info.valor) : esc(o.info.valor)} <span class="miudo">(${n})</span></span>
          <button class="${votei ? "marcado" : "sec"}" data-voto="${esc(oid)}">${votei ? "✓ Votei" : "Votar"}</button>
        </div>`;
      }).join("") || `<p class="miudo">Ninguém sugeriu ainda.</p>`}
      <button class="sec" data-sugere="${tipo}">➕ Sugerir ${tipo === "data" ? "data" : "lugar"}</button>`;
  };
  const itens = Object.entries(e.itens || {});
  const coms = Object.entries(e.comentarios || {}).sort(([, a], [, b]) => a.em - b.em);

  tela.innerHTML = `
    <button class="voltar" id="voltar">← Encontros</button>
    <div class="cartao">
      <div class="titulo-cartao">${esc(d.titulo)}</div>
      <div>🗓️ ${quando(d.quando)}</div>
      ${d.lugar ? `<div>📍 ${esc(d.lugar)}</div>` : ""}
      ${d.notas ? `<p>${esc(d.notas).replace(/\n/g, "<br>")}</p>` : ""}
      <p class="miudo">Última mudança: ${esc(nomeDe(d.mudadoPor || d.criadoPor))}</p>
      <div class="linha">
        <button class="sec" id="editar">✏️ Editar</button>
        ${d.quando ? `<button class="sec" id="agenda">📆 Pôr na minha agenda</button>` : ""}
      </div>
    </div>

    <div class="cartao">
      <h3 style="margin-top:0">Você vai?</h3>
      <div class="linha presenca">
        ${[["vou", "✅ Vou"], ["talvez", "🤔 Talvez"], ["nao", "❌ Não vou"]].map(([v, t]) =>
          `<button data-pres="${v}" class="${pres[eu] === v ? "marcado" : ""}">${t}</button>`).join("")}
      </div>
      <div class="contagem"><span>✅ ${conta("vou")}</span><span>🤔 ${conta("talvez")}</span><span>❌ ${conta("nao")}</span></div>
      ${conta("vou") ? `<p class="miudo">Vão: ${nomesCom("vou")}</p>` : ""}
    </div>

    <div class="cartao">
      ${blocoEnquete("data", "🗳️ Qual dia fica melhor?")}
      ${blocoEnquete("lugar", "🗳️ Onde?")}
    </div>

    <div class="cartao">
      <h3 style="margin-top:0">🍰 Quem leva o quê</h3>
      ${itens.map(([iid, it]) => `<div class="item">
          <span>${esc(it.nome)} ${it.quem ? `<span class="miudo">— ${esc(nomeDe(it.quem))}</span>` : `<span class="miudo">— ninguém ainda</span>`}</span>
          <span class="linha">
            ${!it.quem ? `<button class="ok" data-levo="${esc(iid)}">Eu levo</button>` : ""}
            ${it.quem === eu ? `<button class="sec" data-desisto="${esc(iid)}">Desistir</button>` : ""}
            <button class="perigo" data-tira="${esc(iid)}" aria-label="Tirar da lista">✕</button>
          </span>
        </div>`).join("") || `<p class="miudo">Lista vazia.</p>`}
      <div class="linha"><input id="novo-item" maxlength="80" placeholder="Ex.: Refrigerante" style="flex:1"><button id="add-item">➕</button></div>
    </div>

    <div class="cartao">
      <h3 style="margin-top:0">💬 Opiniões e recados</h3>
      ${coms.map(([cid, c]) => `<div class="item"><span><b>${esc(nomeDe(c.autor))}:</b> ${esc(c.texto)}</span>
        ${c.autor === eu ? `<button class="perigo" data-apaga-com="${esc(cid)}" aria-label="Apagar">✕</button>` : ""}</div>`).join("") || `<p class="miudo">Ninguém opinou ainda.</p>`}
      <textarea id="novo-com" maxlength="1000" placeholder="Escreva sua opinião…"></textarea>
      <button id="add-com">Enviar</button>
    </div>

    <button class="perigo grande" id="apagar">🗑️ Apagar encontro (vai para a lixeira)</button>`;

  const base = `encontros/${id}`;
  $("#voltar").onclick = () => vai(null);
  $("#editar").onclick = () => vai({ tipo: "novo-encontro", id });
  if (d.quando) $("#agenda").onclick = () => baixaAgenda(d);
  tela.querySelectorAll("[data-pres]").forEach((b) => (b.onclick = () =>
    erroAmigavel(set(ref(db, caminho(`${base}/presenca/${eu}`)), b.dataset.pres), "Presença marcada!")));
  tela.querySelectorAll("[data-voto]").forEach((b) => (b.onclick = () => {
    const r = ref(db, caminho(`${base}/opcoes/${b.dataset.voto}/votos/${eu}`));
    const tirando = b.classList.contains("marcado");
    erroAmigavel(tirando ? remove(r) : set(r, true), tirando ? "Voto tirado." : "Voto anotado!");
  }));
  tela.querySelectorAll("[data-sugere]").forEach((b) => (b.onclick = () => sugere(base, b.dataset.sugere)));
  tela.querySelectorAll("[data-levo]").forEach((b) => (b.onclick = () =>
    erroAmigavel(update(ref(db, caminho(`${base}/itens/${b.dataset.levo}`)), { quem: eu }), "Você vai levar!")));
  tela.querySelectorAll("[data-desisto]").forEach((b) => (b.onclick = () =>
    erroAmigavel(update(ref(db, caminho(`${base}/itens/${b.dataset.desisto}`)), { quem: null }), "Tirado de você.")));
  tela.querySelectorAll("[data-tira]").forEach((b) => (b.onclick = () => {
    if (confirm("Tirar este item da lista?")) erroAmigavel(remove(ref(db, caminho(`${base}/itens/${b.dataset.tira}`))), "Item tirado.");
  }));
  $("#add-item").onclick = () => {
    const nome = $("#novo-item").value.trim();
    if (!nome) return;
    erroAmigavel(push(ref(db, caminho(`${base}/itens`)), { nome }), "Item adicionado!");
  };
  $("#add-com").onclick = () => {
    const texto = $("#novo-com").value.trim();
    if (!texto) return;
    erroAmigavel(push(ref(db, caminho(`${base}/comentarios`)), { autor: eu, texto, em: Date.now() }), "Opinião enviada!");
  };
  tela.querySelectorAll("[data-apaga-com]").forEach((b) => (b.onclick = () => {
    if (confirm("Apagar a sua opinião?")) erroAmigavel(remove(ref(db, caminho(`${base}/comentarios/${b.dataset.apagaCom}`))), "Opinião apagada.");
  }));
  $("#apagar").onclick = async () => {
    if (!confirm(`Mandar "${d.titulo}" para a lixeira? Qualquer pessoa pode trazer de volta em até ${DIAS_LIXEIRA} dias.`)) return;
    const deu = await erroAmigavel(update(ref(db, caminho(`${base}/dados`)), { apagadoEm: Date.now(), apagadoPor: eu }), "Foi para a lixeira.");
    if (!deu) return;
    vai(null);
  };
}

function sugere(base, tipo) {
  const v = prompt(tipo === "data" ? "Que dia e hora? (ex.: 25/12 às 18h)" : "Que lugar?");
  if (!v || !v.trim()) return;
  const valor = tipo === "data" ? paraData(v) || v.trim().slice(0, 80) : v.trim().slice(0, 80);
  // a regra só deixa gravar em opcoes/<id>/info, então grava direto ali
  const chave = push(ref(db, caminho(`${base}/opcoes`))).key;
  erroAmigavel(set(ref(db, caminho(`${base}/opcoes/${chave}/info`)), { tipo, valor }), "Sugestão anotada!");
}

// "25/12 às 18h" ou "25/12/2027 18:30" -> "2027-12-25T18:30"
function paraData(t) {
  const m = t.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\D*(\d{1,2})?(?:[:h](\d{2}))?/i);
  if (!m) return null;
  const hoje = new Date();
  let ano = m[3] ? +m[3] : hoje.getFullYear();
  if (ano < 100) ano += 2000;
  const mes = +m[2], dia = +m[1], h = m[4] ? +m[4] : 12, min = m[5] ? +m[5] : 0;
  if (mes < 1 || mes > 12 || dia < 1 || h > 23 || min > 59) return null;
  if (new Date(ano, mes - 1, dia).getDate() !== dia) return null; // ex.: 31/02 não existe
  if (!m[3] && new Date(ano, mes - 1, dia) < new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) ano++;
  const z = (n) => String(n).padStart(2, "0");
  return `${ano}-${z(mes)}-${z(dia)}T${z(h)}:${z(min)}`;
}

function baixaAgenda(d) {
  const ini = new Date(d.quando);
  if (isNaN(ini)) return avisa("A data não está completa.");
  const fim = new Date(ini.getTime() + 3 * 36e5);
  const f = (x) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const limpa = (t) => String(t || "").replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Eventos//PT-BR", "BEGIN:VEVENT",
    `UID:${Date.now()}@eventos`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(ini)}`, `DTEND:${f(fim)}`,
    `SUMMARY:${limpa(d.titulo)}`, `LOCATION:${limpa(d.lugar)}`, `DESCRIPTION:${limpa(d.notas)}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "encontro.ics";
  a.click();
}

function telaLixeira() {
  const lista = listaEncontros(true);
  tela.innerHTML = `
    <button class="voltar" id="voltar">← Encontros</button>
    <h2>🗑️ Lixeira</h2>
    <p class="miudo">Ficam aqui por ${DIAS_LIXEIRA} dias. Qualquer pessoa pode trazer de volta.</p>
    ${lista.map(([id, e]) => `<div class="cartao">
      <div class="titulo-cartao">${esc(e.dados.titulo)}</div>
      <div class="miudo">Apagado por ${esc(nomeDe(e.dados.apagadoPor))} em ${new Date(e.dados.apagadoEm).toLocaleDateString("pt-BR")}</div>
      <button class="ok" data-volta="${esc(id)}">↩️ Trazer de volta</button>
    </div>`).join("") || `<p class="vazio">A lixeira está vazia.</p>`}`;
  $("#voltar").onclick = () => vai(null);
  tela.querySelectorAll("[data-volta]").forEach((b) => (b.onclick = () =>
    erroAmigavel(update(ref(db, caminho(`encontros/${b.dataset.volta}/dados`)), { apagadoEm: null, apagadoPor: null }), "Voltou!")));
}

// ---------- avisos ----------
function avisoNaoLido(id, a) {
  if (a.autor === estado.pessoa) return false;
  const lido = estado.dados.lidos?.[id]?.[estado.pessoa] || 0;
  return lido < (a.editadoEm || a.criadoEm);
}
function atualizaSinal() {
  const n = Object.entries(estado.dados.avisos || {}).filter(([id, a]) => avisoNaoLido(id, a)).length;
  $("#sinal").hidden = n === 0;
  if ("setAppBadge" in navigator) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}

function telaAvisos() {
  const lista = Object.entries(estado.dados.avisos || {}).sort(([, a], [, b]) => (b.editadoEm || b.criadoEm) - (a.editadoEm || a.criadoEm));
  tela.innerHTML = `
    <h2>📢 Quadro de avisos</h2>
    <p class="miudo">Cada um publica o seu. Só quem publicou pode mudar. Toque no aviso com ⚠️ para marcar que leu.</p>
    ${lista.map(([id, a]) => {
      const novo = avisoNaoLido(id, a);
      const meu = a.autor === estado.pessoa;
      return `<div class="cartao ${novo ? "novo clica" : ""}" data-ler="${novo ? esc(id) : ""}">
        <div class="linha"><b>${novo ? "⚠️ " : ""}${esc(nomeDe(a.autor))}</b>
          <span class="miudo">${new Date(a.criadoEm).toLocaleDateString("pt-BR")}${a.editadoEm ? " · editado" : ""}</span></div>
        <p>${esc(a.texto).replace(/\n/g, "<br>")}</p>
        ${meu ? `<div class="linha"><button class="sec" data-edita="${esc(id)}">✏️ Editar</button><button class="perigo" data-apaga="${esc(id)}">Apagar</button></div>` : ""}
      </div>`;
    }).join("") || `<p class="vazio">Nenhum aviso ainda.</p>`}
    <button class="flutuante" id="novo" aria-label="Novo aviso">➕</button>`;
  tela.querySelectorAll("[data-ler]").forEach((c) => {
    if (!c.dataset.ler) return;
    c.onclick = () => erroAmigavel(set(ref(db, caminho(`lidos/${c.dataset.ler}/${estado.pessoa}`)), Date.now()), "Marcado como lido!");
  });
  tela.querySelectorAll("[data-edita]").forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); vai({ tipo: "aviso", id: b.dataset.edita }); }));
  tela.querySelectorAll("[data-apaga]").forEach((b) => (b.onclick = (ev) => {
    ev.stopPropagation();
    if (confirm("Apagar o seu aviso?")) erroAmigavel(remove(ref(db, caminho(`avisos/${b.dataset.apaga}`))), "Apagado.");
  }));
  $("#novo").onclick = () => vai({ tipo: "aviso" });
}

function telaFormAviso(id) {
  const a = id ? estado.dados.avisos?.[id] : null;
  tela.innerHTML = `
    <button class="voltar" id="voltar">← Avisos</button>
    <h2>${a ? "Editar aviso" : "Novo aviso 📢"}</h2>
    <div class="cartao">
      <textarea id="texto" maxlength="2000" placeholder="O que a família precisa saber?">${esc(a?.texto)}</textarea>
      ${a ? `<p class="miudo">Quando você muda o aviso, o ⚠️ acende de novo para todos.</p>` : ""}
      <button class="grande ok" id="publicar">${a ? "Salvar" : "Publicar"}</button>
    </div>`;
  $("#voltar").onclick = () => vai(null);
  $("#publicar").onclick = async () => {
    const texto = $("#texto").value.trim();
    if (!texto) return avisa("Escreva o aviso.");
    let deu;
    if (a) {
      deu = await erroAmigavel(set(ref(db, caminho(`avisos/${id}`)), { ...a, texto, editadoEm: Date.now() }), "Aviso atualizado!");
    } else {
      deu = await erroAmigavel(push(ref(db, caminho("avisos")), { autor: estado.pessoa, texto, criadoEm: Date.now() }), "Aviso publicado!");
    }
    if (!deu) return; // fica no formulário, com o texto intacto, p/ tentar de novo
    vai(null);
  };
}

// ---------- família ----------
function telaFamilia() {
  const membros = Object.entries(estado.dados.membros || {}).sort(([, a], [, b]) => a.nome.localeCompare(b.nome));
  tela.innerHTML = `
    <h2>👨‍👩‍👧 Família</h2>
    <div class="cartao">
      <h3 style="margin-top:0">Quem está no grupo (${membros.length})</h3>
      ${membros.map(([p, m]) => `<div>${p === estado.pessoa ? "⭐ " : "• "}${esc(m.nome)}</div>`).join("")}
    </div>
    <div class="cartao">
      <h3 style="margin-top:0">Chamar mais gente</h3>
      <p class="miudo">Mande este código só para a família. Quem tem o código entra no grupo.</p>
      <div class="codigo">${formataCodigo(estado.grupo)}</div>
      <button class="grande sec" id="copiar">📋 Copiar o código</button>
    </div>
    <div class="cartao">
      <h3 style="margin-top:0">Meu nome</h3>
      <input id="meu-nome" maxlength="40" value="${esc(nomeDe(estado.pessoa))}">
      <button id="salvar-nome">Salvar nome</button>
    </div>
    <div class="cartao">
      <h3 style="margin-top:0">📱 Mudar de celular</h3>
      <p class="miudo">Guarde o seu código pessoal. No celular novo, entre com o código da família, toque no seu nome e digite este código. Assim você continua podendo mudar os seus avisos.</p>
      <button class="grande sec" id="ver-pessoal">Mostrar meu código pessoal</button>
      <div id="pessoal"></div>
    </div>
    <button class="perigo grande" id="sair">Sair deste celular</button>
    <p class="miudo" style="text-align:center">Neste grupo ninguém é chefe: todos podem criar, mudar e opinar.</p>`;
  $("#copiar").onclick = () => navigator.clipboard?.writeText(formataCodigo(estado.grupo)).then(() => avisa("Código copiado!"), () => avisa("Copie à mão: " + formataCodigo(estado.grupo)));
  $("#salvar-nome").onclick = () => {
    const nome = $("#meu-nome").value.trim();
    if (!nome) return avisa("Escreva o seu nome.");
    erroAmigavel(update(ref(db, caminho(`membros/${estado.pessoa}`)), { nome }), "Nome salvo!");
  };
  $("#ver-pessoal").onclick = async () => {
    let s = localStorage.getItem("encontrosfam-segredo");
    if (!s) s = await criaCodigoPessoal(estado.pessoa);
    $("#pessoal").innerHTML = `<div class="codigo" style="margin-top:10px">${formataCodigo(s)}</div>
      <p class="miudo">Anote num papel ou tire um print. Não mande para ninguém.</p>`;
  };
  $("#sair").onclick = sairDoAparelho;
}

// ---------- sorteio ----------
// Nó "sorteio" dentro do grupo: chega ao vivo em todos pelo mesmo onValue
// do grupo (sem listener novo). Quem sorteia grava "atual" + "historico"
// numa única atualização; a família inteira vê na hora.
function sorteioHistorico() {
  return Object.entries(estado.dados.sorteio?.historico || {})
    .sort(([, a], [, b]) => b.em - a.em); // mais novo primeiro
}
// Refs (ids) dos papeizinhos de nome que já saíram nesta rodada.
function refsJaSorteados() {
  return new Set(sorteioHistorico().filter(([, h]) => h.tipo === "nome").map(([, h]) => h.ref).filter(Boolean));
}
// Entradas avulsas que ainda estão na urna (as já sorteadas ficam fora).
function avulsosNaUrna() {
  const refs = refsJaSorteados();
  return Object.entries(estado.dados.sorteio?.avulsos || {})
    .filter(([id]) => !refs.has(id))
    .sort(([, a], [, b]) => a.em - b.em);
}
// A urna do sorteio de nome: um papelzinho para cada membro que ainda
// não saiu + um para cada nome avulso que ainda não saiu. Cada papel
// tem seu "ref" (id do membro ou id da entrada avulsa), então o MESMO
// nome pode estar várias vezes na urna — sortear um papel não tira os
// outros com o mesmo nome. Histórico antigo (sem ref, da época em que
// só havia membros) continua valendo pelo nome, como antes.
function urnaDoSorteio() {
  const hist = sorteioHistorico().filter(([, h]) => h.tipo === "nome");
  const refs = refsJaSorteados();
  const nomesLegados = new Set(hist.filter(([, h]) => !h.ref).map(([, h]) => h.valor));
  const urna = [];
  Object.entries(estado.dados.membros || {}).forEach(([id, m]) => {
    if (!refs.has(id) && !nomesLegados.has(m.nome)) urna.push({ rotulo: m.nome, ref: id, avulso: false });
  });
  avulsosNaUrna().forEach(([id, a]) => urna.push({ rotulo: a.nome, ref: id, avulso: true }));
  return urna;
}
function horaDe(em) {
  return new Date(em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}
function gravaSorteio(tipo, valor, refPapel) {
  const registro = { tipo, valor: String(valor), por: estado.pessoa, em: Date.now() };
  if (refPapel) registro.ref = refPapel; // papel sorteado: id do membro ou da entrada avulsa
  const chave = push(ref(db, caminho("sorteio/historico"))).key;
  // Sem ✅ no sucesso do sorteio (pedido dela): o plim + o resultado
  // grande na tela já são a confirmação. A falha continua mostrando ❌.
  erroAmigavel(update(ref(db, caminho()), {
    "sorteio/atual": registro,
    [`sorteio/historico/${chave}`]: registro,
  }), "Sorteado! 🎉", { semSucesso: true });
}

// ---------- suspense do sorteio: dado 3D gigante rolando por 5s ----------
// Pedidos dela: dado bem GRANDE (o dobro do anterior), em 3D, se movendo
// na tela, com suspense de 5 segundos, e só depois o resultado grande.
// O dado e o som (chacoalho que desacelera ao longo dos 5s + um "plim"
// na revelação) acontecem só no celular de quem tocou em Sortear; o
// resultado grava no fim dos 5s e chega ao vivo aos outros membros pelo
// onValue, como sempre. Som é enfeite: se o navegador bloquear ou o
// celular estiver no silencioso, o sorteio segue igual, sem travar.
let sorteioSuspenso = null; // { timerFim, somTimers: [] }

function numeroAleatorio(maxExclusivo) {
  const v = new Uint32Array(1);
  crypto.getRandomValues(v);
  return v[0] % maxExclusivo;
}

// ----- som do sorteio (WebAudio, gerado no app, sem arquivo externo) -----
let ctxSomSorteio = null;
function contextoSom() {
  try {
    if (!ctxSomSorteio) ctxSomSorteio = new (window.AudioContext || window.webkitAudioContext)();
    if (ctxSomSorteio.state === "suspended") ctxSomSorteio.resume().catch(() => {});
    return ctxSomSorteio;
  } catch { return null; }
}
function estalinhoDado(ctx) {
  // Estalinho curto de ruído filtrado = som de dado chacoalhando.
  try {
    const dur = 0.03;
    const buf = ctx.createBuffer(1, Math.max(1, (ctx.sampleRate * dur) | 0), ctx.sampleRate);
    const dados = buf.getChannelData(0);
    for (let i = 0; i < dados.length; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / dados.length);
    const fonte = ctx.createBufferSource();
    fonte.buffer = buf;
    const filtro = ctx.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.value = 1300 + Math.random() * 1100;
    filtro.Q.value = 1.1;
    const ganho = ctx.createGain();
    ganho.gain.setValueAtTime(0.14, ctx.currentTime);
    ganho.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    fonte.connect(filtro).connect(ganho).connect(ctx.destination);
    fonte.start();
  } catch { /* som é enfeite: falhou, segue o sorteio */ }
}
function iniciaSomSorteio(s) {
  const ctx = contextoSom();
  if (!ctx) return;
  const inicio = Date.now();
  const passo = () => {
    if (sorteioSuspenso !== s) return; // suspense cancelado: para o som
    estalinhoDado(ctx);
    const decorrido = Date.now() - inicio;
    if (decorrido >= 4800) return; // o chacoalho termina junto com o suspense
    // O intervalo entre estalinhos cresce junto com o tempo decorrido:
    // começa rápido (~70ms) e termina devagar (~450ms), desacelerando ao
    // longo dos 5 segundos inteiros — a curva fecha junto com o suspense.
    const atraso = 70 + (decorrido / 5000) * 380 + Math.random() * 20;
    s.somTimers.push(setTimeout(passo, atraso));
  };
  s.somTimers.push(setTimeout(passo, 0));
}
function paraSomSorteio(s) {
  (s?.somTimers || []).forEach((t) => clearTimeout(t));
  if (s) s.somTimers = [];
}
function tocaPlim() {
  // "Plim": sinetinha de uma nota só, curta e alegre, na hora da revelação.
  const ctx = contextoSom();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    [[1568, 0.10], [3136, 0.045]].forEach(([freq, vol]) => { // nota + seu brilho (harmônico)
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const ganho = ctx.createGain();
      ganho.gain.setValueAtTime(vol, t0);
      ganho.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
      osc.connect(ganho).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.5);
    });
  } catch { /* sem plim, o resultado aparece do mesmo jeito */ }
}

function botoesSorteio(travados) {
  ["#sortear-nome", "#sortear-numero", "#recomecar", "#s-avulso-add"].forEach((sel) => {
    const b = $(sel);
    if (b) b.disabled = travados;
  });
}
function comecaSorteioSuspenso(tipo, maxNumero) {
  if (sorteioSuspenso) return; // um suspense de cada vez
  if (tipo === "nome" && !urnaDoSorteio().length) return avisa("Todos os nomes já saíram. Recomece o sorteio.");
  const s = { timerFim: null, somTimers: [] };
  sorteioSuspenso = s;
  botoesSorteio(true);
  $("#suspense").hidden = false;
  iniciaSomSorteio(s);
  s.timerFim = setTimeout(() => fimSorteioSuspenso(tipo, maxNumero), 5000);
}
function fimSorteioSuspenso(tipo, maxNumero) {
  const s = sorteioSuspenso;
  if (!s) return;
  sorteioSuspenso = null;
  clearTimeout(s.timerFim);
  paraSomSorteio(s);
  $("#suspense").hidden = true;
  // O papel é sorteado e gravado SÓ agora, no fim do suspense.
  if (tipo === "nome") {
    const urna = urnaDoSorteio();
    if (!urna.length) { desenha(); return avisa("Todos os nomes já saíram. Recomece o sorteio."); }
    const papel = urna[numeroAleatorio(urna.length)];
    gravaSorteio("nome", papel.rotulo, papel.ref);
  } else {
    gravaSorteio("numero", numeroAleatorio(maxNumero) + 1);
  }
  tocaPlim(); // o plim + o resultado grande na tela são a confirmação (sem ✅, pedido dela)
  desenha(); // redesenha já com os botões destravados (o resultado novo chega pelo onValue)
}
function cancelaSorteioSuspenso() {
  const s = sorteioSuspenso;
  if (!s) return;
  sorteioSuspenso = null;
  clearTimeout(s.timerFim);
  paraSomSorteio(s);
  const caixa = $("#suspense");
  if (caixa) caixa.hidden = true;
}

function telaSorteio() {
  const atual = estado.dados.sorteio?.atual;
  const hist = sorteioHistorico();
  const urna = urnaDoSorteio();
  const papeisDoGrupo = urna.filter((p) => !p.avulso).length;
  const avulsos = avulsosNaUrna();
  const avulsosTodos = estado.dados.sorteio?.avulsos || {};
  tela.innerHTML = `
    <h2>🎲 Sorteio</h2>
    <p class="miudo">Para o dia do evento: quem sortear, o resultado aparece na hora no celular de todo mundo.</p>
    ${atual ? `
    <div class="cartao novo">
      <div class="miudo" style="text-align:center">${atual.tipo === "nome" ? "👤 Nome sorteado" : "🔢 Número sorteado"}</div>
      <div class="sorteio-valor">${esc(atual.valor)}</div>
      <div class="miudo" style="text-align:center">Sorteado por ${esc(nomeDe(atual.por))} às ${horaDe(atual.em)}</div>
    </div>` : ""}
    <div class="cartao">
      <h3 style="margin-top:0">👤 Sortear um nome</h3>
      <p class="miudo">${urna.length
        ? `A urna tem ${urna.length} ${urna.length === 1 ? "papelzinho" : "papeizinhos"}: ${papeisDoGrupo} de quem está no grupo e ${avulsos.length} avulso(s). Quem sai, só volta quando recomeçar.`
        : "A urna está vazia: todos os nomes já saíram! Recomece para sortear de novo."}</p>
      <button class="grande ok" id="sortear-nome" ${urna.length ? "" : "disabled"}>🎲 Sortear um nome</button>
      <h4 style="margin:18px 0 4px">✏️ Nomes avulsos (de quem não está no app)</h4>
      <p class="miudo">Pode colocar o mesmo nome mais de uma vez: cada vez é um papelzinho a mais na urna.</p>
      <div class="linha">
        <input id="s-avulso-nome" maxlength="40" placeholder="Ex.: Tia Rosa" value="${esc(estado.avulsoNome)}" style="flex:1;min-width:0">
        <button id="s-avulso-add">➕ Colocar na urna</button>
      </div>
      ${avulsos.map(([id, a]) => `<div class="item"><span>✏️ <b>${esc(a.nome)}</b> <span class="miudo">colocado por ${esc(nomeDe(a.por))}</span></span>
        ${a.por === estado.pessoa ? `<button class="perigo" data-tira-avulso="${esc(id)}" aria-label="Tirar este nome da urna">✕ Tirar</button>` : ""}</div>`).join("") || `<p class="miudo">Nenhum nome avulso na urna.</p>`}
    </div>
    <div class="cartao">
      <h3 style="margin-top:0">🔢 Sortear um número</h3>
      <label>De 1 até</label>
      <input id="s-max" type="number" min="1" max="100000" inputmode="numeric" value="${esc(estado.sorteioMax)}">
      <button class="grande ok" id="sortear-numero">🎲 Sortear um número</button>
    </div>
    <div class="cartao">
      <h3 style="margin-top:0">📜 Resultados que já saíram (${hist.length})</h3>
      ${hist.map(([, h]) => `<div class="item"><span>${h.tipo === "nome" ? "👤" : "🔢"} <b>${esc(h.valor)}</b>${h.ref && avulsosTodos[h.ref] ? ` <span class="miudo">(avulso)</span>` : ""}</span>
        <span class="miudo">${esc(nomeDe(h.por))} · ${horaDe(h.em)}</span></div>`).join("") || `<p class="miudo">Nenhum sorteio ainda.</p>`}
    </div>
    ${atual || hist.length || Object.keys(avulsosTodos).length ? `<button class="perigo grande" id="recomecar">🔄 Recomeçar o sorteio</button>` : ""}`;
  const btnNome = $("#sortear-nome");
  if (btnNome) btnNome.onclick = () => comecaSorteioSuspenso("nome");
  const inpAvulso = $("#s-avulso-nome");
  inpAvulso.addEventListener("input", (e) => { estado.avulsoNome = e.target.value; });
  $("#s-avulso-add").onclick = async () => {
    const nome = inpAvulso.value.trim();
    if (!nome) return avisa("Escreva o nome para colocar na urna.");
    const ok = await erroAmigavel(push(ref(db, caminho("sorteio/avulsos")), { nome, por: estado.pessoa, em: Date.now() }), "Nome colocado na urna!");
    if (ok) { estado.avulsoNome = ""; inpAvulso.value = ""; }
  };
  tela.querySelectorAll("[data-tira-avulso]").forEach((b) => (b.onclick = () => {
    if (!confirm("Tirar este nome avulso da urna?")) return;
    erroAmigavel(remove(ref(db, caminho(`sorteio/avulsos/${b.dataset.tiraAvulso}`))), "Nome tirado da urna.");
  }));
  $("#s-max").addEventListener("input", (e) => { estado.sorteioMax = e.target.value; });
  $("#sortear-numero").onclick = () => {
    const max = parseInt($("#s-max").value, 10);
    if (!max || max < 1 || max > 100000) return avisa("Escreva um número de 1 a 100000.");
    estado.sorteioMax = max;
    comecaSorteioSuspenso("numero", max);
  };
  const btnRe = $("#recomecar");
  if (btnRe) btnRe.onclick = () => {
    if (!confirm("Recomeçar o sorteio? Some o resultado atual e a lista de resultados, os nomes avulsos saem da urna e todos os nomes do grupo voltam.")) return;
    erroAmigavel(remove(ref(db, caminho("sorteio"))), "Sorteio recomeçado!");
  };
  if (sorteioSuspenso) botoesSorteio(true); // redesenho no meio do suspense não destrava os botões
}

// ---------- instalação ----------
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
