const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculateMarketFee,
  calculateSellerPayout,
  createMarketListing,
  listActiveListings,
} = require("./market");

test("market valida preço, cria anúncio e calcula taxa de 5% corretamente", () => {
  const invalidLow = createMarketListing({ sellerUserId: "u1", sellerKey: "k1", sellerName: "Ana", item: { id: "iron-sword", name: "Espada" }, price: 0 });
  assert.equal(invalidLow.ok, false);

  const invalidHigh = createMarketListing({ sellerUserId: "u1", sellerKey: "k1", sellerName: "Ana", item: { id: "iron-sword", name: "Espada" }, price: 2_000_000 });
  assert.equal(invalidHigh.ok, false);

  const created = createMarketListing({
    sellerUserId: "u1",
    sellerKey: "k1",
    sellerName: "Ana",
    item: { id: "iron-sword", name: "Espada de Ferro", kind: "equipamento", refineLevel: 4 },
    price: 200,
  });
  assert.equal(created.ok, true);
  assert.equal(created.listing.price, 200);
  assert.equal(created.listing.item.refineLevel, 4);

  assert.equal(calculateMarketFee(200), 10);
  assert.equal(calculateSellerPayout(200), 190);
  assert.equal(calculateSellerPayout(1), 1);
});

test("market filtra anúncios por busca e vendedor", () => {
  const l1 = createMarketListing({
    sellerUserId: "u1",
    sellerKey: "k1",
    sellerName: "Ana",
    item: { id: "iron-sword", name: "Espada de Ferro", kind: "equipamento" },
    price: 120,
  }).listing;
  const l2 = createMarketListing({
    sellerUserId: "u2",
    sellerKey: "k2",
    sellerName: "Bruno",
    item: { id: "lac-dust", name: "Poeira de Lác", kind: "refinação" },
    price: 500,
  }).listing;
  const store = { [l1.id]: l1, [l2.id]: l2 };

  assert.equal(listActiveListings(store).length, 2);
  assert.equal(listActiveListings(store, { query: "lác" }).length, 1);
  assert.equal(listActiveListings(store, { query: "ana" }).length, 1);
  assert.equal(listActiveListings(store, { onlyUserId: "u2" }).length, 1);
});
