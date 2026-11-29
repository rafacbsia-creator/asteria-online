const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createParty,
  inviteToParty,
  acceptPartyInvite,
  leaveParty,
  kickFromParty,
  computePartyXpShares,
  findPlayerParty,
} = require("./party");

test("party permite criar, convidar, aceitar, expulsar e transferir liderança", () => {
  const parties = new Map();
  const c = createParty(parties, "p1");
  assert.equal(c.ok, true);

  const inv = inviteToParty(parties, "p1", "p2");
  assert.equal(inv.ok, true);

  const acc = acceptPartyInvite(parties, "p2");
  assert.equal(acc.ok, true);
  assert.deepEqual(acc.party.memberIds, ["p1", "p2"]);

  // Líder sai → p2 vira líder
  const left = leaveParty(parties, "p1");
  assert.equal(left.ok, true);
  assert.equal(left.disbanded, false);
  assert.equal(findPlayerParty(parties, "p2").leaderId, "p2");

  // p2 convida p3 e expulsa p3
  assert.equal(inviteToParty(parties, "p2", "p3").ok, true);
  assert.equal(acceptPartyInvite(parties, "p3").ok, true);
  assert.equal(kickFromParty(parties, "p2", "p3").ok, true);
  assert.deepEqual(findPlayerParty(parties, "p2").memberIds, ["p2"]);

  // Último membro sai → grupo dissolvido
  const end = leaveParty(parties, "p2");
  assert.equal(end.disbanded, true);
  assert.equal(parties.size, 0);
});

test("party compartilha XP com bônus de +15% por aliado próximo no mesmo andar", () => {
  const killer = { id: "p1", floor: 1, x: 500, y: 500, dead: false };
  const nearAlly = { id: "p2", floor: 1, x: 700, y: 500, dead: false };
  const farAlly = { id: "p3", floor: 1, x: 2500, y: 500, dead: false };
  const otherFloor = { id: "p4", floor: 2, x: 500, y: 500, dead: false };

  const shares = computePartyXpShares(100, killer, [killer, nearAlly, farAlly, otherFloor]);
  assert.equal(shares.length, 2);
  assert.equal(shares[0].bonusPct, 15);
  assert.equal(shares[0].xp, 58); // round(115 / 2)
  assert.equal(shares[1].xp, 58);
});
