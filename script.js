(() => {
  "use strict";

  const canvas = document.getElementById("drawingCanvas");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("canvasStage");
  const $ = (id) => document.getElementById(id);
  const historyLimit = 10;
  const defaults = { width: 1200, height: 800, background: "#ffffff", backgroundType: "solid", backgroundImage: null, objects: [], layers: [{ id: "layer-1", name: "Layer 1", visible: true }], activeLayer: "layer-1" };
  const state = {
    documents: [], activeId: null, tool: "select", color: "#202124", fillColor: "#d9d9d6", fill: false,
    strokeWidth: 4, brushStyle: "pen", eraserShape: "round", zoom: 1, panX: 0, panY: 0, selectedId: null, selectedIds: [], grid: false,
    rulers: false, draft: null, pointer: null, pointers: new Map(), spaceDown: false, action: null,
    history: [], future: [], recentColors: [], clipboard: null, toastTimer: null
  };
  const makeId = () => `o-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const doc = () => state.documents.find((item) => item.id === state.activeId);
  const obj = () => doc()?.objects.find((item) => item.id === state.selectedId) || null;

  function createDocument(name = "Untitled design", size = {}) {
    const item = { id: makeId(), name, width: size.width || defaults.width, height: size.height || defaults.height,
      background: defaults.background, backgroundType: "solid", backgroundImage: null,
      objects: [], layers: [{ id: makeId(), name: "Layer 1", visible: true }], activeLayer: null, dirty: false,
      undoStack: [], redoStack: [] };
    item.activeLayer = item.layers[0].id;
    state.documents.push(item);
    state.activeId = item.id;
    state.selectedId = null;
    state.selectedIds = [];
    state.history = [];
    state.future = [];
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    state.history.push(snapshot());
    item.undoStack = [...state.history];
    renderTabs();
    resizeCanvas();
    fitCanvas();
    syncControls();
    return item;
  }

  function snapshot() {
    const current = doc();
    return JSON.stringify({ name: current.name, width: current.width, height: current.height, background: current.background,
      backgroundType: current.backgroundType, backgroundImageSrc: current.backgroundImageSrc || null,
      objects: current.objects.map((item) => { const copy = { ...item }; delete copy.image; return copy; }),
      layers: current.layers, activeLayer: current.activeLayer });
  }

  function saveHistory() {
    if (!doc()) return;
    const currentSnapshot = snapshot();
    if (state.history[state.history.length - 1] !== currentSnapshot) state.history.push(currentSnapshot);
    if (state.history.length > historyLimit) state.history.shift();
    state.future = [];
    doc().undoStack = [...state.history];
    doc().redoStack = [];
    setDirty(true);
    refresh();
  }

  function restoreSnapshot(value) {
    const restored = JSON.parse(value);
    Object.assign(doc(), restored);
    if (!doc().layers.length) doc().layers = [{ id: makeId(), name: "Layer 1", visible: true }];
    if (restored.backgroundImageSrc) {
      const image = new Image();
      image.onload = draw;
      image.src = restored.backgroundImageSrc;
      doc().backgroundImage = image;
    } else doc().backgroundImage = null;
    doc().objects.forEach((item) => {
      if (item.type === "image" && item.imageSrc) {
        item.image = new Image();
        item.image.src = item.imageSrc;
      }
    });
    state.selectedId = null;
    state.selectedIds = [];
    renderTabs();
    syncControls();
    refresh();
  }

  function undo() {
    if (state.history.length < 2) { notify("Nothing to undo"); return; }
    state.future.push(state.history.pop());
    doc().undoStack = [...state.history];
    doc().redoStack = [...state.future];
    restoreSnapshot(state.history[state.history.length - 1]);
    notify("Undo");
  }

  function redo() {
    if (!state.future.length) { notify("Nothing to redo"); return; }
    const next = state.future.pop();
    state.history.push(next);
    doc().undoStack = [...state.history];
    doc().redoStack = [...state.future];
    restoreSnapshot(next);
    notify("Redo");
  }

  function setDirty(dirty) {
    const label = $("savedState");
    label.classList.toggle("is-saved", !dirty);
    label.innerHTML = dirty ? "<span></span> Unsaved" : "<span></span> Ready";
    doc().dirty = dirty;
  }

  function notify(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove("visible"), 2100);
    $("statusMessage").textContent = message;
  }

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function fitCanvas() {
    if (!doc()) return;
    const rect = stage.getBoundingClientRect();
    const margin = 90;
    state.zoom = Math.max(.08, Math.min(1.5, Math.min((rect.width - margin) / doc().width, (rect.height - margin) / doc().height)));
    state.panX = (rect.width - doc().width * state.zoom) / 2;
    state.panY = (rect.height - doc().height * state.zoom) / 2;
    updateZoomLabel();
    draw();
  }

  function updateZoomLabel() { $("zoomResetButton").textContent = `${Math.round(state.zoom * 100)}%`; }
  function worldPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: (clientX - rect.left - state.panX) / state.zoom, y: (clientY - rect.top - state.panY) / state.zoom };
  }
  function currentLayer() { return doc().layers.find((layer) => layer.id === doc().activeLayer) || doc().layers[0]; }
  function activeObjects() {
    const visible = new Set(doc().layers.filter((layer) => layer.visible).map((layer) => layer.id));
    return doc().objects.filter((item) => visible.has(item.layerId));
  }

  function draw() {
    if (!ctx || !doc()) return;
    const rect = stage.getBoundingClientRect();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate(state.panX, state.panY);
    ctx.scale(state.zoom, state.zoom);
    const current = doc();
    ctx.save();
    ctx.shadowColor = "rgba(25,26,27,.13)";
    ctx.shadowBlur = 22 / state.zoom;
    ctx.fillStyle = current.backgroundType === "transparent" ? "#fff" : current.background || "#fff";
    ctx.fillRect(0, 0, current.width, current.height);
    ctx.restore();
    if (current.backgroundType === "grid") {
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= current.width; x += 24) { ctx.moveTo(x, 0); ctx.lineTo(x, current.height); }
      for (let y = 0; y <= current.height; y += 24) { ctx.moveTo(0, y); ctx.lineTo(current.width, y); }
      ctx.strokeStyle = "rgba(100,105,110,.12)";
      ctx.lineWidth = 1 / state.zoom;
      ctx.stroke();
      ctx.restore();
    } else if (current.backgroundType === "transparent") {
      ctx.save();
      const cell = 18;
      for (let y = 0; y < current.height; y += cell) {
        for (let x = 0; x < current.width; x += cell) {
          ctx.fillStyle = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 ? "#ededeb" : "#fff";
          ctx.fillRect(x, y, cell, cell);
        }
      }
      ctx.restore();
    } else if (current.backgroundType === "gradient") {
      const gradient = ctx.createLinearGradient(0, 0, current.width, current.height);
      gradient.addColorStop(0, current.background || "#f4f0e9");
      gradient.addColorStop(1, mixColor(current.background || "#f4f0e9", "#8d9c91", .28));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, current.width, current.height);
    } else if (current.backgroundType === "image" && current.backgroundImage?.complete) {
      ctx.drawImage(current.backgroundImage, 0, 0, current.width, current.height);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, current.width, current.height);
    ctx.clip();
    for (const item of activeObjects()) renderObject(ctx, item);
    if (state.draft) renderObject(ctx, state.draft, true);
    ctx.restore();
    const selected = state.selectedIds.length ? current.objects.filter((item) => state.selectedIds.includes(item.id)) : obj() ? [obj()] : [];
    if (selected.length === 1) renderSelection(ctx, selected[0]);
    else if (selected.length > 1) renderSelection(ctx, selectionBounds(selected));
    if (state.grid) renderGrid(ctx, current.width, current.height);
    ctx.restore();
    $("objectCount").textContent = `${current.objects.length} object${current.objects.length === 1 ? "" : "s"}`;
    $("canvasDimensions").textContent = `${current.width} × ${current.height} px`;
    renderRulers(rect);
  }

  function mixColor(a, b, amount) {
    const parse = (hex) => hex.replace("#", "").match(/.{2}/g).map((part) => parseInt(part, 16));
    const aa = parse(a), bb = parse(b);
    return `rgb(${aa.map((value, i) => Math.round(value * (1 - amount) + bb[i] * amount)).join(",")})`;
  }

  function renderObject(context, item, draft = false) {
    context.save();
    context.translate(item.x, item.y);
    context.rotate((item.rotation || 0) * Math.PI / 180);
    context.globalAlpha = item.opacity == null ? 1 : item.opacity;
    context.lineWidth = item.strokeWidth || 1;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = item.color || "#202124";
    context.fillStyle = item.fillColor || "transparent";
    if (item.type === "path") {
      context.globalAlpha *= item.style === "highlighter" ? .26 : item.style === "marker" ? .56 : 1;
      if (item.style === "pencil") context.globalAlpha *= .7;
      context.beginPath();
      item.points.forEach((point, index) => {
        if (!index) context.moveTo(point.x - item.x, point.y - item.y);
        else {
          const previous = item.points[index - 1];
          context.quadraticCurveTo(previous.x - item.x, previous.y - item.y,
            (previous.x + point.x) / 2 - item.x, (previous.y + point.y) / 2 - item.y);
        }
      });
      if (item.points.length === 1) context.lineTo(item.points[0].x - item.x + .01, item.points[0].y - item.y);
      context.stroke();
    } else if (item.type === "eraserPath") {
      context.globalCompositeOperation = "destination-out";
      context.beginPath();
      item.points.forEach((point, index) => index ? context.lineTo(point.x - item.x, point.y - item.y) : context.moveTo(point.x - item.x, point.y - item.y));
      context.lineWidth = item.strokeWidth || 20;
      context.lineCap = item.eraserShape === "square" ? "square" : "round";
      context.lineJoin = item.eraserShape === "square" ? "miter" : "round";
      context.stroke();
    } else if (item.type === "image" && item.image?.complete) {
      context.drawImage(item.image, 0, 0, item.width, item.height);
    } else if (item.type === "text") {
      context.font = `${item.fontSize || 32}px ${item.fontFamily || "DM Sans, sans-serif"}`;
      context.textBaseline = "top";
      context.fillStyle = item.fillColor && item.fillColor !== "transparent" ? item.fillColor : item.color || "#202124";
      const lines = item.text.split("\n");
      lines.forEach((line, index) => context.fillText(line, 0, index * (item.fontSize || 32) * 1.2));
    } else {
      traceShape(context, item);
      if (item.type === "line" || item.type === "arrow" || item.type === "curve") context.stroke();
      else {
        if (item.fill) context.fill();
        context.stroke();
      }
    }
    if (draft) context.globalAlpha = 1;
    context.restore();
  }

  function traceShape(context, item) {
    const w = item.width || 0, h = item.height || 0;
    context.beginPath();
    switch (item.type) {
      case "rectangle": context.rect(0, 0, w, h); break;
      case "circle": context.ellipse(w / 2, h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); break;
      case "triangle": context.moveTo(w / 2, 0); context.lineTo(w, h); context.lineTo(0, h); context.closePath(); break;
      case "line": context.moveTo(0, 0); context.lineTo(w, h); break;
      case "arrow": {
        const angle = Math.atan2(h, w), head = Math.max(10, Math.min(28, Math.hypot(w, h) * .17));
        context.moveTo(0, 0); context.lineTo(w, h);
        context.moveTo(w, h); context.lineTo(w - head * Math.cos(angle - .45), h - head * Math.sin(angle - .45));
        context.moveTo(w, h); context.lineTo(w - head * Math.cos(angle + .45), h - head * Math.sin(angle + .45));
        break;
      }
      case "curve": context.moveTo(0, h); context.quadraticCurveTo(w * .5, -h * .2, w, h * .45); break;
      case "polygon": case "hexagon": case "star": case "custom": {
        const points = item.vertices || polygonPoints(w, h, item.type === "star" ? 10 : 6, item.type === "star" ? .44 : 1);
        points.forEach((point, index) => index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y));
        context.closePath(); break;
      }
      case "heart":
        context.moveTo(w / 2, h * .9); context.bezierCurveTo(-w * .15, h * .55, w * .05, h * .05, w / 2, h * .3);
        context.bezierCurveTo(w * .95, h * .05, w * 1.15, h * .55, w / 2, h * .9); context.closePath(); break;
      case "cloud":
        context.moveTo(w * .2, h * .75); context.bezierCurveTo(-w * .05, h * .7, w * .02, h * .35, w * .27, h * .35);
        context.bezierCurveTo(w * .32, h * .08, w * .7, h * .08, w * .75, h * .34);
        context.bezierCurveTo(w * 1.08, h * .3, w * 1.08, h * .75, w * .78, h * .75); context.closePath(); break;
      case "speech":
        context.rect(0, 0, w, h * .75); context.moveTo(w * .2, h * .75); context.lineTo(w * .15, h); context.lineTo(w * .43, h * .75); break;
      default: context.rect(0, 0, w, h);
    }
  }

  function polygonPoints(width, height, count, innerRatio) {
    const points = [];
    const total = count === 10 ? count : count;
    for (let i = 0; i < total; i++) {
      const angle = -Math.PI / 2 + i * Math.PI * 2 / total;
      const ratio = total === 10 && i % 2 ? innerRatio : 1;
      points.push({ x: width / 2 + Math.cos(angle) * width / 2 * ratio, y: height / 2 + Math.sin(angle) * height / 2 * ratio });
    }
    return points;
  }

  function renderSelection(context, item) {
    const bounds = objectBounds(item);
    const pad = 5 / state.zoom, handle = 7 / state.zoom;
    context.save();
    context.translate(item.x + item.width / 2, item.y + item.height / 2);
    context.rotate((item.rotation || 0) * Math.PI / 180);
    context.strokeStyle = "#63786a";
    context.lineWidth = 1 / state.zoom;
    context.setLineDash([4 / state.zoom, 3 / state.zoom]);
    context.strokeRect(-item.width / 2 - pad, -item.height / 2 - pad, item.width + pad * 2, item.height + pad * 2);
    context.setLineDash([]);
    context.fillStyle = "#fff";
    const corners = [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
    for (const [x, y] of corners) {
      context.beginPath();
      context.arc(x * (item.width / 2 + pad), y * (item.height / 2 + pad), handle / 2, 0, Math.PI * 2);
      context.fill(); context.stroke();
    }
    context.beginPath(); context.moveTo(0, -item.height / 2 - pad); context.lineTo(0, -item.height / 2 - 24 / state.zoom); context.stroke();
    context.beginPath(); context.arc(0, -item.height / 2 - 24 / state.zoom, handle * .65, 0, Math.PI * 2); context.fill(); context.stroke();
    context.restore();
  }

  function objectBounds(item) {
    return { x: item.x, y: item.y, width: item.width, height: item.height };
  }

  function renderGrid(context, width, height) {
    context.save();
    context.strokeStyle = "rgba(100,105,110,.22)";
    context.lineWidth = 1 / state.zoom;
    context.beginPath();
    for (let x = 0; x <= width; x += 24) { context.moveTo(x, 0); context.lineTo(x, height); }
    for (let y = 0; y <= height; y += 24) { context.moveTo(0, y); context.lineTo(width, y); }
    context.stroke();
    context.restore();
  }

  function renderRulers(rect) {
    $("topRuler").classList.toggle("visible", state.rulers);
    $("leftRuler").classList.toggle("visible", state.rulers);
    if (!state.rulers) return;
    const top = $("topRuler"), left = $("leftRuler");
    top.style.backgroundImage = `repeating-linear-gradient(90deg, transparent 0, transparent ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3.5, 10 * state.zoom + 1)}px)`;
    left.style.backgroundImage = `repeating-linear-gradient(0deg, transparent 0, transparent ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3, 10 * state.zoom)}px, #b8b9b5 ${Math.max(3.5, 10 * state.zoom + 1)}px)`;
    void rect;
  }

  function hitTest(point) {
    for (const item of activeObjects().slice().reverse()) {
      const center = { x: item.x + item.width / 2, y: item.y + item.height / 2 };
      const radians = -(item.rotation || 0) * Math.PI / 180;
      const dx = point.x - center.x, dy = point.y - center.y;
      const x = dx * Math.cos(radians) - dy * Math.sin(radians) + item.width / 2;
      const y = dx * Math.sin(radians) + dy * Math.cos(radians) + item.height / 2;
      if (item.type === "path" || item.type === "eraserPath") {
        if (item.points.some((p) => Math.hypot(p.x - point.x, p.y - point.y) < Math.max(8, item.strokeWidth * .8))) return item;
      } else if (x >= -4 && y >= -4 && x <= item.width + 4 && y <= item.height + 4) return item;
    }
    return null;
  }

  function selectionHandle(point, item) {
    const center = { x: item.x + item.width / 2, y: item.y + item.height / 2 };
    const angle = (item.rotation || 0) * Math.PI / 180;
    const dx = point.x - center.x, dy = point.y - center.y;
    const x = dx * Math.cos(angle) - dy * Math.sin(angle) + center.x;
    const y = dx * Math.sin(angle) + dy * Math.cos(angle) + center.y;
    const pad = 5 / state.zoom;
    if (Math.hypot(x - center.x, y - (item.y - 24 / state.zoom)) < 10 / state.zoom) return "rotate";
    if (Math.abs(x - (item.x + item.width + pad)) < 9 / state.zoom && Math.abs(y - (item.y + item.height + pad)) < 9 / state.zoom) return "resize";
    return null;
  }

  function refresh() { draw(); renderLayers(); syncSelection(); }

  function syncSelection() {
    const item = obj();
    const selected = state.selectedIds.length ? doc().objects.filter((shape) => state.selectedIds.includes(shape.id)) : item ? [item] : [];
    $("selectionType").textContent = selected.length > 1 ? `${selected.length} objects` : item ? item.type[0].toUpperCase() + item.type.slice(1) : "Canvas";
    const bounds = selected.length > 1 ? selectionBounds(selected) : item || { x: 0, y: 0, width: doc().width, height: doc().height, rotation: 0 };
    $("propX").value = Math.round(bounds.x);
    $("propY").value = Math.round(bounds.y);
    $("propW").value = Math.round(bounds.width);
    $("propH").value = Math.round(bounds.height);
    $("propRotation").value = Math.round(bounds.rotation || 0);
    $("rotationValue").value = `${Math.round(bounds.rotation || 0)}°`;
    $("objectFillColor").value = item?.fillColor && item.fillColor !== "transparent" ? item.fillColor : state.fillColor;
    $("objectStrokeColor").value = item?.color || state.color;
    $("objectFillSwatch").style.background = $("objectFillColor").value;
    $("objectStrokeSwatch").style.background = $("objectStrokeColor").value;
    $("objectStrokeWidth").value = item?.strokeWidth || state.strokeWidth;
    $("textProperties").classList.toggle("visible", item?.type === "text" && state.selectedIds.length <= 1);
    if (item?.type === "text") {
      $("fontFamily").value = item.fontFamily || "DM Sans, sans-serif";
      $("fontSize").value = item.fontSize || 32;
    }
  }

  function selectionBounds(items) {
    const left = Math.min(...items.map((item) => item.x));
    const top = Math.min(...items.map((item) => item.y));
    const right = Math.max(...items.map((item) => item.x + item.width));
    const bottom = Math.max(...items.map((item) => item.y + item.height));
    return { x: left, y: top, width: right - left, height: bottom - top, rotation: 0 };
  }

  function syncControls() {
    $("documentName").value = doc().name;
    $("backgroundType").value = doc().backgroundType;
    $("backgroundColor").value = isHex(doc().background) ? doc().background : "#ffffff";
    $("backgroundSwatch").style.background = doc().background;
    $("backgroundHex").textContent = (doc().background || "#FFFFFF").toUpperCase();
    $("gridToggle").checked = state.grid;
    $("rulerToggle").checked = state.rulers;
    $("gridButton").style.color = state.grid ? "var(--ink)" : "";
    $("rulerButton").style.color = state.rulers ? "var(--ink)" : "";
    setDirty(Boolean(doc().dirty));
    renderLayers();
    syncSelection();
    draw();
  }

  function isHex(value) { return /^#[0-9a-f]{6}$/i.test(value || ""); }

  function renderTabs() {
    $("tabs").innerHTML = "";
    state.documents.forEach((item) => {
      const button = document.createElement("button");
      button.className = `document-tab${item.id === state.activeId ? " active" : ""}`;
      button.textContent = item.name;
      button.title = "Double-click to rename; right-click to close";
      button.addEventListener("click", () => switchDocument(item.id));
      button.addEventListener("dblclick", () => renameDocument(item));
      button.addEventListener("contextmenu", (event) => { event.preventDefault(); closeDocument(item.id); });
      $("tabs").append(button);
    });
  }

  function switchDocument(id) {
    state.activeId = id; state.selectedId = null; state.selectedIds = [];
    state.history = [...(doc().undoStack || [])];
    state.future = [...(doc().redoStack || [])];
    fitCanvas(); syncControls(); renderTabs();
  }

  function renameDocument(item) {
    const name = prompt("Name this canvas:", item.name);
    if (name?.trim()) {
      item.name = name.trim();
      if (item.id === state.activeId) { $("documentName").value = item.name; saveHistory(); }
      renderTabs();
    }
  }

  function closeDocument(id) {
    if (state.documents.length === 1) { notify("Keep at least one canvas open"); return; }
    const item = state.documents.find((entry) => entry.id === id);
    if (item.dirty && !confirm(`Close "${item.name}"? Its changes have not been exported.`)) return;
    const index = state.documents.findIndex((entry) => entry.id === id);
    state.documents = state.documents.filter((entry) => entry.id !== id);
    if (state.activeId === id) state.activeId = state.documents[Math.max(0, index - 1)].id;
    state.selectedId = null; state.selectedIds = [];
    state.history = [...(doc().undoStack || [])]; state.future = [...(doc().redoStack || [])];
    renderTabs(); syncControls(); fitCanvas();
  }

  function renderLayers() {
    if (!doc()) return;
    const list = $("layerList");
    list.innerHTML = "";
    [...doc().layers].reverse().forEach((layer) => {
      const row = document.createElement("div");
      row.className = `layer-row${layer.id === doc().activeLayer ? " selected" : ""}`;
      const icon = document.createElement("span"); icon.className = "layer-icon"; icon.textContent = "▧";
      const name = document.createElement("input"); name.value = layer.name; name.setAttribute("aria-label", "Layer name");
      name.addEventListener("change", () => { layer.name = name.value.trim() || "Layer"; saveHistory(); });
      const visibility = document.createElement("button"); visibility.textContent = layer.visible ? "◉" : "○"; visibility.title = "Toggle layer visibility";
      visibility.addEventListener("click", () => { layer.visible = !layer.visible; renderLayers(); draw(); saveHistory(); });
      const remove = document.createElement("button"); remove.textContent = "×"; remove.title = "Delete layer";
      remove.addEventListener("click", (event) => {
        event.stopPropagation();
        if (doc().layers.length === 1) { notify("Keep at least one layer"); return; }
        doc().objects = doc().objects.filter((item) => item.layerId !== layer.id);
        doc().layers = doc().layers.filter((item) => item.id !== layer.id);
        if (doc().activeLayer === layer.id) doc().activeLayer = doc().layers[0].id;
        state.selectedId = null; state.selectedIds = [];
        saveHistory(); renderLayers(); notify("Layer and its objects deleted");
      });
      const select = () => { doc().activeLayer = layer.id; state.selectedId = null; renderLayers(); syncSelection(); };
      row.addEventListener("click", select);
      row.append(icon, name, visibility, remove);
      list.append(row);
    });
    $("layerTabCount").textContent = String(doc().layers.length);
  }

  function setTool(tool) {
    state.tool = tool;
    document.querySelectorAll(".tool-button").forEach((button) => button.classList.toggle("active", button.dataset.tool === tool));
    $("shapeMenu").classList.toggle("hidden", tool !== "shapes");
    stage.style.cursor = tool === "select" ? "default" : tool === "pan" ? "grab" : "crosshair";
    if (tool !== "shapes") $("shapeMenu").classList.add("hidden");
    if (tool === "image") $("imageInput").click();
  }

  function normalizeRect(a, b) {
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
  }

  function makeObject(type, start, end = start) {
    const bounds = normalizeRect(start, end);
    return { id: makeId(), type, ...bounds, color: state.color, fillColor: state.fill ? state.fillColor : "transparent",
      fill: state.fill, strokeWidth: state.strokeWidth, rotation: 0, layerId: doc().activeLayer };
  }

  function pointerDown(event) {
    event.preventDefault();
    canvas.focus();
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (state.pointers.size > 1) {
      state.draft = null;
      const points = [...state.pointers.values()];
      const midpoint = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
      state.action = { type: "gesture", initialDistance: pointerDistance(), initialZoom: state.zoom,
        anchor: worldPoint(midpoint.x, midpoint.y) };
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    const point = worldPoint(event.clientX, event.clientY);
    const selected = obj();
    if (state.spaceDown || state.tool === "pan" || event.button === 1) {
      state.action = { type: "pan", x: event.clientX, y: event.clientY, panX: state.panX, panY: state.panY };
    } else if (state.tool === "select") {
      const selectedItems = state.selectedIds.length > 1 ? doc().objects.filter((item) => state.selectedIds.includes(item.id)) : [];
      const groupHit = selectedItems.some((item) => pointNearObject(point, item, 0));
      if (groupHit) {
        state.action = { type: "moveGroup", start: point, originals: selectedItems.map((item) => ({ id: item.id, x: item.x, y: item.y })) };
        refresh();
        return;
      }
      const handle = selected && selectionHandle(point, selected);
      if (handle) {
        state.action = { type: handle, start: point, original: { ...selected } };
      } else {
        const hit = hitTest(point);
        state.selectedId = hit?.id || null;
        state.selectedIds = hit ? [hit.id] : [];
        if (hit) state.action = { type: "move", start: point, original: { ...hit } };
        refresh();
      }
    } else if (state.tool === "eyedropper") {
      const hit = hitTest(point);
      if (hit) setColor(hit.color || hit.fillColor || "#202124");
      else {
        try {
          const pixel = ctx.getImageData(Math.round((event.clientX - canvas.getBoundingClientRect().left) * devicePixelRatio), Math.round((event.clientY - canvas.getBoundingClientRect().top) * devicePixelRatio), 1, 1).data;
          setColor(`#${[...pixel].slice(0, 3).map((value) => value.toString(16).padStart(2, "0")).join("")}`);
        } catch { notify("That canvas color cannot be sampled"); }
      }
    } else if (state.tool === "bucket") {
      doc().background = state.color; doc().backgroundType = "solid"; $("backgroundType").value = "solid"; saveHistory(); syncControls(); notify("Canvas color applied");
    } else if (state.tool === "text") {
      const text = prompt("Enter your text:");
      if (text) {
        const value = { ...makeObject("text", point), text, width: Math.max(60, text.length * 18), height: 44, fontSize: 32, fontFamily: "DM Sans, sans-serif" };
        doc().objects.push(value); state.selectedId = value.id; state.selectedIds = [value.id]; saveHistory(); refresh();
      }
    } else if (state.tool === "eraser") {
      state.action = { type: "erase", start: point };
      state.draft = { ...makeObject("eraserPath", point), points: [point], strokeWidth: Math.max(12, state.strokeWidth * 4), eraserShape: state.eraserShape };
    } else if (["pen", "pencil", "highlighter"].includes(state.tool)) {
      state.action = { type: "draw" };
      const style = state.tool === "highlighter" ? "highlighter" : state.brushStyle;
      state.draft = { ...makeObject("path", point), style, strokeWidth: state.strokeWidth * (style === "highlighter" ? 4 : 1), points: [point] };
    } else {
      const type = state.tool === "custom" ? state.customShape : state.tool === "shapes" ? "hexagon" : state.tool;
      state.action = { type: "shape", start: point };
      state.draft = makeObject(type, point);
      if (type === "star") state.draft.vertices = polygonPoints(0, 0, 10, .44);
    }
    state.pointer = { x: event.clientX, y: event.clientY, point };
  }

  function pointerMove(event) {
    if (state.pointers.has(event.pointerId)) state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (state.action?.type === "gesture" && state.pointers.size > 1) {
      const distance = pointerDistance();
      state.zoom = Math.min(3, Math.max(.08, state.action.initialZoom * distance / state.action.initialDistance));
      const points = [...state.pointers.values()];
      const midpoint = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
      const rect = stage.getBoundingClientRect();
      state.panX = midpoint.x - rect.left - state.action.anchor.x * state.zoom;
      state.panY = midpoint.y - rect.top - state.action.anchor.y * state.zoom;
      updateZoomLabel(); draw(); return;
    }
    if (!state.action || state.action.type === "gesture") return;
    const point = worldPoint(event.clientX, event.clientY);
    if (state.action.type === "pan") {
      state.panX = state.action.panX + event.clientX - state.action.x;
      state.panY = state.action.panY + event.clientY - state.action.y;
    } else if (state.action.type === "draw" || state.action.type === "erase") {
      const pressure = event.pointerType === "pen" && event.pressure ? Math.max(.25, event.pressure) : 1;
      state.draft.points.push(point);
      if (state.draft.type === "path") state.draft.strokeWidth = state.strokeWidth * pressure * (state.draft.style === "highlighter" ? 4 : 1);
      state.draft.x = Math.min(state.draft.x, point.x); state.draft.y = Math.min(state.draft.y, point.y);
    } else if (state.action.type === "shape") {
      const box = normalizeRect(state.action.start, point);
      Object.assign(state.draft, box);
      if (state.draft.type === "star") state.draft.vertices = polygonPoints(box.width, box.height, 10, .44);
    } else if (state.action.type === "move") {
      const target = doc().objects.find((item) => item.id === state.selectedId);
      target.x = state.action.original.x + point.x - state.action.start.x;
      target.y = state.action.original.y + point.y - state.action.start.y;
    } else if (state.action.type === "moveGroup") {
      const dx = point.x - state.action.start.x, dy = point.y - state.action.start.y;
      state.action.originals.forEach((original) => {
        const target = doc().objects.find((item) => item.id === original.id);
        target.x = original.x + dx;
        target.y = original.y + dy;
      });
    } else if (state.action.type === "resize") {
      const target = obj();
      target.width = Math.max(10, state.action.original.width + point.x - state.action.start.x);
      target.height = Math.max(10, state.action.original.height + point.y - state.action.start.y);
    } else if (state.action.type === "rotate") {
      const target = obj();
      const center = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
      target.rotation = Math.round(Math.atan2(point.y - center.y, point.x - center.x) * 180 / Math.PI + 90);
    }
    state.pointer = { x: event.clientX, y: event.clientY, point };
    updatePropertyFields();
    draw();
  }

  function pointerUp(event) {
    state.pointers.delete(event.pointerId);
    if (state.action?.type === "gesture") {
      state.action = null; updateZoomLabel(); return;
    }
    if (!state.action) return;
    if (state.action.type === "draw" || state.action.type === "erase" || state.action.type === "shape") {
      if (state.draft && state.draft.type !== "eraserPath") {
        if (state.draft.width < 1 && state.action.type === "shape") state.draft.width = 1;
        if (state.draft.height < 1 && state.action.type === "shape") state.draft.height = 1;
        doc().objects.push(state.draft);
        state.selectedId = state.draft.id;
        state.selectedIds = [state.draft.id];
      } else if (state.draft?.type === "eraserPath") {
        const points = state.draft.points;
          const radius = state.draft.strokeWidth / 2;
          const updated = [];
          let changed = false;
          for (const item of doc().objects) {
            if (item.type === "path") {
              const segments = splitPathAtEraser(item, points, radius);
              if (segments.length !== 1 || segments[0] !== item) changed = true;
              updated.push(...segments);
            } else if (points.some((point) => pointNearObject(point, item, radius))) changed = true;
            else updated.push(item);
          }
          doc().objects = updated;
          if (changed) notify("Object erased");
      }
      state.draft = null; saveHistory();
    } else if (["move", "moveGroup", "resize", "rotate"].includes(state.action.type)) {
      saveHistory();
    }
    state.action = null;
    refresh();
  }

  function pointerDistance() {
    const values = [...state.pointers.values()];
    return Math.max(1, Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y));
  }

  function pointNearObject(point, item, radius) {
    if (item.type === "path") {
      for (let index = 0; index < item.points.length; index++) {
        if (Math.hypot(point.x - item.points[index].x, point.y - item.points[index].y) <= radius + item.strokeWidth / 2) return true;
        if (index && distanceToSegment(point, item.points[index - 1], item.points[index]) <= radius + item.strokeWidth / 2) return true;
      }
      return false;
    }
    const center = { x: item.x + item.width / 2, y: item.y + item.height / 2 };
    const angle = -(item.rotation || 0) * Math.PI / 180;
    const dx = point.x - center.x, dy = point.y - center.y;
    const x = dx * Math.cos(angle) - dy * Math.sin(angle) + center.x;
    const y = dx * Math.sin(angle) + dy * Math.cos(angle) + center.y;
    if (state.eraserShape === "square") {
      return x >= item.x - radius && x <= item.x + item.width + radius && y >= item.y - radius && y <= item.y + item.height + radius;
    }
    const nearestX = Math.max(item.x, Math.min(item.x + item.width, x));
    const nearestY = Math.max(item.y, Math.min(item.y + item.height, y));
    return Math.hypot(x - nearestX, y - nearestY) <= radius;
  }

  function splitPathAtEraser(item, eraserPoints, radius) {
    const points = item.points;
    const erased = points.map((point) => eraserPoints.some((eraser) => eraserNear(point, eraser, radius)));
    for (let index = 1; index < points.length; index++) {
      if (eraserPoints.some((eraser) => eraserNearSegment(eraser, points[index - 1], points[index], radius))) {
        erased[index - 1] = true;
        erased[index] = true;
      }
    }
    if (!erased.some(Boolean)) return [item];
    const runs = [];
    let run = [];
    points.forEach((point, index) => {
      if (!erased[index]) run.push(point);
      else if (run.length) { runs.push(run); run = []; }
    });
    if (run.length) runs.push(run);
    return runs.map((segment, index) => {
      const copy = { ...item, id: index === 0 ? item.id : makeId(), points: segment };
      copy.x = Math.min(...segment.map((point) => point.x));
      copy.y = Math.min(...segment.map((point) => point.y));
      return copy;
    });
  }

  function eraserNear(point, eraserPoint, radius) {
    const dx = Math.abs(point.x - eraserPoint.x), dy = Math.abs(point.y - eraserPoint.y);
    return state.eraserShape === "square" ? dx <= radius && dy <= radius : Math.hypot(dx, dy) <= radius;
  }

  function eraserNearSegment(point, start, end, radius) {
    if (state.eraserShape === "round") return distanceToSegment(point, start, end) <= radius;
    const steps = Math.max(1, Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / Math.max(2, radius)));
    for (let index = 0; index <= steps; index++) {
      const ratio = index / steps;
      if (eraserNear({ x: start.x + (end.x - start.x) * ratio, y: start.y + (end.y - start.y) * ratio }, point, radius)) return true;
    }
    return false;
  }

  function distanceToSegment(point, start, end) {
    const dx = end.x - start.x, dy = end.y - start.y;
    const length = dx * dx + dy * dy;
    const ratio = length ? Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / length)) : 0;
    return Math.hypot(point.x - (start.x + ratio * dx), point.y - (start.y + ratio * dy));
  }

  function updatePropertyFields() {
    const item = obj();
    if (!item) return;
    $("propX").value = Math.round(item.x); $("propY").value = Math.round(item.y);
    $("propW").value = Math.round(item.width); $("propH").value = Math.round(item.height);
    $("propRotation").value = Math.round(item.rotation || 0); $("rotationValue").value = `${Math.round(item.rotation || 0)}°`;
  }

  function setColor(color) {
    state.color = color;
    $("colorPicker").value = isHex(color) ? color : "#202124";
    $("colorSwatch").style.background = color;
    if (!state.recentColors.includes(color)) state.recentColors.unshift(color);
    state.recentColors = state.recentColors.slice(0, 8);
  }

  function duplicateSelected() {
    const selected = state.selectedIds.length ? doc().objects.filter((item) => state.selectedIds.includes(item.id)) : obj() ? [obj()] : [];
    if (!selected.length) { notify("Select an object to duplicate"); return; }
    const copies = selected.map((item) => {
      const copy = structuredCloneSafe(item);
      copy.id = makeId(); copy.x += 20; copy.y += 20;
      if (copy.type === "image" && item.imageSrc) { copy.image = new Image(); copy.image.src = item.imageSrc; }
      doc().objects.push(copy);
      return copy.id;
    });
    state.selectedIds = copies;
    state.selectedId = copies.length === 1 ? copies[0] : null;
    saveHistory(); refresh(); notify("Object duplicated");
  }

  function structuredCloneSafe(value) {
    const copy = { ...value };
    if (value.points) copy.points = value.points.map((point) => ({ ...point }));
    if (value.vertices) copy.vertices = value.vertices.map((point) => ({ ...point }));
    return copy;
  }

  function deleteSelected() {
    const ids = state.selectedIds.length ? state.selectedIds : state.selectedId ? [state.selectedId] : [];
    if (!ids.length) { notify("Select an object to delete"); return; }
    doc().objects = doc().objects.filter((item) => !ids.includes(item.id));
    state.selectedId = null; state.selectedIds = []; saveHistory(); refresh(); notify("Object deleted");
  }

  function copySelected() {
    const selected = state.selectedIds.length ? doc().objects.filter((item) => state.selectedIds.includes(item.id)) : obj() ? [obj()] : [];
    if (!selected.length) return;
    state.clipboard = selected.map(structuredCloneSafe);
    notify("Copied to clipboard");
  }

  function pasteSelected() {
    if (!state.clipboard) { notify("Nothing to paste"); return; }
    const copies = (Array.isArray(state.clipboard) ? state.clipboard : [state.clipboard]).map((item) => {
      const copy = structuredCloneSafe(item);
      copy.id = makeId(); copy.x += 20; copy.y += 20; copy.layerId = doc().activeLayer;
      if (copy.type === "image" && item.imageSrc) { copy.image = new Image(); copy.image.src = item.imageSrc; }
      doc().objects.push(copy);
      return copy.id;
    });
    state.selectedIds = copies;
    state.selectedId = copies.length === 1 ? copies[0] : null;
    saveHistory(); refresh(); notify("Pasted");
  }

  function setZoom(next, clientX, clientY) {
    const old = state.zoom;
    state.zoom = Math.min(3, Math.max(.08, next));
    if (clientX != null) {
      const rect = stage.getBoundingClientRect();
      const x = clientX - rect.left, y = clientY - rect.top;
      state.panX = x - (x - state.panX) * state.zoom / old;
      state.panY = y - (y - state.panY) * state.zoom / old;
    }
    updateZoomLabel(); draw();
  }

  function setBackgroundType(value) {
    if (value === "image") {
      state.pendingBackgroundType = doc().backgroundType;
      doc().backgroundType = "image";
      $("backgroundImageInput").click();
      return;
    }
    doc().backgroundType = value;
    saveHistory(); draw();
  }

  function addImage(file, asBackground = false) {
    const restoreBackground = () => {
      if (asBackground) {
        doc().backgroundType = state.pendingBackgroundType || "solid";
        syncControls();
      }
    };
    if (!file || !/^image\/(png|jpeg)$/.test(file.type)) { restoreBackground(); alert("Please choose a PNG or JPEG image."); return; }
    const reader = new FileReader();
    reader.onerror = () => { restoreBackground(); alert("The selected image could not be read."); };
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => { restoreBackground(); alert("The selected image could not be loaded."); };
      image.onload = () => {
        if (asBackground) {
          doc().backgroundImage = image; doc().backgroundImageSrc = reader.result; doc().backgroundType = "image";
          saveHistory(); syncControls(); notify("Background image added");
        } else {
          const scale = Math.min(1, 500 / image.width, 500 / image.height);
          const item = { ...makeObject("image", { x: 80, y: 80 }), width: image.width * scale, height: image.height * scale, image, imageSrc: reader.result, fill: false };
          doc().objects.push(item); state.selectedId = item.id; saveHistory(); refresh(); notify("Image imported");
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function exportImage(type) {
    const current = doc();
    const output = document.createElement("canvas");
    output.width = current.width; output.height = current.height;
    const out = output.getContext("2d");
    if (current.backgroundType !== "transparent" || type === "jpeg") {
      out.fillStyle = current.background || "#ffffff";
      out.fillRect(0, 0, output.width, output.height);
    }
    if (current.backgroundType === "grid") {
      out.strokeStyle = "rgba(100,105,110,.12)"; out.lineWidth = 1;
      for (let x = 0; x <= output.width; x += 24) { out.beginPath(); out.moveTo(x, 0); out.lineTo(x, output.height); out.stroke(); }
      for (let y = 0; y <= output.height; y += 24) { out.beginPath(); out.moveTo(0, y); out.lineTo(output.width, y); out.stroke(); }
    } else if (current.backgroundType === "gradient") {
      const gradient = out.createLinearGradient(0, 0, output.width, output.height);
      gradient.addColorStop(0, current.background); gradient.addColorStop(1, mixColor(current.background, "#8d9c91", .28));
      out.fillStyle = gradient; out.fillRect(0, 0, output.width, output.height);
    } else if (current.backgroundType === "image" && current.backgroundImage?.complete) out.drawImage(current.backgroundImage, 0, 0, output.width, output.height);
    for (const item of activeObjects()) renderObject(out, item);
    const mime = type === "jpeg" ? "image/jpeg" : "image/png";
    output.toBlob((blob) => {
      if (!blob) { alert("Export failed. Try a smaller canvas."); return; }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${current.name.replace(/[^\w-]+/g, "-") || "sketchpad"}.${type === "jpeg" ? "jpg" : "png"}`;
      link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      current.dirty = false; setDirty(false); notify(`${type.toUpperCase()} downloaded`);
    }, mime, .94);
  }

  function saveProject() {
    const current = doc();
    const serializable = { version: 1, name: current.name, width: current.width, height: current.height,
      background: current.background, backgroundType: current.backgroundType, backgroundImageSrc: current.backgroundImageSrc || null,
      layers: current.layers, activeLayer: current.activeLayer, objects: current.objects.map((item) => {
        const copy = { ...item }; delete copy.image; return copy;
      }) };
    const blob = new Blob([JSON.stringify(serializable)], { type: "application/json" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob);
    link.download = `${current.name.replace(/[^\w-]+/g, "-") || "sketchpad"}.sketchpad.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    current.dirty = false; setDirty(false); notify("Editable project saved");
  }

  function openProjectFile(file) {
    const reader = new FileReader();
    reader.onerror = () => alert("The project file could not be read.");
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !Array.isArray(data.objects) || !Array.isArray(data.layers) || !data.width || !data.height) throw new Error("Invalid project");
        const item = { ...data, id: makeId(), backgroundImage: null, dirty: false };
        delete item.version;
        if (data.backgroundImageSrc) {
          const image = new Image(); image.onload = () => draw(); image.src = data.backgroundImageSrc; item.backgroundImage = image;
        }
        item.objects.forEach((shape) => {
          if (shape.type === "image" && shape.imageSrc) { shape.image = new Image(); shape.image.src = shape.imageSrc; }
        });
        state.documents.push(item); state.activeId = item.id; state.selectedId = null; state.history = []; state.future = [];
        saveHistory(); item.dirty = false; setDirty(false); renderTabs(); syncControls(); fitCanvas(); notify("Project opened");
      } catch (error) { alert(`Could not open project: ${error.message}`); }
    };
    reader.readAsText(file);
  }

  function pointerUpdateProperty(field, value) {
    const item = obj();
    if (!item) return;
    const number = Number(value);
    if (!Number.isFinite(number)) return;
    item[field] = number;
    if (field === "rotation") $("rotationValue").value = `${Math.round(number)}°`;
    draw();
  }

  function handleKey(event) {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);
    if (event.code === "Space" && !typing) { state.spaceDown = true; stage.style.cursor = "grab"; event.preventDefault(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); event.shiftKey ? redo() : undo(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") { event.preventDefault(); redo(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a" && !typing) {
      event.preventDefault();
      state.selectedIds = doc().objects.map((item) => item.id);
      state.selectedId = null;
      notify(`${state.selectedIds.length} objects selected`);
      refresh(); return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c" && !typing) { event.preventDefault(); copySelected(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v" && !typing) {
      if (state.clipboard) { event.preventDefault(); pasteSelected(); }
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d" && !typing) { event.preventDefault(); duplicateSelected(); return; }
    if ((event.key === "Delete" || event.key === "Backspace") && !typing) { event.preventDefault(); deleteSelected(); return; }
    if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
    const shortcuts = { v: "select", h: "pan", p: "pen", e: "eraser", l: "line", r: "rectangle", o: "circle", t: "text", i: "eyedropper" };
    if (shortcuts[event.key.toLowerCase()]) setTool(shortcuts[event.key.toLowerCase()]);
    if (event.key === "Escape") { state.selectedId = null; refresh(); }
  }

  function wireEvents() {
    window.addEventListener("resize", resizeCanvas);
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("dblclick", (event) => {
      const hit = hitTest(worldPoint(event.clientX, event.clientY));
      if (!hit || hit.type !== "text") return;
      const text = prompt("Edit text:", hit.text);
      if (text == null) return;
      hit.text = text;
      hit.width = Math.max(60, text.length * hit.fontSize * .58);
      hit.height = Math.max(hit.fontSize * 1.3, text.split("\n").length * hit.fontSize * 1.3);
      saveHistory(); refresh();
    });
    canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      setZoom(state.zoom * (event.deltaY < 0 ? 1.1 : .9), event.clientX, event.clientY);
    }, { passive: false });
    document.querySelectorAll(".tool-button").forEach((button) => button.addEventListener("click", () => setTool(button.dataset.tool)));
    $("undoButton").addEventListener("click", undo); $("redoButton").addEventListener("click", redo);
    $("newTabButton").addEventListener("click", () => createDocument(`Untitled ${state.documents.length + 1}`));
    $("documentName").addEventListener("change", (event) => {
      doc().name = event.target.value.trim() || "Untitled design";
      event.target.value = doc().name;
      renderTabs(); saveHistory();
    });
    $("mobilePanelToggle").addEventListener("click", () => {
      const row = document.querySelector(".workspace-row");
      row.classList.toggle("inspector-open");
      $("mobilePanelToggle").textContent = row.classList.contains("inspector-open") ? "›" : "‹";
    });
    $("themeButton").addEventListener("click", () => { document.body.classList.toggle("dark"); $("themeButton").textContent = document.body.classList.contains("dark") ? "☀" : "☾"; });
    $("colorPicker").addEventListener("input", (event) => setColor(event.target.value));
    $("fillColor").addEventListener("input", (event) => { state.fillColor = event.target.value; $("fillSwatch").style.background = event.target.value; });
    $("fillEnabled").addEventListener("change", (event) => { state.fill = event.target.checked; });
    $("strokeWidth").addEventListener("change", (event) => { state.strokeWidth = Math.max(1, Math.min(80, Number(event.target.value) || 4)); event.target.value = state.strokeWidth; });
    $("eraserShape").addEventListener("change", (event) => { state.eraserShape = event.target.value; });
    $("brushStyle").addEventListener("change", (event) => { state.brushStyle = event.target.value; });
    $("backgroundType").addEventListener("change", (event) => setBackgroundType(event.target.value));
    $("backgroundColor").addEventListener("input", (event) => {
      doc().background = event.target.value; $("backgroundSwatch").style.background = event.target.value;
      $("backgroundHex").textContent = event.target.value.toUpperCase(); draw();
    });
    $("backgroundColor").addEventListener("change", saveHistory);
    $("objectFillColor").addEventListener("input", (event) => { state.fillColor = event.target.value; if (obj()) { obj().fillColor = event.target.value; obj().fill = true; draw(); } });
    $("objectFillColor").addEventListener("change", saveHistory);
    $("objectStrokeColor").addEventListener("input", (event) => { state.color = event.target.value; if (obj()) { obj().color = event.target.value; draw(); } });
    $("objectStrokeColor").addEventListener("change", saveHistory);
    $("objectStrokeWidth").addEventListener("change", (event) => {
      if (!obj()) return;
      obj().strokeWidth = Math.max(1, Math.min(80, Number(event.target.value) || 1));
      draw(); saveHistory();
    });
    $("fontFamily").addEventListener("change", (event) => { if (obj()?.type === "text") { obj().fontFamily = event.target.value; draw(); saveHistory(); } });
    $("fontSize").addEventListener("change", (event) => {
      if (obj()?.type !== "text") return;
      obj().fontSize = Math.max(8, Math.min(240, Number(event.target.value) || 32));
      obj().width = Math.max(60, obj().text.length * obj().fontSize * .58);
      obj().height = Math.max(obj().fontSize * 1.3, obj().text.split("\n").length * obj().fontSize * 1.3);
      draw(); saveHistory();
    });
    $("editTextButton").addEventListener("click", () => {
      if (obj()?.type !== "text") return;
      const text = prompt("Edit text:", obj().text);
      if (text == null) return;
      obj().text = text; obj().width = Math.max(60, text.length * obj().fontSize * .58);
      obj().height = Math.max(obj().fontSize * 1.3, text.split("\n").length * obj().fontSize * 1.3);
      saveHistory(); refresh();
    });
    $("propRotation").addEventListener("input", (event) => pointerUpdateProperty("rotation", event.target.value));
    $("propRotation").addEventListener("change", saveHistory);
    [["propX","x"],["propY","y"],["propW","width"],["propH","height"]].forEach(([id, field]) => {
      $(id).addEventListener("change", (event) => { pointerUpdateProperty(field, event.target.value); saveHistory(); });
    });
    $("gridButton").addEventListener("click", toggleGrid); $("gridToggle").addEventListener("change", toggleGrid);
    $("rulerButton").addEventListener("click", toggleRulers); $("rulerToggle").addEventListener("change", toggleRulers);
    $("fitButton").addEventListener("click", fitCanvas);
    $("zoomInButton").addEventListener("click", () => setZoom(state.zoom * 1.15));
    $("zoomOutButton").addEventListener("click", () => setZoom(state.zoom / 1.15));
    $("zoomResetButton").addEventListener("click", () => { state.zoom = 1; state.panX = (stage.clientWidth - doc().width) / 2; state.panY = (stage.clientHeight - doc().height) / 2; updateZoomLabel(); draw(); });
    $("presetButton").addEventListener("click", () => togglePopover("presetMenu", $("presetButton")));
    $("exportButton").addEventListener("click", () => togglePopover("exportMenu", $("exportButton")));
    $("presetMenu").addEventListener("click", (event) => {
      const button = event.target.closest("[data-preset]"); if (!button) return;
      const sizes = { A4:[2480,3508], Square:[1200,1200], Landscape:[1600,900], Portrait:[900,1200] };
      doc().width = sizes[button.dataset.preset][0]; doc().height = sizes[button.dataset.preset][1];
      $("presetMenu").classList.add("hidden"); saveHistory(); fitCanvas(); notify(`${button.dataset.preset} canvas selected`);
    });
    $("exportMenu").addEventListener("click", (event) => {
      const action = event.target.closest("[data-export]")?.dataset.export; if (!action) return;
      $("exportMenu").classList.add("hidden");
      if (action === "png" || action === "jpeg") exportImage(action);
      if (action === "project") saveProject();
      if (action === "open") $("projectInput").click();
    });
    $("importButton").addEventListener("click", () => $("imageInput").click());
    $("imageInput").addEventListener("change", (event) => { if (event.target.files[0]) addImage(event.target.files[0]); event.target.value = ""; });
    $("backgroundImageInput").addEventListener("change", (event) => {
      const file = event.target.files[0];
      if (file) addImage(file, true);
      else { doc().backgroundType = state.pendingBackgroundType || "solid"; syncControls(); }
      event.target.value = "";
    });
    $("projectInput").addEventListener("change", (event) => { if (event.target.files[0]) openProjectFile(event.target.files[0]); event.target.value = ""; });
    $("duplicateButton").addEventListener("click", duplicateSelected); $("deleteButton").addEventListener("click", deleteSelected);
    $("addLayerButton").addEventListener("click", () => {
      const layer = { id: makeId(), name: `Layer ${doc().layers.length + 1}`, visible: true };
      doc().layers.push(layer); doc().activeLayer = layer.id; saveHistory(); renderLayers(); notify("Layer added");
    });
    document.querySelectorAll(".panel-tab").forEach((button) => button.addEventListener("click", () => {
      document.querySelectorAll(".panel-tab").forEach((tab) => tab.classList.toggle("active", tab === button));
      $("designPanel").classList.toggle("hidden", button.dataset.panel !== "design");
      $("layersPanel").classList.toggle("hidden", button.dataset.panel !== "layers");
      if (window.innerWidth <= 680) document.querySelector(".workspace-row").classList.add("inspector-open");
    }));
    document.querySelectorAll(".palette-swatch").forEach((button) => button.addEventListener("click", () => setColor(button.dataset.color)));
    $("recentColorsButton").addEventListener("click", () => {
      const container = $("paletteSwatches"); container.innerHTML = "";
      (state.recentColors.length ? state.recentColors : ["#202124"]).forEach((color) => {
        const button = document.createElement("button"); button.className = "palette-swatch"; button.style.setProperty("--swatch", color);
        button.title = color; button.addEventListener("click", () => setColor(color)); container.append(button);
      });
    });
    $("shapeMenu").addEventListener("click", (event) => {
      const button = event.target.closest("[data-shape]"); if (!button) return;
      state.tool = "custom"; state.customShape = button.dataset.shape; $("shapeMenu").classList.add("hidden");
      document.querySelectorAll(".tool-button").forEach((item) => item.classList.toggle("active", item.dataset.tool === "shapes"));
      notify(`${button.querySelector("span").textContent} selected — drag on canvas`);
    });
    $("topRuler").addEventListener("dblclick", () => { state.panX = stage.clientWidth / 2; state.panY = stage.clientHeight / 2; draw(); });
    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", (event) => { if (event.code === "Space") { state.spaceDown = false; stage.style.cursor = state.tool === "select" ? "default" : "crosshair"; } });
    window.addEventListener("paste", (event) => {
      const imageItem = [...event.clipboardData.items].find((item) => item.type.startsWith("image/"));
      if (imageItem) { const file = imageItem.getAsFile(); if (file) addImage(file); return; }
      if (state.clipboard && !(["INPUT", "TEXTAREA"].includes(document.activeElement.tagName))) { event.preventDefault(); pasteSelected(); }
    });
    window.addEventListener("beforeunload", (event) => {
      if (state.documents.some((item) => item.dirty)) { event.preventDefault(); event.returnValue = ""; }
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#presetButton") && !event.target.closest("#presetMenu")) $("presetMenu").classList.add("hidden");
      if (!event.target.closest("#exportButton") && !event.target.closest("#exportMenu")) $("exportMenu").classList.add("hidden");
      if (window.innerWidth <= 680 && !event.target.closest(".inspector") && !event.target.closest(".panel-tab") &&
        !event.target.closest(".mobile-panel-toggle")) document.querySelector(".workspace-row").classList.remove("inspector-open");
    });
  }

  function togglePopover(id, anchor) {
    const target = $(id);
    const opening = target.classList.contains("hidden");
    $("presetMenu").classList.add("hidden"); $("exportMenu").classList.add("hidden");
    if (opening) {
      const rect = anchor.getBoundingClientRect();
      target.style.top = `${rect.bottom + 5}px`;
      target.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
      target.classList.remove("hidden");
    }
  }
  function toggleGrid() { state.grid = $("gridToggle").checked = !state.grid; $("gridButton").style.color = state.grid ? "var(--ink)" : ""; draw(); }
  function toggleRulers() { state.rulers = $("rulerToggle").checked = !state.rulers; $("rulerButton").style.color = state.rulers ? "var(--ink)" : ""; draw(); }

  function runSelfChecks() {
    const checks = [
      () => { const points = polygonPoints(100, 100, 6, 1); return points.length === 6 && points.every((point) => Number.isFinite(point.x)); },
      () => { const rect = normalizeRect({ x: 10, y: 10 }, { x: -5, y: 20 }); return rect.x === -5 && rect.width === 15 && rect.height === 10; },
      () => { const item = { type: "rectangle", x: 10, y: 20, width: 30, height: 40, rotation: 0 }; return pointNearObject({ x: 15, y: 25 }, item, 0) && !pointNearObject({ x: 80, y: 80 }, item, 0); }
    ];
    const failed = checks.findIndex((check) => !check());
    if (failed >= 0) console.error(`SketchPad self-check ${failed + 1} failed`);
  }

  wireEvents();
  createDocument();
  runSelfChecks();
})();
