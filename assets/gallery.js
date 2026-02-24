// Galeria DVA — lê fichas/fichas.json e renderiza cards
document.body.classList.add('js');

const $ = (sel, root=document)=>root.querySelector(sel);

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
  const els = Array.from(document.querySelectorAll('.reveal'));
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
    const n = Math.min(Math.floor((w*h)/24000), 80);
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

function normalize(str){ return (str||"").toString().toLowerCase(); }

function render(list){
  const grid = $("#grid");
  const empty = $("#empty");
  grid.innerHTML = "";

  if (!list.length){
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  for (const it of list){
    const card = document.createElement("article");
    card.className = "card";

    const title = document.createElement("div");
    title.className = "cardTitle";
    title.textContent = (it.nome || "Sem nome");

    const meta = document.createElement("div");
    meta.className = "cardMeta";
    meta.innerHTML = `
      <div><strong>Classe:</strong> ${it.classe || "—"}</div>
      <div><strong>ES:</strong> ${it.es ?? "—"}</div>
      <div><strong>Atualizado:</strong> ${it.updatedAt ? it.updatedAt.slice(0,10) : "—"}</div>
    `;

    const actions = document.createElement("div");
    actions.className = "cardActions";

    const link = document.createElement("a");
    link.className = "btn openLink";
    link.href = it.href;
    link.textContent = "Abrir ficha";
    link.target = "_blank";
    link.rel = "noopener";

    actions.appendChild(link);
    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(actions);
    grid.appendChild(card);
  }
}

async function load(){
  setupParallax();
  setupReveal();
  initParticles();

  let data = [];
  try{
    const res = await fetch("fichas/fichas.json", {cache:"no-store"});
    data = await res.json();
  }catch(e){
    console.error(e);
  }

  const search = $("#search");
  const apply = ()=>{
    const q = normalize(search.value);
    const filtered = data.filter(it=>{
      const hay = normalize(`${it.nome||""} ${it.classe||""}`);
      return hay.includes(q);
    });
    render(filtered);
  };

  search.addEventListener("input", apply);
  apply();
}

document.addEventListener("DOMContentLoaded", load);
