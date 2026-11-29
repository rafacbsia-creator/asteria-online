/* Data-driven terrain, biome ground distribution and roads shared with authoritative monster spawns. */
(() => {
  const maps = window.ASTERIA_REGIONS;
  const floor = () => Number(me?.floor || 1);
  const theme = () => maps.themes[floor() - 1] || maps.themes[0];
  const areas = () => maps.regions(floor());
  const routes = () => maps.roads(activeSettlement() || { x: 1180, y: 840, width: 780, height: 510 }, areas());

  const BIOME_PALETTES = [
    // Andar 1 · Planícies / Mata Lunar
    { base: "#1d462f", patches: ["#245338", "#183c28", "#2a5d3d", "#224a31"], tuft: "rgba(135, 194, 108, 0.24)", flower: "rgba(245, 224, 146, 0.34)", roadEdge: "rgba(62, 48, 30, 0.42)", roadMid: "#826b4b", roadInner: "rgba(210, 186, 138, 0.22)" },
    // Andar 2 · Bosque Raiz-Funda
    { base: "#1e3b2c", patches: ["#254836", "#173124", "#2c503a", "#1f3e2e"], tuft: "rgba(116, 174, 114, 0.22)", flower: "rgba(176, 226, 152, 0.24)", roadEdge: "rgba(52, 44, 30, 0.44)", roadMid: "#706246", roadInner: "rgba(196, 178, 132, 0.18)" },
    // Andar 3 · Bastião de Cinza / Ruínas
    { base: "#34332f", patches: ["#3e3c37", "#2b2a27", "#45423c", "#31302d"], tuft: "rgba(182, 176, 162, 0.18)", flower: "rgba(220, 198, 152, 0.18)", roadEdge: "rgba(38, 36, 33, 0.48)", roadMid: "#69625a", roadInner: "rgba(204, 195, 182, 0.16)" },
    // Andar 4 · Cripta Ancestral
    { base: "#262536", patches: ["#2f2d42", "#1e1d2c", "#34314a", "#242334"], tuft: "rgba(148, 142, 198, 0.18)", flower: "rgba(162, 196, 255, 0.2)", roadEdge: "rgba(28, 26, 44, 0.52)", roadMid: "#56506b", roadInner: "rgba(178, 170, 218, 0.15)" },
    // Andar 5 · Cavernas de Cristal
    { base: "#132033", patches: ["#182a42", "#0f1928", "#1d324d", "#15243a"], tuft: "rgba(96, 198, 245, 0.2)", flower: "rgba(164, 128, 255, 0.26)", roadEdge: "rgba(18, 34, 52, 0.55)", roadMid: "#2c4966", roadInner: "rgba(128, 210, 255, 0.18)" },
    // Andar 6 · Forja do Dragão / Magma
    { base: "#2a1612", patches: ["#361c17", "#21100d", "#3f211a", "#2d1813"], tuft: "rgba(232, 114, 62, 0.2)", flower: "rgba(255, 172, 74, 0.28)", roadEdge: "rgba(32, 12, 8, 0.55)", roadMid: "#5b281c", roadInner: "rgba(242, 134, 72, 0.18)" },
  ];

  function hash2D(ix, iy, salt = 0) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(salt, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq <= 0.0001) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  function isNearRoad(x, y, margin = 64) {
    for (const road of routes()) {
      for (let i = 0; i < road.length - 1; i += 1) {
        if (distToSegment(x, y, road[i].x, road[i].y, road[i + 1].x, road[i + 1].y) <= margin) {
          return true;
        }
      }
    }
    return false;
  }
  window.ASTERIA_IS_NEAR_ROAD = isNearRoad;

  function viewportSize() {
    const rect = canvas.getBoundingClientRect();
    return {
      width: Math.max(1, rect.width || window.innerWidth),
      height: Math.max(1, rect.height || window.innerHeight),
    };
  }

  const previousGround = drawGroundDetails;
  drawGroundDetails = function () {
    const f = floor();
    const pal = BIOME_PALETTES[f - 1] || BIOME_PALETTES[0];
    const { width, height } = viewportSize();

    // Base sólida cobrindo 100% do viewport em coordenadas CSS (evita qualquer faixa preta em zoom/DPR != 1)
    ctx.fillStyle = pal.base;
    ctx.fillRect(0, 0, width, height);

    // 1. Camada orgânica de manchas de bioma (blocos de 128px com sobreposição suave)
    const patchStep = 128;
    const startPX = Math.floor((camera.x - patchStep) / patchStep) * patchStep;
    const startPY = Math.floor((camera.y - patchStep) / patchStep) * patchStep;
    const endPX = camera.x + width + patchStep;
    const endPY = camera.y + height + patchStep;

    for (let wx = startPX; wx <= endPX; wx += patchStep) {
      const ix = Math.floor(wx / patchStep);
      for (let wy = startPY; wy <= endPY; wy += patchStep) {
        const iy = Math.floor(wy / patchStep);
        const h1 = hash2D(ix, iy, f * 17 + 3);
        const h2 = hash2D(ix, iy, f * 31 + 7);
        const h3 = hash2D(ix, iy, f * 53 + 11);
        const cx = wx + h1 * patchStep;
        const cy = wy + h2 * patchStep;
        const p = toScreen({ x: cx, y: cy });
        const rx = 56 + h3 * 54;
        const ry = 38 + h1 * 38;
        ctx.fillStyle = pal.patches[Math.floor(h3 * pal.patches.length) % pal.patches.length];
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, rx, ry, (h2 - 0.5) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Micro-detalhes orgânicos do chão (tufos de grama, pedrinhas, flores/cristais) em malha de 72px com jitter
    const detailStep = 72;
    const startDX = Math.floor((camera.x - detailStep) / detailStep) * detailStep;
    const startDY = Math.floor((camera.y - detailStep) / detailStep) * detailStep;
    const endDX = camera.x + width + detailStep;
    const endDY = camera.y + height + detailStep;

    for (let wx = startDX; wx <= endDX; wx += detailStep) {
      const ix = Math.floor(wx / detailStep);
      for (let wy = startDY; wy <= endDY; wy += detailStep) {
        const iy = Math.floor(wy / detailStep);
        const h1 = hash2D(ix, iy, f * 101 + 5);
        const h2 = hash2D(ix, iy, f * 137 + 9);
        const h3 = hash2D(ix, iy, f * 193 + 13);
        const p = toScreen({ x: wx + 8 + h1 * (detailStep - 16), y: wy + 8 + h2 * (detailStep - 16) });

        // Tufo de relva / textura do piso
        ctx.fillStyle = pal.tuft;
        ctx.fillRect(p.x, p.y, 4 + Math.floor(h3 * 4), 2);
        ctx.fillRect(p.x + 2, p.y - 2, 2, 3);
        if (h3 > 0.62) {
          ctx.fillRect(p.x + 5, p.y + 1, 3, 2);
        }

        // Florzinha / brilho mineral esparso
        if (h1 > 0.82) {
          ctx.fillStyle = pal.flower;
          ctx.fillRect(p.x + 3, p.y - 3, 2, 2);
        }
      }
    }

    // 3. Clareiras suaves nas regiões de caça
    for (const region of areas()) {
      const p = toScreen(region);
      if (p.x < -region.radius || p.y < -region.radius || p.x > width + region.radius || p.y > height + region.radius) continue;
      const clearing = ctx.createRadialGradient(p.x, p.y, 20, p.x, p.y, region.radius * 0.72);
      clearing.addColorStop(0, f <= 2 ? "rgba(116, 98, 62, 0.14)" : "rgba(255, 220, 170, 0.06)");
      clearing.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = clearing;
      ctx.beginPath();
      ctx.arc(p.x, p.y, region.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    previousGround();
  };

  drawPaths = function () {
    const pal = BIOME_PALETTES[floor() - 1] || BIOME_PALETTES[0];
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const road of routes()) {
      const points = road.map(toScreen);
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      // Borda natural de terra batida (sem faixa preta dura)
      ctx.strokeStyle = pal.roadEdge;
      ctx.lineWidth = 72;
      ctx.stroke();
      ctx.strokeStyle = pal.roadMid;
      ctx.lineWidth = 56;
      ctx.stroke();
      ctx.strokeStyle = pal.roadInner;
      ctx.lineWidth = 34;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawRockBorders = function () {
    const maxW = Number(world.width || 4800);
    const maxH = Number(world.height || 3200);
    for (let x = 60; x < maxW; x += 110) {
      drawDecor({ type: "stone", x, y: 58, size: 1.35 });
      drawDecor({ type: "stone", x, y: maxH - 52, size: 1.35 });
    }
    for (let y = 160; y < maxH - 100; y += 110) {
      drawDecor({ type: "stone", x: 56, y, size: 1.35 });
      drawDecor({ type: "stone", x: maxW - 56, y, size: 1.35 });
    }
  };

  drawLandmarks = function () {
    const f = floor();
    for (const region of areas()) {
      for (let i = 0; i < 24; i += 1) {
        const angle = i * 2.39996;
        const radius = 355 + (i % 4) * 34;
        const rx = region.x + Math.cos(angle) * radius;
        const ry = region.y + Math.sin(angle) * radius;
        if (isNearRoad(rx, ry, 58)) continue;
        drawDecor({
          x: rx,
          y: ry,
          type: f < 3 ? "tree" : (i % 4 === 0 ? "crystal" : "stone"),
          size: 0.95 + (i % 3) * 0.14,
        });
      }
      for (const [i, type] of ["tent", "crate", "campfire", "banner"].entries()) {
        drawDecor({ x: region.x - 95 + i * 65, y: region.y - 105, type, size: 0.96 });
      }
    }
  };

  window.drawLandmarkLabels = function () {
    const { width, height } = viewportSize();
    for (const region of areas()) {
      const p = toScreen({ x: region.x, y: region.y - 210 });
      if (p.x < -220 || p.y < -40 || p.x > width + 220 || p.y > height + 40) continue;
      ctx.save();
      ctx.font = "bold 12px Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(12, 16, 18, 0.88)";
      ctx.lineWidth = 4;
      const label = `${region.name} · Nível recomendado ${region.level}+`;
      ctx.strokeText(label, p.x, p.y);
      ctx.fillStyle = "#f2dfa8";
      ctx.fillText(label, p.x, p.y);
      ctx.restore();
    }
  };

  const originalMinimap = drawMinimap;
  drawMinimap = function () {
    originalMinimap();
    if (!minimapCtx || !world.width) return;
    const sx = minimapCanvas.width / world.width;
    const sy = minimapCanvas.height / world.height;
    minimapCtx.save();
    minimapCtx.strokeStyle = "#c3a16c";
    minimapCtx.lineWidth = 1;
    for (const road of routes()) {
      minimapCtx.beginPath();
      minimapCtx.moveTo(road[0].x * sx, road[0].y * sy);
      road.slice(1).forEach((p) => minimapCtx.lineTo(p.x * sx, p.y * sy));
      minimapCtx.stroke();
    }
    areas().forEach((r, i) => {
      minimapCtx.fillStyle = "#ffdf85";
      minimapCtx.font = "bold 10px Verdana";
      minimapCtx.fillText(String(i + 1), r.x * sx, r.y * sy);
    });
    minimapCtx.restore();
    minimapCanvas.title = areas().map((r, i) => `${i + 1}. ${r.name} — nível ${r.level}+`).join("\n");
  };
})();
