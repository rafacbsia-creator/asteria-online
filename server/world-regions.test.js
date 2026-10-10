const test = require('node:test');
const assert = require('node:assert/strict');
const map = require('../public/world-regions');
const cities = [{ x: 1180, y: 840 }, { x: 1720, y: 1050 }, { x: 1040, y: 1260 }, { x: 2060, y: 980 }];
test('12 regiões dentro do mapa, com dificuldade progressiva e spawns longe das cidades', () => {
  const ids = new Set();
  cities.forEach((center, index) => {
    const city = { ...center, width: 780, height: 510 };
    const regions = map.regions(index + 1);
    assert.equal(regions.length, 3);
    regions.forEach((region, i) => {
      assert.ok(!ids.has(region.id)); ids.add(region.id);
      assert.ok(region.x - region.radius > 40 && region.x + region.radius < map.width - 40);
      assert.ok(region.y - region.radius > 40 && region.y + region.radius < map.height - 40);
      const dx = Math.max(Math.abs(region.x - city.x) - city.width / 2 - 170, 0);
      const dy = Math.max(Math.abs(region.y - city.y) - city.height / 2 - 170, 0);
      assert.ok(Math.hypot(dx, dy) > region.radius);
      if (i) assert.ok(region.level > regions[i - 1].level);
    });
    const roads = map.roads(city, regions);
    assert.deepEqual(roads[0][0], { x: city.x, y: city.y + city.height / 2 });
    roads.forEach((road, i) => assert.deepEqual(road.at(-1), regions[i]));
  });
  assert.equal(ids.size, 12);
});
