(() => {
  const ATLAS_URL = "/assets/asteria-items-v1.png?v=1";
  const atlas = new Image();
  atlas.decoding = "async";
  atlas.src = ATLAS_URL;

  const cells = {
    "moon-herb": [0, 0], "mana-dew": [1, 0], "rune-shard": [2, 0], "boar-tusk": [3, 0], "iron-sword": [4, 0],
    "oak-bow": [0, 1], "apprentice-staff": [1, 1], "wooden-shield": [2, 1], "leather-armor": [3, 1], "copper-ring": [4, 1],
    "moon-helm": [0, 2], "alpha-claw": [1, 2], "small-gold-pouch": [2, 2], "wolf-pelt": [3, 2], "spider-silk": [4, 2],
    "bandit-dagger": [0, 3], "wisp-orb": [1, 3], "golem-core": [2, 3], "royal-gold-cache": [3, 3], gold: [4, 3],
  };
  const classColumns = { "Guardião": 0, Arcanista: 1, Patrulheiro: 2, "Clérigo": 3 };

  function markup(item, className = "item-icon") {
    const cell = cells[item?.id];
    if (!cell) return `<span class="${className}">${escapeHtml(item?.icon || "◌")}</span>`;
    return `<span class="${className} item-atlas-icon" style="--item-x:${cell[0] * 25}%;--item-y:${cell[1] * 33.333333}%" aria-hidden="true"></span>`;
  }

  function draw(context, itemId, x, y, size = 32) {
    const cell = cells[itemId];
    if (!cell || !atlas.complete || !atlas.naturalWidth) return false;
    const sw = atlas.naturalWidth / 5;
    const sh = atlas.naturalHeight / 4;
    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(atlas, cell[0] * sw, cell[1] * sh, sw, sh, x - size / 2, y - size / 2, size, size);
    context.restore();
    return true;
  }

  function paperDoll(player) {
    const column = classColumns[player?.className] ?? 0;
    const equipped = Object.values(player?.equipment || {}).filter(Boolean).slice(0, 4);
    const cls = escapeHtml(player?.className || "Guardião");
    return `<span class="paper-character atlas-avatar" data-class="${cls}" style="--class-x:${column * 33.333333}%" aria-label="${cls}"></span><span class="paper-equipment">${equipped.map((item) => markup(item, "paper-item")).join("")}</span>`;
  }

  const baseEffectOver = drawEffectOver;
  drawEffectOver = function drawItemEffect(effect) {
    if (effect?.type !== "loot" || !effect.itemId) return baseEffectOver(effect);
    const p = toScreen(effect);
    const age = ((state.now || Date.now()) - effect.at) / 2200;
    const alpha = Math.max(0, 1 - age);
    const rise = age * 38;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(12,14,16,.9)";
    ctx.strokeStyle = effect.rarity === "épico" ? "#d692ff" : effect.rarity === "raro" ? "#6cbcff" : effect.rarity === "incomum" ? "#65d990" : "#c9c5b9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(p.x - 22, p.y - 62 - rise, 44, 44, 5);
    ctx.fill();
    ctx.stroke();
    draw(ctx, effect.itemId, p.x, p.y - 40 - rise, 38);
    ctx.font = "900 12px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd36c";
    ctx.fillText(effect.text || "Saque", p.x, p.y - 70 - rise);
    ctx.restore();
  };

  globalThis.ASTERIA_ITEMS = { atlas, url: ATLAS_URL, cells, markup, draw, paperDoll };
})();
