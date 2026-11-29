const crypto = require("crypto");

const MAX_PARTY_SIZE = 4;
const PARTY_XP_RANGE = 650;
const PARTY_BONUS_PER_EXTRA_MEMBER = 0.15;

function findPlayerParty(parties, playerId) {
  if (!playerId) return null;
  for (const party of parties.values()) {
    if (party.memberIds.includes(playerId)) return party;
  }
  return null;
}

function findPendingInvite(parties, playerId) {
  if (!playerId) return null;
  for (const party of parties.values()) {
    if (party.invites.includes(playerId)) return party;
  }
  return null;
}

function createParty(parties, leaderId) {
  const existing = findPlayerParty(parties, leaderId);
  if (existing) return { ok: false, error: "Você já está em um grupo.", party: existing };
  const party = {
    id: "party-" + crypto.randomUUID().slice(0, 8),
    leaderId,
    memberIds: [leaderId],
    invites: [],
    createdAt: Date.now(),
  };
  parties.set(party.id, party);
  return { ok: true, party };
}

function inviteToParty(parties, leaderId, targetId) {
  if (!targetId || targetId === leaderId) {
    return { ok: false, error: "Alvo inválido para convite." };
  }
  if (findPlayerParty(parties, targetId)) {
    return { ok: false, error: "Este jogador já está em um grupo." };
  }
  let party = findPlayerParty(parties, leaderId);
  if (!party) {
    const created = createParty(parties, leaderId);
    party = created.party;
  }
  if (party.leaderId !== leaderId) {
    return { ok: false, error: "Apenas o líder pode convidar jogadores." };
  }
  if (party.memberIds.length >= MAX_PARTY_SIZE) {
    return { ok: false, error: `Grupo cheio (máx. ${MAX_PARTY_SIZE} jogadores).` };
  }
  if (!party.invites.includes(targetId)) {
    party.invites.push(targetId);
  }
  return { ok: true, party };
}

function acceptPartyInvite(parties, playerId) {
  if (findPlayerParty(parties, playerId)) {
    return { ok: false, error: "Você já está em um grupo." };
  }
  const party = findPendingInvite(parties, playerId);
  if (!party) {
    return { ok: false, error: "Nenhum convite de grupo pendente." };
  }
  party.invites = party.invites.filter((id) => id !== playerId);
  if (party.memberIds.length >= MAX_PARTY_SIZE) {
    return { ok: false, error: "O grupo já está cheio." };
  }
  party.memberIds.push(playerId);
  return { ok: true, party };
}

function declinePartyInvite(parties, playerId) {
  const party = findPendingInvite(parties, playerId);
  if (!party) return { ok: false };
  party.invites = party.invites.filter((id) => id !== playerId);
  return { ok: true, party };
}

function leaveParty(parties, playerId) {
  for (const party of parties.values()) {
    party.invites = party.invites.filter((id) => id !== playerId);
  }
  const party = findPlayerParty(parties, playerId);
  if (!party) return { ok: false };
  party.memberIds = party.memberIds.filter((id) => id !== playerId);
  if (party.memberIds.length === 0) {
    parties.delete(party.id);
    return { ok: true, disbanded: true, party };
  }
  if (party.leaderId === playerId) {
    party.leaderId = party.memberIds[0];
  }
  return { ok: true, disbanded: false, party };
}

function kickFromParty(parties, leaderId, targetId) {
  const party = findPlayerParty(parties, leaderId);
  if (!party || party.leaderId !== leaderId) {
    return { ok: false, error: "Apenas o líder pode remover membros." };
  }
  if (targetId === leaderId || !party.memberIds.includes(targetId)) {
    return { ok: false, error: "Membro não encontrado no grupo." };
  }
  party.memberIds = party.memberIds.filter((id) => id !== targetId);
  return { ok: true, party };
}

function computePartyXpShares(baseXp, killer, partyMembers) {
  const eligible = (partyMembers || []).filter(
    (member) =>
      member &&
      !member.dead &&
      Number(member.floor || 1) === Number(killer.floor || 1) &&
      Math.hypot(Number(member.x || 0) - Number(killer.x || 0), Number(member.y || 0) - Number(killer.y || 0)) <= PARTY_XP_RANGE,
  );
  if (eligible.length <= 1) {
    return [{ player: killer, xp: Math.max(1, Math.round(baseXp)), bonusPct: 0 }];
  }
  const bonusPct = Math.round((eligible.length - 1) * PARTY_BONUS_PER_EXTRA_MEMBER * 100);
  const totalPool = Math.round(baseXp * (1 + (eligible.length - 1) * PARTY_BONUS_PER_EXTRA_MEMBER));
  const perMember = Math.max(1, Math.round(totalPool / eligible.length));
  return eligible.map((member) => ({ player: member, xp: perMember, bonusPct }));
}

function serializePartyForPlayer(parties, playersMap, player) {
  if (!player) return null;
  const party = findPlayerParty(parties, player.id);
  const pending = !party ? findPendingInvite(parties, player.id) : null;
  const pendingLeader = pending ? playersMap.get(pending.leaderId) : null;
  return {
    inParty: Boolean(party),
    id: party?.id || null,
    leaderId: party?.leaderId || null,
    isLeader: Boolean(party && party.leaderId === player.id),
    maxSize: MAX_PARTY_SIZE,
    members: party
      ? party.memberIds
          .map((id) => playersMap.get(id))
          .filter(Boolean)
          .map((m) => ({
            id: m.id,
            name: m.name,
            className: m.className,
            level: Number(m.level || 1),
            hp: Number(m.hp || 0),
            maxHp: Number(m.maxHp || 1),
            floor: Number(m.floor || 1),
            dead: Boolean(m.dead),
            isLeader: m.id === party.leaderId,
          }))
      : [],
    pendingInvite: pending
      ? {
          partyId: pending.id,
          leaderId: pending.leaderId,
          leaderName: pendingLeader?.name || "Aventureiro",
        }
      : null,
  };
}

module.exports = {
  MAX_PARTY_SIZE,
  PARTY_XP_RANGE,
  PARTY_BONUS_PER_EXTRA_MEMBER,
  findPlayerParty,
  findPendingInvite,
  createParty,
  inviteToParty,
  acceptPartyInvite,
  declinePartyInvite,
  leaveParty,
  kickFromParty,
  computePartyXpShares,
  serializePartyForPlayer,
};
