// The Boss Rush (28 Nov 2026, the owner's pick): every boss you've beaten in the adventure, one after
// another, weakest to toughest, each in its own arena (the end of its map, as it looks there).
// Health carries over, with a top-up between bosses, and a clock runs while a boss is up. The best
// time for each number of bosses is saved in this browser ('rushBest'), and the most bosses beaten in
// one go ('rushMost'). 1 player, or 2 on one keyboard (not on Wi-Fi). Shop gear counts, as in the
// adventure; joeys keep their levels, and the joey's rescue works once per rush.
// The fight itself is a CampaignScene with a map built in code (opts.L): no gates, no finish line.
(function () {
  const U = MG.U, UI = MG.UI;
  const W = MG.W, H = MG.H;
  const INTRO = 1.8;  // seconds the boss's banner shows before the fight starts
  const CLEAR = 3.0;  // seconds after a boss falls (the coins fly in) before the next one
  const HEAL = 0.4;   // health back between bosses (a share of the most you can have)

  MG.BossRush = {
    INTRO, CLEAR, HEAL,
    // Every map with a boss: { i (map index), id, type, name }, weakest to toughest.
    all() {
      const list = [];
      MG.LEVELS.forEach((L, i) => {
        // (rush: false leaves a boss out: the Quokka Pens' Warden, and the Croc Emperor's last stand, who's in already)
        if (L.boss && MG.ENEMY_TYPES[L.boss.type] && L.boss.rush !== false) list.push({ i, id: L.id, type: L.boss.type, name: MG.ENEMY_TYPES[L.boss.type].name });
      });
      return list.sort((a, b) => MG.ENEMY_TYPES[a.type].hp - MG.ENEMY_TYPES[b.type].hp || a.i - b.i);
    },
    // the bosses beaten on this computer (their map is cleared)
    beaten() { return this.all().filter((b) => MG.Progress.isCleared(b.id)); },

    // The arena for the boss of map i: the end of that map, shifted so the screen starts at 0, with
    // its scenery, platforms and water, the map's CPU champions (Grin Isle), and nothing else.
    arena(i) {
      const src = MG.LEVELS[i];
      const arenaX = src.boss.x - 380;
      const off = Math.max(0, Math.min(arenaX, src.length - W)); // where the camera stands in the arena
      const near = (o) => o.x + (o.w || 0) > off - 300 && o.x < src.length + 300;
      const shift = (list) => (list || []).filter(near).map((o) => Object.assign({}, o, { x: o.x - off }));
      return {
        id: 'rush-' + src.id, world: 'BOSS RUSH', name: MG.ENEMY_TYPES[src.boss.type].name, from: src.id,
        theme: src.theme, sky: src.sky, music: 'boss', gravity: src.gravity, length: src.length - off,
        platforms: shift(src.platforms), grass: shift(src.grass), water: shift(src.water), decor: shift(src.decor),
        enemies: [], crates: [], pickups: [], coins: [], gates: [], npcs: [], allies: (src.allies || []).slice(),
        boss: { type: src.boss.type, x: src.boss.x - off },
        noFinish: true, noBanner: true,
      };
    },

    // A new rush for these players ([{ id, cid, local }]). false when no boss has been beaten yet.
    start(players) {
      const order = this.beaten().map((b) => b.i);
      if (!order.length) return false;
      MG.Engine.setScene(new MG.BossRushScene({ players, run: { order, round: 0, time: 0, score: 0, ko: false } }));
      return true;
    },

    // Saved: the best time for each number of bosses, and the most bosses beaten in one rush.
    best(n) { const b = MG.Save.get('rushBest', {}); return (b && typeof b === 'object' && b[n]) || 0; },
    record(n, secs) {
      const b = MG.Save.get('rushBest', {}) || {};
      if (b[n] && b[n] <= secs) return false;
      b[n] = Math.round(secs * 10) / 10;
      MG.Save.set('rushBest', b);
      return true;
    },
    most() { return MG.Save.get('rushMost', 0) || 0; },
    noteMost(k) { if (k > this.most()) MG.Save.set('rushMost', k); },
    // 83.4 -> "1:23.4"
    fmt(secs) {
      const tenths = Math.floor(Math.max(0, secs) * 10 + 1e-6);
      const m = Math.floor(tenths / 600), s = (tenths % 600) / 10;
      return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
    },
  };

  // ---------------------------------------------------------------- one boss of the rush
  MG.BossRushScene = class extends MG.CampaignScene {
    // opts: { players, run: { order: [map index per boss], round, time, score, ko }, carry: [{ f, ko, earned }] }
    constructor(opts) {
      const run = opts.run, i = run.order[run.round];
      super(Object.assign({}, opts, { level: i, L: MG.BossRush.arena(i), net: false, practice: false }));
      this.run = run;
      this.score = run.score;
      this.goalX = Infinity; // no finish line: the next boss comes instead
      this.clearT = 0;
      this.holdBoss = true;
      // health, armor, grenades, the pouch, a borrowed weapon and the joey's rescue carry over
      this.slots.forEach((s, k) => {
        const c = opts.carry && opts.carry[k];
        if (c && c.f) {
          const f = this.spawnFighter(s, 0, c.f);
          f.hp = c.ko ? f.maxHp * 0.5 : Math.min(f.maxHp, c.f.hp + f.maxHp * HEAL);
          f.armorMax = Math.max(f.armorMax, c.f.armorMax || 0);
          f.armor = Math.min(f.armorMax, c.f.armor || 0);
          f.meter = c.f.meter || 0;
          s.earned = c.earned || 0;
        }
        s.f.x = this.arenaX + 120 + k * 45; // in the arena, facing the boss
        s.f.facing = 1;
      });
      this.allies.forEach((f, k) => { f.x = this.arenaX + 60 + k * 36; f.facing = 1; });
      this.camX = U.clamp(this.arenaX, 0, this.L.length - W);
    }

    // one power-up per boss, between the players and the boss
    placeHelpers() {
      const types = MG.POWER_TYPES, r = this.opts.run.round;
      this.pickups.push(new MG.Pickup(types[r % types.length], this.arenaX + Math.min(300, (this.L.length - this.arenaX) * 0.4), this.groundY));
    }

    // everyone stands ready while the boss's banner shows (the CPU champions too)
    controlsFor(slot) { return this.holdBoss ? {} : super.controlsFor(slot); }
    updateAllies(dt) {
      if (!this.holdBoss) { super.updateAllies(dt); return; }
      for (const f of this.allies) f.update(dt, {}, this);
    }

    step(dt) {
      this.holdBoss = this.t < INTRO;
      super.step(dt);
      if (MG.Engine.scene !== this || this.state !== 'play' || this.menu || this.showControls) return;
      if (this.boss.alive) { if (this.bossAwake) this.run.time += dt; return; }
      // the boss is down: the coins fly in, then the next boss (or the end)
      this.clearT += dt;
      if (this.clearT > CLEAR) this.nextRound();
    }

    get lastRound() { return this.run.round >= this.run.order.length - 1; }

    nextRound() {
      const R = this.run;
      R.score = this.score;
      R.ko = R.ko || !!this.koSeen;
      if (this.lastRound) { this.finish(); return; }
      const carry = this.slots.map((s) => ({ f: s.f, ko: s.f.state === 'ko', earned: s.earned || 0 }));
      R.round++;
      MG.Engine.setScene(new MG.BossRushScene({ players: this.currentPlayers(), run: R, carry }));
    }

    // every boss beaten
    finish() {
      const R = this.run, n = R.order.length;
      this.state = 'won';
      this.stateT = 0;
      for (const f of this.fighters) { if (f.state !== 'ko') f.state = 'win'; f.vx = 0; f.move = null; }
      MG.Audio.win();
      MG.Audio.stopMusic();
      this.prevBest = MG.BossRush.best(n);
      this.newBest = MG.BossRush.record(n, R.time);
      MG.BossRush.noteMost(n);
      this.coinLine = this.slots.map((s) => (this.coop ? `P${s.id + 1} ` : '') + '+' + (s.earned || 0)).join('   ') + ' coins';
      this.menu = new MG.MenuList(this.endItems(), W / 2, 300, { w: 340, h: 34, gap: 6, fontSize: 19 });
    }

    // everyone knocked out: the rush is over
    deadMenu() {
      MG.BossRush.noteMost(this.run.round);
      this.coinLine = this.slots.map((s) => (this.coop ? `P${s.id + 1} ` : '') + '+' + (s.earned || 0)).join('   ') + ' coins';
      return new MG.MenuList(this.endItems(), W / 2, 300, { w: 340, h: 34, gap: 6, fontSize: 19 });
    }
    endItems() {
      return [
        { label: this.state === 'won' ? 'Play Again' : 'Try Again', act: () => this.restart() },
        { label: 'Other Marsupials', act: () => MG.Engine.setScene(new MG.SelectScene({ mode: this.coop ? 'rush2' : 'rush' })) },
        { label: 'Main Menu', act: () => this.quit() },
      ];
    }

    pause() {
      super.pause();
      for (const it of this.menu.items) {
        if (it.label === 'Restart Map') it.label = 'Restart Boss Rush';
        if (it.label === 'Quit to World Map') it.label = 'Quit Boss Rush';
      }
    }
    restart() { if (!MG.BossRush.start(this.currentPlayers())) this.toWorldMap(); }
    toWorldMap() { MG.Engine.setScene(new MG.BossRushMenuScene()); } // (the rush's own menu)

    hudModel() {
      const m = super.hudModel();
      m.rush = { round: this.run.round + 1, of: this.run.order.length, time: this.run.time };
      if (this.state === 'dead') m.boss = null; // (the results take the middle of the screen)
      return m;
    }
    // the campaign's banners and STAGE CLEAR are left out: the rush draws its own (drawExtra)
    overlayModel() {
      const o = super.overlayModel();
      if (this.state === 'won' || this.state === 'dead') o.state = 'rush';
      return o;
    }

    drawExtra(ctx) {
      const R = this.run, n = R.order.length;
      const fmt = (s) => MG.BossRush.fmt(s);
      if (this.state === 'play' && this.t < INTRO + 0.6) {
        // the boss's banner: which one, its name, then FIGHT!
        ctx.globalAlpha = U.clamp(Math.min(this.t / 0.25, (INTRO + 0.6 - this.t) / 0.4), 0, 1);
        UI.outlineText(ctx, n > 1 && this.lastRound ? `LAST BOSS! (${n} OF ${n})` : `BOSS ${R.round + 1} OF ${n}`, W / 2, 196, 26, '#ffd23f', 'center');
        UI.outlineText(ctx, this.boss.d.name, W / 2, 242, 46, '#ffffff', 'center');
        if (this.t < INTRO) UI.outlineText(ctx, R.round === 0 ? 'Beat them all, as fast as you can!' : 'GET READY...', W / 2, 290, 20, '#9bf6ff', 'center');
        else UI.outlineText(ctx, 'FIGHT!', W / 2, 296, 40, '#ff4d6d', 'center');
        ctx.globalAlpha = 1;
      } else if (this.state === 'play' && !this.boss.alive && this.clearT > 1.2) {
        // between bosses: who's next
        const next = this.lastRound ? null : MG.ENEMY_TYPES[MG.LEVELS[R.order[R.round + 1]].boss.type].name;
        ctx.globalAlpha = U.clamp((this.clearT - 1.2) / 0.3, 0, 1);
        UI.panel(ctx, W / 2 - 230, 140, 460, 62, 'rgba(43,25,61,0.88)');
        UI.outlineText(ctx, next ? 'NEXT: ' + next : 'THAT WAS THE LAST ONE!', W / 2, 162, 22, '#ffd23f', 'center');
        UI.text(ctx, next ? `Health back +${Math.round(HEAL * 100)}%   ·   time so far ${fmt(R.time)}` : 'Time ' + fmt(R.time), W / 2, 188, 14, '#ffffff', 'center');
        ctx.globalAlpha = 1;
      } else if (this.state === 'won') {
        UI.fade(ctx, Math.min(0.6, this.stateT * 0.5));
        UI.outlineText(ctx, 'BOSS RUSH COMPLETE!', W / 2, 132, 50, '#ffd23f', 'center');
        UI.outlineText(ctx, `${n} BOSS${n > 1 ? 'ES' : ''} IN ${fmt(R.time)}`, W / 2, 186, 30, '#ffffff', 'center');
        if (this.newBest) UI.outlineText(ctx, this.prevBest ? `NEW BEST TIME! (was ${fmt(this.prevBest)})` : 'NEW BEST TIME!', W / 2, 222, 20, '#9ef01a', 'center');
        else UI.outlineText(ctx, 'Best time: ' + fmt(this.prevBest), W / 2, 222, 18, '#bde0fe', 'center');
        const lines = [];
        if (!R.ko) lines.push(['NOT ONE KNOCKOUT!', '#f6b3c4']);
        if (this.coinLine) lines.push([this.coinLine, '#ffd23f']);
        lines.forEach(([txt, c], i) => UI.outlineText(ctx, txt, W / 2, 250 + i * 22, 17, c, 'center'));
      } else if (this.state === 'dead') {
        UI.fade(ctx, Math.min(0.6, this.stateT * 0.5));
        UI.outlineText(ctx, this.coop ? 'EVERYONE IS KNOCKED OUT!' : 'KNOCKED OUT!', W / 2, 140, 46, '#ff4d6d', 'center');
        UI.outlineText(ctx, `${this.boss.d.name} wins this time.`, W / 2, 186, 20, '#ffffff', 'center');
        UI.outlineText(ctx, `Bosses beaten: ${R.round} of ${n}     Time ${fmt(R.time)}`, W / 2, 222, 20, '#ffd23f', 'center');
        const most = Math.max(MG.BossRush.most(), R.round);
        UI.outlineText(ctx, most >= n ? 'You\'ve beaten them all before. You can do it!' : `Most bosses in one rush: ${most}`, W / 2, 254, 17, '#bde0fe', 'center');
      }
    }
  };

  // ---------------------------------------------------------------- the Boss Rush menu (title screen)
  // The line-up (beaten bosses drawn, the rest a "?"), the best time, and 1 or 2 players.
  MG.BossRushMenuScene = class {
    constructor() {
      this.t = 0;
      this.all = MG.BossRush.all();
      this.beaten = MG.BossRush.beaten();
      const ids = new Set(this.beaten.map((b) => b.id));
      this.previews = this.all.map((b) => (ids.has(b.id) ? new MG.Enemy(b.type, 0, 0) : null));
      const go = (mode) => () => {
        if (this.beaten.length) MG.Engine.setScene(new MG.SelectScene({ mode }));
        else { this.nope = 1.5; MG.Audio.emptyClick(); }
      };
      this.menu = new MG.MenuList([
        { label: '1 PLAYER', act: go('rush') },
        { label: '2 PLAYERS (one keyboard)', act: go('rush2') },
        { label: 'BACK', act: () => MG.Engine.setScene(new MG.MenuScene()) },
      ], W / 2, 384, { w: 360, h: 30, gap: 6, fontSize: 18 });
      this.nope = 0;
    }
    enter() { MG.Audio.playMusic('title'); }
    update(dt) {
      this.t += dt;
      this.nope = Math.max(0, this.nope - dt);
      if (MG.Menu.back() || UI.backTapped()) { MG.Audio.select(); MG.Engine.setScene(new MG.MenuScene()); return; }
      const item = this.menu.update(dt);
      if (item) item.act();
    }
    // the cards: two rows
    card(i) {
      const n = this.all.length, cols = Math.max(1, Math.ceil(n / 2)), gap = 10;
      const w = Math.min(150, (W - 70 - (cols - 1) * gap) / cols), h = 104;
      const x0 = (W - (cols * w + (cols - 1) * gap)) / 2;
      return { x: x0 + (i % cols) * (w + gap), y: 132 + Math.floor(i / cols) * (h + gap), w, h };
    }
    drawCard(ctx, i) {
      const r = this.card(i), e = this.previews[i];
      ctx.fillStyle = e ? 'rgba(43,25,61,0.9)' : 'rgba(43,25,61,0.6)';
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 12); ctx.fill();
      UI.text(ctx, String(i + 1), r.x + 12, r.y + 13, 11, 'rgba(255,255,255,0.5)');
      if (!e) {
        UI.outlineText(ctx, '?', r.x + r.w / 2, r.y + 44, 40, 'rgba(255,255,255,0.35)', 'center');
        UI.text(ctx, 'NOT BEATEN YET', r.x + r.w / 2, r.y + r.h - 13, 10, '#999999', 'center');
        return;
      }
      // the boss itself, shrunk to fit the card
      const d = e.d, k = Math.min((r.w - 20) / d.w, 62 / d.h, 1) * 0.85;
      e.t = this.t + i * 0.7;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 12); ctx.clip();
      ctx.translate(r.x + r.w / 2, r.y + r.h - 26);
      ctx.scale(k, k);
      e.draw(ctx, { groundY: 0, radar: false });
      ctx.restore();
      UI.text(ctx, d.name.replace(/^THE /, ''), r.x + r.w / 2, r.y + r.h - 12, 11, '#ffffff', 'center');
    }
    draw(ctx) {
      MG.Art.background(ctx, this.t * 30, this.t, MG.GROUND_Y, 'sunset');
      ctx.fillStyle = 'rgba(20,10,30,0.6)';
      ctx.fillRect(0, 0, W, H);
      UI.outlineText(ctx, 'BOSS RUSH', W / 2, 62, 50, '#ffd23f', 'center');
      UI.text(ctx, 'Every boss you\'ve beaten, one after another, weakest to toughest. Beat the clock!', W / 2, 104, 16, '#ffffff', 'center');
      for (let i = 0; i < this.all.length; i++) this.drawCard(ctx, i);
      const k = this.beaten.length, n = this.all.length;
      const best = MG.BossRush.best(k), most = MG.BossRush.most();
      let line;
      if (!k) line = 'Beat a boss in the adventure to fight it here (the first one waits at the end of the first map).';
      else line = `${k} of ${n} bosses     ·     Best time: ${best ? MG.BossRush.fmt(best) : 'none yet'}` + (!best && most ? `     ·     Most in one rush: ${most}` : '');
      UI.outlineText(ctx, line, W / 2, 362, k ? 18 : 15, this.nope > 0 ? '#ff4d6d' : '#ffd23f', 'center');
      this.menu.draw(ctx);
      UI.menuBar(ctx, 'title screen');
      UI.backButton(ctx);
    }
  };
})();
