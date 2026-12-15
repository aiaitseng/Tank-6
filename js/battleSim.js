import { SERIES_STYLES } from './charts.js';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function hasHardKillAps(apsText) {
  const s = String(apsText || '');
  if (/^無$/.test(s.trim())) return false;
  return /trophy|strikeshield|afghanit|akkor|kaps|zaslon|arena|硬殺傷/i.test(s);
}

function hasSoftKillAps(apsText) {
  const s = String(apsText || '');
  return /jd-3|galix|varta|obra-3|alwcs|barage|光電干擾|雷射告警|軟殺傷/i.test(s);
}

function createVirtualTargetTank() {
  return {
    id: '__target_drone__',
    nameZh: '靶場假想敵裝甲目標',
    countryZh: '模擬測評',
    caliberMm: 120,
    maxSpeedKmh: 58,
    autoloader: false,
    aps: '無',
    ratings: {
      firepower: 76,
      protection: 78,
      mobility: 72,
      electronics: 74,
      logistics: 80
    }
  };
}

function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  const minX = rect.x;
  const maxX = rect.x + rect.w;
  const minY = rect.y;
  const maxY = rect.y + rect.h;

  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;

  const checks = [
    [-dx, x1 - minX],
    [dx, maxX - x1],
    [-dy, y1 - minY],
    [dy, maxY - y1]
  ];

  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-6) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

export function createBattleSimulation(canvasEl, tanksList, onUpdate) {
  if (!canvasEl || !Array.isArray(tanksList) || tanksList.length === 0) {
    return null;
  }

  const ctx = canvasEl.getContext('2d');
  if (!ctx) return null;

  const isSingleMode = tanksList.length === 1;
  const roster = isSingleMode ? [tanksList[0], createVirtualTargetTank()] : tanksList.slice(0, 3);

  const WORLD_W = 640;
  const WORLD_H = 360;

  // Tactical proving ground cover berms
  const obstacles = [
    { x: 205, y: 92, w: 58, h: 42, label: '地形掩體 A' },
    { x: 378, y: 218, w: 62, h: 44, label: '地形掩體 B' },
    { x: 294, y: 158, w: 52, h: 36, label: '中央土堤' }
  ];

  let speedMultiplier = 1;
  let running = true;
  let finished = false;
  let elapsedSec = 0;
  let winner = null;
  let frameId = 0;
  let lastTime = performance.now();
  let uiEmitAccum = 0;

  let units = [];
  let projectiles = [];
  let effects = [];
  let smokeParticles = [];
  let trackMarks = [];
  let logs = [];

  function pushLog(message, tone = 'info') {
    const timeTag = elapsedSec.toFixed(1).padStart(4, '0');
    logs.unshift({ time: `${timeTag}s`, message, tone });
    if (logs.length > 8) {
      logs.length = 8;
    }
  }

  function buildInitialState() {
    const isDark = document.documentElement.classList.contains('dark');
    const spawns =
      roster.length === 2
        ? [
            { x: 96, y: WORLD_H * 0.52, angle: 0 },
            { x: WORLD_W - 96, y: WORLD_H * 0.48, angle: Math.PI }
          ]
        : [
            { x: 94, y: 84, angle: 0.48 },
            { x: WORLD_W - 94, y: 92, angle: Math.PI - 0.5 },
            { x: WORLD_W * 0.5, y: WORLD_H - 64, angle: -Math.PI / 2 }
          ];

    units = roster.map((tank, idx) => {
      const style = SERIES_STYLES[idx % SERIES_STYLES.length];
      const color = isDark ? style.darkColor : style.color;
      const prot = tank.ratings?.protection || 78;
      const fire = tank.ratings?.firepower || 78;
      const mob = tank.ratings?.mobility || 75;
      const elec = tank.ratings?.electronics || 75;

      const maxHp = clamp(Math.round(92 + (prot - 55) * 1.45), 95, 168);
      const speedPx = clamp(24 + ((tank.maxSpeedKmh || 65) - 45) * 0.58 + (mob - 65) * 0.25, 22, 54);
      const reloadTime = clamp(
        (tank.autoloader ? 2.25 : 2.85) - (elec - 70) * 0.015,
        1.75,
        3.4
      );
      const baseDmg = clamp(21 + ((tank.caliberMm || 120) - 105) * 0.36 + (fire - 75) * 0.32, 18, 38);
      const accuracy = clamp(0.64 + (elec - 70) * 0.0085, 0.56, 0.92);
      const hardAps = hasHardKillAps(tank.aps);
      const softAps = !hardAps && hasSoftKillAps(tank.aps);

      const sp = spawns[idx];
      return {
        index: idx,
        id: tank.id,
        nameZh: tank.nameZh,
        caliberMm: tank.caliberMm || 120,
        isVirtual: Boolean(tank.id === '__target_drone__'),
        color,
        dash: style.dash,
        x: sp.x,
        y: sp.y,
        hullAngle: sp.angle,
        turretAngle: sp.angle,
        vx: 0,
        vy: 0,
        hp: maxHp,
        maxHp,
        speedPx,
        reloadTime,
        cooldown: 0.6 + idx * 0.45,
        baseDmg,
        accuracy,
        protectionScore: prot,
        hardApsLeft: hardAps ? 2 : 0,
        softApsLeft: softAps ? 1 : 0,
        recoil: 0,
        trackTimer: 0,
        strafeDir: idx % 2 === 0 ? 1 : -1,
        strafeTimer: 1.5 + idx * 0.8,
        shotsFired: 0,
        hits: 0,
        kills: 0,
        alive: true
      };
    });

    projectiles = [];
    effects = [];
    smokeParticles = [];
    trackMarks = [];
    logs = [];
    elapsedSec = 0;
    finished = false;
    winner = null;

    pushLog(
      isSingleMode
        ? `${units[0].nameZh} 進入實戰射擊靶場，與模擬裝甲目標展開交戰。`
        : `${units.map((u) => u.nameZh).join(' vs ')} 進入模擬測試場交戰。`,
      'info'
    );
    emitUpdate();
  }

  function emitUpdate() {
    if (typeof onUpdate !== 'function') return;
    onUpdate({
      running,
      finished,
      speed: speedMultiplier,
      elapsedSec,
      winner: winner ? { id: winner.id, nameZh: winner.nameZh, color: winner.color } : null,
      units: units.map((u) => ({
        id: u.id,
        nameZh: u.nameZh,
        color: u.color,
        hp: Math.max(0, Math.round(u.hp)),
        maxHp: u.maxHp,
        pct: Math.max(0, Math.round((u.hp / u.maxHp) * 100)),
        alive: u.alive,
        hits: u.hits,
        shotsFired: u.shotsFired,
        kills: u.kills,
        apsLeft: u.hardApsLeft + u.softApsLeft,
        apsLabel: u.hardApsLeft > 0 ? '硬殺APS' : u.softApsLeft > 0 ? '干擾防禦' : '純裝甲'
      })),
      logs: [...logs]
    });
  }

  function resolveObstacleCollision(unit) {
    const r = 17;
    unit.x = clamp(unit.x, 30, WORLD_W - 30);
    unit.y = clamp(unit.y, 30, WORLD_H - 30);

    for (const obs of obstacles) {
      const closestX = clamp(unit.x, obs.x, obs.x + obs.w);
      const closestY = clamp(unit.y, obs.y, obs.y + obs.h);
      const dx = unit.x - closestX;
      const dy = unit.y - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq) || 0.01;
        const push = r - dist;
        unit.x += (dx / dist) * push;
        unit.y += (dy / dist) * push;
      }
    }
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    for (const obs of obstacles) {
      if (segmentIntersectsRect(x1, y1, x2, y2, obs)) {
        return false;
      }
    }
    return true;
  }

  function fireShot(shooter, target) {
    shooter.cooldown = shooter.reloadTime;
    shooter.recoil = 7;
    shooter.shotsFired += 1;

    const muzzleLen = shooter.caliberMm >= 130 ? 24 : 21;
    const mx = shooter.x + Math.cos(shooter.turretAngle) * muzzleLen;
    const my = shooter.y + Math.sin(shooter.turretAngle) * muzzleLen;

    // Slight ballistic spread based on electronics & movement
    const spreadRad = (1 - shooter.accuracy) * 0.24;
    const jitter = (Math.random() - 0.5) * spreadRad;
    const shotAngle = shooter.turretAngle + jitter;
    const projSpeed = 350;

    projectiles.push({
      ownerIndex: shooter.index,
      targetIndex: target.index,
      x: mx,
      y: my,
      prevX: mx,
      prevY: my,
      vx: Math.cos(shotAngle) * projSpeed,
      vy: Math.sin(shotAngle) * projSpeed,
      damage: shooter.baseDmg * (0.9 + Math.random() * 0.22),
      color: shooter.color,
      life: 2.2
    });

    effects.push({
      type: 'muzzle',
      x: mx,
      y: my,
      angle: shooter.turretAngle,
      age: 0,
      maxAge: 0.16,
      color: '#ffbe55'
    });
  }

  function stepSimulation(dt) {
    if (finished) {
      // Keep ambient smoke drifting on wreckages
      for (let i = smokeParticles.length - 1; i >= 0; i--) {
        const p = smokeParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 7 * dt;
        p.age += dt;
        if (p.age >= p.maxAge) smokeParticles.splice(i, 1);
      }
      return;
    }

    elapsedSec += dt;

    const aliveUnits = units.filter((u) => u.alive);
    if (aliveUnits.length <= 1) {
      finished = true;
      winner = aliveUnits[0] || null;
      if (winner) {
        pushLog(`模擬戰結束！${winner.nameZh} 取得戰場優勢勝出。`, 'win');
      } else {
        pushLog('模擬戰結束！雙方機體皆已失去作戰能力。', 'win');
      }
      emitUpdate();
      return;
    }

    // Update each unit
    for (const unit of units) {
      if (!unit.alive) {
        if (Math.random() < dt * 4.5) {
          smokeParticles.push({
            x: unit.x + (Math.random() - 0.5) * 10,
            y: unit.y + (Math.random() - 0.5) * 10,
            vx: 4 + Math.random() * 6,
            vy: -12 - Math.random() * 8,
            r: 4,
            age: 0,
            maxAge: 1.4
          });
        }
        continue;
      }

      unit.recoil = Math.max(0, unit.recoil - dt * 24);
      unit.cooldown = Math.max(0, unit.cooldown - dt);
      unit.strafeTimer -= dt;
      if (unit.strafeTimer <= 0) {
        unit.strafeDir *= -1;
        unit.strafeTimer = 1.6 + Math.random() * 1.4;
      }

      // Acquire closest living opponent
      let target = null;
      let bestDist = Infinity;
      for (const other of aliveUnits) {
        if (other.index === unit.index) continue;
        const d = Math.hypot(other.x - unit.x, other.y - unit.y);
        if (d < bestDist) {
          bestDist = d;
          target = other;
        }
      }
      if (!target) continue;

      const toTargetAngle = Math.atan2(target.y - unit.y, target.x - unit.x);
      const losClear = hasLineOfSight(unit.x, unit.y, target.x, target.y);

      // Desired tactical maneuver: close to optimal combat range (~185px) and flank perpendicular
      const idealDist = 185;
      let moveAngle = toTargetAngle;
      if (!losClear) {
        moveAngle = toTargetAngle + unit.strafeDir * 0.92;
      } else if (bestDist < idealDist - 30) {
        moveAngle = toTargetAngle + unit.strafeDir * 1.35;
      } else if (bestDist > idealDist + 55) {
        moveAngle = toTargetAngle + unit.strafeDir * 0.42;
      } else {
        moveAngle = toTargetAngle + unit.strafeDir * (Math.PI * 0.48);
      }

      // Soft wall repulsion
      const margin = 52;
      let steerX = Math.cos(moveAngle);
      let steerY = Math.sin(moveAngle);
      if (unit.x < margin) steerX += 1.2;
      if (unit.x > WORLD_W - margin) steerX -= 1.2;
      if (unit.y < margin) steerY += 1.2;
      if (unit.y > WORLD_H - margin) steerY -= 1.2;

      const desiredHull = Math.atan2(steerY, steerX);
      const hullDiff = normalizeAngle(desiredHull - unit.hullAngle);
      unit.hullAngle += clamp(hullDiff, -2.2 * dt, 2.2 * dt);

      const moveFactor = unit.isVirtual ? 0.55 : 1;
      unit.vx = Math.cos(unit.hullAngle) * unit.speedPx * moveFactor;
      unit.vy = Math.sin(unit.hullAngle) * unit.speedPx * moveFactor;
      unit.x += unit.vx * dt;
      unit.y += unit.vy * dt;
      resolveObstacleCollision(unit);

      // Unit-unit separation
      for (const other of aliveUnits) {
        if (other.index === unit.index) continue;
        const dx = unit.x - other.x;
        const dy = unit.y - other.y;
        const dist = Math.hypot(dx, dy) || 0.1;
        if (dist < 42) {
          const push = (42 - dist) * 0.5;
          unit.x += (dx / dist) * push;
          unit.y += (dy / dist) * push;
        }
      }

      // Track marks
      unit.trackTimer += dt;
      if (unit.trackTimer >= 0.14) {
        unit.trackTimer = 0;
        trackMarks.push({ x: unit.x, y: unit.y, angle: unit.hullAngle, life: 3.4 });
        if (trackMarks.length > 90) trackMarks.shift();
      }

      // Lead target slightly and slew turret
      const leadTime = bestDist / 350;
      const leadX = target.x + target.vx * leadTime * 0.55;
      const leadY = target.y + target.vy * leadTime * 0.55;
      const desiredTurret = Math.atan2(leadY - unit.y, leadX - unit.x);
      const turretDiff = normalizeAngle(desiredTurret - unit.turretAngle);
      unit.turretAngle += clamp(turretDiff, -2.9 * dt, 2.9 * dt);

      if (unit.cooldown <= 0 && Math.abs(turretDiff) < 0.18 && losClear) {
        fireShot(unit, target);
      }
    }

    // Step projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.life <= 0 || p.x < 0 || p.x > WORLD_W || p.y < 0 || p.y > WORLD_H) {
        projectiles.splice(i, 1);
        continue;
      }

      // Obstacle impact
      let hitObs = false;
      for (const obs of obstacles) {
        if (p.x >= obs.x && p.x <= obs.x + obs.w && p.y >= obs.y && p.y <= obs.y + obs.h) {
          effects.push({ type: 'spark', x: p.x, y: p.y, age: 0, maxAge: 0.25, color: '#c4b89c', label: '' });
          hitObs = true;
          break;
        }
      }
      if (hitObs) {
        projectiles.splice(i, 1);
        continue;
      }

      // Tank collision / APS check
      let consumed = false;
      for (const target of units) {
        if (!target.alive || target.index === p.ownerIndex) continue;
        const dist = Math.hypot(p.x - target.x, p.y - target.y);

        // Hard-kill APS intercept bubble at ~28px
        if (dist < 28 && target.hardApsLeft > 0) {
          target.hardApsLeft -= 1;
          effects.push({
            type: 'aps',
            x: (p.x + target.x) * 0.5,
            y: (p.y + target.y) * 0.5,
            age: 0,
            maxAge: 0.48,
            color: '#4ea8de',
            label: 'APS 攔截'
          });
          pushLog(`${target.nameZh} 主動防禦系統成功攔截來襲砲彈（剩餘 ${target.hardApsLeft} 次）。`, 'aps');
          consumed = true;
          break;
        }

        if (dist < 16) {
          const shooter = units[p.ownerIndex];
          shooter.hits += 1;

          // Soft-kill deflection or angled composite ricochet chance
          const impactAngle = Math.atan2(p.prevY - target.y, p.prevX - target.x);
          const frontalDiff = Math.abs(normalizeAngle(impactAngle - target.hullAngle));
          const isFrontalHit = frontalDiff < 0.72;

          let finalDmg = p.damage;
          let outcomeText = '';
          let outcomeColor = '#e0644a';

          if (target.softApsLeft > 0 && Math.random() < 0.75) {
            target.softApsLeft -= 1;
            finalDmg = Math.round(p.damage * 0.25);
            outcomeText = `干擾偏折 -${finalDmg}`;
            outcomeColor = '#5aa9e6';
            pushLog(`${target.nameZh} 啟動軟殺傷干擾與煙霧，使命中威力大幅衰減（-${finalDmg}）。`, 'aps');
          } else if (isFrontalHit && Math.random() < clamp((target.protectionScore - 62) * 0.011, 0.12, 0.42)) {
            finalDmg = Math.round(p.damage * 0.42);
            outcomeText = `複合裝甲抗穿 -${finalDmg}`;
            outcomeColor = '#e2a336';
            pushLog(`${shooter.nameZh} 命中 ${target.nameZh} 正面重甲區，裝甲有效削弱動能（-${finalDmg}）。`, 'deflect');
          } else {
            finalDmg = Math.round(p.damage);
            outcomeText = `貫穿 -${finalDmg}`;
            pushLog(`${shooter.nameZh} 主砲精準貫穿 ${target.nameZh}（-${finalDmg}）。`, 'hit');
          }

          target.hp = Math.max(0, target.hp - finalDmg);
          effects.push({
            type: 'hit',
            x: target.x,
            y: target.y - 12,
            age: 0,
            maxAge: 0.78,
            color: outcomeColor,
            label: outcomeText
          });

          if (target.hp <= 0) {
            target.alive = false;
            shooter.kills += 1;
            effects.push({
              type: 'boom',
              x: target.x,
              y: target.y,
              age: 0,
              maxAge: 0.7,
              color: '#ff7043',
              label: ''
            });
            pushLog(`${target.nameZh} 裝甲歸零，已退出戰鬥！`, 'kill');
          }
          consumed = true;
          break;
        }
      }

      if (consumed) {
        projectiles.splice(i, 1);
      }
    }

    // Update effects & track fade
    for (let i = effects.length - 1; i >= 0; i--) {
      effects[i].age += dt;
      if (effects[i].age >= effects[i].maxAge) effects.splice(i, 1);
    }
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const s = smokeParticles[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.r += 7 * dt;
      s.age += dt;
      if (s.age >= s.maxAge) smokeParticles.splice(i, 1);
    }
    for (let i = trackMarks.length - 1; i >= 0; i--) {
      trackMarks[i].life -= dt;
      if (trackMarks[i].life <= 0) trackMarks.splice(i, 1);
    }
  }

  function renderFrame() {
    const isDark = document.documentElement.classList.contains('dark');
    const bg = isDark ? '#141714' : '#ece8dc';
    const gridCol = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(26,27,24,0.07)';
    const ringCol = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(26,27,24,0.10)';
    const obsFill = isDark ? '#282d27' : '#d2cbb9';
    const obsStroke = isDark ? '#4a5248' : '#a8a08c';
    const textCol = isDark ? '#e6e4dd' : '#1a1b18';
    const mutedCol = isDark ? '#9ea398' : '#65665d';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = WORLD_W * dpr;
    const targetH = WORLD_H * dpr;
    if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
      canvasEl.width = targetW;
      canvasEl.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Arena Background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // Topographic Tactical Grid
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    for (let x = 40; x < WORLD_W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_H);
      ctx.stroke();
    }
    for (let y = 40; y < WORLD_H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_W, y);
      ctx.stroke();
    }

    // Concentric Range Rings
    ctx.strokeStyle = ringCol;
    ctx.setLineDash([4, 4]);
    [95, 180, 265].forEach((radius) => {
      ctx.beginPath();
      ctx.arc(WORLD_W / 2, WORLD_H / 2, radius, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Track Marks
    for (const tm of trackMarks) {
      ctx.save();
      ctx.translate(tm.x, tm.y);
      ctx.rotate(tm.angle);
      ctx.fillStyle = isDark
        ? `rgba(255,255,255,${(tm.life / 3.4) * 0.08})`
        : `rgba(60,55,44,${(tm.life / 3.4) * 0.14})`;
      ctx.fillRect(-10, -10, 6, 3);
      ctx.fillRect(-10, 7, 6, 3);
      ctx.restore();
    }

    // Terrain Cover Obstacles
    for (const obs of obstacles) {
      ctx.fillStyle = obsFill;
      ctx.strokeStyle = obsStroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = mutedCol;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(obs.label, obs.x + obs.w / 2, obs.y + obs.h / 2 + 3);
    }

    // Units (Draw wrecked first, alive on top)
    const drawOrder = [...units].sort((a, b) => Number(a.alive) - Number(b.alive));
    for (const u of drawOrder) {
      ctx.save();
      ctx.translate(u.x, u.y);

      // Chassis Hull
      ctx.save();
      ctx.rotate(u.hullAngle);
      ctx.fillStyle = isDark ? '#1a1c1a' : '#353730';
      ctx.fillRect(-16, -12.5, 32, 4.5);
      ctx.fillRect(-16, 8, 32, 4.5);

      ctx.fillStyle = u.alive ? u.color : isDark ? '#3a3c39' : '#7b7c74';
      ctx.strokeStyle = isDark ? '#101210' : '#1f211c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-14, -9.5, 28, 19, 3);
      ctx.fill();
      ctx.stroke();

      // Front hull chevron
      if (u.alive) {
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(8, -4.5);
        ctx.lineTo(12, 0);
        ctx.lineTo(8, 4.5);
        ctx.stroke();
      }
      ctx.restore();

      // Turret & Recoiling Main Gun
      ctx.save();
      ctx.rotate(u.turretAngle);
      const barrelLen = u.caliberMm >= 130 ? 25 : 21;
      ctx.fillStyle = isDark ? '#c5c7c0' : '#2a2c27';
      ctx.fillRect(4 - u.recoil, -1.8, barrelLen, 3.6);

      ctx.fillStyle = u.alive ? u.color : isDark ? '#2c2e2b' : '#686961';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-8, -6.5, 16, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();

      // Overhead Compact Tag + HP Bar
      ctx.save();
      const labelY = u.y - 23;
      const barW = 42;
      const hpPct = clamp(u.hp / u.maxHp, 0, 1);

      ctx.fillStyle = isDark ? 'rgba(18,20,18,0.82)' : 'rgba(255,255,255,0.88)';
      ctx.fillRect(u.x - barW / 2 - 2, labelY - 13, barW + 4, 18);

      ctx.fillStyle = textCol;
      ctx.font = '600 10px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      const shortName = u.nameZh.length > 9 ? `${u.nameZh.slice(0, 9)}…` : u.nameZh;
      ctx.fillText(shortName, u.x, labelY - 3);

      ctx.fillStyle = isDark ? '#2e332d' : '#d8d3c5';
      ctx.fillRect(u.x - barW / 2, labelY + 1, barW, 3.5);
      ctx.fillStyle = u.alive ? u.color : '#8a8a80';
      ctx.fillRect(u.x - barW / 2, labelY + 1, barW * hpPct, 3.5);
      ctx.restore();
    }

    // Smoke Particles
    for (const s of smokeParticles) {
      const alpha = (1 - s.age / s.maxAge) * 0.42;
      ctx.fillStyle = `rgba(90, 92, 88, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // APFSDS Projectiles
    for (const p of projectiles) {
      ctx.strokeStyle = '#ffae38';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Impact / APS / Explosion Effects & Floating Combat Text
    for (const fx of effects) {
      const prog = fx.age / fx.maxAge;
      const alpha = 1 - prog;
      if (fx.type === 'muzzle') {
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.rotate(fx.angle);
        ctx.fillStyle = `rgba(255, 200, 90, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(6, 0, 9 * (1 - prog * 0.5), 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (fx.type === 'aps') {
        ctx.strokeStyle = `rgba(78, 168, 222, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 6 + prog * 18, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === 'boom') {
        ctx.fillStyle = `rgba(235, 96, 48, ${(alpha * 0.65).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 8 + prog * 26, 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.type === 'spark') {
        ctx.fillStyle = `rgba(210, 195, 160, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 4 + prog * 7, 0, Math.PI * 2);
        ctx.fill();
      }

      if (fx.label) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fx.color || '#ffffff';
        ctx.font = '700 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(fx.label, fx.x, fx.y - prog * 18);
        ctx.restore();
      }
    }

    // Top-right Simulation Time & Speed Stamp
    ctx.fillStyle = mutedCol;
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(
      `T+${elapsedSec.toFixed(1)}s · ${speedMultiplier}×`,
      WORLD_W - 12,
      20
    );

    if (finished && winner) {
      ctx.fillStyle = isDark ? 'rgba(20, 23, 20, 0.84)' : 'rgba(249, 248, 245, 0.88)';
      ctx.fillRect(WORLD_W / 2 - 150, 14, 300, 30);
      ctx.strokeStyle = winner.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(WORLD_W / 2 - 150, 14, 300, 30);
      ctx.fillStyle = textCol;
      ctx.font = '700 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`模擬結束 · ${winner.nameZh} 勝出`, WORLD_W / 2, 33);
    }

    ctx.restore();
  }

  function tick(now) {
    if (stopped) return;
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (running) {
      const simDt = rawDt * speedMultiplier;
      stepSimulation(simDt);
      uiEmitAccum += rawDt;
      if (uiEmitAccum >= 0.18) {
        uiEmitAccum = 0;
        emitUpdate();
      }
    }

    renderFrame();
    frameId = requestAnimationFrame(tick);
  }

  let stopped = false;
  buildInitialState();
  lastTime = performance.now();
  frameId = requestAnimationFrame(tick);

  return {
    play() {
      running = true;
      emitUpdate();
    },
    pause() {
      running = false;
      emitUpdate();
    },
    toggle() {
      running = !running;
      emitUpdate();
      return running;
    },
    reset() {
      buildInitialState();
      running = true;
      emitUpdate();
    },
    setSpeed(mult) {
      speedMultiplier = mult === 2 ? 2 : 1;
      emitUpdate();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(frameId);
    }
  };
}
