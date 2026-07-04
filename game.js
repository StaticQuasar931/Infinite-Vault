(() => {
  "use strict";

  const ASSETS = {
    thiefIdle: "assets/player/thief-idle.png",
    thiefRun: "assets/player/thief-run.png",
    dashEffect: "assets/player/dash-effect.png",
    damageFlash: "assets/player/damage-flash.png",
    patrolDrone: "assets/drones/patrol-drone.png",
    hunterDrone: "assets/drones/hunter-drone.png",
    heavyDrone: "assets/drones/heavy-drone.png",
    disabledDrone: "assets/drones/disabled-drone.png",
    droneAlert: "assets/drones/drone-alert.png",
    droneShadow: "assets/drones/drone-shadow.png",
    floorTexture: "assets/rooms/floor-texture.jpg",
    wallTexture: "assets/rooms/wall-texture.jpg",
    vaultDoor: "assets/rooms/vault-door.png",
    innerVaultDoor: "assets/rooms/inner-vault-door.png",
    doorOpeningEffect: "assets/rooms/door-opening-effect.png",
    crackedWall: "assets/rooms/cracked-wall.png",
    securityPanel: "assets/rooms/security-panel.png",
    wires: "assets/rooms/wires.png",
    vent: "assets/rooms/vent.png",
    crate: "assets/rooms/crate.png",
    goldBarsProp: "assets/rooms/gold-bars-prop.png",
    cashBagProp: "assets/rooms/cash-bag-prop.png",
    laserBeam: "assets/hazards/laser-beam.png",
    laserEmitter: "assets/hazards/laser-emitter.png",
    laserTurret: "assets/hazards/laser-turret.png",
    spikeTrap: "assets/hazards/spike-trap.png",
    electricTile: "assets/hazards/electric-tile.png",
    floodOverlay: "assets/hazards/flood-overlay.png",
    sparksEffect: "assets/hazards/sparks-effect.png",
    fogOverlay: "assets/hazards/fog-overlay.png",
    gravityAnomaly: "assets/hazards/gravity-anomaly.png",
    cashStack: "assets/loot/cash-stack.png",
    goldBar: "assets/loot/gold-bar.png",
    diamond: "assets/loot/diamond.png",
    keycard: "assets/loot/keycard.png",
    empCharge: "assets/loot/emp-charge.png",
    shieldBattery: "assets/loot/shield-battery.png",
    speedBoost: "assets/loot/speed-boost.png",
    mysteryRelic: "assets/loot/mystery-relic.png",
    vaultCore: "assets/loot/vault-core.png",
    uiHealth: "assets/ui/health.png",
    uiShield: "assets/ui/shield.png",
    uiDepth: "assets/ui/depth.png",
    uiMoney: "assets/ui/money.png",
    uiKeycard: "assets/ui/keycard-icon.png",
    uiEmp: "assets/ui/emp-icon.png",
    uiDash: "assets/ui/dash-cooldown.png",
    uiWarning: "assets/ui/warning.png",
    uiRule: "assets/ui/rule-modifier.png",
    uiDroneAlert: "assets/ui/drone-alert-icon.png",
    uiExitDoor: "assets/ui/exit-door.png"
  };

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const choiceGrid = document.getElementById("choiceGrid");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");
  const helpBtn = document.getElementById("helpBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const muteBtn = document.getElementById("muteBtn");
  const toast = document.getElementById("toast");
  const statsEl = document.getElementById("stats");
  const ruleLine = document.getElementById("ruleLine");
  const W = canvas.width;
  const H = canvas.height;
  const TAU = Math.PI * 2;
  const keys = new Set();
  const img = {};

  const rules = [
    { id: "standard", name: "Standard Vault", note: "Balanced security.", color: "#f2c45b" },
    { id: "lowGravity", name: "Low Gravity", note: "Dash farther, drift longer.", color: "#d5b26c" },
    { id: "heavyGravity", name: "Heavy Gravity", note: "Movement is heavier, spikes hit harder.", color: "#9d7d45" },
    { id: "lightsOut", name: "Lights Out", note: "Only your lamp cuts through the dark.", color: "#d8d1ba" },
    { id: "flooded", name: "Flooded Floor", note: "Movement slows and sparks linger.", color: "#6d8d8a" },
    { id: "reverse", name: "Upside Down Controls", note: "Vertical controls are reversed.", color: "#c65a4b" },
    { id: "laserLock", name: "Laser Lockdown", note: "More lasers, tighter windows.", color: "#e84639" },
    { id: "swarm", name: "Drone Swarm", note: "Extra patrols enter the room.", color: "#ffcf66" },
    { id: "empStorm", name: "EMP Storm", note: "Random EMP pulses help and disrupt.", color: "#d2c08b" },
    { id: "unstable", name: "Unstable Floor", note: "Traps wake up under pressure.", color: "#d97534" },
    { id: "rich", name: "Rich Vault", note: "More loot, more danger.", color: "#ffd76f" },
    { id: "alarm", name: "Alarm Countdown", note: "Clear fast before security surges.", color: "#e03a32" },
    { id: "tiny", name: "Tiny Room", note: "Less space, faster decisions.", color: "#caa761" },
    { id: "huge", name: "Huge Room", note: "Longer runs, more loot routes.", color: "#f0c35a" },
    { id: "movingWalls", name: "Moving Walls", note: "Vault blocks slide through lanes.", color: "#a98b56" },
    { id: "magnetic", name: "Magnetic Loot", note: "Loot pulls from farther away.", color: "#f6d884" },
    { id: "randomDoor", name: "Random Door", note: "Exit door relocates.", color: "#d24b3e" }
  ];

  const upgradePool = [
    { id: "dash", name: "Faster Dash", note: "Dash recharges faster.", apply: s => s.up.dash += 0.14 },
    { id: "emp", name: "Bigger EMP", note: "EMP disables drones in a wider radius.", apply: s => s.up.emp += 34 },
    { id: "health", name: "More Health", note: "Gain one max health and heal one.", apply: s => { s.maxHp += 1; s.hp = Math.min(s.maxHp, s.hp + 1); } },
    { id: "magnet", name: "Loot Magnet", note: "Loot drifts toward you sooner.", apply: s => s.up.magnet += 25 },
    { id: "slow", name: "Drone Drag", note: "Drones lose a little top speed.", apply: s => s.up.slow += 0.08 },
    { id: "guard", name: "Longer I-Frames", note: "Damage protection lasts longer.", apply: s => s.up.guard += 0.15 }
  ];

  const state = {
    mode: "menu",
    depth: 1,
    money: 0,
    keycards: 0,
    hp: 3,
    maxHp: 3,
    shield: 0,
    emp: 0,
    dashCd: 0,
    inv: 0,
    time: 0,
    alarm: 0,
    best: Number(localStorage.getItem("infiniteVaultBest") || 0),
    muted: localStorage.getItem("infiniteVaultMuted") === "1",
    firstHelp: localStorage.getItem("infiniteVaultHelpSeen") !== "1",
    shake: 0,
    flash: 0,
    roomScale: 1,
    rule: rules[0],
    up: { dash: 0, emp: 0, magnet: 0, slow: 0, guard: 0 },
    floorPattern: null,
    wallPattern: null
  };

  const player = { x: 120, y: H / 2, r: 17, vx: 0, vy: 0, face: 0, moving: false, trail: [] };
  let door = { x: W - 120, y: H / 2, r: 48, open: false, pulse: 0 };
  let loot = [];
  let drones = [];
  let hazards = [];
  let props = [];
  let particles = [];
  let floatText = [];
  let walls = [];
  let last = performance.now();
  let audioCtx = null;

  function loadImages() {
    const entries = Object.entries(ASSETS);
    return Promise.all(entries.map(([key, src]) => new Promise(resolve => {
      const image = new Image();
      image.onload = () => { img[key] = image; resolve(); };
      image.onerror = () => { img[key] = null; resolve(); };
      image.src = src;
    })));
  }

  function rand(a, b) { return a + Math.random() * (b - a); }
  function irand(a, b) { return Math.floor(rand(a, b + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function ang(a, b) { return Math.atan2(b.y - a.y, b.x - a.x); }
  function circleRect(c, r) {
    const nx = clamp(c.x, r.x, r.x + r.w);
    const ny = clamp(c.y, r.y, r.y + r.h);
    return Math.hypot(c.x - nx, c.y - ny) < c.r;
  }
  function drawImageFit(key, x, y, w, h, rot = 0, alpha = 1) {
    const image = img[key];
    if (!image) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.drawImage(image, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove("show"), 1500);
  }

  function play(type) {
    if (state.muted) return;
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const map = {
      loot: [660, 0.05, "triangle", 0.06],
      dash: [180, 0.08, "sawtooth", 0.08],
      hit: [90, 0.14, "square", 0.12],
      alert: [520, 0.12, "square", 0.06],
      emp: [110, 0.35, "sine", 0.18],
      door: [260, 0.28, "triangle", 0.13],
      vault: [70, 0.38, "sine", 0.18]
    }[type] || [300, 0.1, "sine", 0.08];
    osc.type = map[2];
    osc.frequency.setValueAtTime(map[0], now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, map[0] * 1.8), now + map[1]);
    gain.gain.setValueAtTime(map[3], now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + map[1]);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + map[1]);
  }

  function updateStats() {
    const stats = [
      ["uiDepth", "Depth", state.depth],
      ["uiMoney", "Money", state.money],
      ["uiKeycard", "Keys", state.keycards],
      ["uiHealth", "Health", `${state.hp}/${state.maxHp}`],
      ["uiShield", "Shield", state.shield],
      ["uiEmp", "EMP", `${Math.floor(state.emp)}%`],
      ["uiDash", "Dash", state.dashCd <= 0 ? "Ready" : `${Math.ceil(state.dashCd * 10) / 10}s`],
      ["uiRule", "Best", state.best]
    ];
    statsEl.innerHTML = stats.map(([icon, label, value]) => (
      `<span class="stat"><img src="${ASSETS[icon]}" alt=""><span>${label}</span><b>${value}</b></span>`
    )).join("");
    ruleLine.textContent = `Rule: ${state.rule.name} | ${state.rule.note}`;
    ruleLine.style.color = state.rule.color;
    muteBtn.textContent = state.muted ? "Muted" : "Sound";
  }

  function resetRun() {
    Object.assign(state, {
      mode: "play",
      depth: 1,
      money: 0,
      keycards: 0,
      hp: 3,
      maxHp: 3,
      shield: 0,
      emp: 0,
      dashCd: 0,
      inv: 1.2,
      time: 0,
      alarm: 0,
      shake: 0,
      flash: 0,
      rule: rules[0],
      up: { dash: 0, emp: 0, magnet: 0, slow: 0, guard: 0 }
    });
    overlay.classList.remove("show");
    newRoom(true);
    updateStats();
    play("vault");
  }

  function roomBounds() {
    if (state.rule.id === "tiny") return { x: 205, y: 122, w: 870, h: 476 };
    if (state.rule.id === "huge") return { x: 38, y: 42, w: 1204, h: 636 };
    return { x: 70, y: 64, w: 1140, h: 592 };
  }

  function newRoom(first = false) {
    state.time = 0;
    state.alarm = 0;
    if (!first) {
      const nextRules = rules.filter(r => r.id !== state.rule.id && (state.depth > 2 || r.id === "standard"));
      state.rule = state.depth === 1 ? rules[0] : pick(nextRules);
    }
    const b = roomBounds();
    player.x = b.x + 72;
    player.y = b.y + b.h / 2;
    player.vx = 0;
    player.vy = 0;
    player.trail.length = 0;
    player.r = state.rule.id === "tiny" ? 15 : 17;
    state.inv = 1 + state.up.guard;
    state.roomScale = state.rule.id === "huge" ? 1.08 : state.rule.id === "tiny" ? 0.86 : 1;
    state.alarm = state.rule.id === "alarm" ? 33 : 0;
    loot = [];
    drones = [];
    hazards = [];
    props = [];
    particles = [];
    floatText = [];
    walls = [];
    door = placeDoor(b);
    makeWalls(b);
    makeProps(b);
    makeLoot(b);
    makeHazards(b);
    makeDrones(b);
    showToast(state.rule.name);
    updateStats();
  }

  function placeDoor(b) {
    if (state.rule.id === "randomDoor") {
      const side = irand(0, 3);
      if (side === 0) return { x: rand(b.x + 160, b.x + b.w - 120), y: b.y + 30, r: 45, open: false, pulse: 0 };
      if (side === 1) return { x: b.x + b.w - 30, y: rand(b.y + 100, b.y + b.h - 100), r: 45, open: false, pulse: 0 };
      if (side === 2) return { x: rand(b.x + 160, b.x + b.w - 120), y: b.y + b.h - 30, r: 45, open: false, pulse: 0 };
      return { x: b.x + 30, y: rand(b.y + 100, b.y + b.h - 100), r: 45, open: false, pulse: 0 };
    }
    return { x: b.x + b.w - 62, y: b.y + b.h / 2, r: 48, open: false, pulse: 0 };
  }

  function safeSpot(x, y, radius = 48) {
    if (Math.hypot(x - player.x, y - player.y) < 150) return false;
    if (Math.hypot(x - door.x, y - door.y) < 100) return false;
    for (const w of walls) {
      if (circleRect({ x, y, r: radius }, w)) return false;
    }
    return true;
  }

  function makeWalls(b) {
    const count = clamp(3 + Math.floor(state.depth / 3), 3, 8);
    const patterns = ["columns", "bank", "lanes", "cross"];
    const pattern = pick(patterns);
    for (let i = 0; i < count; i++) {
      let w;
      if (pattern === "columns") w = { x: rand(b.x + 230, b.x + b.w - 330), y: rand(b.y + 80, b.y + b.h - 150), w: rand(44, 72), h: rand(82, 145), vx: 0, vy: 0 };
      else if (pattern === "bank") w = { x: b.x + 260 + i * 100, y: i % 2 ? b.y + 115 : b.y + b.h - 170, w: 74, h: 52, vx: 0, vy: 0 };
      else if (pattern === "lanes") w = { x: rand(b.x + 250, b.x + b.w - 310), y: b.y + 110 + (i % 3) * 145, w: rand(118, 180), h: 34, vx: 0, vy: 0 };
      else w = { x: b.x + b.w / 2 - 160 + i * 80, y: b.y + b.h / 2 - 28 + (i % 2) * 74, w: 64, h: 48, vx: 0, vy: 0 };
      if (state.rule.id === "movingWalls") {
        w.baseX = w.x;
        w.baseY = w.y;
        w.phase = rand(0, TAU);
        w.range = rand(25, 72);
      }
      walls.push(w);
    }
  }

  function makeProps(b) {
    const propKeys = ["crate", "goldBarsProp", "cashBagProp", "wires", "vent", "securityPanel", "crackedWall"];
    for (let i = 0; i < 18; i++) {
      const x = rand(b.x + 70, b.x + b.w - 70);
      const y = rand(b.y + 60, b.y + b.h - 60);
      if (safeSpot(x, y, 28)) props.push({ key: pick(propKeys), x, y, s: rand(34, 68), rot: rand(-0.2, 0.2) });
    }
  }

  function makeLoot(b) {
    const count = clamp(7 + Math.floor(state.depth * 1.2) + (state.rule.id === "rich" ? 8 : 0), 7, 24);
    const types = ["cashStack", "cashStack", "goldBar", "diamond", "empCharge", "keycard", "shieldBattery", "mysteryRelic"];
    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 50; tries++) {
        x = rand(b.x + 115, b.x + b.w - 145);
        y = rand(b.y + 80, b.y + b.h - 80);
        if (safeSpot(x, y, 22)) break;
      }
      const type = i === 0 ? "vaultCore" : pick(types);
      const value = type === "diamond" ? 8 : type === "goldBar" ? 5 : type === "vaultCore" ? 10 : 2;
      loot.push({ type, x, y, r: 16, value, spin: rand(0, TAU), needed: type === "vaultCore" || type === "keycard" });
    }
  }

  function makeHazards(b) {
    const count = clamp(4 + Math.floor(state.depth / 2) + (state.rule.id === "laserLock" ? 5 : 0) + (state.rule.id === "rich" ? 2 : 0), 4, 16);
    for (let i = 0; i < count; i++) {
      const x = rand(b.x + 175, b.x + b.w - 180);
      const y = rand(b.y + 80, b.y + b.h - 80);
      if (!safeSpot(x, y, 34)) continue;
      const type = state.rule.id === "laserLock" || Math.random() < 0.38 ? "laser" : Math.random() < 0.55 ? "spike" : "electric";
      if (type === "laser") hazards.push({ type, x, y, len: rand(145, 280), a: Math.random() < 0.5 ? 0 : Math.PI / 2, phase: rand(0, TAU), speed: rand(1.4, 2.4) });
      if (type === "spike") hazards.push({ type, x, y, r: 25, phase: rand(0, TAU) });
      if (type === "electric") hazards.push({ type, x, y, r: 28, phase: rand(0, TAU) });
    }
    if (state.rule.id === "lowGravity" || state.rule.id === "heavyGravity") {
      hazards.push({ type: "gravity", x: b.x + b.w * 0.55, y: b.y + b.h * 0.5, r: 58, phase: 0 });
    }
  }

  function makeDrones(b) {
    const base = clamp(2 + Math.floor(state.depth / 3) + (state.rule.id === "swarm" ? 4 : 0), 2, 9);
    for (let i = 0; i < base; i++) {
      const kind = i % 5 === 0 ? "heavy" : Math.random() < 0.45 ? "hunter" : "patrol";
      const x = rand(b.x + 230, b.x + b.w - 260);
      const y = rand(b.y + 100, b.y + b.h - 100);
      drones.push({
        kind,
        x,
        y,
        r: kind === "heavy" ? 25 : 19,
        vx: rand(-50, 50),
        vy: rand(-50, 50),
        homeX: x,
        homeY: y,
        path: rand(45, 125),
        phase: rand(0, TAU),
        scan: rand(0, TAU),
        stun: 0,
        alert: 0,
        shot: rand(0.3, 1.4)
      });
    }
  }

  function beginUpgrade() {
    state.mode = "upgrade";
    const options = [...upgradePool].sort(() => Math.random() - 0.5).slice(0, 3);
    choiceGrid.innerHTML = options.map((u, i) => `<button class="upgrade" data-i="${i}"><strong>${u.name}</strong>${u.note}</button>`).join("");
    choiceGrid.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => {
        options[Number(btn.dataset.i)].apply(state);
        state.depth += 1;
        overlay.classList.remove("show");
        newRoom();
      };
    });
    overlay.querySelector("h2").textContent = "Pick a vault upgrade.";
    overlay.querySelector("p").textContent = "You cracked the door. Choose one edge before entering the next vault.";
    startBtn.classList.add("hidden");
    restartBtn.classList.add("hidden");
    overlay.classList.add("show");
    play("door");
  }

  function gameOver() {
    state.mode = "over";
    state.best = Math.max(state.best, state.depth);
    localStorage.setItem("infiniteVaultBest", String(state.best));
    choiceGrid.innerHTML = `<button class="upgrade"><strong>Run Summary</strong>Depth ${state.depth}, money ${state.money}, best depth ${state.best}.</button>`;
    overlay.querySelector("h2").textContent = "The vault swallowed the run.";
    overlay.querySelector("p").textContent = "Your local best is saved. The next vault will have different rules.";
    startBtn.classList.add("hidden");
    restartBtn.classList.remove("hidden");
    overlay.classList.add("show");
    updateStats();
  }

  function damage(amount = 1) {
    if (state.inv > 0) return;
    if (state.shield > 0) {
      state.shield -= 1;
      state.inv = 0.55 + state.up.guard;
      burst(player.x, player.y, "#f2c45b", 16);
      play("hit");
      updateStats();
      return;
    }
    state.hp -= amount;
    state.inv = 1.05 + state.up.guard;
    state.shake = 17;
    state.flash = 0.28;
    burst(player.x, player.y, "#c83232", 26);
    text(player.x, player.y - 30, "-1", "#ff5a4c");
    play("hit");
    updateStats();
    if (state.hp <= 0) gameOver();
  }

  function input(dt) {
    let x = 0;
    let y = 0;
    if (keys.has("a") || keys.has("arrowleft")) x -= 1;
    if (keys.has("d") || keys.has("arrowright")) x += 1;
    if (keys.has("w") || keys.has("arrowup")) y -= 1;
    if (keys.has("s") || keys.has("arrowdown")) y += 1;
    if (state.rule.id === "reverse") y *= -1;
    const m = Math.hypot(x, y) || 1;
    x /= m;
    y /= m;
    player.moving = Math.abs(x) + Math.abs(y) > 0;
    if (player.moving) player.face = Math.atan2(y, x);
    const gravity = state.rule.id === "lowGravity" ? 0.93 : state.rule.id === "heavyGravity" ? 0.82 : 0.75;
    const speedMod = (state.rule.id === "flooded" ? 0.72 : 1) * (state.rule.id === "heavyGravity" ? 0.86 : 1);
    const speed = 255 * speedMod;
    player.vx = player.vx * gravity + x * speed * (1 - gravity);
    player.vy = player.vy * gravity + y * speed * (1 - gravity);
    state.dashCd -= dt;
    if ((keys.has(" ") || keys.has("shift")) && state.dashCd <= 0) {
      const dx = x || Math.cos(player.face);
      const dy = y || Math.sin(player.face);
      const force = state.rule.id === "lowGravity" ? 710 : 575;
      player.vx += dx * force;
      player.vy += dy * force;
      state.dashCd = Math.max(0.28, 0.82 - state.up.dash);
      state.inv = Math.max(state.inv, 0.16);
      player.trail.push({ x: player.x, y: player.y, life: 0.45, big: true });
      burst(player.x, player.y, "#f2c45b", 12);
      play("dash");
    }
    if (keys.has("e") && state.emp >= 100) useEmp();
  }

  function useEmp() {
    const radius = 185 + state.up.emp;
    state.emp = 0;
    state.shake = 12;
    drones.forEach(d => {
      if (Math.hypot(d.x - player.x, d.y - player.y) < radius) d.stun = 4.2;
    });
    burst(player.x, player.y, "#f6d884", 52);
    particles.push({ type: "ring", x: player.x, y: player.y, r: 20, max: radius, life: 0.65, color: "#f6d884" });
    showToast("EMP burst");
    play("emp");
    updateStats();
  }

  function update(dt) {
    if (state.mode !== "play") return;
    state.time += dt;
    state.inv -= dt;
    state.flash -= dt;
    state.shake *= 0.86;
    input(dt);
    movePlayer(dt);
    updateLoot(dt);
    updateHazards(dt);
    updateDrones(dt);
    updateParticles(dt);
    updateDoor(dt);
    if (state.rule.id === "alarm") {
      state.alarm -= dt;
      if (state.alarm <= 0) {
        state.alarm = 12;
        makeDrones(roomBounds());
        showToast("Security surge");
        play("alert");
      }
    }
    if (state.rule.id === "empStorm" && Math.random() < dt * 0.18) {
      drones.forEach(d => d.stun = Math.max(d.stun, rand(1.4, 2.7)));
      burst(rand(250, W - 250), rand(130, H - 130), "#f6d884", 24);
    }
    if (state.rule.id === "unstable" && Math.random() < dt * 0.65) {
      const b = roomBounds();
      hazards.push({ type: "spike", x: rand(b.x + 130, b.x + b.w - 130), y: rand(b.y + 80, b.y + b.h - 80), r: 20, phase: 0, temp: 3 });
    }
  }

  function movePlayer(dt) {
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    const b = roomBounds();
    player.x = clamp(player.x, b.x + player.r + 12, b.x + b.w - player.r - 12);
    player.y = clamp(player.y, b.y + player.r + 12, b.y + b.h - player.r - 12);
    for (const w of walls) {
      if (circleRect(player, w)) {
        const cx = clamp(player.x, w.x, w.x + w.w);
        const cy = clamp(player.y, w.y, w.y + w.h);
        const a = Math.atan2(player.y - cy, player.x - cx);
        player.x += Math.cos(a) * 7;
        player.y += Math.sin(a) * 7;
        player.vx *= -0.2;
        player.vy *= -0.2;
      }
    }
    player.trail.push({ x: player.x, y: player.y, life: 0.22, big: false });
    if (player.trail.length > 18) player.trail.shift();
    if (state.rule.id === "movingWalls") {
      walls.forEach(w => {
        w.phase += dt;
        w.x = w.baseX + Math.sin(w.phase) * w.range;
      });
    }
  }

  function updateLoot(dt) {
    for (let i = loot.length - 1; i >= 0; i--) {
      const l = loot[i];
      l.spin += dt * 2.5;
      const pull = 72 + state.up.magnet + (state.rule.id === "magnetic" ? 105 : 0);
      const d = Math.hypot(l.x - player.x, l.y - player.y);
      if (d < pull) {
        const a = Math.atan2(player.y - l.y, player.x - l.x);
        l.x += Math.cos(a) * dt * 170;
        l.y += Math.sin(a) * dt * 170;
      }
      if (d < player.r + l.r) {
        if (l.type === "keycard") state.keycards += 1;
        else if (l.type === "empCharge") state.emp = clamp(state.emp + 35, 0, 100);
        else if (l.type === "shieldBattery") state.shield = clamp(state.shield + 1, 0, 4);
        else state.money += l.value;
        if (l.type === "vaultCore") state.keycards += 1;
        burst(l.x, l.y, l.type === "empCharge" ? "#f6d884" : "#f2c45b", 12);
        text(l.x, l.y - 18, l.type === "keycard" ? "KEY" : `+${l.value || 1}`, "#ffe59a");
        loot.splice(i, 1);
        play("loot");
        updateStats();
      }
    }
  }

  function updateDoor(dt) {
    door.pulse += dt * (door.open ? 5 : 2);
    const neededKeys = state.depth % 3 === 0 ? 2 : 1;
    door.open = loot.filter(l => l.needed).length === 0 && state.keycards >= neededKeys;
    if (door.open && Math.hypot(player.x - door.x, player.y - door.y) < door.r + player.r) {
      state.keycards -= neededKeys;
      state.money += 4 + state.depth;
      state.shake = 20;
      burst(door.x, door.y, "#f2c45b", 42);
      beginUpgrade();
      updateStats();
    }
  }

  function nearLaser(p, h, margin) {
    const half = h.len / 2;
    if (h.a === 0) return Math.abs(p.y - h.y) < margin && p.x > h.x - half && p.x < h.x + half;
    return Math.abs(p.x - h.x) < margin && p.y > h.y - half && p.y < h.y + half;
  }

  function updateHazards(dt) {
    for (const h of hazards) {
      h.phase += dt * (h.speed || 1);
      if (h.temp) h.temp -= dt;
      if (h.type === "laser") {
        const active = Math.sin(h.phase * 2) > (state.rule.id === "laserLock" ? -0.55 : -0.15);
        if (active && nearLaser(player, h, player.r + 8)) damage();
      }
      if (h.type === "spike") {
        const armed = Math.sin(h.phase * 4) > -0.25 || state.rule.id === "heavyGravity";
        if (armed && Math.hypot(player.x - h.x, player.y - h.y) < player.r + h.r) damage();
      }
      if (h.type === "electric") {
        const active = Math.sin(h.phase * 5) > 0;
        if (active && Math.hypot(player.x - h.x, player.y - h.y) < player.r + h.r) damage();
      }
      if (h.type === "gravity") {
        const a = Math.atan2(player.y - h.y, player.x - h.x);
        const d = Math.hypot(player.x - h.x, player.y - h.y);
        if (d < h.r + 80) {
          const force = state.rule.id === "lowGravity" ? 65 : -80;
          player.vx += Math.cos(a) * force * dt;
          player.vy += Math.sin(a) * force * dt;
        }
      }
    }
    hazards = hazards.filter(h => !h.temp || h.temp > 0);
  }

  function updateDrones(dt) {
    const b = roomBounds();
    for (const d of drones) {
      d.phase += dt;
      d.scan += dt * (d.kind === "heavy" ? 1.1 : 1.8);
      d.shot -= dt;
      d.stun -= dt;
      const toPlayer = ang(d, player);
      const pd = Math.hypot(player.x - d.x, player.y - d.y);
      const sees = pd < (d.kind === "hunter" ? 330 : 250) && Math.abs(Math.atan2(Math.sin(toPlayer - d.scan), Math.cos(toPlayer - d.scan))) < 0.55;
      if (sees && d.stun <= 0) {
        d.alert = 0.75;
        if (d.shot <= 0) {
          showToast("Drone alert");
          play("alert");
          d.shot = 2.8;
        }
      }
      if (d.stun <= 0) {
        if (d.kind === "hunter" && (sees || pd < 150)) {
          d.vx += Math.cos(toPlayer) * 180 * dt;
          d.vy += Math.sin(toPlayer) * 180 * dt;
        } else if (d.kind === "heavy") {
          d.vx += Math.cos(d.phase * 0.8) * 55 * dt;
          d.vy += Math.sin(d.phase * 1.1) * 55 * dt;
        } else {
          const tx = d.homeX + Math.cos(d.phase) * d.path;
          const ty = d.homeY + Math.sin(d.phase * 1.3) * d.path * 0.55;
          d.vx += (tx - d.x) * dt * 1.3;
          d.vy += (ty - d.y) * dt * 1.3;
          if (sees) {
            d.vx += Math.cos(toPlayer) * 75 * dt;
            d.vy += Math.sin(toPlayer) * 75 * dt;
          }
        }
      } else {
        d.vx *= 0.9;
        d.vy *= 0.9;
      }
      const max = (d.kind === "heavy" ? 70 : d.kind === "hunter" ? 125 : 98) * (1 - state.up.slow);
      const m = Math.hypot(d.vx, d.vy);
      if (m > max) {
        d.vx = d.vx / m * max;
        d.vy = d.vy / m * max;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < b.x + 40 || d.x > b.x + b.w - 40) d.vx *= -1;
      if (d.y < b.y + 40 || d.y > b.y + b.h - 40) d.vy *= -1;
      d.x = clamp(d.x, b.x + 40, b.x + b.w - 40);
      d.y = clamp(d.y, b.y + 40, b.y + b.h - 40);
      d.alert -= dt;
      if (pd < d.r + player.r && d.stun <= 0) damage();
    }
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      particles.push({ type: "dot", x, y, vx: rand(-160, 160), vy: rand(-160, 160), r: rand(2, 5), life: rand(0.28, 0.78), color });
    }
  }

  function text(x, y, value, color) {
    floatText.push({ x, y, value, color, life: 0.9 });
  }

  function updateParticles(dt) {
    particles.forEach(p => {
      p.life -= dt;
      if (p.type === "ring") p.r += (p.max - p.r) * dt * 6;
      else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
    });
    particles = particles.filter(p => p.life > 0);
    floatText.forEach(t => { t.y -= dt * 34; t.life -= dt; });
    floatText = floatText.filter(t => t.life > 0);
  }

  function draw() {
    const sx = state.shake ? rand(-state.shake, state.shake) : 0;
    const sy = state.shake ? rand(-state.shake, state.shake) : 0;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.clearRect(-40, -40, W + 80, H + 80);
    drawRoom();
    drawHazards();
    drawDoor();
    drawLoot();
    drawDrones();
    drawPlayer();
    drawParticles();
    drawRuleOverlays();
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(200, 50, 50, ${state.flash})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function drawRoom() {
    const b = roomBounds();
    if (!state.floorPattern && img.floorTexture) state.floorPattern = ctx.createPattern(img.floorTexture, "repeat");
    if (!state.wallPattern && img.wallTexture) state.wallPattern = ctx.createPattern(img.wallTexture, "repeat");
    ctx.fillStyle = "#070605";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.fillStyle = state.floorPattern || "#17120f";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = "rgba(255, 210, 106, 0.2)";
    for (let x = b.x; x < b.x + b.w; x += 96) ctx.fillRect(x, b.y, 2, b.h);
    for (let y = b.y; y < b.y + b.h; y += 96) ctx.fillRect(b.x, y, b.w, 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(242, 196, 91, 0.7)";
    ctx.lineWidth = 10;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.lineWidth = 28;
    ctx.strokeStyle = state.wallPattern || "#1f1814";
    ctx.strokeRect(b.x - 14, b.y - 14, b.w + 28, b.h + 28);
    ctx.strokeStyle = "rgba(198, 50, 50, 0.44)";
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x + 18, b.y + 18, b.w - 36, b.h - 36);
    ctx.restore();
    props.forEach(p => drawImageFit(p.key, p.x, p.y, p.s, p.s, p.rot, 0.88));
    walls.forEach(w => {
      drawImageFit("crate", w.x + w.w / 2, w.y + w.h / 2, Math.max(60, w.w + 16), Math.max(52, w.h + 18), 0, 0.95);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.42)";
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    });
    ctx.fillStyle = "rgba(255, 235, 184, 0.35)";
    ctx.font = "900 14px Inter, Arial";
    ctx.fillText(`DEPTH ${state.depth}`, b.x + 26, b.y + 34);
  }

  function drawHazards() {
    hazards.forEach(h => {
      if (h.type === "laser") {
        const active = Math.sin(h.phase * 2) > (state.rule.id === "laserLock" ? -0.55 : -0.15);
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.a);
        ctx.globalAlpha = active ? 0.95 : 0.26;
        ctx.shadowColor = "#c83232";
        ctx.shadowBlur = active ? 20 : 0;
        drawImageFit("laserBeam", 0, 0, h.len, 22, 0, 1);
        drawImageFit("laserEmitter", -h.len / 2, 0, 44, 44, 0, 1);
        drawImageFit("laserEmitter", h.len / 2, 0, 44, 44, Math.PI, 1);
        ctx.restore();
      }
      if (h.type === "spike") drawImageFit("spikeTrap", h.x, h.y, 62, 62, Math.sin(h.phase) * 0.1, Math.sin(h.phase * 4) > -0.25 ? 1 : 0.58);
      if (h.type === "electric") drawImageFit("electricTile", h.x, h.y, 68, 68, 0, Math.sin(h.phase * 5) > 0 ? 1 : 0.45);
      if (h.type === "gravity") drawImageFit("gravityAnomaly", h.x, h.y, 118, 118, h.phase, 0.9);
    });
  }

  function drawDoor() {
    door.pulse += 0.008;
    if (door.open) drawImageFit("doorOpeningEffect", door.x, door.y, 125 + Math.sin(door.pulse) * 18, 125 + Math.sin(door.pulse) * 18, 0, 0.86);
    drawImageFit(door.open ? "innerVaultDoor" : "vaultDoor", door.x, door.y, 112, 112, Math.sin(door.pulse) * 0.02, 1);
    if (!door.open) {
      ctx.fillStyle = "rgba(198, 50, 50, 0.9)";
      ctx.beginPath();
      ctx.arc(door.x, door.y - 58, 7 + Math.sin(door.pulse * 4) * 2, 0, TAU);
      ctx.fill();
    }
  }

  function drawLoot() {
    loot.forEach(l => drawImageFit(l.type, l.x, l.y, l.type === "vaultCore" ? 48 : 38, l.type === "vaultCore" ? 48 : 38, l.spin * 0.12, 1));
  }

  function drawDrones() {
    drones.forEach(d => {
      const stunned = d.stun > 0;
      const scanA = d.kind === "patrol" ? d.scan : ang(d, player);
      if (!stunned) {
        ctx.save();
        ctx.globalAlpha = d.alert > 0 ? 0.25 : 0.13;
        ctx.fillStyle = d.kind === "hunter" ? "#c83232" : "#f2c45b";
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.arc(d.x, d.y, d.kind === "heavy" ? 210 : 175, scanA - 0.48, scanA + 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      drawImageFit("droneShadow", d.x + 7, d.y + 12, d.r * 3.2, d.r * 1.5, 0, 0.35);
      const key = stunned ? "disabledDrone" : d.kind === "hunter" ? "hunterDrone" : d.kind === "heavy" ? "heavyDrone" : "patrolDrone";
      drawImageFit(key, d.x, d.y, d.r * 3.2, d.r * 3.2, d.scan * 0.15, 1);
      if (d.alert > 0) drawImageFit("droneAlert", d.x, d.y - d.r - 28, 34, 34, 0, d.alert);
    });
  }

  function drawPlayer() {
    player.trail.forEach(t => drawImageFit(t.big ? "dashEffect" : "dashEffect", t.x, t.y, t.big ? 86 : 42, t.big ? 42 : 22, player.face, t.life));
    drawImageFit(player.moving ? "thiefRun" : "thiefIdle", player.x, player.y, 58, 58, player.face, state.inv > 0 && Math.sin(performance.now() / 55) > 0 ? 0.55 : 1);
    if (state.shield > 0) {
      ctx.strokeStyle = "rgba(242, 196, 91, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r + 12, 0, TAU);
      ctx.stroke();
    }
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = clamp(p.life * 1.8, 0, 1);
      if (p.type === "ring") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    });
    floatText.forEach(t => {
      ctx.save();
      ctx.globalAlpha = t.life;
      ctx.fillStyle = t.color;
      ctx.font = "900 22px Inter, Arial";
      ctx.textAlign = "center";
      ctx.fillText(t.value, t.x, t.y);
      ctx.restore();
    });
  }

  function drawRuleOverlays() {
    if (state.rule.id === "lightsOut") {
      ctx.save();
      const g = ctx.createRadialGradient(player.x, player.y, 78, player.x, player.y, 300);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.5, "rgba(0,0,0,0.55)");
      g.addColorStop(1, "rgba(0,0,0,0.92)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      drawImageFit("fogOverlay", W / 2, H / 2, W, H, 0, 0.25);
      ctx.restore();
    }
    if (state.rule.id === "flooded") drawImageFit("floodOverlay", W / 2, H * 0.67, W, H * 0.6, 0, 0.42);
    if (state.rule.id === "alarm") {
      ctx.fillStyle = "rgba(198, 50, 50, 0.08)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffd76f";
      ctx.font = "900 22px Inter, Arial";
      ctx.fillText(`ALARM ${Math.ceil(state.alarm)}`, 42, H - 42);
    }
  }

  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function showHelp() {
    choiceGrid.innerHTML = `
      <button class="upgrade"><strong>Move</strong>WASD or arrow keys.</button>
      <button class="upgrade"><strong>Dash</strong>Space or Shift. Dash through bad positions, not through walls.</button>
      <button class="upgrade"><strong>EMP</strong>Press E at 100 percent charge to disable nearby drones.</button>
    `;
    overlay.querySelector("h2").textContent = "Controls";
    overlay.querySelector("p").textContent = "Collect loot and keycards, then enter the glowing vault door. Every room changes the rules.";
    startBtn.classList.remove("hidden");
    restartBtn.classList.add("hidden");
    overlay.classList.add("show");
    localStorage.setItem("infiniteVaultHelpSeen", "1");
  }

  function pauseToggle() {
    if (state.mode === "play") {
      state.mode = "pause";
      choiceGrid.innerHTML = `<button class="upgrade"><strong>Paused</strong>Your run is waiting inside the vault.</button>`;
      overlay.querySelector("h2").textContent = "Paused";
      overlay.querySelector("p").textContent = "Resume when ready.";
      startBtn.textContent = "Resume";
      startBtn.classList.remove("hidden");
      restartBtn.classList.remove("hidden");
      overlay.classList.add("show");
    } else if (state.mode === "pause") {
      state.mode = "play";
      startBtn.textContent = "Start Heist";
      overlay.classList.remove("show");
    }
  }

  startBtn.onclick = () => {
    if (state.mode === "pause") pauseToggle();
    else resetRun();
  };
  restartBtn.onclick = resetRun;
  helpBtn.onclick = showHelp;
  pauseBtn.onclick = pauseToggle;
  muteBtn.onclick = () => {
    state.muted = !state.muted;
    localStorage.setItem("infiniteVaultMuted", state.muted ? "1" : "0");
    updateStats();
  };
  addEventListener("keydown", e => {
    const key = e.key.toLowerCase();
    keys.add(key);
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) e.preventDefault();
    if (key === "p" || key === "escape") pauseToggle();
  });
  addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));

  loadImages().then(() => {
    updateStats();
    if (state.firstHelp) showHelp();
    requestAnimationFrame(loop);
  });
})();
