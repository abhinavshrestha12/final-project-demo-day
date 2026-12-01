// JavaScript runs gameplay: character selection, movement, attacks, AI, drawing, and HUD updates.
const canvas = document.querySelector("#arena");
const ctx = canvas.getContext("2d");
const message = document.querySelector("#round-message");
const playerHealthBar = document.querySelector("#player-health");
const playerHealthText = document.querySelector("#player-health-text");
const botHealthBar = document.querySelector("#bot-health");
const botHealthText = document.querySelector("#bot-health-text");
const playerUltimateBar = document.querySelector("#player-ultimate");
const playerUltimateText = document.querySelector("#player-ultimate-text");
const botUltimateBar = document.querySelector("#bot-ultimate");
const botUltimateText = document.querySelector("#bot-ultimate-text");
const keys = new Set();
const projectiles = [];
const arena = { width: canvas.width, height: canvas.height, ground: 384 };

const characters = [
  { id: "spark", name: "SPARK", title: "Neon Speedster", speed: 275, health: 100, suit: "#2cbbb4", light: "#83fff1", dark: "#156b70", accent: "#d8fffa", melee: 13, shot: 9, ultimate: 38, shotName: "Pulse Shot", shotStyle: "pulse", shotSpeed: 620, shotRadius: 9, shotCount: 1, meleeName: "Volt Kick", ultimateName: "Neon Nova", specialName: "Rush Rebound", specialDescription: "Dash forward and kick through the target" },
  { id: "glitch", name: "GLITCH", title: "Digital Phantom", speed: 260, health: 100, suit: "#dc4b70", light: "#ff9cb2", dark: "#812e59", accent: "#eed8ff", melee: 14, shot: 9, ultimate: 40, shotName: "Data Dart", shotStyle: "glitch", shotSpeed: 530, shotRadius: 8, shotCount: 1, meleeName: "Glitch Slash", ultimateName: "Corruption Storm", specialName: "Phase Cascade", specialDescription: "Teleport through the opponent twice" },
  { id: "onyx", name: "ONYX", title: "Stone Titan", speed: 220, health: 125, suit: "#6d70a8", light: "#b5b9ff", dark: "#393a70", accent: "#d9ddff", melee: 17, shot: 8, ultimate: 42, shotName: "Stone Bolt", shotStyle: "stone", shotSpeed: 360, shotRadius: 13, shotCount: 1, meleeName: "Crushing Palm", ultimateName: "Seismic Impact", specialName: "Stonebreaker", specialDescription: "Release a long-range ground shockwave" },
  { id: "blaze", name: "BLAZE", title: "Inferno Duelist", speed: 290, health: 90, suit: "#e57a32", light: "#ffc36b", dark: "#843d28", accent: "#fff0a8", melee: 12, shot: 7, ultimate: 44, shotName: "Fireball", shotStyle: "fire", shotSpeed: 480, shotRadius: 10, shotCount: 2, meleeName: "Flame Edge", ultimateName: "Phoenix Wave", specialName: "Inferno Ring", specialDescription: "Surround yourself with rotating fire bursts" },
  { id: "volt", name: "VOLT", title: "Lightning Rogue", speed: 305, health: 95, suit: "#6c78df", light: "#9fb1ff", dark: "#3c4293", accent: "#e2e7ff", melee: 11, shot: 4, ultimate: 39, shotName: "Thunder Bolt", shotStyle: "lightning", shotSpeed: 760, shotRadius: 6, shotCount: 3, meleeName: "Arc Strike", ultimateName: "Full Voltage", specialName: "Hand Surge", specialDescription: "Fire a close-range triple electric hand blast" },
  { id: "jade", name: "JADE", title: "Temple Tempest", speed: 270, health: 105, suit: "#69a85b", light: "#b0e58a", dark: "#3e7041", accent: "#ddffd2", melee: 15, shot: 8, ultimate: 41, shotName: "Leaf Gale", shotStyle: "leaf", shotSpeed: 500, shotRadius: 8, shotCount: 1, meleeName: "Cyclone Palm", ultimateName: "Green Hurricane", specialName: "Verdant Cyclone", specialDescription: "Spin through the arena and pull enemies inward" },
  { id: "nova", name: "NOVA", title: "Cosmic Oracle", speed: 250, health: 110, suit: "#8d55b8", light: "#dea4ff", dark: "#54316f", accent: "#f4dfff", melee: 16, shot: 8, ultimate: 45, shotName: "Starburst", shotStyle: "star", shotSpeed: 420, shotRadius: 9, shotCount: 1, meleeName: "Gravity Fist", ultimateName: "Supernova", specialName: "Gravity Well", specialDescription: "Pull the opponent into a crushing cosmic blast" },
  { id: "fang", name: "FANG", title: "Shadow Assassin", speed: 315, health: 88, suit: "#a7b2bd", light: "#edf4f7", dark: "#4c5966", accent: "#ffffff", melee: 14, shot: 7, ultimate: 43, shotName: "Shadow Shard", shotStyle: "shard", shotSpeed: 880, shotRadius: 5, shotCount: 1, meleeName: "Fang Cut", ultimateName: "Night Eclipse", specialName: "Eclipse Blink", specialDescription: "Blink behind the enemy and strike from shadow" }
];

let gameMode = "cpu";
let selectedP1 = characters[0];
let selectedP2 = characters[1];

// Creates a fighter object with health, position, stats, and character-specific colors.
function makeFighter(character, x) {
  const colors = { suit: character.suit, light: character.light, dark: character.dark, accent: character.accent };
  return {
    name: character.name,
    x,
    feet: arena.ground,
    velocityY: 0,
    facing: x < arena.width / 2 ? 1 : -1,
    health: character.health,
    maxHealth: character.health,
    ultimate: 0,
    colors,
    character,
    cooldown: 0,
    shootCooldown: 0,
    attackTimer: 0,
    hitFlash: 0,
    hurtCooldown: 0,
    crouching: false,
    isJumping: false,
    specialCooldown: 0
  };
}

let player;
let bot;
let roundOver;
let roundStarted;
let chargeHeld = false;
let botChargeHeld = false;
let lastFrame = 0;
let animationFrame = 0;
let botDecisionTimer = 0;
let botActionTimer = 0;
let botAction = "approach";
let botStrafeDirection = 1;
let botDodgeTimer = 0;
let botJumpCooldown = 0;
let ultimateFlash = 0;
let ultimateFlashKind = "";

function resetGame() {
  player = makeFighter(selectedP1, 235);
  bot = makeFighter(selectedP2, 725);
  projectiles.length = 0;
  keys.clear();
  chargeHeld = false;
  botChargeHeld = false;
  roundOver = false;
  roundStarted = false;
  botDecisionTimer = 0.7;
  botActionTimer = 0;
  botAction = "approach";
  botStrafeDirection = Math.random() > 0.5 ? 1 : -1;
  botDodgeTimer = 0;
  botJumpCooldown = 0.8;
  ultimateFlash = 0;
  ultimateFlashKind = "";
  message.textContent = gameMode === "two" ? "Two players ready — Player 1 uses WASD and Player 2 uses arrows!" : "Move in and land a hit to start the fight!";
  document.querySelector("#player-name").textContent = player.name;
  document.querySelector("#bot-name").textContent = bot.name;
  document.querySelector("#bot-role-label").textContent = gameMode === "two" ? "PLAYER 2" : "CPU RIVAL";
  document.querySelector("#bot-badge").textContent = gameMode === "two" ? "2P" : "CPU";
  updateHud();
}

function updateHud() {
  playerHealthBar.style.width = `${player.health / player.maxHealth * 100}%`;  playerHealthText.textContent = String(Math.ceil(player.health));
  botHealthBar.style.width = `${bot.health / bot.maxHealth * 100}%`;
  botHealthText.textContent = String(Math.ceil(bot.health));
  playerUltimateBar.style.width = `${player.ultimate}%`;
  playerUltimateText.textContent = `${Math.floor(player.ultimate)}%`;
  botUltimateBar.style.width = `${bot.ultimate}%`;
  botUltimateText.textContent = `${Math.floor(bot.ultimate)}%`;
}

function setMessage(text) {
  message.textContent = text;
}

function damage(target, amount) {
  if (target.hurtCooldown > 0 || target.health <= 0) return false;
  target.health = Math.max(0, target.health - amount);
  target.hurtCooldown = 0.27;
  target.hitFlash = 0.2;
  return true;
}

function checkRoundEnd() {
  if (roundOver) return;
  if (bot.health <= 0) {
    roundOver = true;
    setMessage(`YOU WIN! ${player.name} takes the round — press New round to play again.`);
  } else if (player.health <= 0) {
    roundOver = true;
    setMessage(`ROUND LOST — ${bot.name} wins. Press New round to try again.`);
  }
}

function faceOpponent(fighter, opponent) {
  fighter.facing = opponent.x >= fighter.x ? 1 : -1;
}

// Handles close-range attacks and which character-specific melee move is used.
function meleeAttack(attacker, target) {
  if (attacker.cooldown > 0 || roundOver) return;
  roundStarted = true;
  const characterId = attacker.character.id;
  attacker.cooldown = characterId === "spark" || characterId === "volt" || characterId === "fang" ? 0.48 : 0.72;
  attacker.attackTimer = 0.25;
  faceOpponent(attacker, target);

  if (characterId === "glitch") attacker.x = target.x - attacker.facing * 58;
  if (characterId === "fang") attacker.x = target.x - attacker.facing * 48;

  const reach = characterId === "volt" ? 135 : characterId === "onyx" ? 118 : 99;
  const distance = Math.abs(target.x - attacker.x);
  let damageAmount = attacker.character.melee;
  if (characterId === "blaze") damageAmount += 5;
  if (characterId === "jade") damageAmount += 3;
  if (characterId === "nova") damageAmount += 4;

  if (distance < reach && Math.abs(target.feet - attacker.feet) < 70 && damage(target, damageAmount)) {
    if (characterId === "onyx") target.x += attacker.facing * 38;
    if (characterId === "nova") target.x += attacker.facing * 28;
    if (characterId === "fang") attacker.x = target.x - attacker.facing * 75;
    attacker.ultimate = Math.min(100, attacker.ultimate + (characterId === "jade" ? 18 : 13));
    setMessage(`${attacker.character.meleeName} landed — ultimate charging!`);
  } else if (attacker === player) {
    setMessage("Too far away — move closer before using melee.");
  }
  updateHud();
  checkRoundEnd();
}

// Creates ranged energy shots or charged ultimates and adds them to the arena.
function fireProjectile(owner, power = "shot") {
  if (roundOver || owner.shootCooldown > 0) return;
  const target = owner === player ? bot : player;
  faceOpponent(owner, target);
  owner.shootCooldown = owner === player ? 0.72 : 2.5;
  owner.attackTimer = 0.2;
  roundStarted = true;
  const isUltimate = power === "ultimate";
  const shotCount = isUltimate ? 1 : owner.character.shotCount;
  for (let shotIndex = 0; shotIndex < shotCount; shotIndex += 1) {
    const laneOffset = shotCount === 1 ? 0 : (shotIndex - (shotCount - 1) / 2) * 13;
    projectiles.push({
      owner,
      x: owner.x + owner.facing * 38,
      y: owner.feet - 51 + laneOffset,
      originY: owner.feet - 51 + laneOffset,
      velocity: owner.facing * (isUltimate ? 690 : owner.character.shotSpeed),
      damage: isUltimate ? owner.character.ultimate : owner.character.shot,
      radius: isUltimate ? 22 : owner.character.shotRadius,
      color: isUltimate ? owner.character.accent : owner.colors.light,
      ultimate: isUltimate,
      kind: owner.character.id,
      style: owner.character.shotStyle,
      phase: 0,
      age: 0,
      laneOffset
    });
  }
  if (owner === player && !isUltimate) setMessage(`${owner.character.shotName}!`);
}

function useSpecial(owner, target) {
  if (roundOver || owner.specialCooldown > 0) return;
  owner.specialCooldown = 3.8;
  const id = owner.character.id;
  roundStarted = true;
  faceOpponent(owner, target);
  owner.attackTimer = 0.38;

  if (id === "spark") {
    owner.x = target.x - owner.facing * 42;
    if (Math.abs(owner.x - target.x) < 105) damage(target, 18);
  } else if (id === "glitch") {
    owner.x = target.x - owner.facing * 105;
    damage(target, 12);
    owner.x = target.x - owner.facing * 35;
  } else if (id === "onyx") {
    for (let step = 55; step <= 220; step += 55) {
      if (Math.abs(owner.x + owner.facing * step - target.x) < 48) damage(target, 10);
    }
  } else if (id === "blaze") {
    for (let step = -90; step <= 90; step += 45) {
      if (Math.abs(owner.x + step - target.x) < 90) damage(target, 8);
    }
  } else if (id === "volt") {
    for (let lane = -12; lane <= 12; lane += 12) {
      projectiles.push({ owner, x: owner.x + owner.facing * 42, y: owner.feet - 51 + lane, velocity: owner.facing * 760, damage: 10, radius: 7, color: owner.colors.light, ultimate: false, kind: "volt", phase: lane });
    }
  } else if (id === "jade") {
    if (Math.abs(owner.x - target.x) < 190) { target.x += owner.facing * 55; damage(target, 17); }
  } else if (id === "nova") {
    if (Math.abs(owner.x - target.x) < 230) { target.x = owner.x + owner.facing * 55; damage(target, 20); }
  } else if (id === "fang") {
    owner.x = target.x - owner.facing * 25;
    damage(target, 21);
  }

  setMessage(`${owner.character.specialName} — ${owner.character.name}`);
  updateHud();
  checkRoundEnd();
}

function releaseUltimate() {
  if (!chargeHeld) return;
  chargeHeld = false;
  if (player.ultimate >= 100 && !roundOver) {
    player.ultimate = 0;
    fireProjectile(player, "ultimate");
    ultimateFlash = 0.32;
    ultimateFlashKind = player.character.id;
    setMessage(`${player.character.ultimateName} unleashed!`);
  } else if (!roundOver) {
    setMessage(`Ultimate is ${Math.floor(player.ultimate)}% charged — hold H longer.`);
  }
  updateHud();
}

function handleKeyDown(event) {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "g", "f", "h", "r", "arrowup", "arrowleft", "arrowdown", "arrowright", "j", "k", "i", "l"].includes(key)) event.preventDefault();
  if (event.repeat || keys.has(key)) return;
  keys.add(key);
  if (roundOver) return;
  if (key === "g") fireProjectile(player);
  if (key === "f") meleeAttack(player, bot);
  if (key === "r") useSpecial(player, bot);
  if (key === "h") {
    chargeHeld = true;
    setMessage("Charging ultimate — keep holding H!");
  }
  if (gameMode === "two" && key === "j") fireProjectile(bot);
  if (gameMode === "two" && key === "k") meleeAttack(bot, player);
  if (gameMode === "two" && key === "l") useSpecial(bot, player);
  if (gameMode === "two" && key === "i") {
    botChargeHeld = true;
    setMessage("P2 charging ultimate — keep holding I!");
  }
  if (["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright", "j", "k", "i"].includes(key)) roundStarted = true;
}

function handleKeyUp(event) {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (key === "h") releaseUltimate();
  if (key === "i") {
    botChargeHeld = false;
    if (gameMode === "two" && bot.ultimate >= 100 && !roundOver) {
      bot.ultimate = 0;
      fireProjectile(bot, "ultimate");
      ultimateFlash = 0.32;
      ultimateFlashKind = bot.character.id;
      setMessage(`${bot.character.ultimateName} unleashed!`);
      updateHud();
    }
  }
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => {
  keys.clear();
  chargeHeld = false;
});

document.querySelector("#reset-game").addEventListener("click", resetGame);

document.querySelectorAll(".touch-button").forEach((button) => {
  const key = button.dataset.key;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    if (!keys.has(key)) handleKeyDown({ key, repeat: false, preventDefault() {} });
    button.classList.add("is-pressed");
  });
  const release = (event) => {
    if (!keys.has(key)) return;
    handleKeyUp({ key });
    button.classList.remove("is-pressed");
    if (button.hasPointerCapture && button.hasPointerCapture(event.pointerId)) {
      button.releasePointerCapture(event.pointerId);
    }
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

function updateFighter(fighter, dt) {
  fighter.cooldown = Math.max(0, fighter.cooldown - dt);
  fighter.shootCooldown = Math.max(0, fighter.shootCooldown - dt);
  fighter.attackTimer = Math.max(0, fighter.attackTimer - dt);
  fighter.hitFlash = Math.max(0, fighter.hitFlash - dt);
  fighter.hurtCooldown = Math.max(0, fighter.hurtCooldown - dt);
  fighter.specialCooldown = Math.max(0, fighter.specialCooldown - dt);

  if (fighter.velocityY !== 0 || fighter.feet < arena.ground) {
    fighter.velocityY += 1550 * dt;
    fighter.feet += fighter.velocityY * dt;
    if (fighter.feet >= arena.ground) {
      fighter.feet = arena.ground;
      fighter.velocityY = 0;
      fighter.isJumping = false;
    }
  }
}

function updatePlayer(dt) {
  if (keys.has("w") && player.feet >= arena.ground && !player.isJumping && !roundOver) {
    player.velocityY = -615;
    player.isJumping = true;
    roundStarted = true;
  }
  player.crouching = keys.has("s") && player.feet >= arena.ground;
  if (!roundOver) {
    const right = keys.has("d") ? 1 : 0;
    const left = keys.has("a") ? 1 : 0;
    player.x += (right - left) * (player.crouching ? 135 : player.character.speed) * dt;
  }
  player.x = Math.max(48, Math.min(arena.width - 48, player.x));
  if (chargeHeld && !roundOver) {
    player.ultimate = Math.min(100, player.ultimate + 64 * dt);
    if (player.ultimate === 100) setMessage("ULTIMATE READY — release H to fire!");
    updateHud();
  }
}

function updatePlayerTwo(dt) {
  if (roundOver) return;
  if (keys.has("arrowup") && bot.feet >= arena.ground && !bot.isJumping) {
    bot.velocityY = -615;
    bot.isJumping = true;
  }
  bot.crouching = keys.has("arrowdown") && bot.feet >= arena.ground;
  const right = keys.has("arrowright") ? 1 : 0;
  const left = keys.has("arrowleft") ? 1 : 0;
  bot.x += (right - left) * (bot.crouching ? 135 : bot.character.speed) * dt;
  bot.x = Math.max(48, Math.min(arena.width - 48, bot.x));
  if (botChargeHeld) {
    bot.ultimate = Math.min(100, bot.ultimate + 64 * dt);
    if (bot.ultimate === 100) setMessage("P2 ULTIMATE READY — release I!");
    updateHud();
  }
}

// Runs the CPU's random-but-smart decisions for pursuit, retreat, attacks, and dodging.
function updateBot(dt) {
  if (roundOver) return;
  faceOpponent(bot, player);

  const distance = Math.abs(player.x - bot.x);
  botDecisionTimer -= dt;
  botActionTimer -= dt;
  botDodgeTimer -= dt;
  botJumpCooldown -= dt;

  const incomingShot = projectiles.find((projectile) =>
    projectile.owner === player &&
    Math.abs(projectile.x - bot.x) < 210 &&
    Math.abs(projectile.y - (bot.feet - 45)) < 70
  );

  if (botActionTimer <= 0) {
    const roll = Math.random();
    if (incomingShot) {
      botAction = roll < 0.65 ? "dodge" : "retreat";
      botActionTimer = 0.35 + Math.random() * 0.45;
      botStrafeDirection = bot.x < player.x ? -1 : 1;
      if (botJumpCooldown <= 0 && roll < 0.25) {
        bot.velocityY = -560;
        bot.isJumping = true;
        botJumpCooldown = 1.2;
      }
    } else if (bot.health < bot.maxHealth * 0.35) {
      botAction = roll < 0.7 ? "retreat" : "strafe";
      botActionTimer = 0.55 + Math.random() * 0.75;
    } else if (distance > 330) {
      botAction = roll < 0.78 ? "approach" : "strafe";
      botActionTimer = 0.45 + Math.random() * 0.75;
    } else if (distance < 82) {
      botAction = roll < 0.58 ? "retreat" : "melee";
      botActionTimer = 0.25 + Math.random() * 0.55;
    } else if (distance < 180) {
      botAction = roll < 0.42 ? "melee" : roll < 0.78 ? "strafe" : "retreat";
      botActionTimer = 0.35 + Math.random() * 0.65;
      if (Math.random() < 0.35) botStrafeDirection *= -1;
    } else {
      botAction = roll < 0.55 ? "approach" : roll < 0.82 ? "strafe" : "retreat";
      botActionTimer = 0.4 + Math.random() * 0.8;
    }
  }

  const pursuitSpeed = 205 + bot.character.speed * 0.34 + (bot.health < bot.maxHealth * 0.35 ? 45 : 0);
  if (botAction === "approach") bot.x += bot.facing * pursuitSpeed * dt;
  else if (botAction === "retreat") bot.x -= bot.facing * (pursuitSpeed * 0.88) * dt;
  else if (botAction === "dodge") bot.x += botStrafeDirection * pursuitSpeed * 1.25 * dt;
  else if (botAction === "strafe") bot.x += botStrafeDirection * pursuitSpeed * 0.68 * dt;

  if (botAction === "melee" && distance <= 118 && botDecisionTimer <= 0) {
    if (bot.specialCooldown <= 0 && Math.random() < 0.48) useSpecial(bot, player);
    else meleeAttack(bot, player);
    botDecisionTimer = bot.character.id === "glitch" || bot.character.id === "fang" ? 0.38 : 0.55;
  }

  if (bot.ultimate >= 100) {
    if (distance < 220 || bot.health < bot.maxHealth * 0.5 || Math.random() < 0.12) {
      bot.ultimate = 0;
      fireProjectile(bot, "ultimate");
      ultimateFlash = 0.32;
      ultimateFlashKind = bot.character.id;
      botDecisionTimer = 1.35;
      updateHud();
    }
  }

  if (bot.ultimate < 100 && distance > 145 && botDecisionTimer <= 0) {
    if (incomingShot || player.ultimate >= 85 && distance < 260) {
      botAction = "dodge";
      botActionTimer = 0.45;
    } else {
      fireProjectile(bot);
      botDecisionTimer = bot.character.id === "volt" ? 0.55 : bot.character.id === "blaze" ? 0.7 : 0.95 + Math.random() * 0.35;
    }
  }

  if (player.feet < arena.ground - 100 && distance < 260 && botJumpCooldown <= 0 && Math.random() < dt * 0.8) {
    bot.velocityY = -560;
    bot.isJumping = true;
    botJumpCooldown = 1.1;
  }

  bot.ultimate = Math.min(100, bot.ultimate + 7 * dt);
  bot.x = Math.max(48, Math.min(arena.width - 48, bot.x));
}

function updateProjectiles(dt) {
  for (let index = projectiles.length - 1; index >= 0; index -= 1) {
    const projectile = projectiles[index];
    projectile.age += dt;
    if (!projectile.ultimate && projectile.style === "glitch") {
      projectile.y = projectile.originY + Math.sin(projectile.age * 20) * 11;
    } else if (!projectile.ultimate && projectile.style === "leaf") {
      projectile.y = projectile.originY + Math.sin(projectile.age * 12) * 25;
    } else if (!projectile.ultimate && projectile.style === "star") {
      const target = projectile.owner === player ? bot : player;
      const targetY = target.feet - (target.crouching ? 32 : 46);
      projectile.y += Math.max(-1, Math.min(1, targetY - projectile.y)) * 170 * dt;
    }
    projectile.x += projectile.velocity * dt;
    const target = projectile.owner === player ? bot : player;
    const targetHeight = target.crouching ? 55 : 82;
    const targetY = target.feet - targetHeight * 0.56;
    if (Math.abs(projectile.x - target.x) < projectile.radius + 22 &&
        Math.abs(projectile.y - targetY) < projectile.radius + targetHeight * 0.48) {
      if (damage(target, projectile.damage)) {
        if (projectile.style === "stone") {
          target.x = Math.max(48, Math.min(arena.width - 48, target.x + projectile.owner.facing * 28));
        }
        if (projectile.owner === player) {
          player.ultimate = Math.min(100, player.ultimate + (projectile.ultimate ? 0 : 11));
        } else {
          bot.ultimate = Math.min(100, bot.ultimate + 8);
        }
      }
      projectiles.splice(index, 1);
      updateHud();
      checkRoundEnd();
    } else if (projectile.x < -25 || projectile.x > arena.width + 25) {
      projectiles.splice(index, 1);
    }
  }
}

function drawBackground(time) {
  const sky = ctx.createLinearGradient(0, 0, 0, arena.height);
  sky.addColorStop(0, "#1a1d32");
  sky.addColorStop(0.65, "#323147");
  sky.addColorStop(1, "#1b2731");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, arena.width, arena.height);

  ctx.fillStyle = "rgba(255, 213, 122, 0.72)";
  ctx.beginPath();
  ctx.arc(754, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 213, 122, 0.12)";
  ctx.beginPath();
  ctx.arc(754, 90, 50, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#303247";
  ctx.beginPath();
  ctx.moveTo(0, 283);
  ctx.lineTo(115, 130);
  ctx.lineTo(240, 278);
  ctx.lineTo(358, 153);
  ctx.lineTo(510, 282);
  ctx.lineTo(675, 120);
  ctx.lineTo(830, 285);
  ctx.lineTo(930, 165);
  ctx.lineTo(960, 205);
  ctx.lineTo(960, 385);
  ctx.lineTo(0, 385);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#424052";
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.lineTo(170, 212);
  ctx.lineTo(303, 330);
  ctx.lineTo(475, 225);
  ctx.lineTo(635, 330);
  ctx.lineTo(797, 203);
  ctx.lineTo(960, 321);
  ctx.lineTo(960, 385);
  ctx.lineTo(0, 385);
  ctx.closePath();
  ctx.fill();

  drawTemple(62, 348, 0.78);
  drawTemple(865, 345, 0.9);
  ctx.fillStyle = "#18222b";
  ctx.fillRect(0, arena.ground, arena.width, arena.height - arena.ground);
  ctx.fillStyle = "#66e4dc";
  ctx.globalAlpha = 0.42;
  ctx.fillRect(0, arena.ground, arena.width, 2);
  ctx.globalAlpha = 1;
  for (let x = -30; x < arena.width + 30; x += 50) {
    const offset = (time * 35) % 50;
    ctx.fillStyle = "rgba(102, 228, 220, 0.1)";
    ctx.fillRect(x - offset, arena.ground + 16, 23, 1);
  }
}

function drawTemple(x, base, scale) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#202536";
  ctx.fillRect(0, -70, 56, 70);
  ctx.fillStyle = "#daa85e";
  ctx.fillRect(-8, -75, 72, 7);
  ctx.fillRect(-2, -92, 60, 6);
  ctx.beginPath();
  ctx.moveTo(-13, -75);
  ctx.lineTo(28, -105);
  ctx.lineTo(69, -75);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#283041";
  ctx.fillRect(21, -47, 14, 21);
  ctx.fillRect(6, -62, 8, 11);
  ctx.fillRect(42, -62, 8, 11);
  ctx.restore();
}

// Draws each animated fighter and their character details onto the canvas.
function drawFighter(fighter, time) {
  const footBob = fighter.feet < arena.ground ? 0 : Math.sin(time * 8 + fighter.x) * 1.5;
  const crouch = fighter.crouching;
  const shift = crouch ? 18 : 0;
  const pulse = fighter.hitFlash > 0;

  ctx.save();
  ctx.translate(fighter.x, fighter.feet + footBob);
  ctx.scale(fighter.facing, 1);

  ctx.fillStyle = "rgba(6, 10, 17, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = fighter.colors.dark;
  ctx.beginPath();
  ctx.moveTo(-15, -48 + shift);
  ctx.lineTo(-29, -23 + shift);
  ctx.lineTo(-19, -20 + shift);
  ctx.lineTo(-6, -39 + shift);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pulse ? "#ffffff" : fighter.colors.suit;
  ctx.fillRect(-17, -61 + shift, 34, 34);
  ctx.fillStyle = fighter.colors.dark;
  ctx.fillRect(-17, -34 + shift, 34, 8);
  ctx.fillStyle = fighter.colors.accent;
  ctx.fillRect(4, -58 + shift, 5, 23);

  ctx.strokeStyle = pulse ? "#ffffff" : fighter.colors.suit;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-12, -54 + shift);
  ctx.lineTo(-20, -32 + shift);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(13, -53 + shift);
  ctx.lineTo(fighter.attackTimer > 0 ? 45 : 19, fighter.attackTimer > 0 ? -42 + shift : -34 + shift);
  ctx.stroke();

  ctx.strokeStyle = fighter.colors.dark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-8, -28 + shift);
  ctx.lineTo(-13, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -28 + shift);
  ctx.lineTo(13, -8);
  ctx.stroke();
  ctx.fillStyle = "#171b27";
  ctx.fillRect(-23, -10, 16, 8);
  ctx.fillRect(7, -10, 17, 8);

  ctx.fillStyle = pulse ? "#fff" : "#f1c7a6";
  ctx.beginPath();
  ctx.arc(0, -74 + shift, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fighter.colors.dark;
  ctx.beginPath();
  ctx.arc(0, -78 + shift, 15, Math.PI, Math.PI * 2);
  ctx.lineTo(14, -73 + shift);
  ctx.lineTo(-14, -73 + shift);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#18212b";
  ctx.fillRect(5, -76 + shift, 3, 3);

  ctx.fillStyle = fighter.colors.light;
  if (fighter.character.id === "onyx") {
    ctx.beginPath(); ctx.moveTo(-10, -87 + shift); ctx.lineTo(-22, -102 + shift); ctx.lineTo(-8, -94 + shift); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -87 + shift); ctx.lineTo(22, -102 + shift); ctx.lineTo(8, -94 + shift); ctx.fill();
  } else if (fighter.character.id === "blaze") {
    ctx.beginPath(); ctx.moveTo(-14, -82 + shift); ctx.lineTo(-5, -104 + shift); ctx.lineTo(4, -85 + shift); ctx.lineTo(16, -103 + shift); ctx.lineTo(13, -78 + shift); ctx.fill();
  } else if (fighter.character.id === "volt") {
    ctx.fillRect(-8, -93 + shift, 16, 7); ctx.fillStyle = fighter.colors.accent; ctx.fillRect(3, -100 + shift, 5, 12);
  } else if (fighter.character.id === "jade") {
    ctx.beginPath(); ctx.moveTo(-13, -88 + shift); ctx.quadraticCurveTo(-29, -98 + shift, -20, -64 + shift); ctx.fill();
  } else if (fighter.character.id === "nova") {
    ctx.strokeStyle = fighter.colors.light; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -74 + shift, 23, 0.15, Math.PI - 0.15); ctx.stroke();
  } else if (fighter.character.id === "fang") {
    ctx.fillStyle = "#202833"; ctx.beginPath(); ctx.moveTo(-16, -79 + shift); ctx.lineTo(-4, -99 + shift); ctx.lineTo(15, -84 + shift); ctx.closePath(); ctx.fill();
  } else if (fighter.character.id === "glitch") {
    ctx.fillStyle = fighter.colors.light; ctx.fillRect(-15, -91 + shift, 7, 12); ctx.fillRect(7, -95 + shift, 9, 14);
  }

  if (fighter.attackTimer > 0) {
    ctx.save();
    ctx.strokeStyle = fighter.colors.light;
    ctx.fillStyle = fighter.colors.light;
    ctx.globalAlpha = 0.9;
    ctx.shadowColor = fighter.colors.light;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (fighter.character.id === "volt") {
      ctx.moveTo(16, -43 + shift); ctx.lineTo(32, -52 + shift); ctx.lineTo(27, -38 + shift); ctx.lineTo(48, -48 + shift); ctx.lineTo(54, -31 + shift);
    } else if (fighter.character.id === "blaze") {
      ctx.arc(35, -42 + shift, 15, 0.2, Math.PI * 1.7); ctx.lineTo(48, -28 + shift);
    } else if (fighter.character.id === "jade") {
      ctx.arc(38, -41 + shift, 29, -1.2, 0.9);
    } else if (fighter.character.id === "nova") {
      ctx.arc(38, -41 + shift, 24, 0, Math.PI * 2); ctx.moveTo(14, -41 + shift); ctx.lineTo(62, -41 + shift);
    } else if (fighter.character.id === "glitch") {
      ctx.moveTo(-45, -38 + shift); ctx.lineTo(58, -38 + shift); ctx.moveTo(-32, -52 + shift); ctx.lineTo(42, -52 + shift);
    } else if (fighter.character.id === "fang") {
      ctx.moveTo(20, -50 + shift); ctx.lineTo(58, -28 + shift); ctx.moveTo(20, -32 + shift); ctx.lineTo(55, -52 + shift);
    } else {
      ctx.arc(38, -41 + shift, 26, -0.75, 0.55);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = fighter.colors.light;
  ctx.font = "bold 9px monospace";
  ctx.textAlign = "center";
  ctx.fillText(fighter.name, 0, -104 + shift);
  ctx.restore();
}

// Draws every normal shot, special projectile, and ultimate effect on the canvas.
function drawProjectiles() {
  projectiles.forEach((projectile) => {
    projectile.phase += 0.14;
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    ctx.shadowColor = projectile.color;
    ctx.shadowBlur = projectile.ultimate ? 30 : 16;
    ctx.fillStyle = projectile.color;
    ctx.strokeStyle = projectile.color;

    if (projectile.ultimate) {
      ctx.rotate(projectile.phase * projectile.owner.facing);
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = 5;
      ctx.beginPath();
      if (projectile.kind === "onyx") ctx.rect(-22, -22, 44, 44);
      else if (projectile.kind === "blaze") { ctx.moveTo(0, -28); ctx.lineTo(24, 20); ctx.lineTo(-24, 20); ctx.closePath(); }
      else if (projectile.kind === "volt") { ctx.moveTo(0, -25); ctx.lineTo(-8, -4); ctx.lineTo(8, -4); ctx.lineTo(-4, 25); ctx.lineTo(18, -8); ctx.lineTo(4, -8); ctx.closePath(); }
      else if (projectile.kind === "jade") { ctx.ellipse(0, 0, 28, 12, projectile.phase, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 16, 7, -projectile.phase, 0, Math.PI * 2); }
      else if (projectile.kind === "nova") { ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); }
      else if (projectile.kind === "fang") { ctx.moveTo(-20, -16); ctx.lineTo(24, 0); ctx.lineTo(-20, 16); ctx.lineTo(-8, 0); ctx.closePath(); }
      else { ctx.arc(0, 0, 19, 0, Math.PI * 2); }
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.rotate(projectile.phase);
      if (projectile.style === "lightning") {
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-4, -7); ctx.lineTo(2, 0); ctx.lineTo(11, -6); ctx.lineTo(14, 3); ctx.stroke();
      } else if (projectile.style === "fire") {
        ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-16, -8, 2, -11); ctx.quadraticCurveTo(15, -5, 9, 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff2bf";
        ctx.beginPath(); ctx.arc(0, 1, 3, 0, Math.PI * 2); ctx.fill();
      } else if (projectile.style === "leaf") {
        ctx.beginPath(); ctx.ellipse(0, 0, 11, 5, projectile.phase, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = projectile.owner.colors.dark;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
      } else if (projectile.style === "glitch") {
        ctx.fillRect(-7, -7, 14, 14); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(-3, -3, 6, 6);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = projectile.color;
        ctx.fillRect(-13, -4, 5, 8);
        ctx.fillRect(8, -9, 4, 5);
      } else if (projectile.style === "shard") {
        ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(12, 0); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.9)";
        ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(5, 0); ctx.lineTo(-5, 3); ctx.closePath(); ctx.fill();
      } else if (projectile.style === "stone") {
        ctx.beginPath();
        ctx.moveTo(-12, -6); ctx.lineTo(-6, -12); ctx.lineTo(5, -10); ctx.lineTo(12, -2);
        ctx.lineTo(8, 9); ctx.lineTo(-3, 12); ctx.lineTo(-12, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = projectile.owner.colors.accent;
        ctx.globalAlpha = 0.65;
        ctx.fillRect(-3, -5, 4, 4);
      } else if (projectile.style === "star") {
        ctx.beginPath();
        for (let point = 0; point < 8; point += 1) {
          const angle = point * Math.PI / 4;
          const radius = point % 2 === 0 ? 12 : 4;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          if (point === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.fill();
      } else if (projectile.style === "pulse") {
        ctx.beginPath(); ctx.arc(0, 0, projectile.radius, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = projectile.owner.colors.accent;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 13, 5, projectile.phase, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, projectile.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  });
}

function drawChargeEffect() {
  const charges = [];
  if (chargeHeld && player.ultimate > 0) charges.push({ fighter: player, charge: player.ultimate, owner: "player" });
  if (botChargeHeld && bot.ultimate > 0) charges.push({ fighter: bot, charge: bot.ultimate, owner: "bot" });
  charges.forEach(({ fighter, charge }) => {
    const radius = 15 + charge * 0.22 + Math.sin(animationFrame * 0.03) * 2;
    ctx.save();
    ctx.globalAlpha = 0.28 + charge / 150;
    ctx.fillStyle = fighter.colors.light;
    ctx.shadowColor = fighter.colors.light;
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(fighter.x, fighter.feet - 52, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function render(time) {
  drawBackground(time);
  drawChargeEffect();
  drawProjectiles();
  drawFighter(player, time);
  drawFighter(bot, time + 1);
  if (ultimateFlash > 0) {
    const flashOwner = ultimateFlashKind === player.character.id ? player : bot;
    ctx.save();
    ctx.globalAlpha = ultimateFlash * 0.65;
    ctx.fillStyle = flashOwner.colors.light;
    ctx.shadowColor = flashOwner.colors.light;
    ctx.shadowBlur = 40;
    if (ultimateFlashKind === "onyx" || ultimateFlashKind === "jade") {
      ctx.fillRect(0, arena.ground - 35 - (0.32 - ultimateFlash) * 250, arena.width, 70);
    } else if (ultimateFlashKind === "volt") {
      ctx.strokeStyle = flashOwner.colors.accent;
      ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(220, 210); ctx.lineTo(410, 90); ctx.lineTo(630, 300); ctx.lineTo(960, 120); ctx.stroke();
    } else if (ultimateFlashKind === "nova") {
      ctx.beginPath(); ctx.arc(flashOwner.x, flashOwner.feet - 60, 90 * (0.32 - ultimateFlash + 0.1), 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillRect(0, 0, arena.width, arena.height);
    }
    ctx.restore();
  }
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastFrame) / 1000 || 0, 0.04);
  lastFrame = timestamp;
  animationFrame += 1;
  ultimateFlash = Math.max(0, ultimateFlash - dt);
  updateFighter(player, dt);
  updateFighter(bot, dt);
  updatePlayer(dt);
  if (gameMode === "two") updatePlayerTwo(dt);
  else updateBot(dt);
  updateProjectiles(dt);
  if (!roundOver && roundStarted && player.health > 0 && bot.health > 0 &&
      player.x > 45 && bot.x > 45 && Math.abs(player.x - bot.x) < 65) {
    const midpoint = (player.x + bot.x) / 2;
    player.x = midpoint - 33;
    bot.x = midpoint + 33;
  }
  render(timestamp / 1000);
  requestAnimationFrame(gameLoop);
}

const modal = document.querySelector("#character-modal");

function updateFighterPreview(side, character) {
  const preview = document.querySelector(side === "p1" ? "#p1-preview" : "#p2-preview");
  preview.style.setProperty("--preview-light", character.light);
  preview.style.setProperty("--preview-dark", character.dark);
  preview.style.setProperty("--preview-accent", character.accent);
  preview.innerHTML = `
    <div class="preview-emblem"><span class="stick-figure"><i></i><b></b></span></div>
    <div class="preview-info">
      <strong>${character.name}</strong><small>${character.title} · ${character.health} HP · ${character.speed} SPD</small>
      <div class="preview-powers">
        <span>SHOT <b>${character.shotName}</b></span>
        <span>MELEE <b>${character.meleeName}</b></span>
        <span>SPECIAL <b>${character.specialName}</b></span>
        <span>ULTIMATE <b>${character.ultimateName}</b></span>
      </div>
    </div>`;
}

function buildCharacterOptions(containerId, side) {
  const container = document.querySelector(containerId);
  container.innerHTML = "";
  const selected = side === "p1" ? selectedP1 : selectedP2;
  updateFighterPreview(side, selected);
  characters.forEach((character) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `character-card${character.id === selected.id ? " is-selected" : ""}`;
    button.setAttribute("aria-label", `Choose ${character.name}, ${character.title}`);
    button.style.setProperty("--char-suit", character.suit);
    button.style.setProperty("--char-light", character.light);
    button.style.setProperty("--char-dark", character.dark);
    button.style.setProperty("--char-accent", character.accent);
    button.innerHTML = `<div class="character-name-row"><span class="stick-figure"><i></i><b></b></span><strong>${character.name}</strong></div><small>${character.title}</small><span class="card-powers"><span><b>G</b> ${character.shotName}</span><span><b>R</b> ${character.specialName}</span><span><b>ULT</b> ${character.ultimateName}</span></span>`;
    button.addEventListener("click", () => {
      if (side === "p1") selectedP1 = character;
      else selectedP2 = character;
      buildCharacterOptions("#p1-options", "p1");
      buildCharacterOptions("#p2-options", "p2");
    });
    container.appendChild(button);
  });
}

buildCharacterOptions("#p1-options", "p1");
buildCharacterOptions("#p2-options", "p2");

document.querySelectorAll(".mode-button").forEach((button) => {
  button.addEventListener("click", () => {
    gameMode = button.dataset.mode;
    document.querySelectorAll(".mode-button").forEach((item) => item.classList.toggle("is-selected", item === button));
    document.querySelector("#p2-label").textContent = gameMode === "two" ? "PLAYER 2" : "CPU RIVAL";
    document.querySelector("#p2-controls").classList.toggle("is-hidden", gameMode !== "two");
  });
});

document.querySelector("#start-fight").addEventListener("click", () => {
  modal.classList.add("is-hidden");
  resetGame();
});
document.querySelector("#menu-close").addEventListener("click", () => modal.classList.add("is-hidden"));
document.querySelector("#open-character-menu").addEventListener("click", () => modal.classList.remove("is-hidden"));

resetGame();
requestAnimationFrame(gameLoop);
