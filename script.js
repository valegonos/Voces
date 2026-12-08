(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Navegación móvil y entrada a la experiencia.
  const menuToggle = $("#menuToggle");
  const siteNav = $("#siteNav");
  menuToggle.addEventListener("click", () => {
    const open = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  $$("#siteNav a").forEach(link => link.addEventListener("click", () => {
    siteNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
  $("#enterStories").addEventListener("click", () => $("#maternidad").scrollIntoView({behavior: "smooth"}));

  // Marca el nodo visible y conserva el recorrido libre.
  const navLinks = $$("[data-node]");
  const nodeSections = ["maternidad", "cuidado", "identidad", "transformacion"].map(id => document.getElementById(id));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle("active", link.dataset.node === entry.target.id));
        }
      });
    }, {rootMargin: "-25% 0px -60% 0px", threshold: 0});
    nodeSections.forEach(section => observer.observe(section));
  }

  // Fotos reales: si un .gallery-item tiene data-photo="assets/fotos/archivo.jpg", se muestra esa foto.
  $$(".gallery-item[data-photo]").forEach(item => {
    item.style.backgroundImage = `url("${item.dataset.photo}")`;
    item.style.backgroundSize = "cover";
    item.style.backgroundPosition = item.dataset.pos || "center 30%";
    item.classList.add("has-photo");
  });

  // Galería accesible con diálogo nativo.
  const dialog = $("#photoDialog");
  $$(".gallery-item").forEach((item, index) => {
    item.addEventListener("click", () => {
      $("#dialogTitle").textContent = item.dataset.title || `Fotografía ${index + 1}`;
      $("#dialogDescription").textContent = item.dataset.description || "";
      const sourceClass = [...item.classList].find(c => /^photo-(one|two|three|four|five|six)$/.test(c));
      const dialogPhoto = $("#dialogPhoto");
      dialogPhoto.className = "dialog-photo photo-placeholder " + (sourceClass || "photo-three");
      dialogPhoto.style.backgroundImage = item.dataset.photo ? `url("${item.dataset.photo}")` : "";
      // Foto real: se muestra completa (sin recortar); marcador: se cubre el espacio.
      const hasPhoto = Boolean(item.dataset.photo);
      dialogPhoto.style.backgroundSize = hasPhoto ? "contain" : "cover";
      dialogPhoto.style.backgroundRepeat = "no-repeat";
      dialogPhoto.style.backgroundPosition = "center";
      dialogPhoto.style.backgroundColor = hasPhoto ? "#0b1a3b" : "";
      dialogPhoto.classList.toggle("has-photo", hasPhoto);
      dialogPhoto.querySelector("span").hidden = Boolean(item.dataset.photo);
      dialog.showModal();
    });
  });
  $("#closeDialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });

  // Collage: se elige una colección (fotografías de las galerías o símbolos de los nodos),
  // se selecciona una pieza y se coloca en el lienzo (toque/clic o arrastre).
  const tray = $("#pieceTray");
  const picker = $("#piecePicker");
  const pickerGrid = $("#pickerGrid");
  const pickerTitle = $("#pickerTitle");
  const panelHint = $("#panelHint");
  const canvas = $("#collageCanvas");
  const empty = $("#canvasEmpty");
  const status = $("#canvasStatus");
  const finishMessage = $("#finishedMessage");
  const HINT_DEFAULT = "Elige una colección y luego una pieza para tu composición.";
  const SYMBOLS = [["maternidad", "Escuchar"], ["cuidado", "Mirar"], ["identidad", "Descubrir"], ["transformacion", "Reunir"]];
  const PHOTO_COLORS = {"photo-one": "#dfe4d9", "photo-two": "#d5ddd9", "photo-three": "#d6dfe5", "photo-four": "#e7dfcf", "photo-five": "#dce5d9", "photo-six": "#e4dfe8"};
  let selectedOption = null;
  let placedCounter = 0;
  let placedPieces = [];

  function selectOption(option) {
    selectedOption = option;
    $$(".piece-option").forEach(button => button.classList.toggle("selected", button === option));
    status.textContent = `Seleccionada: ${option.dataset.piece}. Toca el lienzo para colocarla.`;
  }
  function bindOption(option) {
    option.addEventListener("click", () => selectOption(option));
    option.addEventListener("dragstart", event => {
      selectOption(option);
      event.dataTransfer.setData("application/x-voces-piece", option.dataset.piece);
      event.dataTransfer.setData("text/plain", option.dataset.piece);
      event.dataTransfer.effectAllowed = "copy";
    });
  }
  const photoClass = el => [...el.classList].find(c => /^photo-(one|two|three|four|five|six)$/.test(c)) || "photo-three";
  function paintPhoto(el, src) {
    if (!src) return;
    el.style.backgroundImage = `url("${src}")`;
    el.style.backgroundSize = "cover";
    el.style.backgroundPosition = "center 30%";
    el.classList.add("has-photo");
  }

  function buildPhotoOptions() {
    pickerGrid.replaceChildren();
    $$(".gallery-block").forEach(block => {
      const name = $(".gallery-name", block).textContent;
      const group = document.createElement("div");
      group.className = "picker-group";
      const title = document.createElement("h4");
      title.textContent = name;
      const grid = document.createElement("div");
      grid.className = "picker-photos";
      $$(".gallery-item", block).forEach((item, index) => {
        const option = document.createElement("button");
        option.type = "button";
        option.draggable = true;
        option.dataset.kind = "photo";
        option.dataset.piece = item.dataset.title || `${name} · Fotografía ${index + 1}`;
        option.dataset.cls = photoClass(item);
        const collageSrc = item.dataset.collagePhoto || item.dataset.photo;
        if (collageSrc) option.dataset.photo = collageSrc;
        option.className = `piece-option piece-thumb photo-placeholder ${option.dataset.cls}`;
        option.setAttribute("aria-label", `Elegir ${option.dataset.piece}`);
        const label = document.createElement("span");
        label.textContent = String(index + 1).padStart(2, "0");
        option.append(label);
        paintPhoto(option, collageSrc);
        bindOption(option);
        grid.append(option);
      });
      group.append(title, grid);
      pickerGrid.append(group);
    });
  }

  function buildSymbolOptions() {
    pickerGrid.replaceChildren();
    const grid = document.createElement("div");
    grid.className = "picker-symbols";
    SYMBOLS.forEach(([node, label]) => {
      const svg = $(`.node-card[data-node="${node}"] .node-symbol svg`);
      if (!svg) return;
      const option = document.createElement("button");
      option.type = "button";
      option.draggable = true;
      option.className = "piece-option piece-symbol";
      option.dataset.kind = "symbol";
      option.dataset.piece = label;
      option.dataset.node = node;
      option.setAttribute("aria-label", `Elegir símbolo: ${label}`);
      option.append(svg.cloneNode(true));
      const text = document.createElement("small");
      text.textContent = label;
      option.append(text);
      bindOption(option);
      grid.append(option);
    });
    pickerGrid.append(grid);
  }

  function buildLogoOptions() {
    pickerGrid.replaceChildren();
    const logos = [
      ["Voces · Proyecto", "assets/logos/voces-proyecto.png"],
      ["Politécnico Colombiano Jaime Isaza Cadavid", "assets/logos/politecnico.png"],
      ["SINDIS", "assets/logos/sindis.png"],
      ["Madres Cuidadoras · Yo cuido con AMOR", "assets/logos/yo-cuido-con-amor.svg"]
    ];
    const grid = document.createElement("div");
    grid.className = "picker-logos";
    logos.forEach(([label, src]) => {
      const option = document.createElement("button");
      option.type = "button";
      option.draggable = true;
      option.className = "piece-option piece-logo";
      option.dataset.kind = "logo";
      option.dataset.piece = label;
      option.dataset.logo = src;
      option.setAttribute("aria-label", `Elegir logo: ${label}`);
      const img = document.createElement("img");
      img.src = src; img.alt = "";
      const caption = document.createElement("small");
      caption.textContent = label;
      option.append(img, caption);
      bindOption(option);
      grid.append(option);
    });
    pickerGrid.append(grid);
  }

  function openCollection(type) {
    if (type === "photos") { buildPhotoOptions(); pickerTitle.textContent = "Fotografías de las galerías"; }
    else if (type === "logos") { buildLogoOptions(); pickerTitle.textContent = "Logos del proyecto"; }
    else { buildSymbolOptions(); pickerTitle.textContent = "Símbolos de los cuatro nodos"; }
    selectedOption = null;
    tray.hidden = true;
    picker.hidden = false;
    panelHint.textContent = "Elige una pieza y toca el lienzo para colocarla.";
    status.textContent = type === "photos" ? "Elige una fotografía." : type === "logos" ? "Elige un logo." : "Elige un símbolo.";
  }
  function closeCollection() {
    picker.hidden = true;
    tray.hidden = false;
    panelHint.textContent = HINT_DEFAULT;
  }
  $$(".collection-card").forEach(card => card.addEventListener("click", () => openCollection(card.dataset.collection)));
  $("#pickerBack").addEventListener("click", closeCollection);

  function makePlacedPiece(option, x, y) {
    placedCounter += 1;
    const kind = option.dataset.kind || "photo";
    const piece = document.createElement("div");
    piece.className = `placed-piece kind-${kind}`;
    piece.dataset.id = String(placedCounter);
    piece.dataset.text = option.dataset.piece;
    piece.dataset.kind = kind;
    if (kind === "photo") {
      piece.dataset.cls = option.dataset.cls || "photo-three";
      if (option.dataset.photo) piece.dataset.photo = option.dataset.photo;
      const visual = document.createElement("div");
      visual.className = `piece-visual photo-placeholder ${piece.dataset.cls}`;
      paintPhoto(visual, option.dataset.photo);
      const caption = document.createElement("span");
      caption.className = "piece-caption";
      caption.textContent = option.dataset.piece;
      piece.append(visual, caption);
    } else if (kind === "logo") {
      piece.dataset.logo = option.dataset.logo;
      const img = document.createElement("img");
      img.src = option.dataset.logo;
      img.alt = option.dataset.piece;
      img.draggable = false;
      piece.append(img);
    } else {
      piece.dataset.node = option.dataset.node;
      const svg = $("svg", option);
      if (svg) piece.append(svg.cloneNode(true));
    }
    piece.style.left = `${Math.max(0, Math.min(x, canvas.clientWidth - 100))}px`;
    piece.style.top = `${Math.max(0, Math.min(y, canvas.clientHeight - 70))}px`;
    piece.style.zIndex = String(placedCounter + 1);

    const remove = document.createElement("button");
    remove.className = "remove-piece";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Retirar pieza ${option.dataset.piece}`);
    remove.addEventListener("click", event => {
      event.stopPropagation();
      piece.remove();
      placedPieces = placedPieces.filter(p => p !== piece);
      refreshCanvas();
      status.textContent = "Pieza retirada. Puedes seguir componiendo.";
    });
    piece.append(remove);
    piece.addEventListener("click", event => event.stopPropagation());
    piece.querySelectorAll("img").forEach(img => {
      img.draggable = false;
      img.addEventListener("dragstart", event => event.preventDefault());
    });
    canvas.appendChild(piece);
    placedPieces.push(piece);
    enableMove(piece);
    refreshCanvas();
    finishMessage.hidden = true;
    return piece;
  }

  function refreshCanvas() {
    empty.hidden = placedPieces.length > 0;
    status.textContent = placedPieces.length === 0
      ? "Aún no has colocado piezas."
      : `${placedPieces.length} ${placedPieces.length === 1 ? "pieza colocada" : "piezas colocadas"}.`;
  }

  function positionFromPointer(event) {
    const rect = canvas.getBoundingClientRect();
    return {x: event.clientX - rect.left, y: event.clientY - rect.top};
  }

  canvas.addEventListener("click", event => {
    if (event.target.closest(".placed-piece")) return;
    if (!selectedOption) {
      status.textContent = "Primero selecciona una pieza de la colección.";
      return;
    }
    const pos = positionFromPointer(event);
    makePlacedPiece(selectedOption, pos.x - 35, pos.y - 25);
    status.textContent = `Pieza añadida: ${selectedOption.dataset.piece}.`;
  });
  canvas.addEventListener("dragover", event => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  });
  canvas.addEventListener("drop", event => {
    event.preventDefault();
    // Solo se admite el arrastre de una opción de la colección.
    // Arrastrar una imagen ya puesta no debe crear una copia.
    if (!event.dataTransfer.getData("application/x-voces-piece") || !selectedOption) return;
    const pos = positionFromPointer(event);
    makePlacedPiece(selectedOption, pos.x - 35, pos.y - 25);
    status.textContent = `Pieza añadida: ${selectedOption.dataset.piece}.`;
  });

  function enableMove(piece) {
    let startX = 0, startY = 0, origX = 0, origY = 0, moving = false;
    piece.addEventListener("pointerdown", event => {
      if (event.target.closest(".remove-piece")) return;
      moving = true;
      event.preventDefault();
      event.stopPropagation();
      piece.setPointerCapture(event.pointerId);
      startX = event.clientX;
      startY = event.clientY;
      origX = parseFloat(piece.style.left) || 0;
      origY = parseFloat(piece.style.top) || 0;
      piece.style.zIndex = String(++placedCounter + 1);
    });
    piece.addEventListener("pointermove", event => {
      if (!moving) return;
      const maxX = Math.max(0, canvas.clientWidth - piece.offsetWidth);
      const maxY = Math.max(0, canvas.clientHeight - piece.offsetHeight);
      const nextX = Math.max(0, Math.min(maxX, origX + event.clientX - startX));
      const nextY = Math.max(0, Math.min(maxY, origY + event.clientY - startY));
      piece.style.left = `${nextX}px`;
      piece.style.top = `${nextY}px`;
    });
    const stopMove = () => { moving = false; };
    piece.addEventListener("pointerup", stopMove);
    piece.addEventListener("pointercancel", stopMove);
  }

  $("#resetCollage").addEventListener("click", () => {
    placedPieces.forEach(piece => piece.remove());
    placedPieces = [];
    selectedOption = null;
    $$(".piece-option").forEach(button => button.classList.remove("selected"));
    finishMessage.hidden = true;
    refreshCanvas();
    status.textContent = "Lienzo reiniciado. Elige una nueva pieza.";
  });
  $("#finishCollage").addEventListener("click", () => {
    if (!placedPieces.length) {
      status.textContent = "Añade al menos una pieza antes de finalizar tu collage.";
      canvas.focus();
      return;
    }
    finishMessage.hidden = false;
    finishMessage.scrollIntoView({behavior: "smooth", block: "nearest"});
  });
  $("#editCollage").addEventListener("click", () => {
    finishMessage.hidden = true;
    status.textContent = "Puedes seguir moviendo, retirando o añadiendo piezas.";
  });

  // Descarga PNG generada en canvas, sin dependencias externas.
  const loadImage = src => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  function drawCover(ctx, img, x, y, w, h) {
    const ratio = Math.max(w / img.width, h / img.height);
    const sw = w / ratio, sh = h / ratio;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  }
  function symbolSource(svg) {
    const xml = new XMLSerializer().serializeToString(svg).replace(/currentColor/g, "#142e62");
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  }

  $("#downloadCollage").addEventListener("click", async () => {
    const width = 1200, height = 800;
    const output = document.createElement("canvas");
    output.width = width; output.height = height;
    const ctx = output.getContext("2d");
    ctx.fillStyle = "#fbfaf6"; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#142e62"; ctx.fillRect(0, 0, width, 105);
    ctx.fillStyle = "#f3cb4e"; ctx.font = "bold 18px Arial"; ctx.fillText("VOCES", 55, 42);
    ctx.fillStyle = "#ffffff"; ctx.font = "42px Georgia"; ctx.fillText("Una historia hecha de fragmentos", 55, 83);
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(1100 / Math.max(1, rect.width), 590 / Math.max(1, rect.height));
    const originX = 45 + (1100 - rect.width * scale) / 2;
    const originY = 145;
    for (const piece of placedPieces) {
      const x = originX + (parseFloat(piece.style.left) || 0) * scale;
      const y = originY + (parseFloat(piece.style.top) || 0) * scale;
      const w = piece.offsetWidth * scale;
      const h = piece.offsetHeight * scale;
      if (piece.dataset.kind === "photo") {
        ctx.save();
        ctx.shadowColor = "rgba(24,43,53,.25)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
        ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, w, h);
        ctx.restore();
        const visual = $(".piece-visual", piece);
        const vr = visual.getBoundingClientRect();
        const pr = piece.getBoundingClientRect();
        const vx = x + (vr.left - pr.left) * scale, vy = y + (vr.top - pr.top) * scale;
        const vw = vr.width * scale, vh = vr.height * scale;
        const img = piece.dataset.photo ? await loadImage(piece.dataset.photo) : null;
        if (img) drawCover(ctx, img, vx, vy, vw, vh);
        else { ctx.fillStyle = PHOTO_COLORS[piece.dataset.cls] || "#dce4db"; ctx.fillRect(vx, vy, vw, vh); }
        ctx.fillStyle = "#142e62"; ctx.font = `${Math.max(11, 11 * scale)}px Arial`;
        ctx.fillText(piece.dataset.text, vx, Math.min(y + h - 8 * scale, vy + vh + 15 * scale), w - 12 * scale);
      } else if (piece.dataset.kind === "logo") {
        const img = await loadImage(piece.dataset.logo);
        if (img) {
          const ratio = Math.min(w / img.width, h / img.height);
          const dw = img.width * ratio, dh = img.height * ratio;
          ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
        }
      } else {
        const svg = $("svg", piece);
        const img = svg ? await loadImage(symbolSource(svg)) : null;
        const side = Math.min(w, h);
        if (img) ctx.drawImage(img, x + (w - side) / 2, y + (h - side) / 2, side, side);
      }
    }
    ctx.fillStyle = "#47765b"; ctx.font = "16px Arial";
    ctx.fillText("Cada pieza guarda un lugar para una historia que merece ser escuchada.", 55, 770);
    const link = document.createElement("a");
    link.download = "voces-collage.png";
    link.href = output.toDataURL("image/png");
    link.click();
    status.textContent = "Tu collage se ha preparado para descargar.";
  });

  refreshCanvas();
})();
