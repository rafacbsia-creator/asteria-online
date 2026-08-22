(function () {
  "use strict";

  const ATLAS_URL = "/assets/asteria-classes-walk-v1.png?v=1";
  const GRID_COLUMNS = 12;
  const WALK_FRAMES = 3;
  const CLASS_COLUMNS = { "Guardião": 0, Arcanista: 3, Patrulheiro: 6, "Clérigo": 9 };
  // O conteúdo visual não começa exatamente nos múltiplos de 128 px. Estes
  // recortes acompanham cada sprite e evitam capturar arma/pé do quadro vizinho.
  const FRAME_LEFTS = [36, 160, 288, 424, 544, 664, 768, 888, 1000, 1136, 1254, 1374];
  const FRAME_WIDTHS = [120, 120, 120, 128, 128, 128, 128, 128, 128, 128, 128, 128];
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
    return [0, 1, 2, 1][Math.floor(performance.now() / 115) % 4];
  }

  function drawAtlasSprite(player, x, y, width = 70) {
    if (!atlas.complete || !atlas.naturalWidth) {
      drawFallback(player, x, y);
      return false;
    }
    const frame = walkFrame(player);
    const { column, slice } = spriteCell(player.className, player.direction, frame);
    const sourceLeft = FRAME_LEFTS[column] ?? Math.round((column * atlas.naturalWidth) / GRID_COLUMNS);
    const sourceWidth = Math.min(FRAME_WIDTHS[column] || 128, atlas.naturalWidth - sourceLeft);
    const height = Math.round(width * 1.7);
    const source = preparedAtlas || atlas;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      source,
      sourceLeft,
      slice.top,
      sourceWidth,
      slice.height,
      Math.round(x - width / 2),
      Math.round(y - height * 0.82),
      width,
      height,
    );
    return true;
  }

  function smoothPosition(player) {
    let visual = visualPositions.get(player.id);
    if (!visual) {
      visual = { x: player.x, y: player.y, seenAt: performance.now() };
      visualPositions.set(player.id, visual);
      return visual;
    }
    const distance = Math.hypot(player.x - visual.x, player.y - visual.y);
    if (distance > 240) {
      visual.x = player.x;
      visual.y = player.y;
    } else {
      const smoothing = player.id === me?.id ? 0.34 : 0.24;
      visual.x += (player.x - visual.x) * smoothing;
      visual.y += (player.y - visual.y) * smoothing;
    }
    visual.seenAt = performance.now();
    return visual;
  }

  // Os equipamentos já fazem parte dos sprites. O overlay anterior desenhava
  // botas e itens soltos sobre a cabeça durante a movimentação.
  window.drawEquipmentVisual = function drawEquipmentVisual() {};

  window.drawPlayer = function drawPlayer(player) {
    const visual = smoothPosition(player);
    const origin = toScreen(visual);
    const isMe = player.id === me?.id;
    drawSpriteShadow(origin.x, origin.y + 13, isMe ? 27 : 25, 8);
    drawAtlasSprite(player, origin.x, origin.y, isMe ? 72 : 68);
    if (typeof settings === "undefined" || settings.showNames !== false) {
      drawName(origin.x, origin.y - 88, `${player.name} · Nv.${player.level}`, isMe ? "#62ff68" : "#7be585");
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
  };
})();
