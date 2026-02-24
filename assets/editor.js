// Editor DVA — estilo parecido com o index do site
document.body.classList.add('js');

const LS_KEY = "dva_ficha_editor_v1";
const $ = (sel, root=document)=>root.querySelector(sel);
const $$ = (sel, root=document)=>Array.from(root.querySelectorAll(sel));

function slugify(input){
  return (input||"")
    .toString()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g,"-")
    .replace(/(^-|-$)/g,"")
    .slice(0, 60) || "personagem";
}

function downloadBlob(filename, blob){
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 800);
}

function nowISO(){ return new Date().toISOString(); }
function num(v){
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/* ===== visual: parallax + particles + reveal (mesma vibe do index) ===== */
function setupParallax(){
  const grid = $("#gridLayer");
  const sig = $("#sigilsLayer");
  const fog = $("#fogLayer");

  const move = (x,y)=>{
    if (grid) grid.style.transform = `translate3d(${x*10}px, ${y*10}px, 0)`;
    if (sig) sig.style.transform = `translate3d(${x*16}px, ${y*12}px, 0)`;
    if (fog) fog.style.transform = `translate3d(${x*20}px, ${y*18}px, 0)`;
  };

  window.addEventListener("mousemove", (e)=>{
    const nx = (e.clientX / window.innerWidth) - 0.5;
    const ny = (e.clientY / window.innerHeight) - 0.5;
    move(nx, ny);
  }, {passive:true});
}

function setupReveal(){
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)){
    els.forEach(el=>el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(ent=>{
      if (ent.isIntersecting){
        ent.target.classList.add("in");
        io.unobserve(ent.target);
      }
    });
  }, {threshold: 0.12});
  els.forEach(el=>io.observe(el));
}

function setupToTop(){
  const toTop = $("#toTop");
  if (!toTop) return;
  window.addEventListener("scroll", ()=>{
    toTop.classList.toggle("is-visible", window.scrollY > 600);
  }, {passive:true});
  toTop.addEventListener("click", ()=> window.scrollTo({top:0, behavior:"smooth"}));
}

function initParticles(){
  const canvas = $("#particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", {alpha:true});
  let w=0, h=0, dpr=1;
  const pts = [];

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth = window.innerWidth;
    h = canvas.clientHeight = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function seed(){
    pts.length = 0;
    const n = Math.min(Math.floor((w*h)/22000), 90);
    for (let i=0;i<n;i++){
      pts.push({
        x: Math.random()*w, y: Math.random()*h,
        r: 0.6 + Math.random()*1.4,
        vx: (-0.12 + Math.random()*0.24),
        vy: (-0.10 + Math.random()*0.20),
        a: 0.06 + Math.random()*0.14
      });
    }
  }

  function tick(){
    ctx.clearRect(0,0,w,h);
    for (const p of pts){
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = w+20;
      if (p.x > w+20) p.x = -20;
      if (p.y < -20) p.y = h+20;
      if (p.y > h+20) p.y = -20;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${p.a})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize(); seed(); tick();
  window.addEventListener("resize", ()=>{ resize(); seed(); }, {passive:true});
}

/* ===== Tabs logic (classe/multiclasse) ===== */
const TAB_DEFS = [
  { id:"basico", label:"Básico", when: ()=>true },
  { id:"personalidade", label:"Personalidade", when: ()=>true },
  { id:"atributos", label:"Atributos", when: ()=>true },
  { id:"artefatos", label:"Artefatos", when: hasArtefatos },
  { id:"despertar", label:"Despertar", when: hasDespertar },
  { id:"treinamento", label:"Treinamento", when: hasTreinamento },
  { id:"lore", label:"Lore", when: ()=>true },
  { id:"notas", label:"Anotações", when: ()=>true },
];

function getClasse(){ return $("#classe").value; }
function getMulti(){ return $("#multiclasse").value; }

function hasArtefatos(){
  const c = getClasse();
  const m = getMulti();
  return c === "artefato" || (m && m.includes("artefato"));
}
function hasDespertar(){
  const c = getClasse();
  const m = getMulti();
  return c === "desperto" || (m && m.includes("desperto"));
}
function hasArquetipo(){
  const c = getClasse();
  return c === "sobrenatural";
}

function hasTreinamento(){
  const c = getClasse();
  const m = getMulti();
  return c === "treinamento" || (m && m.includes("treinamento"));
}

function activateTab(id){
  $$(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.tab === id));
  $$(".panel").forEach(p => p.classList.toggle("is-active", p.dataset.panel === id));
}

function buildTabs(){
  const tabsEl = $("#tabs");
  tabsEl.innerHTML = "";
  const visible = TAB_DEFS.filter(t=>t.when());

  visible.forEach((t)=>{
    const b = document.createElement("button");
    b.type="button";
    b.className="tab";
    b.textContent=t.label;
    b.dataset.tab=t.id;
    b.addEventListener("click", ()=>activateTab(t.id));
    tabsEl.appendChild(b);
  });

  const esLabel = $("#esLabel");
  if (esLabel){
    esLabel.textContent = (getClasse()==="sobrenatural") ? "Nível de Exposição" : "Exposição ao Sobrenatural";
  }

  const trainingWrap = $("#trainingPathWrap");
  if (hasTreinamento()){
    trainingWrap.style.display = "flex";
  } else {
    trainingWrap.style.display = "none";
    $("#trainingPath").value = "";
    $("#trainingPathRO").textContent = "—";
  }

  // pick current/first
  const current = $(".tab.is-active")?.dataset?.tab;
  const first = visible[0]?.id || "basico";
  if (current && visible.some(v=>v.id===current)) activateTab(current);
  else activateTab(first);
}

/* ===== Artefatos list ===== */
function ensureArtefatosCount(n){
  const list = $("#artefatosList");
  const tpl = $("#artefatoTpl");
  while (list.children.length < n){
    const node = tpl.content.cloneNode(true);
    list.appendChild(node);
  }
  while (list.children.length > n){
    list.lastElementChild.remove();
  }
  renumberArtefatos();
  wireArtefatosTagRO();
}

function renumberArtefatos(){
  $$("#artefatosList .card2").forEach((card, idx)=>{
    card.querySelector(".idx").textContent = String(idx+1);
  });
}

function wireArtefatosTagRO(){
  $$("#artefatosList .card2").forEach(card=>{
    const ro = card.querySelector(".artTagsRO");
    const sync = ()=>{
      const tags = Array.from(card.querySelectorAll(".pill input"))
        .filter(i=>i.checked)
        .map(i=>i.value);
      ro.value = tags.join(", ");
    };
    Array.from(card.querySelectorAll(".pill input")).forEach(inp=>{
      inp.addEventListener("change", ()=>{ sync(); queueSave(); });
    });
    sync();
  });
}

/* ===== State serialize/hydrate ===== */
function readState(){
  const artefatos = $$("#artefatosList .card2").map(card=>{
    const tags = Array.from(card.querySelectorAll(".pill input"))
      .filter(i=>i.checked).map(i=>i.value);
    return {
      nome: card.querySelector(".artNome").value || "",
      pa: num(card.querySelector(".artPA").value),
      slots: num(card.querySelector(".artSlots").value),
      tags,
      habilidades: card.querySelector(".artHab").value || "",
    };
  });

  return {
    meta: { schema: 1, updatedAt: nowISO() },
    classe: getClasse(),
    multiclasse: getMulti(),
    trainingPath: $("#trainingPath").value || "",
    basico: {
      nomePersonagem: $("#nomePersonagem").value || "",
      nomeJogador: $("#nomeJogador").value || "",
      idade: num($("#idade").value),
      exposicao: Number($("#es").value ?? 0),
      nivel: num($("#nivel").value),
      energiaPorAcao: $("#energiaPorAcao").value || "",
      pvTotal: num($("#pvTotal").value),
      pvAtual: num($("#pvAtual").value),
      enTotal: num($("#enTotal").value),
      enAtual: num($("#enAtual").value),
    },
    personalidade: {
      tracos: $("#tracos").value || "",
      ideais: $("#ideais").value || "",
      ligacoes: $("#ligacoes").value || "",
      defeitos: $("#defeitos").value || "",
    },
    atributos: {
      corpo: {
        ataque: { valor: num($("#ataqueVal").value), esp: $("#ataqueEsp").value || "" },
        defesa: { valor: num($("#defesaVal").value), esp: $("#defesaEsp").value || "" },
        velocidade: { valor: num($("#velocidadeVal").value), esp: $("#velocidadeEsp").value || "" },
      },
      mente: {
        percepcao: { valor: num($("#percepcaoVal").value), esp: $("#percepcaoEsp").value || "" },
        precisao: { valor: num($("#precisaoVal").value), esp: $("#precisaoEsp").value || "" },
        foco: { valor: num($("#focoVal").value), esp: $("#focoEsp").value || "" },
      },
      espirito: {
        potencia: { valor: num($("#potenciaVal").value), esp: $("#potenciaEsp").value || "" },
        resistencia: { valor: num($("#resistenciaVal").value), esp: $("#resistenciaEsp").value || "" },
        energia: { valor: num($("#energiaVal").value), esp: $("#energiaEsp").value || "" },
      },
    },
    artefatos,
    arquetipo: {
      nome: $("#arqNome").value || "",
      habFraq: $("#arqHabFraq").value || "",
      assinatura: $("#arqAssinatura").value || "",
      habPrincipais: [
        { nome: $("#hp1Nome").value || "", dado: $("#hp1Dado").value || "" },
        { nome: $("#hp2Nome").value || "", dado: $("#hp2Dado").value || "" },
      ],
      fraqPrincipais: [
        { nome: $("#fp1Nome").value || "", dado: $("#fp1Dado").value || "" },
        { nome: $("#fp2Nome").value || "", dado: $("#fp2Dado").value || "" },
      ],
    },
    despertar: {
      edTotal: num($("#edTotal").value),
      edAtual: num($("#edAtual").value),
      formaMediacao: $("#formaMediacao").value || "",
      fonteSobrenatural: $("#fonteSobrenatural").value || "",
    },
    lore: $("#lore").value || "",
    anotacoes: $("#anotacoes").value || "",
  };
}

function setAttr(prefix, obj){
  const o = obj || {};
  $(`#${prefix}Val`).value = o.valor ?? "";
  $(`#${prefix}Esp`).value = o.esp ?? "";
}

function applyState(s){
  if (!s || typeof s !== "object") return;

  $("#classe").value = s.classe || "";
  $("#multiclasse").value = s.multiclasse || "nao";
  buildTabs();

  $("#trainingPath").value = s.trainingPath || "";
  syncTrainingRO();

  const b = s.basico || {};
  $("#nomePersonagem").value = b.nomePersonagem || "";
  $("#nomeJogador").value = b.nomeJogador || "";
  $("#idade").value = b.idade ?? "";
  $("#es").value = String(b.exposicao ?? 0);
  $("#nivel").value = b.nivel ?? "";
  $("#energiaPorAcao").value = b.energiaPorAcao || "";
  $("#pvTotal").value = b.pvTotal ?? "";
  $("#pvAtual").value = b.pvAtual ?? "";
  $("#enTotal").value = b.enTotal ?? "";
  $("#enAtual").value = b.enAtual ?? "";

  const p = s.personalidade || {};
  $("#tracos").value = p.tracos || "";
  $("#ideais").value = p.ideais || "";
  $("#ligacoes").value = p.ligacoes || "";
  $("#defeitos").value = p.defeitos || "";

  const a = s.atributos || {};
  setAttr("ataque", a?.corpo?.ataque);
  setAttr("defesa", a?.corpo?.defesa);
  setAttr("velocidade", a?.corpo?.velocidade);
  setAttr("percepcao", a?.mente?.percepcao);
  setAttr("precisao", a?.mente?.precisao);
  setAttr("foco", a?.mente?.foco);
  setAttr("potencia", a?.espirito?.potencia);
  setAttr("resistencia", a?.espirito?.resistencia);
  setAttr("energia", a?.espirito?.energia);

  const arts = Array.isArray(s.artefatos) ? s.artefatos : [];
  if (hasArtefatos()){
    ensureArtefatosCount(Math.max(arts.length, 1));
  }
  const cards = $$("#artefatosList .card2");
  cards.forEach((card, idx)=>{
    const it = arts[idx] || {};
    card.querySelector(".artNome").value = it.nome || "";
    card.querySelector(".artPA").value = it.pa ?? "";
    card.querySelector(".artSlots").value = it.slots ?? "";
    const tags = new Set((it.tags||[]).filter(Boolean));
    Array.from(card.querySelectorAll(".pill input")).forEach(inp=> inp.checked = tags.has(inp.value));
    card.querySelector(".artHab").value = it.habilidades || "";
  });
  wireArtefatosTagRO();

  const arq = s.arquetipo || {};
  $("#arqNome").value = arq.nome || "";
  $("#arqHabFraq").value = arq.habFraq || "";
  $("#arqAssinatura").value = arq.assinatura || "";
  const hp = Array.isArray(arq.habPrincipais) ? arq.habPrincipais : [];
  $("#hp1Nome").value = hp[0]?.nome || "";
  $("#hp1Dado").value = hp[0]?.dado || "";
  $("#hp2Nome").value = hp[1]?.nome || "";
  $("#hp2Dado").value = hp[1]?.dado || "";
  const fp = Array.isArray(arq.fraqPrincipais) ? arq.fraqPrincipais : [];
  $("#fp1Nome").value = fp[0]?.nome || "";
  $("#fp1Dado").value = fp[0]?.dado || "";
  $("#fp2Nome").value = fp[1]?.nome || "";
  $("#fp2Dado").value = fp[1]?.dado || "";

  const d = s.despertar || {};
  $("#edTotal").value = d.edTotal ?? "";
  $("#edAtual").value = d.edAtual ?? "";
  $("#formaMediacao").value = d.formaMediacao || "";
  $("#fonteSobrenatural").value = d.fonteSobrenatural || "";

  $("#lore").value = s.lore || "";
  $("#anotacoes").value = s.anotacoes || "";

  syncMdNivel();
}

/* ===== autosave ===== */
let saveT = null;
function queueSave(){
  clearTimeout(saveT);
  saveT = setTimeout(()=>{
    const state = readState();
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  }, 180);
}

/* ===== derived fields ===== */
function syncMdNivel(){
  const es = Number($("#es").value ?? 0);
  const md2 = $("#mdNivel2");
  if (md2) md2.value = String(es);
}
function syncTrainingRO(){
  const val = $("#trainingPath").value;
  $("#trainingPathRO").textContent = val ? (val==="corpo"?"Corpo":val==="mente"?"Mente":"Espírito") : "—";
}

/* ===== Save JSON ===== */
function saveJSON(){
  const state = readState();
  const slug = slugify(state.basico?.nomePersonagem || "personagem");
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:"application/json"});
  downloadBlob(`${slug}.json`, blob);
}

/* ===== Load JSON ===== */
function loadJSONFile(file){
  return new Promise((resolve, reject)=>{
    const fr = new FileReader();
    fr.onload = ()=> {
      try { resolve(JSON.parse(fr.result)); }
      catch(e){ reject(e); }
    };
    fr.onerror = reject;
    fr.readAsText(file, "utf-8");
  });
}

/* ===== Export public HTML (in ZIP) ===== */
function escapeHtml(s){
  return (s ?? "").toString()
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function classLabel(state){
  const m = state.multiclasse || "nao";
  if (m !== "nao"){
    return m.replaceAll("+"," + ")
      .replaceAll("treinamento","Treinamento Extremo")
      .replaceAll("artefato","Artefato")
      .replaceAll("desperto","Desperto");
  }
  const c = state.classe || "";
  if (c==="artefato") return "Humano com Artefato";
  if (c==="desperto") return "Humano Desperto";
  if (c==="treinamento") return "Humano com Treinamento Extremo";
  if (c==="sobrenatural") return "Sobrenatural";
  return "—";
}

function makePublicHTML(state){
  const slug = slugify(state.basico?.nomePersonagem || "personagem");
  const title = escapeHtml(state.basico?.nomePersonagem || "Ficha");
  const b = state.basico || {};
  const per = state.personalidade || {};
  const attrs = state.atributos || {};
  const arts = Array.isArray(state.artefatos) ? state.artefatos : [];

  const wantsArts = (state.classe === "artefato") || (state.multiclasse||"").includes("artefato");
  const wantsDesp = (state.classe === "desperto") || (state.multiclasse||"").includes("desperto");
  const wantsTre = (state.classe === "treinamento") || (state.multiclasse||"").includes("treinamento");
  const wantsArq = (state.classe === "sobrenatural");

  const trainingPath = state.trainingPath || "";
  const trainingRO = trainingPath ? (trainingPath==="corpo"?"Corpo":trainingPath==="mente"?"Mente":"Espírito") : "—";
  const es = Number(b.exposicao ?? 0);

  const row = (label, value) => `
    <div class="field">
      <div class="label">${label}</div>
      <div class="value">${escapeHtml(value ?? "—")}</div>
    </div>
  `;

  // A página pública embute um CSS pequeno (para não depender de assets) e usa o mesmo vídeo por default.
  return `<!doctype html>
<html lang="pt-br">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} — Ficha (DVA)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Cinzel:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root{
      --bgSolid:#2B2A2A; --text:rgba(255,255,255,.96); --muted:rgba(255,255,255,.74);
      --accent:rgba(255,80,80,.90); --max:1100px; --padX:clamp(18px, 5vw, 56px);
      --shadow: 0 22px 70px rgba(0,0,0,.45);
    }
    *{ box-sizing:border-box; }
    html,body{ height:100%; scroll-behavior:smooth; }
    body{
      margin:0; color:var(--text); background:var(--bgSolid); overflow-x:hidden;
      font-family:"Cinzel", system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
    }
    .bgStack{ position:fixed; inset:0; z-index:-10; overflow:hidden; background:#000; }
    .bgVideo{ position:absolute; inset:0; }
    .bgVideo video{ width:100%; height:100%; object-fit:cover; transform:scale(1.08); opacity:.85; filter:contrast(1.02) saturate(.95); }
    .bgSolid{ position:absolute; inset:0; background:var(--bgSolid); opacity:.55; }
    .vignette{ position:absolute; inset:0; pointer-events:none; background:
      radial-gradient(1000px 560px at 50% 20%, rgba(255,80,80,.10), transparent 62%),
      radial-gradient(1200px 760px at 50% 120%, rgba(0,0,0,.76), rgba(0,0,0,.18) 55%, rgba(0,0,0,.80)); opacity:.95; }
    .gridLayer{
      position:absolute; inset:-10%; pointer-events:none; opacity:.18; mix-blend-mode:screen;
      background: linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px);
      background-size:72px 72px; mask-image: radial-gradient(circle at 50% 35%, rgba(0,0,0,.85), transparent 70%);
    }
    .sigilsLayer{ position:absolute; inset:0; pointer-events:none; opacity:.22; mix-blend-mode:screen; filter: drop-shadow(0 0 14px rgba(255,80,80,.16)); }
    .sigilsLayer::before{ content:""; position:absolute; inset:-10%;
      background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='820' height='520'%3E%3Cg fill='none' stroke='rgba(255,255,255,0.55)' stroke-width='1.1'%3E%3Cpath d='M120 90 l30 -40 l30 40 l-30 40 z'/%3E%3Cpath d='M520 120 l25 -35 l25 35 l-25 35 z'/%3E%3Cpath d='M260 360 c60 -70 130 -70 190 0'/%3E%3Cpath d='M610 380 c50 -60 90 -60 140 0'/%3E%3Cpath d='M90 430 c40 -50 70 -50 110 0'/%3E%3Cpath d='M400 250 m-55 0 a55 55 0 1 0 110 0 a55 55 0 1 0 -110 0'/%3E%3Cpath d='M400 195 v110 M345 250 h110'/%3E%3C/g%3E%3Cg fill='rgba(255,80,80,0.55)'%3E%3Ccircle cx='140' cy='92' r='2.2'/%3E%3Ccircle cx='545' cy='118' r='2.2'/%3E%3Ccircle cx='610' cy='380' r='2.2'/%3E%3Ccircle cx='100' cy='430' r='2.2'/%3E%3C/g%3E%3C/svg%3E");
      background-repeat:repeat; background-size:820px 520px; opacity:.7; }
    .container{ width:min(var(--max), 100%); margin:0 auto; padding:0 var(--padX); }
    h1,h2,h3,h4{ font-family:"Cinzel Decorative","Cinzel",system-ui,sans-serif; }
    .kicker{ text-transform:uppercase; letter-spacing:.22em; font-weight:800; font-size:.78rem; color:rgba(255,255,255,.68); margin:0 0 16px; }
    h1{ margin:0 0 10px; font-size:clamp(2.0rem, 5vw, 3.6rem); line-height:.95; -webkit-text-stroke:1px rgba(0,0,0,.55);
        text-shadow: 0 2px 18px rgba(0,0,0,.42), 0 0 26px rgba(255,80,80,.12); }
    .top{ padding: clamp(56px, 8vw, 110px) 0 18px; }
    .card{
      border-radius:22px; border:1px solid rgba(255,255,255,.10); background: rgba(0,0,0,.18);
      backdrop-filter: blur(12px); box-shadow: var(--shadow); padding:16px; margin: 14px 0;
    }
    .grid2{ display:grid; grid-template-columns: 1fr 1fr; gap:12px; }
    .grid3{ display:grid; grid-template-columns: 1fr 1fr 1fr; gap:12px; }
    .grid4{ display:grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap:12px; }
    @media (max-width: 860px){ .grid2,.grid3,.grid4{ grid-template-columns: 1fr; } }
    .field{ display:flex; flex-direction:column; gap:6px; }
    .label{ font-weight:800; letter-spacing:.04em; text-transform:uppercase; font-size:.80rem; color:rgba(255,255,255,.78); }
    .value{ color: rgba(255,255,255,.92); line-height: 1.65; white-space: pre-wrap; }
    .sectionTitle{ margin:0 0 10px; font-size: 1.25rem; -webkit-text-stroke:.6px rgba(0,0,0,.55); text-shadow: 0 2px 16px rgba(0,0,0,.40); }
    .muted{ color: var(--muted); }
  </style>
</head>
<body>
  <div class="bgStack" aria-hidden="true">
    <div class="bgVideo">
      <video autoplay muted loop playsinline preload="metadata">
        <source src="../../video.mp4" type="video/mp4" />
      </video>
    </div>
    <div class="bgSolid"></div>
    <div class="vignette"></div>
    <div class="gridLayer"></div>
    <div class="sigilsLayer"></div>
  </div>

  <main class="container">
    <header class="top">
      <p class="kicker">Demon vs Angel</p>
      <h1>${title}</h1>

      <div class="card">
        <div class="grid3">
          ${row("Classe", classLabel(state))}
          ${row("Exposição ao Sobrenatural", es)}
          ${row("Nível", b.nivel ?? "—")}
        </div>
        <div class="grid4" style="margin-top:12px;">
          ${row("PV", `${b.pvAtual ?? "—"} / ${b.pvTotal ?? "—"}`)}
          ${row("Energia", `${b.enAtual ?? "—"} / ${b.enTotal ?? "—"}`)}
          ${row("Energia por Ação", b.energiaPorAcao || "—")}
          ${row("Atualizado em", (state.meta?.updatedAt || "").slice(0,19).replace("T"," ") || "—")}
        </div>
      </div>
    </header>

    <section class="card">
      <div class="sectionTitle">Dados Básicos</div>
      <div class="grid2">
        ${row("Nome do Jogador", b.nomeJogador || "—")}
        ${row("Idade", b.idade ?? "—")}
      </div>
    </section>

    <section class="card">
      <div class="sectionTitle">Personalidade</div>
      <div class="grid2">
        ${row("Traços", per.tracos || "—")}
        ${row("Ideais", per.ideais || "—")}
        ${row("Ligações", per.ligacoes || "—")}
        ${row("Defeitos", per.defeitos || "—")}
      </div>
    </section>

    <section class="card">
      <div class="sectionTitle">Atributos</div>
      <div class="grid3">
        ${row("Ataque", `${attrs?.corpo?.ataque?.valor ?? "—"} | ${attrs?.corpo?.ataque?.esp ?? ""}`)}
        ${row("Defesa", `${attrs?.corpo?.defesa?.valor ?? "—"} | ${attrs?.corpo?.defesa?.esp ?? ""}`)}
        ${row("Velocidade", `${attrs?.corpo?.velocidade?.valor ?? "—"} | ${attrs?.corpo?.velocidade?.esp ?? ""}`)}
        ${row("Percepção", `${attrs?.mente?.percepcao?.valor ?? "—"} | ${attrs?.mente?.percepcao?.esp ?? ""}`)}
        ${row("Precisão", `${attrs?.mente?.precisao?.valor ?? "—"} | ${attrs?.mente?.precisao?.esp ?? ""}`)}
        ${row("Foco", `${attrs?.mente?.foco?.valor ?? "—"} | ${attrs?.mente?.foco?.esp ?? ""}`)}
        ${row("Potência Espiritual", `${attrs?.espirito?.potencia?.valor ?? "—"} | ${attrs?.espirito?.potencia?.esp ?? ""}`)}
        ${row("Resistência Espiritual", `${attrs?.espirito?.resistencia?.valor ?? "—"} | ${attrs?.espirito?.resistencia?.esp ?? ""}`)}
        ${row("Energia", `${attrs?.espirito?.energia?.valor ?? "—"} | ${attrs?.espirito?.energia?.esp ?? ""}`)}
      </div>
      <div class="muted" style="margin-top:10px; line-height:1.65;">
        Formato: <strong>Valor | Especialização</strong>
      </div>
    </section>

    ${wantsTre ? `
    <section class="card">
      <div class="sectionTitle">Treinamento Extremo</div>
      <div class="grid2">
        ${row("Caminho do Treinamento", trainingRO)}
        ${row("Benefícios", "Crítico em 18. Em testes do treinamento, role 2x e escolha o maior.")}
      </div>
    </section>` : ""}

    ${wantsArts ? `
    <section class="card">
      <div class="sectionTitle">Artefatos</div>
      ${arts.length ? arts.map((a,i)=>`
        <div class="card" style="background: rgba(255,255,255,.04); box-shadow:none; margin: 12px 0;">
          <div class="sectionTitle" style="font-size:1.05rem;">Artefato ${i+1}: ${escapeHtml(a.nome || "—")}</div>
          <div class="grid3">
            ${row("Pontos de Artefatos", a.pa ?? "—")}
            ${row("Slots", a.slots ?? "—")}
            ${row("Tags", (a.tags||[]).join(", ") || "—")}
          </div>
          <div style="margin-top:10px;">
            <div class="label">Habilidades</div>
            <div class="value">${escapeHtml(a.habilidades || "—")}</div>
          </div>
        </div>
      `).join("") : `<div class="muted">Nenhum artefato registrado.</div>`}
    </section>` : ""}

    ${wantsDesp ? `
    <section class="card">
      <div class="sectionTitle">Despertar</div>
      <div class="grid3">
        ${row("Nível do Medidor de Domínio", es)}
        ${row("Energia de Domínio Total", state.despertar?.edTotal ?? "—")}
        ${row("Energia de Domínio Atual", state.despertar?.edAtual ?? "—")}
      </div>
      <div style="margin-top:10px;">
        <div class="label">Forma da Mediação</div>
        <div class="value">${escapeHtml(state.despertar?.formaMediacao || "—")}</div>
      </div>
      <div style="margin-top:10px;">
        <div class="label">Fonte Sobrenatural</div>
        <div class="value">${escapeHtml(state.despertar?.fonteSobrenatural || "—")}</div>
      </div>
    </section>` : ""}

    
    ${wantsArq ? `
    <section class="card">
      <div class="sectionTitle">Arquétipo</div>
      <div class="grid2">
        ${row("Arquétipo", state.arquetipo?.nome || "—")}
        ${row("Nível de Exposição", es)}
      </div>
      <div style="margin-top:10px;">
        <div class="label">Habilidades e Fraquezas</div>
        <div class="value">${escapeHtml(state.arquetipo?.habFraq || "—")}</div>
      </div>
      <div style="margin-top:10px;">
        <div class="label">Assinatura Existencial</div>
        <div class="value">${escapeHtml(state.arquetipo?.assinatura || "—")}</div>
      </div>
      <div class="grid2" style="margin-top:12px;">
        ${row("Habilidade Principal 1", `${state.arquetipo?.habPrincipais?.[0]?.nome || "—"} | ${state.arquetipo?.habPrincipais?.[0]?.dado || ""}`)}
        ${row("Habilidade Principal 2", `${state.arquetipo?.habPrincipais?.[1]?.nome || "—"} | ${state.arquetipo?.habPrincipais?.[1]?.dado || ""}`)}
        ${row("Fraqueza Principal 1", `${state.arquetipo?.fraqPrincipais?.[0]?.nome || "—"} | ${state.arquetipo?.fraqPrincipais?.[0]?.dado || ""}`)}
        ${row("Fraqueza Principal 2", `${state.arquetipo?.fraqPrincipais?.[1]?.nome || "—"} | ${state.arquetipo?.fraqPrincipais?.[1]?.dado || ""}`)}
      </div>
      <div class="muted" style="margin-top:10px; line-height:1.65;">
        Formato: <strong>Nome | Dado</strong>
      </div>
    </section>` : ""}


    <section class="card">
      <div class="sectionTitle">Lore</div>
      <div class="value">${escapeHtml(state.lore || "—")}</div>
    </section>

    <section class="card" style="margin-bottom: 60px;">
      <div class="sectionTitle">Anotações adicionais</div>
      <div class="value">${escapeHtml(state.anotacoes || "—")}</div>
    </section>
  </main>
</body>
</html>`;
}

async function exportZip(){
  if (!window.JSZip){
    alert("JSZip não carregou. Recarregue a página.");
    return;
  }
  const state = readState();
  const slug = slugify(state.basico?.nomePersonagem || "personagem");
  const html = makePublicHTML(state);

  const zip = new JSZip();
  zip.file(`fichas/${slug}/index.html`, html);
  zip.file(`${slug}.json`, JSON.stringify(state, null, 2)); // conveniência

  const blob = await zip.generateAsync({type:"blob"});
  downloadBlob(`ficha_${slug}.zip`, blob);
}

/* ===== wiring ===== */
function wire(){
  setupParallax();
  setupReveal();
  setupToTop();
  initParticles();

  // class changes
  $("#classe").addEventListener("change", ()=>{
    buildTabs();
    if (hasArtefatos() && $("#artefatosList").children.length === 0) ensureArtefatosCount(1);
    queueSave();
  });
  $("#multiclasse").addEventListener("change", ()=>{
    buildTabs();
    if (hasArtefatos() && $("#artefatosList").children.length === 0) ensureArtefatosCount(1);
    queueSave();
  });

  // derived fields
  $("#es").addEventListener("change", ()=>{ syncMdNivel(); queueSave(); });
  $("#trainingPath").addEventListener("change", ()=>{ syncTrainingRO(); queueSave(); });

  // artefatos
  $("#addArtefato").addEventListener("click", ()=>{
    ensureArtefatosCount($("#artefatosList").children.length + 1);
    queueSave();
  });
  $("#removeArtefato").addEventListener("click", ()=>{
    ensureArtefatosCount(Math.max($("#artefatosList").children.length - 1, 1));
    queueSave();
  });

  // autosave
  $$("input.control, textarea.control, select.control").forEach(el=>{
    el.addEventListener("input", queueSave);
    el.addEventListener("change", queueSave);
  });

  // load/save/export
  const fileInput = $("#fileInput");
  $("#btnLoad").addEventListener("click", ()=> fileInput.click());
  fileInput.addEventListener("change", async ()=>{
    const f = fileInput.files?.[0];
    if (!f) return;
    const ok = confirm("Carregar este JSON vai substituir o que está aberto. Continuar?");
    if (!ok) return;

    try{
      const data = await loadJSONFile(f);
      applyState(data);
      queueSave();
      alert("Ficha carregada!");
    }catch(e){
      console.error(e);
      alert("Falha ao ler o JSON. Verifique o arquivo.");
    } finally {
      fileInput.value = "";
    }
  });

  $("#btnSaveJson").addEventListener("click", saveJSON);
  $("#btnExportZip").addEventListener("click", exportZip);
  $("#btnClear").addEventListener("click", ()=>{
    const ok = confirm("Tem certeza? Isso apaga os dados do editor (inclusive o backup local).");
    if (!ok) return;

    // 1) apaga o backup local
    localStorage.removeItem(LS_KEY);

    // 2) reseta todos os campos visíveis
    const controls = $$("input.control, textarea.control, select.control");
    controls.forEach(el=>{
      if (el.id === "mdNivel" || el.id === "mdNivel2") return; // derivados
      if (el.type === "number" || el.tagName === "INPUT" || el.tagName === "TEXTAREA") el.value = "";
      if (el.tagName === "SELECT") el.selectedIndex = 0;
    });

    // defaults importantes
    $("#multiclasse").value = "nao";
    $("#es").value = "0";
    syncMdNivel();

    // artefatos: limpa lista e recria 1 (se aplicável)
    $("#artefatosList").innerHTML = "";
    if (hasArtefatos()) ensureArtefatosCount(1);

    // despertar
    $("#edTotal").value = "";
    $("#edAtual").value = "";

    // treinamento
    $("#trainingPath").value = "";
    syncTrainingRO();

    // rebuild tabs conforme classe/multiclasse
    buildTabs();
    activateTab("basico");

    alert("Tudo limpo!");
  });

  buildTabs();
  if (hasArtefatos()) ensureArtefatosCount(1);
  syncMdNivel();
  syncTrainingRO();

  // restore local
  const saved = localStorage.getItem(LS_KEY);
  if (saved){
    try{ applyState(JSON.parse(saved)); }catch{}
  }
}

document.addEventListener("DOMContentLoaded", wire);
