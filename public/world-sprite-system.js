(() => {
  const monsterAtlas = new Image();
  const monsterAtlasV2 = new Image();
  const npcAtlas = new Image();
  const decorAtlas = new Image();
  const buildingAtlas = new Image();

  monsterAtlas.src = "/assets/asteria-monsters-v1.png?v=1";
  monsterAtlasV2.src = "/assets/asteria-monsters-v2.png?v=1";
  npcAtlas.src = "/assets/asteria-npcs-v1.png?v=1";
  decorAtlas.src = "/assets/asteria-decor-v1.png?v=1";
  buildingAtlas.src = "/assets/asteria-town-buildings-v1.png?v=1";

  const monsterColumnsV1 = { boar: 0, wolf: 1, spider: 2, bandit: 3, wisp: 4, golem: 5 };
  const monsterColumnsV2 = {
    skeleton: 0,
    cultist: 1,
    corrupted_knight: 2,
    crystal_scorpion: 3,
    specter: 4,
    drake: 5,
    demon_lord: 5,
  };

  const npcColumns = {
    "elder-mira": 0, "druid-ena": 0, "archivist-sel": 0, "oracle-nyx": 0,
    "blacksmith-orun": 1, "scout-varen": 1, "captain-brann": 1, "keeper-dor": 1,
    "merchant-lyra": 2, "merchant-nara": 2, "relic-merchant-ursa": 2, "merchant-vesper": 2,
    "warden-tor": 3, "warden-ivar": 3, "warden-korr": 3, "warden-mor": 3,
  };
  const decorCells = {
    tent: [0, 0], crate: [1, 0], barrel: [2, 0], banner: [3, 0], campfire: [4, 0],
    sign: [0, 1], wagon: [1, 1], tree: [2, 1], stone: [3, 1], crystal: [4, 1],
  };
  const buildingCells = { temple: 0, market: 1, forge: 2, gatehouse: 3 };
  const directionRows = { south: 0, west: 1, east: 2, north: 3 };

  const monsterSizes = {
    boar: [68, 62],
    wolf: [72, 62],
    spider: [74, 62],
    bandit: [66, 74],
    wisp: [64, 70],
    golem: [86, 80],
    skeleton: [68, 76],
    cultist: [68, 76],
    corrupted_knight: [82, 84],
    crystal_scorpion: [78, 70],
    specter: [72, 78],
    drake: [92, 86],
    demon_lord: [104, 96],
  };

  const npcSizes = {
    "elder-mira": [74, 84], "blacksmith-orun": [76, 84],
    "merchant-lyra": [70, 82], "warden-tor": [76, 86],
  };
  const decorSizes = {
    tent: [108, 98], crate: [58, 62], barrel: [54, 66], banner: [62, 92], campfire: [68, 68],
    sign: [62, 82], wagon: [108, 84], tree: [82, 92], stone: [70, 58], crystal: [60, 72],
  };
  const buildingSizes = {
    temple: [178, 178], market: [180, 158], forge: [184, 160], gatehouse: [190, 168],
  };

  let preparedV1 = null;
  let preparedV2 = null;
  let preparedDemonLord = null;
  let preparedDecor = null;
  let preparedBuildings = null;

  function buildPreparedSheet(image, cols, rows, removeWhiteBackdrop = false, tintMode = null) {
    if (!image.complete || !image.naturalWidth) return null;
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    const surface = document.createElement("canvas");
    surface.width = width;
    surface.height = height;
    const sctx = surface.getContext("2d", { willReadFrequently: true });
    sctx.drawImage(image, 0, 0);
    const imgData = sctx.getImageData(0, 0, width, height);
    const pixels = imgData.data;
    const total = width * height;

    if (removeWhiteBackdrop) {
      const isNeutralWhite = (idx) => {
        const o = idx * 4;
        const r = pixels[o], g = pixels[o + 1], b = pixels[o + 2], a = pixels[o + 3];
        if (a < 16) return true;
        const min = Math.min(r, g, b);
        const max = Math.max(r, g, b);
        return min >= 232 && (max - min) <= 18;
      };

      const isSoftWhite = (idx) => {
        const o = idx * 4;
        const r = pixels[o], g = pixels[o + 1], b = pixels[o + 2], a = pixels[o + 3];
        if (a < 16) return true;
        const min = Math.min(r, g, b);
        const max = Math.max(r, g, b);
        return min >= 205 && (max - min) <= 22;
      };

      // 1. Flood fill from borders and approximate grid lines
      const visited = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0, tail = 0;
      const enqueue = (idx) => {
        if (idx < 0 || idx >= total || visited[idx] || !isSoftWhite(idx)) return;
        visited[idx] = 1;
        queue[tail++] = idx;
      };

      for (let x = 0; x < width; x++) {
        enqueue(x);
        enqueue((height - 1) * width + x);
      }
      for (let y = 0; y < height; y++) {
        enqueue(y * width);
        enqueue(y * width + width - 1);
      }
      for (let c = 1; c < cols; c++) {
        const gx = Math.round((c * width) / cols);
        for (let y = 0; y < height; y++) enqueue(y * width + gx);
      }
      for (let r = 1; r < rows; r++) {
        const gy = Math.round((r * height) / rows);
        for (let x = 0; x < width; x++) enqueue(gy * width + x);
      }

      while (head < tail) {
        const idx = queue[head++];
        const x = idx % width;
        if (x > 0) enqueue(idx - 1);
        if (x + 1 < width) enqueue(idx + 1);
        if (idx >= width) enqueue(idx - width);
        if (idx + width < total) enqueue(idx + width);
      }

      for (let i = 0; i < total; i++) {
        if (visited[i]) pixels[i * 4 + 3] = 0;
      }

      // 2. Also clear enclosed neutral-white holes (between legs, weapons, shields, wings)
      visited.fill(0);
      for (let seed = 0; seed < total; seed++) {
        if (visited[seed] || pixels[seed * 4 + 3] === 0 || !isNeutralWhite(seed)) continue;
        head = 0;
        tail = 0;
        visited[seed] = 1;
        queue[tail++] = seed;
        while (head < tail) {
          const idx = queue[head++];
          const x = idx % width;
          const nbs = [];
          if (x > 0) nbs.push(idx - 1);
          if (x + 1 < width) nbs.push(idx + 1);
          if (idx >= width) nbs.push(idx - width);
          if (idx + width < total) nbs.push(idx + width);
          for (const nb of nbs) {
            if (!visited[nb] && pixels[nb * 4 + 3] > 0 && isNeutralWhite(nb)) {
              visited[nb] = 1;
              queue[tail++] = nb;
            }
          }
        }
        // Any enclosed neutral white pocket >= 10 pixels is background space
        if (tail >= 10) {
          for (let k = 0; k < tail; k++) pixels[queue[k] * 4 + 3] = 0;
        }
      }

      // 3. Defringe anti-aliased light edges adjacent to transparent pixels
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;
          const o = idx * 4;
          if (pixels[o + 3] === 0) continue;
          const hasTransNb =
            pixels[(idx - 1) * 4 + 3] === 0 ||
            pixels[(idx + 1) * 4 + 3] === 0 ||
            pixels[(idx - width) * 4 + 3] === 0 ||
            pixels[(idx + width) * 4 + 3] === 0;
          if (hasTransNb) {
            const r = pixels[o], g = pixels[o + 1], b = pixels[o + 2];
            const min = Math.min(r, g, b);
            const max = Math.max(r, g, b);
            if (min >= 185 && (max - min) <= 28) {
              pixels[o + 3] = Math.max(0, Math.min(pixels[o + 3], Math.round((235 - min) * 4)));
            }
          }
        }
      }
    }

    // Optional palette tint for boss variants (e.g. Demon Lord from Magma Drake)
    if (tintMode === "demon_lord") {
      for (let i = 0; i < total; i++) {
        const o = i * 4;
        if (pixels[o + 3] < 20) continue;
        const r = pixels[o], g = pixels[o + 1], b = pixels[o + 2];
        // Shift warm orange/red magma into deep crimson-magenta astral hellfire & darker obsidian body
        if (r > 130 && r > g * 1.15) {
          pixels[o] = Math.min(255, Math.round(r * 1.08));
          pixels[o + 1] = Math.round(g * 0.42);
          pixels[o + 2] = Math.min(255, Math.round(b * 1.45 + (r - g) * 0.55));
        } else {
          pixels[o] = Math.round(r * 0.78);
          pixels[o + 1] = Math.round(g * 0.68);
          pixels[o + 2] = Math.min(255, Math.round(b * 1.15 + 12));
        }
      }
    }

    sctx.clearRect(0, 0, width, height);
    sctx.putImageData(imgData, 0, 0);

    // Find optimal column dividers in the empty valleys near c * width / cols
    const splitX = [0];
    for (let c = 1; c < cols; c++) {
      const approx = Math.round((c * width) / cols);
      const searchRadius = Math.round(width * 0.055);
      let bestX = approx;
      let bestCount = Infinity;
      for (let x = Math.max(1, approx - searchRadius); x <= Math.min(width - 2, approx + searchRadius); x++) {
        let count = 0;
        for (let y = 0; y < height; y++) {
          if (pixels[(y * width + x) * 4 + 3] > 40) count++;
        }
        const distPenalty = Math.abs(x - approx) * 0.05;
        if (count + distPenalty < bestCount) {
          bestCount = count + distPenalty;
          bestX = x;
        }
      }
      splitX.push(bestX);
    }
    splitX.push(width);

    // Find optimal row dividers in the empty valleys near r * height / rows
    const splitY = [0];
    for (let r = 1; r < rows; r++) {
      const approx = Math.round((r * height) / rows);
      const searchRadius = Math.round(height * 0.055);
      let bestY = approx;
      let bestCount = Infinity;
      for (let y = Math.max(1, approx - searchRadius); y <= Math.min(height - 2, approx + searchRadius); y++) {
        let count = 0;
        for (let x = 0; x < width; x++) {
          if (pixels[(y * width + x) * 4 + 3] > 40) count++;
        }
        const distPenalty = Math.abs(y - approx) * 0.05;
        if (count + distPenalty < bestCount) {
          bestCount = count + distPenalty;
          bestY = y;
        }
      }
      splitY.push(bestY);
    }
    splitY.push(height);

    // Measure tight pixel bounding box for each (col, row) cell so feet sit directly on ground
    const cells = Array.from({ length: cols }, (_, c) =>
      Array.from({ length: rows }, (__, r) => {
        const left = splitX[c];
        const right = splitX[c + 1];
        const top = splitY[r];
        const bottom = splitY[r + 1];
        let x0 = right, y0 = bottom, x1 = left, y1 = top;
        for (let y = top; y < bottom; y++) {
          for (let x = left; x < right; x++) {
            if (pixels[(y * width + x) * 4 + 3] > 50) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        if (x1 <= x0 || y1 <= y0) {
          return { x: left, y: top, w: right - left, h: bottom - top };
        }
        return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
      })
    );

    return { canvas: surface, cells };
  }

  monsterAtlas.addEventListener("load", () => {
    preparedV1 = buildPreparedSheet(monsterAtlas, 6, 4, false, null);
  });
  if (monsterAtlas.complete && monsterAtlas.naturalWidth) {
    preparedV1 = buildPreparedSheet(monsterAtlas, 6, 4, false, null);
  }

  monsterAtlasV2.addEventListener("load", () => {
    preparedV2 = buildPreparedSheet(monsterAtlasV2, 6, 4, true, null);
    preparedDemonLord = buildPreparedSheet(monsterAtlasV2, 6, 4, true, "demon_lord");
  });
  if (monsterAtlasV2.complete && monsterAtlasV2.naturalWidth) {
    preparedV2 = buildPreparedSheet(monsterAtlasV2, 6, 4, true, null);
    preparedDemonLord = buildPreparedSheet(monsterAtlasV2, 6, 4, true, "demon_lord");
  }

  decorAtlas.addEventListener("load", () => {
    preparedDecor = buildPreparedSheet(decorAtlas, 5, 2, false, null);
  });
  if (decorAtlas.complete && decorAtlas.naturalWidth) {
    preparedDecor = buildPreparedSheet(decorAtlas, 5, 2, false, null);
  }

  buildingAtlas.addEventListener("load", () => {
    preparedBuildings = buildPreparedSheet(buildingAtlas, 4, 1, false, null);
  });
  if (buildingAtlas.complete && buildingAtlas.naturalWidth) {
    preparedBuildings = buildPreparedSheet(buildingAtlas, 4, 1, false, null);
  }

  function cardinalFromAngle(angle = 0) {
    const dx = Math.cos(Number(angle) || 0);
    const dy = Math.sin(Number(angle) || 0);
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "west" : "east";
    return dy < 0 ? "north" : "south";
  }

  function atlasCell(image, columns, rows, column, row, x, y, width, height) {
    if (!image.complete || !image.naturalWidth) return false;
    const sw = image.naturalWidth / columns;
    const sh = image.naturalHeight / rows;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, column * sw, row * sh, sw, sh, Math.round(x - width / 2), Math.round(y - height), width, height);
    return true;
  }

  function drawPreparedCell(sheet, column, row, x, y, targetWidth, targetHeight) {
    if (!sheet || !sheet.canvas || !sheet.cells?.[column]?.[row]) return false;
    const cell = sheet.cells[column][row];
    const aspect = cell.w / Math.max(1, cell.h);
    // Preserve natural sprite proportions while anchoring bottom pixel at y
    const drawH = targetHeight;
    const drawW = Math.min(targetWidth * 1.28, Math.max(targetWidth * 0.78, drawH * aspect));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      sheet.canvas,
      cell.x,
      cell.y,
      cell.w,
      cell.h,
      Math.round(x - drawW / 2),
      Math.round(y - drawH),
      Math.round(drawW),
      Math.round(drawH)
    );
    return true;
  }

  function drawGroundContactShadow(x, y, rx, ry, isFloating = false, auraRgb = null) {
    ctx.save();
    if (auraRgb) {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, rx * 1.4);
      glow.addColorStop(0, `rgba(${auraRgb}, 0.28)`);
      glow.addColorStop(1, `rgba(${auraRgb}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 1.4, ry * 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isFloating ? "rgba(0, 0, 0, 0.26)" : "rgba(0, 0, 0, 0.38)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!isFloating) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const baseDrawMonster = typeof drawMonster === "function" ? drawMonster : null;

  drawMonster = function drawMonsterAtlas(monster) {
    if (!monster || monster.hp <= 0) return;
    const anim = typeof getMonsterAnim === "function" ? getMonsterAnim(monster) : monster;
    const p = toScreen({ x: anim.rx ?? monster.x, y: anim.ry ?? monster.y });
    const kind = monster.kind || "boar";
    const direction = cardinalFromAngle(monster.dir);
    const row = directionRows[direction] ?? 0;
    const scale = monster.elite ? 1.16 : 1;
    const [baseWidth, baseHeight] = monsterSizes[kind] || monsterSizes.boar;
    const width = baseWidth * scale;
    const height = baseHeight * scale;
    const now = state.now || Date.now();
    const pulse = 1 + Math.sin(now / 240 + (monster.spawnNumber || 0)) * 0.015;
    const distance = me ? Math.hypot(monster.x - me.x, monster.y - me.y) : Infinity;
    const threatened = distance < 160;
    const isTarget = typeof combatTargetId !== "undefined" && monster.id === combatTargetId;
    const isFloating = kind === "wisp" || kind === "specter";
    const floatBob = isFloating ? Math.sin(now / 220 + (monster.spawnNumber || 0)) * 4 : 0;
    const floatOffset = isFloating ? -10 + floatBob : 0;
    const stepBob = !isFloating && anim?.isMoving ? -Math.abs(Math.sin(anim.walkCycle || 0)) * 2.5 : 0;

    // 1. Contact shadow directly on the ground at (p.x, p.y)
    const auraColor = kind === "wisp"
      ? (monster.elite ? "187, 125, 255" : "64, 220, 255")
      : (kind === "specter" ? "80, 220, 230" : (kind === "demon_lord" ? "255, 40, 110" : null));
    drawGroundContactShadow(p.x, p.y, width * 0.33, Math.max(6, height * 0.095), isFloating, auraColor);

    // 2. Ground rings (elite rune circle, target reticle, threat circle) flat at (p.x, p.y)
    if (monster.elite || threatened || isTarget) {
      ctx.save();
      if (monster.elite) {
        ctx.strokeStyle = "rgba(184, 132, 255, 0.88)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, width * 0.42, height * 0.15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (isTarget) {
        ctx.strokeStyle = "#ff3b3b";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, width * 0.38, height * 0.13, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (threatened && !monster.elite) {
        ctx.strokeStyle = "rgba(255, 204, 92, 0.72)";
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, width * 0.36, height * 0.13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Draw Pixel-Art Sprite from V1 or V2 Atlas with feet anchored on ground p.y
    let drawn = false;
    ctx.save();
    if (kind === "wisp" || kind === "specter") {
      ctx.shadowColor = monster.elite ? "#bb7dff" : "#40dcff";
      ctx.shadowBlur = 12;
    } else if (kind === "demon_lord") {
      ctx.shadowColor = "#ff1744";
      ctx.shadowBlur = 10;
    }

    if (Object.prototype.hasOwnProperty.call(monsterColumnsV1, kind)) {
      const col = monsterColumnsV1[kind];
      if (!preparedV1 && monsterAtlas.complete && monsterAtlas.naturalWidth) {
        preparedV1 = buildPreparedSheet(monsterAtlas, 6, 4, false, null);
      }
      drawn = drawPreparedCell(preparedV1, col, row, p.x, p.y + floatOffset + stepBob, width * pulse, height * pulse);
      if (!drawn) {
        drawn = atlasCell(monsterAtlas, 6, 4, col, row, p.x, p.y + floatOffset + stepBob, width * pulse, height * pulse);
      }
    } else if (Object.prototype.hasOwnProperty.call(monsterColumnsV2, kind)) {
      const col = monsterColumnsV2[kind];
      if (!preparedV2 && monsterAtlasV2.complete && monsterAtlasV2.naturalWidth) {
        preparedV2 = buildPreparedSheet(monsterAtlasV2, 6, 4, true, null);
        preparedDemonLord = buildPreparedSheet(monsterAtlasV2, 6, 4, true, "demon_lord");
      }
      const targetSheet = kind === "demon_lord" ? (preparedDemonLord || preparedV2) : preparedV2;
      drawn = drawPreparedCell(targetSheet, col, row, p.x, p.y + floatOffset + stepBob, width * pulse, height * pulse);
    }
    ctx.restore();

    if (!drawn && baseDrawMonster) {
      baseDrawMonster(monster);
      return;
    }

    // 4. Health bar & Name above head
    const health = Math.max(0, Math.min(1, monster.hp / Math.max(1, monster.maxHp)));
    const barWidth = Math.max(46, width * 0.72);
    const barY = Math.round(p.y - height - 10 + floatOffset);
    ctx.fillStyle = "rgba(10, 12, 13, 0.88)";
    ctx.fillRect(Math.round(p.x - barWidth / 2) - 1, barY - 1, barWidth + 2, 7);
    ctx.fillStyle = monster.elite ? "#b983ff" : health > 0.45 ? "#e85858" : "#ffb13b";
    ctx.fillRect(Math.round(p.x - barWidth / 2), barY, barWidth * health, 5);
    if (monster.elite || threatened || isTarget) {
      drawName(p.x, barY - 6, monster.type, isTarget ? "#ff5252" : (monster.elite ? "#e4c9ff" : "#ffd1c4"));
    }
  };

  drawNpc = function drawNpcAtlas(npc) {
    if (!npc) return;
    if (npc.floor && Number(npc.floor) !== Number(me?.floor || 1)) return;
    const p = toScreen(npc);
    const column = npcColumns[npc.id] ?? 0;
    const roleColumn = npcColumns[npc.id] ?? 0;
    const roleSizes = [[74, 84], [76, 84], [70, 82], [76, 86]];
    const [width, height] = npcSizes[npc.id] || roleSizes[roleColumn] || [72, 84];
    const distance = me ? Math.hypot(npc.x - me.x, npc.y - me.y) : Infinity;
    const near = distance < 92;
    const direction = near && me ? cardinalFromAngle(Math.atan2(me.y - npc.y, me.x - npc.x)) : (npc.direction || "south");

    drawGroundContactShadow(p.x, p.y, width * 0.28, 8, false);
    if (near) {
      ctx.strokeStyle = "rgba(118,221,255,.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, width * 0.34, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    const drawn = atlasCell(npcAtlas, 4, 4, column, directionRows[direction] ?? 0, p.x, p.y, width, height);
    if (!drawn) {
      ctx.fillStyle = "#69558f";
      ctx.fillRect(p.x - width * 0.25, p.y - height * 0.65, width * 0.5, height * 0.65);
    }

    ctx.fillStyle = near ? "#ffd45e" : "#76ddff";
    ctx.strokeStyle = "#171b1d";
    ctx.lineWidth = 3;
    ctx.font = "bold 18px Georgia, serif";
    ctx.textAlign = "center";
    ctx.strokeText(near ? "!" : "•", p.x, p.y - height - 19);
    ctx.fillText(near ? "!" : "•", p.x, p.y - height - 19);
    drawName(p.x, p.y - height - 4, `${npc.name} · ${npc.role}`, near ? "#fff0ad" : "#d9f6ff");
    if (near) speech(p.x, p.y + 32, npc.text);
  };

  const baseDrawDecor = drawDecor;
  drawDecor = function drawDecorAtlas(item) {
    const cell = decorCells[item?.type];
    const buildingColumn = buildingCells[item?.type];
    const isBuilding = buildingColumn !== undefined;
    if (!isBuilding && (!cell || !decorAtlas.complete || !decorAtlas.naturalWidth)) return baseDrawDecor(item);
    if (isBuilding && (!buildingAtlas.complete || !buildingAtlas.naturalWidth)) return;
    if (!item.city && ["tree", "stone", "crystal"].includes(item.type) && world?.safeArea) {
      const area = activeSettlement() || world.safeArea;
      const insideTown = area.width
        ? Math.abs(item.x - area.x) <= area.width / 2 + 85 && Math.abs(item.y - area.y) <= area.height / 2 + 85
        : Math.hypot(item.x - area.x, item.y - area.y) < Number(area.radius || 190) + 105;
      if (insideTown) return;
    }
    const p = toScreen(item);
    const bounds = canvas.getBoundingClientRect();
    if (p.x < -140 || p.y < -140 || p.x > bounds.width + 140 || p.y > bounds.height + 140) return;
    const scale = Number(item.size || 1);
    const [baseWidth, baseHeight] = (isBuilding ? buildingSizes[item.type] : decorSizes[item.type]) || [70, 70];
    const width = baseWidth * scale;
    const height = baseHeight * scale;
    if (item.type === "campfire" || item.type === "crystal") {
      const glowColor = item.type === "campfire" ? "255,112,35" : "65,220,255";
      const glow = ctx.createRadialGradient(p.x, p.y - height * 0.26, 2, p.x, p.y - height * 0.26, width * 0.65);
      glow.addColorStop(0, `rgba(${glowColor},.24)`);
      glow.addColorStop(1, `rgba(${glowColor},0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y - height * 0.26, width * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isBuilding) {
      drawGroundContactShadow(p.x, p.y + height * 0.14, width * 0.44, Math.max(12, height * 0.11), false);
      if (!preparedBuildings && buildingAtlas.complete && buildingAtlas.naturalWidth) {
        preparedBuildings = buildPreparedSheet(buildingAtlas, 4, 1, false, null);
      }
      if (!drawPreparedCell(preparedBuildings, buildingColumn, 0, p.x, p.y + height * 0.18, width, height)) {
        atlasCell(buildingAtlas, 4, 1, buildingColumn, 0, p.x, p.y + height * 0.18, width, height);
      }
    } else {
      drawGroundContactShadow(p.x, p.y + height * 0.13, width * 0.34, Math.max(7, height * 0.09), false);
      if (!preparedDecor && decorAtlas.complete && decorAtlas.naturalWidth) {
        preparedDecor = buildPreparedSheet(decorAtlas, 5, 2, false, null);
      }
      if (!drawPreparedCell(preparedDecor, cell[0], cell[1], p.x, p.y + height * 0.18, width, height)) {
        atlasCell(decorAtlas, 5, 2, cell[0], cell[1], p.x, p.y + height * 0.18, width, height);
      }
    }
  };

  globalThis.ASTERIA_WORLD_SPRITES = {
    version: 3,
    monsterAtlas,
    monsterAtlasV2,
    npcAtlas,
    decorAtlas,
    buildingAtlas,
    monsterKinds: Object.keys(monsterSizes),
    npcKinds: Object.keys(npcColumns),
    decorKinds: Object.keys(decorCells),
    buildingKinds: Object.keys(buildingCells),
  };
})();
