/* ==========================================================
   PANTALLAS + INTERACTIVIDAD  ·  Archivo adicional
   Convierte el recorrido en 7 pantallas (inicio, recorrido,
   4 nodos y créditos) que se navegan SOLO con los enlaces del
   encabezado (y los enlaces internos), sin scroll entre pantallas. No modifica script.js.
   Si algo falla, la página sigue funcionando como scroll normal.
   ========================================================== */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const main = $("#contenido");
  if (!main || !document.documentElement.animate) return;

  const SCREENS = [
    {id: "inicio",         num: "DETRÁS DEL CUIDADO, UNA HISTORIA.",    title: "Voces",                label: "Inicio",        tone: "blue",   dark: true},
    {id: "recorrido",      num: "LA RUTA",  title: "Elige un nodo",         label: "La ruta",  tone: "cream"},
    {id: "maternidad",     num: "NODO 01",       title: "Maternidad",            label: "Maternidad", tone: "blue",   node: true},
    {id: "cuidado",        num: "NODO 02",       title: "Cuidado",               label: "Cuidado",    tone: "green",  node: true, dark: true},
    {id: "identidad",      num: "NODO 03",       title: "Identidad",             label: "Identidad",  tone: "yellow", node: true},
    {id: "transformacion", num: "NODO 04",       title: "Transformación",        label: "Transformación", tone: "cream", node: true},
    {id: "creditos",       num: "CRÉDITOS",      title: "Gracias por acercarte", label: "Créditos",      tone: "blue",   dark: true}
  ];
  const NODE_TOTAL = SCREENS.filter(s => s.node).length;
  const els = SCREENS.map(s => document.getElementById(s.id));
  if (els.some(e => !e)) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const dialog = $("#photoDialog");

  let current = 0;
  let busy = false;
  let pending = null;
  const visited = new Set();

  /* ---------- Preparación de pantallas ---------- */
  els.forEach(el => {
    el.classList.add("screen");
    el.tabIndex = -1;
    [...el.children].forEach((child, i) => child.style.setProperty("--i", i));
  });
  $$(".hero-copy > *").forEach((child, i) => child.style.setProperty("--i", i));
  [".node-card", ".audio-card", ".clip-card", ".gallery-item", ".logo-slot", ".piece-option"].forEach(sel => {
    $$(sel).forEach((item, i) => item.style.setProperty("--i", i));
  });

  /* ---------- Elementos nuevos ---------- */
  const wipe = document.createElement("div");
  wipe.className = "dk-wipe";
  wipe.setAttribute("aria-hidden", "true");
  wipe.innerHTML = '<div class="dk-wipe-label"><span class="dk-wipe-num"></span><span class="dk-wipe-title"></span></div>';
  document.body.appendChild(wipe);
  const wipeLabel = $(".dk-wipe-label", wipe);
  const wipeNum = $(".dk-wipe-num", wipe);
  const wipeTitle = $(".dk-wipe-title", wipe);

  const progress = document.createElement("div");
  progress.className = "dk-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<i></i>";
  document.body.appendChild(progress);

  const live = document.createElement("div");
  live.className = "dk-sr";
  live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);

  const nodeCards = $$(".node-card");
  const visitedText = document.createElement("p");
  visitedText.className = "dk-visited";
  visitedText.setAttribute("aria-live", "polite");
  $("#recorrido").appendChild(visitedText);

  /* ---------- Mostrar una pantalla ---------- */
  function updateVisited() {
    nodeCards.forEach(card => card.classList.remove("dk-next"));
    nodeCards.forEach(card => card.classList.toggle("visited", visited.has(card.dataset.node)));
    const next = nodeCards.find(card => !visited.has(card.dataset.node));
    if (next) next.classList.add("dk-next");
    const n = visited.size;
    visitedText.classList.toggle("done", n === NODE_TOTAL);
    visitedText.textContent = n === 0
      ? "Aún no has recorrido ningún nodo. Empieza por el que resalta."
      : n < NODE_TOTAL
        ? `${n} de ${NODE_TOTAL} nodos recorridos · sigue el hilo.`
        : "✳ Recorriste los cuatro nodos. Cada historia merece volver a escucharse.";
  }

  function show(i, instant = false) {
    const meta = SCREENS[i];
    main.style.setProperty("--dk-base", instant ? "120ms" : "260ms");
    // Al cambiar de pantalla o nodo, se pausa cualquier audio o video que esté sonando.
    if (current !== i) $$("audio, video").forEach(media => media.pause());
    current = i;
    els.forEach((el, k) => el.classList.toggle("is-active", k === i));
    els[i].scrollTop = 0;
    if (meta.node) visited.add(meta.id);
    updateVisited();
    $$("[data-node]").forEach(el => el.classList.toggle("active", el.dataset.node === meta.id));
    progress.firstElementChild.style.setProperty("--p", ((i + 1) / SCREENS.length).toFixed(3));
    live.textContent = `Pantalla ${i + 1} de ${SCREENS.length}: ${meta.title}`;
    if (!instant) els[i].focus({preventScroll: true});
  }

  /* ---------- Transición con cortina ---------- */
  async function transition(to, dir) {
    const meta = SCREENS[to];
    const ease = "cubic-bezier(.76,0,.24,1)";
    wipe.className = "dk-wipe dk-tone-" + meta.tone;
    wipeNum.textContent = meta.num;
    wipeTitle.textContent = meta.title;
    wipe.style.visibility = "visible";
    await wipe.animate(
      [{transform: `translateY(${dir * 100}%)`}, {transform: "translateY(0)"}],
      {duration: 420, easing: ease, fill: "forwards"}
    ).finished;
    show(to);
    wipeLabel.animate(
      [{opacity: 0, transform: "translateY(18px)"}, {opacity: 1, transform: "translateY(0)"}],
      {duration: 340, easing: "ease-out", fill: "forwards"}
    );
    await sleep(380);
    wipeLabel.animate([{opacity: 1}, {opacity: 0}], {duration: 180, fill: "forwards"});
    await wipe.animate(
      [{transform: "translateY(0)"}, {transform: `translateY(${-dir * 100}%)`}],
      {duration: 460, easing: ease, fill: "forwards"}
    ).finished;
    wipe.getAnimations().forEach(a => a.cancel());
    wipeLabel.getAnimations().forEach(a => a.cancel());
    wipe.style.visibility = "hidden";
  }

  async function goTo(index, {push = true} = {}) {
    index = Math.max(0, Math.min(SCREENS.length - 1, index));
    if (busy) { pending = index; return; }
    if (index === current) return;
    if (dialog && dialog.open) dialog.close();
    busy = true;
    if (push) {
      try { history.pushState(null, "", "#" + SCREENS[index].id); } catch (e) { /* sin historial */ }
    }
    try {
      if (reduceMotion.matches) show(index, true);
      else await transition(index, index > current ? 1 : -1);
    } finally {
      busy = false;
      if (pending !== null && pending !== current) {
        const next = pending;
        pending = null;
        goTo(next);
      } else pending = null;
    }
  }

  /* ---------- Enlaces internos, historial y teclado ---------- */
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const index = SCREENS.findIndex(s => "#" + s.id === link.getAttribute("href"));
    if (index === -1) return;
    event.preventDefault();
    if (index === current) { els[current].scrollTo({top: 0, behavior: "smooth"}); return; }
    goTo(index);
  });
  $("#enterStories").addEventListener("click", () => goTo(1));

  window.addEventListener("popstate", () => {
    const index = SCREENS.findIndex(s => "#" + s.id === location.hash);
    goTo(index === -1 ? 0 : index, {push: false});
  });

  /* ---------- Efectos con el puntero ---------- */
  let ticking = false;
  document.addEventListener("pointermove", event => {
    if (ticking || current !== 0) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const mx = (event.clientX / window.innerWidth - 0.5) * 2;
      const my = (event.clientY / window.innerHeight - 0.5) * 2;
      els[0].style.setProperty("--px", mx.toFixed(3));
      els[0].style.setProperty("--py", my.toFixed(3));
    });
  }, {passive: true});

  nodeCards.forEach(card => {
    card.addEventListener("pointermove", event => {
      const r = card.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width;
      const y = (event.clientY - r.top) / r.height;
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      card.style.setProperty("--dx", ((x - 0.5) * 2).toFixed(2));
      card.style.setProperty("--dy", ((y - 0.5) * 2).toFixed(2));
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--dx");
      card.style.removeProperty("--dy");
    });
  });

  /* Ondas al pulsar botones. */
  document.addEventListener("pointerdown", event => {
    const target = event.target.closest(".button, .tool-button");
    if (!target || reduceMotion.matches) return;
    const r = target.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const ripple = document.createElement("span");
    ripple.className = "dk-ripple";
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = event.clientX - r.left - size / 2 + "px";
    ripple.style.top = event.clientY - r.top - size / 2 + "px";
    target.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });

  /* ---------- Audio: ecualizador y foto viva ---------- */
  $$(".audio-card").forEach(card => {
    const photo = $(".audio-photo", card);
    if (photo) {
      const eq = document.createElement("span");
      eq.className = "dk-eq";
      eq.setAttribute("aria-hidden", "true");
      eq.innerHTML = "<i></i><i></i><i></i><i></i>";
      photo.appendChild(eq);
    }
  });
  const medias = $$("audio, video");
  medias.forEach(media => {
    const card = media.closest(".audio-card");
    media.addEventListener("play", () => {
      medias.forEach(other => { if (other !== media) other.pause(); });
      if (card) card.classList.add("is-playing");
    });
    ["pause", "ended"].forEach(type => media.addEventListener(type, () => card && card.classList.remove("is-playing")));
  });

  /* ---------- Collage: confeti al finalizar ---------- */
  function burst() {
    const canvas = $("#collageCanvas");
    if (!canvas || reduceMotion.matches) return;
    const colors = ["#142e62", "#47765b", "#f3cb4e", "#ffffff"];
    for (let i = 0; i < 46; i++) {
      const piece = document.createElement("span");
      piece.className = "dk-confetti";
      piece.style.background = colors[i % colors.length];
      if (i % 4 === 3) piece.style.border = "1px solid #d4d5cd";
      canvas.appendChild(piece);
      const dx = (Math.random() - 0.5) * canvas.clientWidth * 0.9;
      const dy = canvas.clientHeight * (0.25 + Math.random() * 0.6);
      const rot = (Math.random() - 0.5) * 900;
      piece.animate([
        {transform: "translate(0,0) rotate(0)", opacity: 1},
        {transform: `translate(${dx * 0.6}px,${-60 - Math.random() * 90}px) rotate(${rot * 0.5}deg)`, opacity: 1, offset: 0.35},
        {transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: 0}
      ], {duration: 1400 + Math.random() * 800, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards"})
        .finished.then(() => piece.remove()).catch(() => piece.remove());
    }
  }
  $("#finishCollage").addEventListener("click", () => {
    const message = $("#finishedMessage");
    if (message && !message.hidden) burst();
  });

  /* ---------- Arranque ---------- */
  const startIndex = Math.max(0, SCREENS.findIndex(s => "#" + s.id === location.hash));
  show(startIndex, true);
  document.documentElement.classList.add("deck-mode");
})();
