(function (root) {
  const themes = [
    { ground: '#163c29', road: '#756044', names: ['Prados da Patrulha', 'Bosque dos Lobos', 'Acampamento Selvagem'], kinds: ['boar', 'wolf'], level: 1 },
    { ground: '#20392c', road: '#686043', names: ['Trilha das Raízes', 'Bosque das Teias', 'Refúgio dos Saqueadores'], kinds: ['wolf', 'spider', 'bandit', 'skeleton'], level: 8 },
    { ground: '#353430', road: '#66605a', names: ['Estrada das Cinzas', 'Ruínas Esquecidas', 'Santuário dos Ecos'], kinds: ['spider', 'bandit', 'wisp', 'cultist'], level: 16 },
    { ground: '#272637', road: '#58526b', names: ['Passagem Sombria', 'Jardim dos Espíritos', 'Câmara dos Guardiões'], kinds: ['bandit', 'wisp', 'golem', 'corrupted_knight'], level: 24 },
    { ground: '#121b2d', road: '#29435c', names: ['Fissura de Ametista', 'Abismo de Quartzo', 'Santuário dos Espectros'], kinds: ['spider', 'crystal_scorpion', 'specter', 'corrupted_knight'], level: 50 },
    { ground: '#281310', road: '#572218', names: ['Trilha do Magma', 'Cratera Vulcânica', 'Trono de Vulcanus'], kinds: ['golem', 'wisp', 'drake', 'demon_lord'], level: 68 },
    { ground: '#1c1528', road: '#412e59', names: ['Fenda de Obsidiana', 'Altar das Sombras', 'Covil do Abismo'], kinds: ['corrupted_knight', 'specter', 'drake', 'demon_lord'], level: 88 },
    { ground: '#26211a', road: '#594b38', names: ['Desfiladeiro Titânico', 'Ruínas dos Colossos', 'Arena Ancestral'], kinds: ['golem', 'corrupted_knight', 'drake', 'demon_lord'], level: 110 },
    { ground: '#10192b', road: '#233b63', names: ['Horizonte do Vazio', 'Labirinto Estelar', 'Núcleo Cósmico'], kinds: ['crystal_scorpion', 'specter', 'drake', 'demon_lord'], level: 135 },
    { ground: '#240f19', road: '#5c1f38', names: ['Escadaria Astral', 'Salão dos Tiranos', 'Trono de Asterion'], kinds: ['specter', 'drake', 'demon_lord'], level: 165 },
  ];
  const regionKindsByFloor = [
    [['boar'], ['wolf'], ['boar', 'wolf', 'skeleton']],
    [['wolf', 'skeleton'], ['spider'], ['bandit', 'skeleton']],
    [['spider', 'bandit'], ['skeleton', 'cultist'], ['wisp', 'cultist']],
    [['bandit', 'cultist'], ['wisp', 'golem'], ['golem', 'corrupted_knight']],
    [['spider', 'crystal_scorpion'], ['crystal_scorpion', 'specter'], ['specter', 'corrupted_knight']],
    [['golem', 'wisp'], ['drake', 'demon_lord'], ['drake', 'demon_lord']],
    [['corrupted_knight', 'specter'], ['specter', 'drake'], ['drake', 'demon_lord']],
    [['golem', 'corrupted_knight'], ['corrupted_knight', 'drake'], ['drake', 'demon_lord']],
    [['crystal_scorpion', 'specter'], ['specter', 'demon_lord'], ['drake', 'demon_lord']],
    [['specter', 'drake'], ['drake', 'demon_lord'], ['demon_lord']],
  ];
  function regions(floor) {
    const theme = themes[floor - 1] || themes[0];
    const floorKinds = regionKindsByFloor[floor - 1] || regionKindsByFloor[0];
    return [{ x: 1050, y: 2250 }, { x: 2700, y: 2450 }, { x: 4000, y: 1300 }].map((p, i) => ({
      ...p, id: `floor-${floor}-region-${i + 1}`, name: theme.names[i], radius: 420,
      level: theme.level + i * 4, scale: 1 + i * 0.2,
      kinds: floorKinds[i] || [theme.kinds[Math.min(i, theme.kinds.length - 1)]],
    }));
  }
  function roads(city, areas) {
    const gate = { x: city.x, y: city.y + city.height / 2 };
    const junction = { x: city.x, y: 1850 };
    return [[gate, junction, { x: areas[0].x, y: 1850 }, areas[0]],
      [junction, { x: areas[1].x, y: 1850 }, areas[1]],
      [{ x: areas[1].x, y: 1850 }, { x: 4000, y: 1850 }, areas[2]]];
  }
  function settlementBuildings(city) {
    if (!city) return [];
    return [
      { id: 'temple', x: city.x - 75, y: city.y - 200, width: 150, height: 75 },
      { id: 'market', x: city.x - 380, y: city.y - 75, width: 150, height: 75 },
      { id: 'forge', x: city.x + 230, y: city.y - 65, width: 150, height: 75 },
      { id: 'wagon', x: city.x - 395, y: city.y + 95, width: 80, height: 45 },
    ];
  }
  const api = { width: 4800, height: 3200, themes, regions, roads, settlementBuildings };
  if (typeof module !== 'undefined') module.exports = api;
  else root.ASTERIA_REGIONS = api;
})(typeof window !== 'undefined' ? window : globalThis);
