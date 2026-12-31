// Perspective 3-Lane Runner Engine (HTML5 Canvas 2D)
// Features: Touch swipes (L/R/Up/Down), keyboard fallback, climbable cars (+ramp trucks),
// low & overhead slide obstacles, coins, Bluffing Boxes, Co-op rules, Finish Line & Victory spin.

import { drawAvatarBack, drawAvatarFront } from '../render/avatarRenderer.js';
import { createJumpEffectParticles, drawFxParticle } from '../render/jumpFx.js';
import {
  drawSkyAndBackdrop,
  drawRoad,
  drawSideProp,
  drawCoin,
  drawClimbableCar,
  drawLowObstacle,
  drawHighBarrier,
  drawQuizBox,
  drawFinishArch
} from '../render/worldArt.js';
import { playCoin, playJump, playSlide, playLane, playBoxPickup, playCrash, playVictory } from '../audio/sfx.js';

const LANE_WIDTH_WORLD = 1.0;
const CAR_TOP_Y = 1.25; // normalized elevation for car roof
const GRAVITY = 11.8;
const JUMP_VEL = 6.2;
const WORLD_SPEED_UNITS = 19.5; // base world units / sec (~distance meters scaled)
const VISIBLE_FAR_Z = 100;
const PLAYER_Z = 8;
const CAM_OFFSET = 10;
const D_PLAYER = PLAYER_Z + CAM_OFFSET;

export class RunnerEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks || {};

    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;

    this.running = false;
    this.paused = false;
    this.finished = false;
    this.crashed = false;
    this.countdownTimer = 0;
    this.invulnTimer = 0;
    this.finishSpinTimer = 0;
    this.celebrateTimer = 0;
    this.celebrateDuration = 1.45;
    this.jumpElapsed = 0;
    this.jumpDuration = (2 * JUMP_VEL) / GRAVITY;
    this.jumpDir = 1;
    this.jumpPoseIndex = 0;
    this.landSquash = 0;
    this.difficultySpeedMult = 1.0;
    this.difficultyDensityMult = 1.0;

    this.level = null;
    this.avatar = null;
    this.mode = 'solo'; // solo | bluff | coop
    this.bluffBoxes = [];
    this.coopBriefing = null;

    // Player physics
    this.lane = 0; // -1, 0, 1
    this.visualX = 0;
    this.y = 0;
    this.vy = 0;
    this.slideTimer = 0;
    this.stride = 0;

    // Progress & scoring
    this.distance = 0;
    this.runPoints = 0;
    this.coinsCollected = 0;
    this.coinCombo = 0;
    this.quizzesSolved = 0;
    this.quizzesSkipped = 0;
    this.bluffsCaught = 0;
    this.scrollZ = 0;

    // Entities & FX
    this.entities = [];
    this.props = [];
    this.particles = [];
    this.popups = [];
    this.nextSpawnZ = 22;
    this.bluffInjected = [false, false, false];
    this.coopGateSpawned = false;

    // Bound input handlers
    this._touchStartX = 0;
    this._touchStartY = 0;
    this._touchHandled = false;
    this._pointerDown = false;

    this._onResize = () => this.resize();
    this._onKeyDown = (e) => this.handleKeyDown(e);
    this._onTouchStart = (e) => this.handleTouchStart(e);
    this._onTouchMove = (e) => this.handleTouchMove(e);
    this._onTouchEnd = () => { this._touchHandled = false; };
    this._onMouseDown = (e) => {
      this._pointerDown = true;
      this._touchStartX = e.clientX;
      this._touchStartY = e.clientY;
      this._touchHandled = false;
    };
    this._onMouseMove = (e) => {
      if (!this._pointerDown || this._touchHandled) return;
      this._processSwipe(e.clientX - this._touchStartX, e.clientY - this._touchStartY);
    };
    this._onMouseUp = () => { this._pointerDown = false; this._touchHandled = false; };

    this.resize();
    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('resize', this._onResize);
    window.addEventListener('keydown', this._onKeyDown);
    this.canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this._onTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this._onTouchEnd, { passive: true });
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);
    this.canvas.removeEventListener('touchstart', this._onTouchStart);
    this.canvas.removeEventListener('touchmove', this._onTouchMove);
    this.canvas.removeEventListener('touchend', this._onTouchEnd);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('mouseup', this._onMouseUp);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(300, rect.width || window.innerWidth);
    const h = Math.max(420, rect.height || window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.horizonY = h * 0.34;
  }

  start({ level, avatar, mode = 'solo', bluffBoxes = [], coopBriefing = null, difficultyMeta = null }) {
    this.level = level;
    this.avatar = avatar;
    this.mode = mode;
    this.bluffBoxes = bluffBoxes;
    this.coopBriefing = coopBriefing;
    this.difficultySpeedMult = difficultyMeta?.speedMult || 1.0;
    this.difficultyDensityMult = difficultyMeta?.densityMult || 1.0;
    this.celebrateTimer = 0;
    this.celebrateDuration = 1.45;
    this.jumpElapsed = 0;
    this.jumpDuration = (2 * JUMP_VEL) / GRAVITY;
    this.jumpDir = 1;
    this.jumpPoseIndex = 0;
    this.landSquash = 0;

    this.lane = 0;
    this.visualX = 0;
    this.y = 0;
    this.vy = 0;
    this.slideTimer = 0;
    this.stride = 0;
    this.elapsed = 0;

    this.distance = 0;
    this.runPoints = 0;
    this.coinsCollected = 0;
    this.coinCombo = 0;
    this.quizzesSolved = 0;
    this.quizzesSkipped = 0;
    this.bluffsCaught = 0;
    this.scrollZ = 0;

    this.entities = [];
    this.props = [];
    this.particles = [];
    this.popups = [];
    this.bluffInjected = [false, false, false];
    this.coopGateSpawned = false;

    this.paused = false;
    this.finished = false;
    this.crashed = false;
    this.countdownTimer = 0;
    this.invulnTimer = 1.0;
    this.finishSpinTimer = 0;
    this.running = true;

    // Seed roadside props
    for (let z = 6; z <= VISIBLE_FAR_Z; z += 9) {
      this.props.push({ side: -1, x: -2.45 - Math.random() * 0.65, z });
      this.props.push({ side: 1, x: 2.45 + Math.random() * 0.65, z: z + 4.5 });
    }

    // Seed initial welcoming coin line, climbable ramp car & early quiz box so fun starts within seconds!
    for (let i = 0; i < 4; i++) {
      this.entities.push({
        type: 'coin',
        lane: 0,
        y: 0,
        z: 22 + i * 4.2,
        phase: i * 0.5,
        collected: false
      });
    }
    this.entities.push({
      type: 'car',
      lane: 1,
      z: 34,
      len: 7.5,
      hasRamp: true,
      coopColor: coopBriefing ? coopBriefing.safeCarColor : null,
      hit: false,
      warnedRoof: false
    });
    for (let i = 0; i < 3; i++) {
      this.entities.push({
        type: 'coin',
        lane: 1,
        y: CAR_TOP_Y + 0.35,
        z: 31.8 + i * 2.6,
        phase: i * 0.6,
        collected: false
      });
    }
    this.entities.push({
      type: 'quizBox',
      lane: 0,
      y: 0,
      z: 44,
      phase: 0.4,
      hit: false,
      bluffSlot: null,
      coopRibbon: coopBriefing ? coopBriefing.realBoxRibbon : null
    });
    this.nextSpawnZ = 60;
    while (this.nextSpawnZ < VISIBLE_FAR_Z) {
      this._spawnWave(this.nextSpawnZ);
      this.nextSpawnZ += 19 + Math.random() * 6;
    }

    this.resize();
    this.lastTime = performance.now();
    this._emitHud();
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  pause() {
    this.paused = true;
    this.cb.onCountdown?.(0);
  }

  resume(withCountdown = true) {
    if (!this.running || this.finished || this.crashed) return;
    this.paused = false;
    if (withCountdown) {
      this.countdownTimer = 1.2;
      this.invulnTimer = 1.6;
    }
    this.lastTime = performance.now();
  }

  triggerCelebrationPose(duration = 1.45) {
    this.celebrateDuration = duration;
    this.celebrateTimer = duration;
    this.jumpDir = -this.jumpDir;
    this.jumpPoseIndex = (this.jumpPoseIndex + 1) % 4;
    this.invulnTimer = Math.max(this.invulnTimer, duration + 0.45);
    this._spawnPopup('스핀 점프 액션!! 최고야!', '#FFE066');
    const pp = this._project(this.visualX, this.y, PLAYER_Z);
    this._spawnBurst(pp.x, pp.y - 56, '#FFE066', 18);
    this.spawnJumpEffect(this.avatar?.jumpEffect || 'none', pp.x, pp.y - 12);
  }

  addBonusPoints(amount, label = null) {
    this.runPoints += Math.round(amount);
    if (label) {
      this._spawnPopup(label, '#FFE066');
    }
    this._emitHud();
  }

  recordQuizOutcome({ solved = false, skipped = false, bluffCaught = false, bonus = 0 }) {
    if (solved) this.quizzesSolved += 1;
    if (skipped) this.quizzesSkipped += 1;
    if (bluffCaught) this.bluffsCaught += 1;
    if (bonus) this.runPoints += Math.round(bonus);
    this._emitHud();
  }

  // Controls
  moveLane(dir) {
    if (!this.running || this.paused || this.finished || this.crashed) return;
    const next = Math.max(-1, Math.min(1, this.lane + dir));
    if (next !== this.lane) {
      this.lane = next;
      playLane();
    }
  }

  jump() {
    if (!this.running || this.paused || this.finished || this.crashed) return;
    const groundY = this._getSupportHeight();
    if (this.y <= groundY + 0.14) {
      this.vy = JUMP_VEL;
      this.jumpElapsed = 0.001;
      this.jumpDir = -this.jumpDir;
      this.jumpPoseIndex = (this.jumpPoseIndex + 1) % 4;
      this.landSquash = 0;
      this.slideTimer = 0;
      playJump();
      const pp = this._project(this.visualX, this.y, PLAYER_Z);
      this.spawnJumpEffect(this.avatar?.jumpEffect || 'none', pp.x, pp.y - 6);
    }
  }

  spawnJumpEffect(effectId, x, y) {
    const spawned = createJumpEffectParticles(effectId, x, y, 1.05);
    this.particles.push(...spawned);
  }

  slide() {
    if (!this.running || this.paused || this.finished || this.crashed) return;
    if (this.y > 0.08) {
      // Fast-fall straight down into slide!
      this.vy = Math.min(this.vy, -9.5);
    }
    this.slideTimer = 0.68;
    playSlide();
  }

  handleKeyDown(e) {
    if (!this.running) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      this.moveLane(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      this.moveLane(1);
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
      e.preventDefault();
      this.jump();
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      this.slide();
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      this.cb.onTogglePause?.();
    }
  }

  handleTouchStart(e) {
    if (!this.running || !e.touches.length) return;
    e.preventDefault();
    this._touchStartX = e.touches[0].clientX;
    this._touchStartY = e.touches[0].clientY;
    this._touchHandled = false;
  }

  handleTouchMove(e) {
    if (!this.running || !e.touches.length) return;
    e.preventDefault();
    if (this._touchHandled) return;
    const dx = e.touches[0].clientX - this._touchStartX;
    const dy = e.touches[0].clientY - this._touchStartY;
    this._processSwipe(dx, dy);
  }

  _processSwipe(dx, dy) {
    const threshold = 26;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;
    this._touchHandled = true;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.moveLane(dx > 0 ? 1 : -1);
    } else if (dy < 0) {
      this.jump();
    } else {
      this.slide();
    }
  }

  _getSupportHeight() {
    let support = 0;
    for (const ent of this.entities) {
      if (ent.type !== 'car') continue;
      if (ent.lane !== this.lane) continue;
      const dz = ent.z - PLAYER_Z;
      if (dz > -ent.len * 0.52 && dz < ent.len * 0.55) {
        if (this.y >= CAR_TOP_Y - 0.52) {
          support = Math.max(support, CAR_TOP_Y);
        }
      }
    }
    return support;
  }

  _spawnWave(zBase) {
    const remaining = this.level.distance - this.distance;
    // Don't spawn dense obstacles right behind the finish line
    if (remaining < 38) return;

    // Co-op final safe gate right before Finish Line!
    if (this.mode === 'coop' && this.coopBriefing && !this.coopGateSpawned && remaining < 85 && remaining > 45) {
      this.coopGateSpawned = true;
      for (const l of [-1, 0, 1]) {
        if (l !== this.coopBriefing.finalSafeLane) {
          this.entities.push({ type: 'low', lane: l, z: zBase, hit: false });
        } else {
          for (let i = 0; i < 3; i++) {
            this.entities.push({ type: 'coin', lane: l, y: 0, z: zBase + i * 3.8, phase: i, collected: false });
          }
        }
      }
      return;
    }

    // Check if Bluffing Box milestone reached
    if (this.mode === 'bluff' && this.bluffBoxes.length === 3) {
      const thresholds = [0.22, 0.5, 0.76];
      const frac = this.distance / this.level.distance;
      for (let i = 0; i < 3; i++) {
        if (!this.bluffInjected[i] && frac >= thresholds[i] - 0.08) {
          this.bluffInjected[i] = true;
          const bLane = [-1, 0, 1][Math.floor(Math.random() * 3)];
          this.entities.push({
            type: 'quizBox',
            lane: bLane,
            y: 0,
            z: zBase,
            phase: i,
            hit: false,
            bluffSlot: { index: i + 1, kind: this.bluffBoxes[i] }
          });
          return;
        }
      }
    }

    const lanes = [-1, 0, 1];
    const safeLane = lanes[Math.floor(Math.random() * 3)];
    const busyLanes = lanes.filter((l) => l !== safeLane);

    // Occasional climbable car with ramp!
    const roll = Math.random();
    if (roll < 0.42) {
      const carLane = busyLanes[0];
      const hasRamp = Math.random() < 0.68;
      let coopColor = null;
      if (this.mode === 'coop' && this.coopBriefing) {
        coopColor = Math.random() < 0.55 ? this.coopBriefing.safeCarColor : this.coopBriefing.forbiddenCarColor;
      }
      this.entities.push({
        type: 'car',
        lane: carLane,
        z: zBase,
        len: 7.5,
        hasRamp,
        coopColor,
        hit: false,
        warnedRoof: false
      });
      // Coins floating on car roof as visual reward!
      for (let i = 0; i < 3; i++) {
        this.entities.push({
          type: 'coin',
          lane: carLane,
          y: CAR_TOP_Y + 0.35,
          z: zBase - 2.2 + i * 2.6,
          phase: i * 0.6,
          collected: false
        });
      }
    } else if (roll < 0.72) {
      // Low jump hurdle + optional overhead slide barrier in another lane
      this.entities.push({ type: 'low', lane: busyLanes[0], z: zBase, hit: false });
      if (Math.random() < 0.55) {
        this.entities.push({ type: 'high', lane: busyLanes[1], z: zBase + 1.5, hit: false });
      }
    } else {
      // High slide barrier
      this.entities.push({ type: 'high', lane: busyLanes[0], z: zBase, hit: false });
    }

    // Coin ribbon or Quiz Box along safe lane
    if (Math.random() < (this.mode === 'bluff' ? 0.14 : 0.24)) {
      let coopRibbon = null;
      if (this.mode === 'coop' && this.coopBriefing) {
        coopRibbon = Math.random() < 0.62 ? this.coopBriefing.realBoxRibbon : this.coopBriefing.trapBoxRibbon;
      }
      this.entities.push({
        type: 'quizBox',
        lane: safeLane,
        y: 0,
        z: zBase + 3,
        phase: Math.random() * 6,
        hit: false,
        bluffSlot: null,
        coopRibbon
      });
    } else {
      for (let i = 0; i < 4; i++) {
        this.entities.push({
          type: 'coin',
          lane: safeLane,
          y: 0,
          z: zBase + i * 3.4,
          phase: i * 0.4,
          collected: false
        });
      }
    }
  }

  _spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 65 + Math.random() * 140;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        r: 4 + Math.random() * 4,
        color
      });
    }
  }

  _spawnPopup(text, color = '#FFE066') {
    this.popups.push({ text, color, y: this.height * 0.52, life: 1.0 });
  }

  _project(laneWorldX, worldY, z) {
    const clampedZ = Math.max(-CAM_OFFSET + 2, z);
    const scale = D_PLAYER / (clampedZ + CAM_OFFSET);
    const roadBottomY = this.height * 0.81;
    const groundSpan = roadBottomY - this.horizonY;
    const lanePx = Math.min(this.width * 0.27, 118);
    const x = this.width * 0.5 + (laneWorldX - this.visualX * 0.22) * lanePx * scale;
    const y = this.horizonY + groundSpan * scale - worldY * 52 * scale;
    return { x, y, scale };
  }

  _emitHud() {
    this.cb.onHudUpdate?.({
      distance: Math.min(this.level.distance, Math.floor(this.distance)),
      totalDistance: this.level.distance,
      points: this.runPoints,
      coins: this.coinsCollected
    });
  }

  _loop(now) {
    if (!this.running) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (!this.paused) {
      this._update(dt);
    }
    this._render();
    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _update(dt) {
    this.elapsed += dt;

    // Post-quiz resume countdown
    if (this.countdownTimer > 0) {
      const prev = Math.ceil(this.countdownTimer);
      this.countdownTimer = Math.max(0, this.countdownTimer - dt);
      const curr = Math.ceil(this.countdownTimer);
      if (curr !== prev) this.cb.onCountdown?.(curr);
      if (this.countdownTimer === 0) this.cb.onCountdown?.(0);
      return;
    }

    if (this.finished) {
      this.finishSpinTimer += dt;
      this._updateParticles(dt);
      if (this.finishSpinTimer > 1.35 && !this._reportedClear) {
        this._reportedClear = true;
        this.cb.onLevelClear?.({
          level: this.level,
          runPoints: this.runPoints,
          coinsCollected: this.coinsCollected,
          quizzesSolved: this.quizzesSolved,
          quizzesSkipped: this.quizzesSkipped,
          bluffsCaught: this.bluffsCaught
        });
      }
      return;
    }
    this._reportedClear = false;

    if (this.crashed) {
      this._updateParticles(dt);
      return;
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.celebrateTimer > 0) {
      const prevC = this.celebrateTimer;
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
      if (prevC > 0 && this.celebrateTimer === 0) {
        this.landSquash = 1.0;
      }
    }
    if (this.landSquash > 0) {
      this.landSquash = Math.max(0, this.landSquash - dt * 5.6);
    }

    const speed = WORLD_SPEED_UNITS * this.level.baseSpeed * this.difficultySpeedMult;
    const dz = speed * dt;
    this.scrollZ += dz;
    this.distance += dz * 1.15;
    this.stride += dt * 11.5 * this.level.baseSpeed * this.difficultySpeedMult;

    // Smooth lane lerp
    const targetX = this.lane * LANE_WIDTH_WORLD;
    this.visualX += (targetX - this.visualX) * Math.min(1, dt * 16);

    if (this.slideTimer > 0) {
      this.slideTimer = Math.max(0, this.slideTimer - dt);
    }

    // Move props
    for (const pr of this.props) {
      pr.z -= dz;
      if (pr.z < -2) {
        pr.z += VISIBLE_FAR_Z;
      }
    }

    // Move entities & cull passed ones
    for (const ent of this.entities) {
      ent.z -= dz;
    }
    this.entities = this.entities.filter((ent) => ent.z > -6 && !ent.collected && !ent.hit);

    // Spawn ahead
    const farthestZ = this.entities.reduce((m, e) => Math.max(m, e.z), 0);
    if (farthestZ < VISIBLE_FAR_Z - 18) {
      this._spawnWave(VISIBLE_FAR_Z);
    }

    // Vertical physics + car roof support
    const supportY = this._getSupportHeight();
    const wasAirborne = this.y > supportY + 0.06 || this.vy > 0;
    if (this.y > supportY || this.vy > 0) {
      this.vy -= GRAVITY * dt;
      this.y += this.vy * dt;
      this.jumpElapsed += dt;
      if (this.y <= supportY) {
        this.y = supportY;
        this.vy = 0;
        this.jumpElapsed = 0;
        if (wasAirborne) {
          this.landSquash = 1.0;
          const lp = this._project(this.visualX, this.y, PLAYER_Z);
          this._spawnBurst(lp.x, lp.y - 4, '#FFF2C2', 6);
        }
      }
    } else if (supportY > this.y) {
      this.y = supportY;
      this.vy = 0;
      this.jumpElapsed = 0;
    }

    // Collisions
    for (const ent of this.entities) {
      if (ent.lane !== this.lane) continue;
      const distZ = ent.z - PLAYER_Z;

      if (ent.type === 'coin') {
        if (Math.abs(distZ) < 2.25 && Math.abs(this.y - (ent.y || 0)) < 1.25) {
          ent.collected = true;
          this.coinsCollected += 1;
          this.runPoints += 10;
          this.coinCombo += 1;
          playCoin(this.coinCombo);
          const p = this._project(ent.lane * LANE_WIDTH_WORLD, ent.y || 0, Math.max(1.2, ent.z));
          this._spawnBurst(p.x, p.y - 10, '#FFE066', 6);
        }
        continue;
      }

      if (ent.type === 'quizBox') {
        if (Math.abs(distZ) < 2.4 && this.y < 1.2) {
          ent.hit = true;
          playBoxPickup();
          this.paused = true;
          // Check co-op trap box ribbon rule!
          if (this.mode === 'coop' && this.coopBriefing && ent.coopRibbon === this.coopBriefing.trapBoxRibbon) {
            this.runPoints = Math.max(0, this.runPoints - 30);
            this._spawnPopup('관제탑 함정 박스! -30P', '#FF7878');
            playCrash();
            this.paused = false;
            this.invulnTimer = 0.8;
            this._emitHud();
            continue;
          }
          this.cb.onBoxPickup?.(ent);
          return;
        }
        continue;
      }

      if (ent.type === 'car') {
        // Ramp auto-lifts player onto the bright roof deck!
        if (ent.hasRamp && distZ > 1.5 && distZ < ent.len * 0.65 && this.y < CAR_TOP_Y) {
          this.y = Math.min(CAR_TOP_Y, this.y + dt * 10);
          this.vy = 0;
          continue;
        }
        // Standing on car roof -> check co-op forbidden car color rule!
        if (Math.abs(distZ) < ent.len * 0.45 && this.y >= CAR_TOP_Y - 0.3) {
          if (this.mode === 'coop' && this.coopBriefing && ent.coopColor === this.coopBriefing.forbiddenCarColor && !ent.warnedRoof) {
            ent.warnedRoof = true;
            this._triggerCrash('forbidden_car');
            return;
          }
          continue;
        }
        // Front bumper collision when on ground without ramp
        if (this.invulnTimer <= 0 && !ent.hasRamp && distZ > -1.0 && distZ < 2.2 && this.y < CAR_TOP_Y - 0.48) {
          this._triggerCrash('obstacle');
          return;
        }
        continue;
      }

      if (this.invulnTimer > 0) continue;

      if (ent.type === 'low') {
        if (Math.abs(distZ) < 1.85 && this.y < 0.72) {
          this._triggerCrash('obstacle');
          return;
        }
      } else if (ent.type === 'high') {
        if (Math.abs(distZ) < 1.85 && this.slideTimer <= 0) {
          this._triggerCrash('obstacle');
          return;
        }
      }
    }

    this._updateParticles(dt);

    // Check Finish Line!
    if (this.distance >= this.level.distance) {
      this.distance = this.level.distance;
      this.finished = true;
      this.finishSpinTimer = 0;
      playVictory();
      const colors = ['#FFD13B', '#FF788A', '#6BD26E', '#5EB4F5', '#C28EFF'];
      for (let i = 0; i < 42; i++) {
        this.particles.push({
          x: this.width * (0.2 + Math.random() * 0.6),
          y: this.height * 0.28 + Math.random() * 60,
          vx: (Math.random() - 0.5) * 240,
          vy: -140 - Math.random() * 140,
          life: 1.4 + Math.random() * 0.7,
          maxLife: 2.1,
          r: 5 + Math.random() * 5,
          color: colors[i % colors.length]
        });
      }
      this._emitHud();
      return;
    }

    this._emitHud();
  }

  _triggerCrash(reason) {
    this.crashed = true;
    playCrash();
    const pp = this._project(this.visualX, this.y, PLAYER_Z);
    this._spawnBurst(pp.x, pp.y - 36, '#FF7866', 16);
    setTimeout(() => {
      if (this.crashed && this.running) {
        this.cb.onOut?.(reason);
      }
    }, 520);
  }

  _updateParticles(dt) {
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      const grav = pt.shape === 'bubble' || pt.shape === 'cloud' ? -25 : pt.shape === 'petal' ? 75 : 280;
      pt.vy += grav * dt;
      if (pt.vrot) pt.rot = (pt.rot || 0) + pt.vrot * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const pop of this.popups) {
      pop.y -= 42 * dt;
      pop.life -= dt;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
  }

  _render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    drawSkyAndBackdrop(ctx, this.width, this.height, this.horizonY, this.level, this.scrollZ, this.elapsed);
    drawRoad(ctx, this.width, this.height, this.horizonY, (x, y, z) => this._project(x, y, z), this.level, this.scrollZ);

    // Draw Finish Arch when approaching
    const remainingZ = (this.level.distance - this.distance) / 1.15 + PLAYER_Z;
    if (remainingZ > 1 && remainingZ <= VISIBLE_FAR_Z + 12) {
      drawFinishArch(ctx, (x, y, z) => this._project(x, y, z), remainingZ);
    }

    // Painter's algorithm sort (far -> near)
    const drawList = [];
    for (const pr of this.props) {
      drawList.push({ z: pr.z, kind: 'prop', obj: pr });
    }
    for (const ent of this.entities) {
      if (ent.z >= -1 && ent.z <= VISIBLE_FAR_Z + 5) {
        drawList.push({ z: ent.z, kind: 'entity', obj: ent });
      }
    }
    drawList.sort((a, b) => b.z - a.z);

    let drewPlayer = false;
    const drawPlayerNow = () => {
      if (drewPlayer) return;
      drewPlayer = true;
      const supportY = this._getSupportHeight();
      const pShadow = this._project(this.visualX, supportY, PLAYER_Z);
      const pPlayer = this._project(this.visualX, this.y, PLAYER_Z);
      // Ground / Roof drop shadow
      ctx.fillStyle = 'rgba(42, 28, 16, 0.28)';
      const shScale = Math.max(0.45, 1 - Math.max(0, this.y - supportY) * 0.28);
      ctx.beginPath();
      ctx.ellipse(pShadow.x, pShadow.y + 4, 24 * shScale, 8 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();

      const lanePx = Math.min(this.width * 0.27, 118);
      const scale = 0.64 * (lanePx / 105);
      if (this.finished) {
        drawAvatarFront(ctx, pPlayer.x, pPlayer.y - 126 * scale, scale, this.avatar, {
          mood: 'excited',
          pose: 'star_pop',
          time: this.elapsed,
          vy: Math.cos(this.elapsed * 9) * 3.5,
          bob: Math.abs(Math.sin(this.elapsed * 9)) * -14
        });
      } else {
        const isJumpingAir = this.y > supportY + 0.12 || this.vy > 0;
        const jumpProgress = isJumpingAir ? Math.min(1, this.jumpElapsed / this.jumpDuration) : 0;
        const celebrateProgress = this.celebrateTimer > 0 ? Math.min(1, 1 - this.celebrateTimer / this.celebrateDuration) : null;
        drawAvatarBack(ctx, pPlayer.x, pPlayer.y - 126 * scale, scale, this.avatar, {
          stride: this.stride,
          sliding: this.slideTimer > 0,
          jumping: isJumpingAir,
          jumpProgress,
          jumpDir: this.jumpDir,
          jumpPoseIndex: this.jumpPoseIndex,
          vy: this.vy,
          celebrate: this.celebrateTimer > 0,
          celebrateProgress,
          landSquash: this.landSquash,
          time: this.elapsed,
          invulnBlink: this.invulnTimer > 0 && this.celebrateTimer <= 0 && Math.floor(this.invulnTimer * 12) % 2 === 0
        });
      }
    };

    for (const item of drawList) {
      if (!drewPlayer && item.z < PLAYER_Z) {
        drawPlayerNow();
      }
      if (item.kind === 'prop') {
        const pr = item.obj;
        const p = this._project(pr.x, 0, pr.z);
        drawSideProp(ctx, p, this.level.propTheme, pr.side, this.level.palette.accent);
      } else {
        const ent = item.obj;
        const p = this._project(ent.lane * LANE_WIDTH_WORLD, ent.y || 0, ent.z);
        if (ent.type === 'coin') {
          drawCoin(ctx, { ...p, phase: ent.phase || 0 }, this.elapsed);
        } else if (ent.type === 'car') {
          drawClimbableCar(ctx, p, ent, this.level);
        } else if (ent.type === 'low') {
          drawLowObstacle(ctx, p, this.level);
        } else if (ent.type === 'high') {
          drawHighBarrier(ctx, p);
        } else if (ent.type === 'quizBox') {
          drawQuizBox(ctx, p, ent, this.elapsed);
        }
      }
    }
    drawPlayerNow();

    // Particles (supports custom Jump FX shapes!)
    for (const pt of this.particles) {
      drawFxParticle(ctx, pt);
    }

    // Popups
    for (const pop of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.font = '900 22px "Jua", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#3C2A1E';
      ctx.lineWidth = 5;
      ctx.strokeText(pop.text, this.width / 2, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, this.width / 2, pop.y);
      ctx.restore();
    }
  }
}
