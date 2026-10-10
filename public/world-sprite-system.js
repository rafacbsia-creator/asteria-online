(() => {
  const monsterAtlas = new Image();
  const npcAtlas = new Image();
  const decorAtlas = new Image();
  const buildingAtlas = new Image();
  monsterAtlas.src = "/assets/asteria-monsters-v1.png?v=1";
  npcAtlas.src = "/assets/asteria-npcs-v1.png?v=1";
  decorAtlas.src = "/assets/asteria-decor-v1.png?v=1";
  buildingAtlas.src = "/assets/asteria-town-buildings-v1.png?v=1";

  const monsterColumns = { boar: 0, wolf: 1, spider: 2, bandit: 3, wisp: 4, golem: 5 };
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
    boar: [72, 66], wolf: [76, 66], spider: [78, 66],
    bandit: [68, 76], wisp: [68, 72], golem: [88, 82],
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

  function fallbackFigure(x, y, color, width = 34, height = 42) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y - height + 9, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - width / 2, y - height + 17, width, height - 17);
  }

  drawMonster = function drawMonsterAtlas(monster) {
    if (!monster || monster.hp <= 0) return;
    const p = toScreen(monster);
    const kind = monster.kind || "boar";
    const direction = cardinalFromAngle(monster.dir);
    const scale = monster.elite ? 1.16 : 1;
    const [baseWidth, baseHeight] = monsterSizes[kind] || monsterSizes.boar;
    const width = baseWidth * scale;
    const height = baseHeight * scale;
    const pulse = 1 + Math.sin((state.now || Date.now()) / 240 + (monster.spawnNumber || 0)) * 0.018;
    const distance = me ? Math.hypot(monster.x - me.x, monster.y - me.y) : Infinity;
    const threatened = distance < 150;

    drawSpriteShadow(p.x, p.y + 2, width * 0.31, Math.max(7, height * 0.09));
    if (monster.elite || threatened) {
      ctx.save();
      ctx.strokeStyle = monster.elite ? "rgba(184,132,255,.9)" : "rgba(255,204,92,.72)";
      ctx.lineWidth = monster.elite ? 3 : 2;
      ctx.setLineDash(monster.elite ? [6, 4] : []);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 1, width * 0.39, height * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    if (kind === "wisp") {
      ctx.shadowColor = monster.elite ? "#bb7dff" : "#40dcff";
      ctx.shadowBlur = 15;
    }
    const drawn = atlasCell(monsterAtlas, 6, 4, monsterColumns[kind] ?? 0, directionRows[direction], p.x, p.y + 3, width * pulse, height * pulse);
    ctx.restore();
    if (!drawn) fallbackFigure(p.x, p.y, monster.elite ? "#9c66bd" : "#7d4338", width * 0.5, height * 0.65);

    const health = Math.max(0, Math.min(1, monster.hp / Math.max(1, monster.maxHp)));
    const barWidth = Math.max(44, width * 0.72);
    ctx.fillStyle = "rgba(10,12,13,.86)";
    ctx.fillRect(Math.round(p.x - barWidth / 2) - 1, Math.round(p.y - height - 12) - 1, barWidth + 2, 7);
    ctx.fillStyle = monster.elite ? "#b983ff" : health > 0.45 ? "#e85858" : "#ffb13b";
    ctx.fillRect(Math.round(p.x - barWidth / 2), Math.round(p.y - height - 12), barWidth * health, 5);
    if (monster.elite || threatened) drawName(p.x, p.y - height - 18, monster.type, monster.elite ? "#e4c9ff" : "#ffd1c4");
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

    drawSpriteShadow(p.x, p.y + 2, width * 0.28, 8);
    if (near) {
      ctx.strokeStyle = "rgba(118,221,255,.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, width * 0.34, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    const drawn = atlasCell(npcAtlas, 4, 4, column, directionRows[direction] ?? 0, p.x, p.y + 4, width, height);
    if (!drawn) fallbackFigure(p.x, p.y, "#69558f", width * 0.5, height * 0.65);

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
    if (isBuilding) atlasCell(buildingAtlas, 4, 1, buildingColumn, 0, p.x, p.y + height * 0.18, width, height);
    else atlasCell(decorAtlas, 5, 2, cell[0], cell[1], p.x, p.y + height * 0.18, width, height);
  };

  globalThis.ASTERIA_WORLD_SPRITES = {
    version: 1,
    monsterAtlas,
    npcAtlas,
    decorAtlas,
    buildingAtlas,
    monsterKinds: Object.keys(monsterColumns),
    npcKinds: Object.keys(npcColumns),
    decorKinds: Object.keys(decorCells),
    buildingKinds: Object.keys(buildingCells),
  };
})();
