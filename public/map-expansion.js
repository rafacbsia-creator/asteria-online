/* Data-driven terrain shared with authoritative monster spawns. */
(() => {
  const maps = window.ASTERIA_REGIONS;
  const floor = () => Number(me?.floor || 1);
  const theme = () => maps.themes[floor() - 1] || maps.themes[0];
  const areas = () => maps.regions(floor());
  const routes = () => maps.roads(activeSettlement(), areas());
  const previousGround = drawGroundDetails;
  drawGroundDetails = function () {
    ctx.fillStyle = theme().ground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Stable small ground details, independent of camera or animation time.
    const startX = Math.floor(camera.x / 64) * 64;
    const startY = Math.floor(camera.y / 64) * 64;
    for (let x = startX; x < camera.x + canvas.width; x += 64) {
      for (let y = startY; y < camera.y + canvas.height; y += 64) {
        const seed = Math.abs(Math.sin(x * .13 + y * .71 + floor()) * 1000);
        const p = toScreen({ x: x + seed % 43, y: y + seed % 37 });
        ctx.fillStyle = floor() < 3 ? 'rgba(163,187,99,.13)' : 'rgba(190,181,174,.12)';
        ctx.fillRect(p.x, p.y, 3 + seed % 5, 2);
      }
    }
    previousGround();
  };
  drawPaths = function () {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const road of routes()) {
      const points = road.map(toScreen);
      ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 78; ctx.stroke();
      ctx.strokeStyle = theme().road; ctx.lineWidth = 62; ctx.stroke();
      ctx.strokeStyle = 'rgba(226,201,153,.12)'; ctx.lineWidth = 44; ctx.stroke();
    }
    ctx.restore();
  };
  drawRockBorders = function () {
    for (let x = 60; x < world.width; x += 100) {
      drawDecor({ type: 'stone', x, y: 70, size: 1.4 });
      drawDecor({ type: 'stone', x, y: world.height - 60, size: 1.4 });
    }
    for (let y = 170; y < world.height; y += 100) {
      drawDecor({ type: 'stone', x: 60, y, size: 1.4 });
      drawDecor({ type: 'stone', x: world.width - 60, y, size: 1.4 });
    }
  };
  drawLandmarks = function () {
    for (const region of areas()) {
      for (let i = 0; i < 26; i++) {
        const angle = i * 2.39996;
        const radius = 340 + i % 4 * 38;
        drawDecor({ x: region.x + Math.cos(angle) * radius, y: region.y + Math.sin(angle) * radius,
          type: floor() < 3 ? 'tree' : (i % 4 === 0 ? 'crystal' : 'stone'), size: 1 + i % 3 * .15 });
      }
      for (const [i, type] of ['tent', 'crate', 'campfire', 'banner'].entries()) {
        drawDecor({ x: region.x - 95 + i * 65, y: region.y - 100, type, size: 1 });
      }
      const p = toScreen({ x: region.x, y: region.y - 210 });
      ctx.save(); ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#101316'; ctx.lineWidth = 4;
      const label = `${region.name} · Nível recomendado ${region.level}+`;
      ctx.strokeText(label, p.x, p.y); ctx.fillStyle = '#ead7a3'; ctx.fillText(label, p.x, p.y); ctx.restore();
    }
  };
  const originalMinimap = drawMinimap;
  drawMinimap = function () {
    originalMinimap();
    if (!minimapCtx || !world.width) return;
    const sx = minimapCanvas.width / world.width, sy = minimapCanvas.height / world.height;
    minimapCtx.save(); minimapCtx.strokeStyle = '#c3a16c'; minimapCtx.lineWidth = 1;
    for (const road of routes()) {
      minimapCtx.beginPath(); minimapCtx.moveTo(road[0].x * sx, road[0].y * sy);
      road.slice(1).forEach(p => minimapCtx.lineTo(p.x * sx, p.y * sy)); minimapCtx.stroke();
    }
    areas().forEach((r, i) => {
      minimapCtx.fillStyle = '#ffdf85'; minimapCtx.font = 'bold 10px Verdana';
      minimapCtx.fillText(String(i + 1), r.x * sx, r.y * sy);
    });
    minimapCtx.restore();
    minimapCanvas.title = areas().map((r, i) => `${i + 1}. ${r.name} — nível ${r.level}+`).join('\n');
  };
})();
