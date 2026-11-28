(function () {
  "use strict";

  const ATLAS_URL = "/assets/asteria-classes-walk-v1.png?v=1";
  const GRID_COLUMNS = 12;
  const WALK_FRAMES = 3;
  const CLASS_COLUMNS = { "Guardião": 0, Arcanista: 3, Patrulheiro: 6, "Clérigo": 9 };
  // O conteúdo visual não começa exatamente nos múltiplos de 128 px. Estes
  // recortes acompanham cada sprite e evitam capturar arma/pé do quadro vizinho.
  const FRAME_LEFTS = [44, 168, 296, 424, 544, 664, 768, 888, 1000, 1136, 1254, 1374];
  const FRAME_WIDTHS = [112, 112, 112, 128, 128, 128, 128, 128, 128, 128, 128, 128];
  // A geração preservou as linhas, mas deixou espaçamentos verticais diferentes.
  // Cortes explícitos mantêm os pés na mesma âncora ao trocar de direção.
  const DIRECTION_SLICES = {
    south: { top: 25, height: 220 },
    west: { top: 260, height: 220 },
    east: { top: 480, height: 220 },
    north: { top: 700, height: 220 },
  };
  const CLASS_ACCENTS = {
    "Guardião": "#4d8dff",
    Arcanista: "#a65cff",
    Patrulheiro: "#45c76f",
    "Clérigo": "#ffd45f",
  };

  const atlas = new Image();
  atlas.decoding = "async";
  atlas.src = ATLAS_URL;
  let preparedAtlas = null;
  const visualPositions = new Map();
  const guardianAtlas = new Image();
  guardianAtlas.src = "/assets/asteria-guardian-walk-v2.png";
  const directions = ["south", "west", "east", "north"];
  let guardianFrames = null;
  let guardianScaleHeight = 1;

  // Measure each transparent cell separately. No frame samples a neighbour.
  guardianAtlas.addEventListener("load", () => {
    const surface = document.createElement("canvas");
    surface.width = guardianAtlas.naturalWidth;
    surface.height = guardianAtlas.naturalHeight;
    const pixelsCtx = surface.getContext("2d", { willReadFrequently: true });
    pixelsCtx.drawImage(guardianAtlas, 0, 0);
    const pixels = pixelsCtx.getImageData(0, 0, surface.width, surface.height).data;
    guardianFrames = directions.map((direction, row) => Array.from({ length: 4 }, (_, column) => {
      const left = Math.floor(column * surface.width / 4);
      const right = Math.floor((column + 1) * surface.width / 4);
      const top = Math.floor(row * surface.height / 4);
      const bottom = Math.floor((row + 1) * surface.height / 4);
      let x0 = right, y0 = bottom, x1 = left, y1 = top;
      for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
        if (pixels[(y * surface.width + x) * 4 + 3] > 80) {
          x0 = Math.min(x0, x); x1 = Math.max(x1, x);
          y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
      // Head, rather than sword/shield width, defines the body's centre.
      let headTotal = 0, headCount = 0;
      for (let y = y0; y < y0 + (y1 - y0) * 0.22; y++) for (let x = x0; x <= x1; x++) {
        if (pixels[(y * surface.width + x) * 4 + 3] > 80) { headTotal += x; headCount++; }
      }
      const frame = { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1,
        pivotX: headCount ? headTotal / headCount : (x0 + x1) / 2, pivotY: y1 + 1 };
      guardianScaleHeight = Math.max(guardianScaleHeight, frame.height);
      return frame;
    }));
    updateClassAvatarCssVars();
  });

  function renderCroppedAvatarDataUrl(sourceImg, sx, sy, sw, sh) {
    if (!sourceImg || sw <= 0 || sh <= 0) return "";
    const temp = document.createElement("canvas");
    temp.width = sw;
    temp.height = sh;
    const tctx = temp.getContext("2d", { willReadFrequently: true });
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, sw, sh);
    const data = tctx.getImageData(0, 0, sw, sh).data;
    let minX = sw, minY = sh, maxX = -1, maxY = -1;
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if (data[(y * sw + x) * 4 + 3] > 32) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return "";
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const size = 72;
    const out = document.createElement("canvas");
    out.width = size;
    out.height = size;
    const octx = out.getContext("2d");
    octx.imageSmoothingEnabled = false;
    const pad = 6;
    const scale = Math.min((size - pad * 2) / bw, (size - pad * 2) / bh);
    const dw = Math.round(bw * scale);
    const dh = Math.round(bh * scale);
    const dx = Math.round((size - dw) / 2);
    const dy = Math.round(size - pad - dh);
    octx.drawImage(temp, minX, minY, bw, bh, dx, dy, dw, dh);
    return out.toDataURL("image/png");
  }

  function updateClassAvatarCssVars() {
    try {
      const root = document.documentElement;
      if (guardianFrames && guardianAtlas.complete && guardianAtlas.naturalWidth) {
        const gf = guardianFrames[0]?.[0];
        if (gf) {
          const url = renderCroppedAvatarDataUrl(guardianAtlas, gf.x, gf.y, gf.width, gf.height);
          if (url) root.style.setProperty("--avatar-guardiao", `url("${url}")`);
        }
      }
      const source = preparedAtlas;
      if (source) {
        const classes = [
          ["Arcanista", "--avatar-arcanista"],
          ["Patrulheiro", "--avatar-patrulheiro"],
          ["Clérigo", "--avatar-clerigo"],
        ];
        for (const [cls, prop] of classes) {
          const { column, slice } = spriteCell(cls, "south", 1);
          const sx = FRAME_LEFTS[column] ?? Math.round((column * source.width) / GRID_COLUMNS);
          const sw = Math.min(FRAME_WIDTHS[column] || 128, source.width - sx);
          const url = renderCroppedAvatarDataUrl(source, sx, slice.top, sw, slice.height);
          if (url) root.style.setProperty(prop, `url("${url}")`);
        }
        if (!guardianFrames) {
          const { column, slice } = spriteCell("Guardião", "south", 1);
          const sx = FRAME_LEFTS[column] ?? 44;
          const sw = FRAME_WIDTHS[column] || 112;
          const url = renderCroppedAvatarDataUrl(source, sx, slice.top, sw, slice.height);
          if (url) root.style.setProperty("--avatar-guardiao", `url("${url}")`);
        }
      }
    } catch (err) {
      console.warn("Falha ao gerar retratos das classes", err);
    }
  }

  function spriteCell(className, direction = "south", frame = 1) {
    return {
      column: (CLASS_COLUMNS[className] ?? 0) + frame,
      slice: DIRECTION_SLICES[direction] || DIRECTION_SLICES.south,
    };
  }

  function prepareTransparency() {
    const surface = document.createElement("canvas");
    surface.width = atlas.naturalWidth;
    surface.height = atlas.naturalHeight;
    const surfaceCtx = surface.getContext("2d", { willReadFrequently: true });
    surfaceCtx.drawImage(atlas, 0, 0);
    const image = surfaceCtx.getImageData(0, 0, surface.width, surface.height);
    const pixels = image.data;
    const total = surface.width * surface.height;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isBackdrop = (index) => {
      const offset = index * 4;
      const r = pixels[offset];
      const g = pixels[offset + 1];
      const b = pixels[offset + 2];
      return Math.min(r, g, b) >= 160 && Math.max(r, g, b) - Math.min(r, g, b) <= 18;
    };
    const enqueue = (index) => {
      if (visited[index] || !isBackdrop(index)) return;
      visited[index] = 1;
      queue[tail++] = index;
    };

    for (let x = 0; x < surface.width; x += 1) {
      enqueue(x);
      enqueue((surface.height - 1) * surface.width + x);
    }
    for (let y = 0; y < surface.height; y += 1) {
      enqueue(y * surface.width);
      enqueue(y * surface.width + surface.width - 1);
    }
    while (head < tail) {
      const index = queue[head++];
      const x = index % surface.width;
      if (x > 0) enqueue(index - 1);
      if (x + 1 < surface.width) enqueue(index + 1);
      if (index >= surface.width) enqueue(index - surface.width);
      if (index + surface.width < total) enqueue(index + surface.width);
    }
    for (let index = 0; index < total; index += 1) {
      if (visited[index]) pixels[index * 4 + 3] = 0;
    }

    // A folha gerada contém alguns resíduos isolados entre os quadros. Depois
    // de remover o fundo, eliminamos somente ilhas minúsculas e desconectadas;
    // corpo, arma e escudo formam componentes muito maiores e são preservados.
    visited.fill(0);
    const minimumComponentPixels = 96;
    for (let seed = 0; seed < total; seed += 1) {
      if (visited[seed] || pixels[seed * 4 + 3] === 0) continue;
      head = 0;
      tail = 0;
      visited[seed] = 1;
      queue[tail++] = seed;
      while (head < tail) {
        const index = queue[head++];
        const x = index % surface.width;
        const y = Math.floor(index / surface.width);
        for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
          for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
            if (!offsetX && !offsetY) continue;
            const nextX = x + offsetX;
            const nextY = y + offsetY;
            if (nextX < 0 || nextX >= surface.width || nextY < 0 || nextY >= surface.height) continue;
            const next = nextY * surface.width + nextX;
            if (visited[next] || pixels[next * 4 + 3] === 0) continue;
            visited[next] = 1;
            queue[tail++] = next;
          }
        }
      }
      if (tail < minimumComponentPixels) {
        for (let item = 0; item < tail; item += 1) pixels[queue[item] * 4 + 3] = 0;
      }
    }
    surfaceCtx.clearRect(0, 0, surface.width, surface.height);
    surfaceCtx.putImageData(image, 0, 0);
    preparedAtlas = surface;
    updateClassAvatarCssVars();
  }

  atlas.addEventListener("load", () => {
    try {
      prepareTransparency();
    } catch (error) {
      console.warn("Falha ao preparar transparência do atlas", error);
    }
  });

  function drawFallback(player, x, y) {
    const accent = CLASS_ACCENTS[player.className] || CLASS_ACCENTS["Guardião"];
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(x, y + 15, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(x - 13, y - 21, 26, 35);
    ctx.fillStyle = "#e8b27f";
    ctx.beginPath();
    ctx.arc(x, y - 28, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  function walkFrame(player) {
    if (!player.moving) return 1;
    return [0, 1, 2, 1][Math.floor((visualPositions.get(player.id)?.travel || 0) / 36) % 4];
  }

  function drawAtlasSprite(player, x, y, height = 80, frameOverride = null) {
    if (player.className === "Guardião" && guardianFrames) {
      const visual = visualPositions.get(player.id);
      const walking = visual ? visual.walking : player.moving;
      const index = frameOverride ?? (walking ? [1, 2, 3, 0][Math.floor((visual?.travel || 0) / 36) % 4] : 0);
      const row = Math.max(0, directions.indexOf(player.direction));
      const frame = guardianFrames[row][index];
      const scale = height / guardianScaleHeight;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(guardianAtlas, frame.x, frame.y, frame.width, frame.height,
        Math.round(x + (frame.x - frame.pivotX) * scale), Math.round(y + 10 - frame.height * scale),
        Math.round(frame.width * scale), Math.round(frame.height * scale));
      ctx.restore();
      return true;
    }
    if (!atlas.complete || !atlas.naturalWidth) {
      drawFallback(player, x, y);
      return false;
    }
    const frame = walkFrame(player);
    const { column, slice } = spriteCell(player.className, player.direction, frame);
    const sourceLeft = FRAME_LEFTS[column] ?? Math.round((column * atlas.naturalWidth) / GRID_COLUMNS);
    const sourceWidth = Math.min(FRAME_WIDTHS[column] || 128, atlas.naturalWidth - sourceLeft);
    const width = Math.round(height / 1.7);
    const source = preparedAtlas || atlas;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      source,
      sourceLeft,
      slice.top,
      sourceWidth,
      slice.height,
      Math.round(x - width / 2),
      Math.round(y + 10 - height),
      width,
      height,
    );
    return true;
  }

  function smoothPosition(player) {
    const now = performance.now();
    let visual = visualPositions.get(player.id);
    if (!visual) {
      visual = { x: player.x, y: player.y, seenAt: now, travel: 0, walking: false, floor: player.floor };
      visualPositions.set(player.id, visual);
      return visual;
    }
    const distance = Math.hypot(player.x - visual.x, player.y - visual.y);
    const previousX = visual.x, previousY = visual.y;
    if (distance > 240 || player.floor !== visual.floor) {
      visual.x = player.x;
      visual.y = player.y;
      visual.travel = 0;
      visual.walking = false;
    } else {
      const dt = Math.min(100, Math.max(0, now - visual.seenAt));
      const smoothing = 1 - Math.exp(-dt / 45);
      visual.x += (player.x - visual.x) * smoothing;
      visual.y += (player.y - visual.y) * smoothing;
      const travelled = Math.hypot(visual.x - previousX, visual.y - previousY);
      visual.walking = !player.dead && travelled > 0.08;
      visual.travel += travelled;
      if (!visual.walking && !player.moving) visual.travel = 0;
    }
    visual.floor = player.floor;
    visual.seenAt = now;
    for (const [id, entry] of visualPositions) if (now - entry.seenAt > 10000) visualPositions.delete(id);
    return visual;
  }

  // Os equipamentos já fazem parte dos sprites. O overlay anterior desenhava
  // botas e itens soltos sobre a cabeça durante a movimentação.
  window.drawEquipmentVisual = function drawEquipmentVisual() {};

  window.drawPlayer = function drawPlayer(player) {
    const visual = smoothPosition(player);
    const origin = toScreen(visual);
    const isMe = player.id === me?.id;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.32)";
    ctx.beginPath();
    ctx.ellipse(origin.x, origin.y + 9, 17, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (player.dead) ctx.globalAlpha = 0.4;
    drawAtlasSprite(player, origin.x, origin.y, 80);
    ctx.restore();
    if (typeof settings === "undefined" || settings.showNames !== false) {
      drawName(origin.x, origin.y - 80, `${player.name} · Nv.${player.level}`, isMe ? "#62ff68" : "#7be585");
    }
  };

  window.ASTERIA_SPRITES = {
    atlas,
    url: ATLAS_URL,
    grid: { columns: GRID_COLUMNS, rows: 4, frames: WALK_FRAMES },
    classColumns: CLASS_COLUMNS,
    directionSlices: DIRECTION_SLICES,
    draw: drawAtlasSprite,
    visualPositions,
    spriteCell,
    guardianAtlas,
    get guardianFrames() { return guardianFrames; },
    smoothPosition,
  };
})();
