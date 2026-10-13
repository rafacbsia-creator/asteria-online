const INPUT_TTL = 180;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function setMovementIntent(player, dx, dy, now = Date.now(), destination = null) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || player.dead) {
    player.movementIntent = null;
    return;
  }
  const target = destination && Number.isFinite(destination.x) && Number.isFinite(destination.y)
    ? { x: destination.x, y: destination.y } : null;
  player.movementIntent = { dx: clamp(dx, -1, 1), dy: clamp(dy, -1, 1), at: now, target };
}

function advanceMovement(player, elapsedMs, now, world, collides) {
  const intent = player.movementIntent;
  if (!intent || player.dead || now - intent.at > INPUT_TTL) {
    player.movementIntent = null;
    return;
  }
  let { dx, dy } = intent;
  let remaining = Infinity;
  if (intent.target) {
    dx = intent.target.x - player.x;
    dy = intent.target.y - player.y;
    remaining = Math.hypot(dx, dy);
  }
  const length = Math.hypot(dx, dy);
  if (!length) { player.movingUntil = 0; return; }
  const bonus = Number(player.equipment?.montaria?.speedBonus || 0);
  const isSlowed = now < (player.status?.slowedUntil || 0);
  const baseSpeed = (now < (player.status?.speedUntil || 0) ? 28 : 18) * (isSlowed ? 0.65 : 1);
  const speed = (baseSpeed + (Number.isFinite(bonus) ? clamp(bonus, 0, 100) : 0)) / 55;
  const distance = Math.min(remaining, speed * clamp(elapsedMs, 0, 100));
  const steps = Math.ceil(distance / 8);
  const oldX = player.x;
  const oldY = player.y;
  for (let step = 0; step < steps; step++) {
    const x = clamp(player.x + dx / length * distance / steps, 40, world.width - 40);
    const y = clamp(player.y + dy / length * distance / steps, 40, world.height - 40);
    if (!collides(x, player.y, player.floor)) player.x = x;
    if (!collides(player.x, y, player.floor)) player.y = y;
  }
  player.direction = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "west" : "east") : (dy < 0 ? "north" : "south");
  player.movingUntil = oldX !== player.x || oldY !== player.y ? now + 120 : 0;
}

module.exports = { setMovementIntent, advanceMovement };
