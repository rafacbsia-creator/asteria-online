const crypto = require("crypto");

const MARKET_FEE_RATE = 0.05;
const MAX_LISTINGS_PER_PLAYER = 8;
const MIN_MARKET_PRICE = 1;
const MAX_MARKET_PRICE = 1_000_000;

function normalizeMarketListing(raw) {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw.id || "").trim();
  const item = typeof raw.item === "string" ? safeParseJson(raw.item) : raw.item;
  if (!id || !item || typeof item !== "object" || !item.id) return null;
  const price = Math.max(MIN_MARKET_PRICE, Math.min(MAX_MARKET_PRICE, Math.floor(Number(raw.price || 0))));
  return {
    id,
    sellerUserId: String(raw.sellerUserId || raw.seller_user_id || ""),
    sellerKey: String(raw.sellerKey || raw.seller_key || ""),
    sellerName: String(raw.sellerName || raw.seller_name || "Viajante"),
    item,
    price,
    createdAt: Number(raw.createdAt || raw.created_at || Date.now()),
  };
}

function safeParseJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function calculateMarketFee(price) {
  const safePrice = Math.max(MIN_MARKET_PRICE, Math.floor(Number(price || 0)));
  if (safePrice <= 1) return 0;
  return Math.max(1, Math.floor(safePrice * MARKET_FEE_RATE));
}

function calculateSellerPayout(price) {
  const safePrice = Math.max(MIN_MARKET_PRICE, Math.floor(Number(price || 0)));
  return Math.max(1, safePrice - calculateMarketFee(safePrice));
}

function createMarketListing({ sellerUserId, sellerKey, sellerName, item, price }) {
  const parsedPrice = Math.floor(Number(price || 0));
  if (!Number.isFinite(parsedPrice) || parsedPrice < MIN_MARKET_PRICE || parsedPrice > MAX_MARKET_PRICE) {
    return { ok: false, error: `Preço deve ficar entre ${MIN_MARKET_PRICE} e ${MAX_MARKET_PRICE} ouro.` };
  }
  if (!item || typeof item !== "object" || !item.id) {
    return { ok: false, error: "Item inválido para anunciar no Market." };
  }
  const clonedItem = {
    ...item,
    uid: item.uid || crypto.randomUUID(),
    qty: Math.max(1, Number(item.qty || 1)),
  };
  return {
    ok: true,
    listing: {
      id: "mkt-" + crypto.randomUUID(),
      sellerUserId: String(sellerUserId || ""),
      sellerKey: String(sellerKey || ""),
      sellerName: String(sellerName || "Viajante").slice(0, 24),
      item: clonedItem,
      price: parsedPrice,
      createdAt: Date.now(),
    },
  };
}

function listActiveListings(marketStore, { query = "", onlyUserId = "" } = {}) {
  const q = String(query || "").trim().toLowerCase();
  return Object.values(marketStore || {})
    .map(normalizeMarketListing)
    .filter(Boolean)
    .filter((entry) => (!onlyUserId || entry.sellerUserId === onlyUserId))
    .filter((entry) => {
      if (!q) return true;
      const name = String(entry.item?.name || "").toLowerCase();
      const seller = String(entry.sellerName || "").toLowerCase();
      const kind = String(entry.item?.kind || "").toLowerCase();
      return name.includes(q) || seller.includes(q) || kind.includes(q);
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

module.exports = {
  MARKET_FEE_RATE,
  MAX_LISTINGS_PER_PLAYER,
  MIN_MARKET_PRICE,
  MAX_MARKET_PRICE,
  normalizeMarketListing,
  calculateMarketFee,
  calculateSellerPayout,
  createMarketListing,
  listActiveListings,
};
