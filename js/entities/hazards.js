// Animals in the maps that aren't pests (docs/VILLAINS.md, "Hazards and neutral animals"; the allies).
// None of them can be hurt. Placed in a map's `npcs` list: { kind, x, ... }.
//  * emus:         an emu stampede runs across the screen when the players reach x (jump!)
//  * cassowary:    wanders near x and kicks anyone who comes too close
//  * croc:         lives in the water at x; its eyes watch you, and it snaps at swimmers
//                  (it never bothers the pests... a clue). A punch, kick, grenade or shot scares it:
//                  it dives under in a huff for SCARE_T seconds (bubbles show where it'll come back)
//  * quokka:       a Smile Squad helper: gives a heart, a supply drop or a tip, then hops off.
//                  late: 'boss' or a gate number: turns up only after that fight is over ("just too late")
//  * treeKangaroo: Matschie's tree-kangaroo on a branch (y): throws fruit at pests
//  * quoll:        a northern quoll that runs with the team and bites pests, but keeps away from cane toads
//  * pygmyPossum:  a mountain pygmy possum guide in the Alps (a fact and a heart)
//  * wallaby:      a wild red-necked wallaby hopping about (the Isle of Man bonus map)
//  * sloth:        a sloth who fell through the Time Rift from another game: find it to unlock Cousin Cuscus
//  * truesmile:    a True Smile, one of the loyal quokkas who refused the deal (freed from the Quokka Pens,
//                  or already with the team on Grin Beach): runs along behind the team in a little line,
//                  snaps anyone dizzy or half-hypnotised out of it with a real smile, and now and then
//                  tosses a heart to someone who's hurt
(function () {
  const U = MG.U;
  const W = MG.W;
  const CODE = { emu: 'e', emus: 'E', cassowary: 'c', croc: 'k', quokka: 'q', treeKangaroo: 't', quoll: 'o', pygmyPossum: 'p', wallaby: 'w', sloth: 's', truesmile: 'm' };
  const KIND = { e: 'emu', E: 'emus', c: 'cassowary', k: 'croc', q: 'quokka', t: 'treeKangaroo', o: 'quoll', p: 'pygmyPossum', w: 'wallaby', s: 'sloth', m: 'truesmile' };
  const alive = (world) => (world.fighters || []).filter((f) => f.state !== 'ko');
  const SCARE_T = 10;   // seconds a scared croc stays under (the owner, 28 Nov 2026)
  const near = (world, x, r) => alive(world).filter((f) => Math.abs(f.x - x) < r);
  const FREED_LINES = [
    'Free at last! Thanks, champs!',
    'We never smiled for that deal. Let\'s get them!',
    'A real smile beats a fake one any day!',
    'Woohoo! The True Smiles are with you!',
    'Mind the Hypnotic Grin! We\'ll snap you out of it!',
  ];
  const HEART_LINES = ['Here, champ, have a heart!', 'Keep smiling! For real this time!', 'Heart incoming!'];
  const TS_HEART_T = 16; // seconds between a True Smile's hearts (one for the whole line)
  const QUOKKA_LINES = [
    'G\'day, champs! The Smile Squad\'s got your back!',
    'Keep smiling! Here, take this!',
    'Those pests won\'t know what hit \'em! Smile!',
    'Compliments of Grin Isle Holidays!',
  ];

  MG.NPC = class {
    constructor(o) {
      this.o = o;
      this.kind = o.kind;
      this.x = o.x;
      this.y = o.y !== undefined ? o.y : MG.GROUND_Y;
      this.homeX = o.x;
      this.facing = -1;
      this.t = Math.random() * 5;
      this.state = 'idle';
      this.stateT = 0;
      this.a = 0;          // how far an action is (kick, lunge, throw, bite): 0..1, for drawing
      this.cool = U.rand(0.5, 1.5);
      this.gone = false;
      this.hitList = new Set();
      this.said = false;
      this.mode = 0;       // drawing hints (quokka: 1 waving, 2 hopping; quoll: 1 running, 2 scared)
      this.speech = '';    // a speech bubble, for speechT seconds
      this.speechT = 0;
    }
    say(text, secs = 3.5) { this.speech = text; this.speechT = secs; }

    // A croc can be scared off: the map puts it in world.targets() as a prop (like a crate), so
    // punches, kicks, specials, grenade blasts and shots reach it, while joeys, magpies and the
    // CPU champions leave it alone. It's never hurt and drops nothing: it just dives under.
    get alive() { return this.kind === 'croc' && !this.gone && this.state !== 'under'; }
    get isProp() { return true; }
    get noScore() { return true; }
    // its head and body: from the eyes at the surface (or the head up out of the water in a lunge)
    // down to the bottom, so swimmers can reach it too
    get box() {
      const up = this.state === 'idle' ? 0 : 100, w = 150, top = this.y - 36 - up;
      return { x: this.facing > 0 ? this.x - 30 : this.x - w + 30, y: top, w, h: Math.max(56, MG.GROUND_Y - top) };
    }
    takeHit(hit, world) {
      if (!this.alive) return 'miss';
      this.state = 'under'; this.stateT = 0; this.a = 0; this.mode = 1;
      world.fx.burst(this.x + this.facing * 40, this.y - 8, '#bde0fe', 26, 340);
      world.fx.text(this.x + this.facing * 40, this.y - 80, U.choice(['SPLOOSH! OFF YOU GO!', 'IN A HUFF!', 'SCARED OFF!', 'NOT TODAY, CROC!']), '#9bf6ff', 24);
      MG.Audio.splash();
      return 'hit';
    }

    update(dt, world) {
      this.t += dt;
      this.stateT += dt;
      this.cool -= dt;
      this.speechT -= dt;
      const fn = this[this.kind];
      if (fn) fn.call(this, dt, world);
    }

    // ---------------- emus ----------------
    emus(dt, world) {
      if (this.state === 'idle') {
        const lead = world.leader();
        if (lead.x > this.x - 260) {
          this.state = 'warn'; this.stateT = 0;
          world.fx.text(lead.x, 150, 'EMU STAMPEDE! JUMP!', '#ff4d6d', 32);
          world.fx.text(lead.x, 186, '(Emus "won" the Emu War of 1932. Don\'t mess with them.)', '#ffffff', 15);
          MG.Audio.gong();
        }
      } else if (this.state === 'warn' && this.stateT > 1.3) {
        // the herd comes in from the right edge of the screen
        const n = this.o.count || 5;
        for (let i = 0; i < n; i++) {
          const e = new MG.NPC({ kind: 'emu', x: world.camX + W + 80 + i * U.rand(70, 110) });
          e.speed = U.rand(560, 660);
          world.npcs.push(e);
        }
        this.state = 'done';
        this.gone = true;
      }
    }
    emu(dt, world) {
      this.mode = 1;
      this.x -= this.speed * dt;
      const box = { x: this.x - 26, y: this.y - 80, w: 52, h: 80 };
      for (const f of alive(world)) {
        if (this.hitList.has(f) || !U.overlap(box, f.box)) continue;
        this.hitList.add(f);
        f.takeHit({ dmg: 8, kbx: -560, kby: -420, stun: 0.5, big: true, from: this }, world);
        world.fx.text(f.x, f.y - f.h - 20, 'TRAMPLED!', '#ffd23f', 20);
      }
      for (const e of world.enemies || []) {
        if (!e.alive || this.hitList.has(e) || e.isBoss || !U.overlap(box, e.box)) continue;
        this.hitList.add(e);
        e.takeHit({ dmg: 12, kbx: -500, kby: -400, big: true, dir: -1, from: this }, world);
      }
      if (this.x < world.camX - 220) this.gone = true;
    }

    // ---------------- cassowary ----------------
    cassowary(dt, world) {
      const targets = near(world, this.x, 520);
      const t = targets.length ? targets.reduce((a, b) => (Math.abs(b.x - this.x) < Math.abs(a.x - this.x) ? b : a)) : null;
      if (t && !this.said && Math.abs(t.x - this.x) < 420) {
        this.said = true;
        this.say('HISSS! (A cassowary has a dagger-like claw on each foot. Keep your distance!)', 5);
      }
      if (this.state === 'idle') {
        this.a = Math.max(0, this.a - dt * 4);
        // wander up and down its patch of forest
        if (this.stateT > 1.6) { this.stateT = 0; this.wander = U.rand(-1, 1) * 120; }
        const tx = this.homeX + (this.wander || 0);
        this.x += U.clamp(tx - this.x, -60 * dt, 60 * dt);
        if (Math.abs(tx - this.x) > 2) this.facing = tx > this.x ? 1 : -1;
        if (t && Math.abs(t.x - this.x) < 125 && Math.abs(t.y - this.y) < 90 && this.cool <= 0) {
          this.facing = t.x > this.x ? 1 : -1;
          this.state = 'wind'; this.stateT = 0;
          world.fx.text(this.x, this.y - 140, 'HISSS!', '#4cc9f0', 22);
          MG.Audio.hiss();
        }
      } else if (this.state === 'wind') {
        this.a = 0.15;
        if (this.stateT > 0.4) { this.state = 'kick'; this.stateT = 0; this.hitList = new Set(); MG.Audio.whiff(); }
      } else if (this.state === 'kick') {
        this.a = Math.min(1, this.stateT / 0.12);
        const box = { x: this.facing > 0 ? this.x : this.x - 140, y: this.y - 90, w: 140, h: 90 };
        for (const f of alive(world)) {
          if (this.hitList.has(f) || !U.overlap(box, f.box)) continue;
          this.hitList.add(f);
          f.takeHit({ dmg: 14, kbx: this.facing * 720, kby: -520, stun: 0.6, big: true, from: this }, world);
          world.fx.text(f.x, f.y - f.h - 20, 'CASSO-WHACKED!', '#4cc9f0', 22);
        }
        if (this.stateT > 0.35) { this.state = 'idle'; this.stateT = 0; this.cool = 2.2; }
      }
    }

    // ---------------- crocodile ----------------
    croc(dt, world) {
      const zone = world.waterAt ? world.waterAt(this.homeX) : null;
      if (!zone) return;
      this.y = zone.surface;
      if (this.state === 'under') {
        // scared off: under the water for a while (a: how long it's been, for the bubbles)
        this.mode = 1;
        this.a = Math.min(1, this.stateT / SCARE_T);
        if (this.stateT < SCARE_T) return;
        this.state = 'idle'; this.stateT = 0; this.mode = 0; this.a = 0; this.cool = 2.5;
        this.x = U.clamp(this.homeX, zone.x + 40, zone.x + zone.w - 40);
        world.fx.burst(this.x, this.y - 4, '#bde0fe', 8, 160);
      }
      const swimmers = alive(world).filter((f) => f.x > zone.x && f.x < zone.x + zone.w && f.y > zone.surface - 10);
      const watch = alive(world).reduce((a, b) => (!a || Math.abs(b.x - this.x) < Math.abs(a.x - this.x) ? b : a), null);
      if (watch) this.facing = watch.x > this.x ? 1 : -1; // the eyes follow you...
      if (this.state === 'idle') {
        this.a = Math.max(0, this.a - dt * 3);
        const prey = swimmers.length ? swimmers.reduce((a, b) => (Math.abs(b.x - this.x) < Math.abs(a.x - this.x) ? b : a)) : null;
        if (prey) this.x += U.clamp(prey.x - this.x, -90 * dt, 90 * dt);
        this.x = U.clamp(this.x, zone.x + 40, zone.x + zone.w - 40);
        if (prey && Math.abs(prey.x - this.x) < 150 && this.cool <= 0) {
          this.state = 'wind'; this.stateT = 0;
          world.fx.text(this.x, this.y - 60, '!', '#ff4d6d', 40);
          // the first time on each map: how to scare it off
          if (!world.crocHinted) { world.crocHinted = true; world.fx.text(this.x, this.y - 104, 'PUNCH or KICK it to scare it off!', '#ffffff', 20); }
        }
      } else if (this.state === 'wind') {
        this.a = Math.min(0.25, this.stateT * 0.5);
        if (this.stateT > 0.55) { this.state = 'snap'; this.stateT = 0; this.hitList = new Set(); MG.Audio.bigHit(); }
      } else if (this.state === 'snap') {
        this.a = Math.min(1, 0.25 + this.stateT / 0.25);
        const box = { x: this.x - 110, y: this.y - 120, w: 220, h: 170 };
        for (const f of alive(world)) {
          if (this.hitList.has(f) || !U.overlap(box, f.box)) continue;
          this.hitList.add(f);
          f.takeHit({ dmg: 18, kbx: (f.x >= this.x ? 1 : -1) * 420, kby: -820, stun: 0.7, big: true, from: this }, world);
          world.fx.text(f.x, f.y - f.h - 24, 'SNAP!', '#ff4d6d', 30);
        }
        if (this.stateT > 0.5) { this.state = 'idle'; this.stateT = 0; this.cool = 3; }
      }
    }

    // ---------------- Smile Squad quokka ----------------
    quokka(dt, world) {
      const o = this.o;
      if (o.late !== undefined && this.state === 'idle') {
        // turns up only once the fight is already over
        const over = o.late === 'boss' ? world.boss && !world.boss.alive : world.gates && world.gates[o.late] && world.gates[o.late].opened;
        if (!over) { this.hidden = true; return; }
        this.hidden = false;
        this.state = 'arrive'; this.stateT = 0;
        this.x = world.camX + W + 40;
        this.facing = -1;
      }
      if (this.state === 'arrive') {
        this.mode = 2;
        const lead = world.leader();
        const tx = lead.x + 140;
        this.x -= 260 * dt;
        this.y = MG.GROUND_Y - Math.abs(Math.sin(this.t * 9)) * 26;
        if (this.x <= tx) { this.x = tx; this.y = MG.GROUND_Y; this.state = 'idle2'; this.stateT = 0; this.give(world, true); }
        return;
      }
      if (this.state === 'idle') {
        this.mode = 1;
        const f = near(world, this.x, 150)[0];
        if (f) { this.facing = f.x > this.x ? 1 : -1; this.give(world, false); }
      } else if (this.state === 'idle2') {
        this.mode = 1;
        if (this.stateT > 2.2) { this.state = 'leave'; this.stateT = 0; }
      } else if (this.state === 'leave') {
        this.mode = 2;
        this.facing = 1;
        this.x += 240 * dt;
        this.y = MG.GROUND_Y - Math.abs(Math.sin(this.t * 9)) * 26;
        if (this.x > world.camX + W + 80) this.gone = true;
      }
    }
    give(world, late) {
      const o = this.o;
      const line = o.line || (late ? 'Oh! Did I miss all the action? Sorry, champs! Here, have a heart.' : U.choice(QUOKKA_LINES));
      this.say(line, 4);
      const gives = late ? 'heart' : o.gives || 'heart';
      if (gives === 'heart') world.addPickup('heart', this.x + this.facing * 30, MG.GROUND_Y);
      else if (gives === 'supply') {
        world.addPickup(U.choice(['grenades', 'heart', 'armor'].concat(MG.POWER_TYPES)), this.x + this.facing * 30, MG.GROUND_Y - 260);
        world.fx.text(this.x, this.y - 116, 'SUPPLY DROP!', '#ffd23f', 20);
      }
      MG.Audio.pickup();
      this.state = late ? 'idle2' : 'idle2';
      this.stateT = 0;
    }

    // ---------------- Matschie's tree-kangaroo ----------------
    treeKangaroo(dt, world) {
      this.a = Math.max(0, this.a - dt * 3);
      const lead = world.leader();
      if (!this.said && Math.abs(lead.x - this.x) < 360) {
        this.said = true;
        this.say('G\'day! Tree-kangaroos live up in the rainforest trees. I\'ll cover you!', 4.5);
      }
      let target = null, bd = 420;
      for (const e of world.enemies || []) {
        if (!e.alive || e.hidden || e.burrowed || e.lurking) continue;
        const d = Math.abs(e.x - this.x);
        if (d < bd) { bd = d; target = e; }
      }
      if (target) this.facing = target.x > this.x ? 1 : -1;
      if (target && this.cool <= 0) {
        // lob a fruit at it
        const dx = target.x - this.x, t = 0.7;
        const vy = ((target.y - target.d.h * 0.5) - (this.y - 30) - 0.5 * 900 * t * t) / t;
        world.spawn(new MG.Projectile('fruit', this.x + this.facing * 16, this.y - 30, dx / t, vy, 'player',
          { dmg: 8, stun: 0.4, kbx: 220, kby: -200, gravity: 900, life: 1.4 }));
        this.a = 1;
        this.cool = 2.2;
        MG.Audio.whiff();
      }
    }

    // ---------------- northern quoll ----------------
    quoll(dt, world) {
      const team = alive(world);
      if (!team.length) return;
      const lead = world.leader();
      this.a = Math.max(0, this.a - dt * 4);
      // cane toads are poison to quolls: keep well away from them
      const toad = (world.enemies || []).find((e) => e.alive && e.type === 'toad' && Math.abs(e.x - this.x) < 170);
      if (toad) {
        this.mode = 2;
        this.facing = this.x < toad.x ? -1 : 1;
        this.x += this.facing * 280 * dt;
        if (!this.said || this.stateT > 6) { this.said = true; this.stateT = 0; this.say('Yikes, a cane toad! They\'re poison to quolls!', 3); }
        return;
      }
      let target = null, bd = 230;
      for (const e of world.enemies || []) {
        if (!e.alive || e.isBoss || e.hidden || e.type === 'toad') continue;
        const d = Math.abs(e.x - this.x);
        if (d < bd) { bd = d; target = e; }
      }
      let tx;
      if (target) tx = target.x - Math.sign(target.x - this.x) * 24;
      else tx = lead.x - lead.facing * 70;
      if (Math.abs(tx - this.x) > 600) this.x = lead.x - 80; // caught up with the team
      const step = 330 * dt;
      this.mode = Math.abs(tx - this.x) > 6 ? 1 : 0;
      if (this.mode) this.facing = tx > this.x ? 1 : -1;
      this.x += U.clamp(tx - this.x, -step, step);
      if (target && Math.abs(target.x - this.x) < 40 && this.cool <= 0) {
        target.takeHit({ dmg: 5, kbx: this.facing * 160, kby: -140, stun: 0.3, dir: this.facing, from: this }, world);
        world.fx.text(target.x, target.y - target.d.h - 10, 'NIP!', '#ffd6a5', 16);
        this.a = 1;
        this.cool = 0.8;
      }
    }

    // ---------------- a True Smile (a loyal quokka) ----------------
    truesmile(dt, world) {
      const team = alive(world);
      if (!team.length) return;
      const lead = world.leader();
      this.a = Math.max(0, this.a - dt * 1.5);
      if (this.o.freed && !this.said) { // just out of the cage: a little cheer first
        this.said = true; this.state = 'cheer'; this.stateT = 0;
        this.say(U.choice(FREED_LINES), 3);
      }
      if (this.state === 'cheer') {
        this.mode = 1;
        this.y = MG.GROUND_Y - Math.abs(Math.sin(this.stateT * 8)) * 18;
        if (this.stateT > 1.4) { this.state = 'idle'; this.y = MG.GROUND_Y; }
        return;
      }
      // a place in the line behind the team (each one a little further back)
      const line = (world.npcs || []).filter((n) => n.kind === 'truesmile');
      const k = Math.max(0, line.indexOf(this));
      const tx = lead.x - 90 - k * 36;
      if (Math.abs(tx - this.x) > 700) this.x = tx - 40; // caught up with the team
      const step = 340 * dt;
      const moving = Math.abs(tx - this.x) > 8;
      if (moving) this.facing = tx > this.x ? 1 : -1;
      this.x += U.clamp(tx - this.x, -step, step);
      this.mode = moving ? 2 : this.a > 0 ? 1 : 0;
      this.y = moving ? MG.GROUND_Y - Math.abs(Math.sin(this.t * 9)) * 16 : MG.GROUND_Y;
      // a real smile snaps a friend out of the Hypnotic Grin (or its dizziness)
      if (this.cool <= 0) {
        const f = team.find((m) => ((m.dizzyT || 0) > 0 || (m.hypno || 0) > 0.45) && Math.abs(m.x - this.x) < 260);
        if (f) {
          f.dizzyT = 0; f.hypno = 0;
          this.a = 1; this.cool = 3; this.facing = f.x > this.x ? 1 : -1;
          world.fx.text(f.x, f.y - f.h - 34, 'A TRUE SMILE! (snapped out of it)', '#9ef01a', 18);
          world.fx.burst(f.x, f.y - f.h - 10, '#ffd23f', 10, 200);
          MG.Audio.powerUp();
        }
      }
      // the first in the line tosses a heart to someone who's hurt, now and then
      if (k === 0) {
        world.tsHeartT = (world.tsHeartT === undefined ? TS_HEART_T * 0.5 : world.tsHeartT) - dt;
        const hurt = team.find((m) => !m.isAlly && m.hp < m.maxHp * 0.6);
        if (world.tsHeartT <= 0 && hurt && world.addPickup) {
          world.tsHeartT = TS_HEART_T;
          world.addPickup('heart', hurt.x + (hurt.x > this.x ? -30 : 30), MG.GROUND_Y);
          this.say(U.choice(HEART_LINES), 2.5);
          this.a = 1;
          MG.Audio.pickup();
        }
      }
    }

    // ---------------- mountain pygmy possum ----------------
    pygmyPossum(dt, world) {
      this.mode = 1;
      const f = near(world, this.x, 150)[0];
      if (f && !this.said) {
        this.said = true;
        this.facing = f.x > this.x ? 1 : -1;
        this.say('G\'day! I\'m a mountain pygmy possum. I hibernate under the snow for months! Take this for the climb.', 5);
        world.addPickup('heart', this.x + this.facing * 30, MG.GROUND_Y);
        MG.Audio.pickup();
      }
    }

    // ---------------- wild wallabies (Isle of Man) ----------------
    wallaby(dt, world) {
      this.mode = 1;
      if (this.stateT > 1.4) { this.stateT = 0; this.wander = U.rand(-1, 1) * 160; }
      const tx = this.homeX + (this.wander || 0);
      if (Math.abs(tx - this.x) > 4) { this.facing = tx > this.x ? 1 : -1; this.x += this.facing * 110 * dt; }
      this.y = MG.GROUND_Y - Math.abs(Math.sin(this.t * 7)) * (Math.abs(tx - this.x) > 4 ? 30 : 0);
      if (!this.said && near(world, this.x, 140).length) { this.said = true; this.say('Hello from the Isle of Man! Wallabies like us really do live wild here.', 4.5); }
    }

    // ---------------- the sloth (a crossover cameo) ----------------
    sloth(dt, world) {
      this.mode = 1;
      if (this.said) return;
      const f = alive(world).find((p) => Math.abs(p.x - this.x) < 120);
      if (!f) return;
      this.said = true;
      this.say('Whoa, wrong game! I fell through the rift from SLOTH SLAP. My cousin the cuscus wants to join your tournament!', 6);
      if (MG.Unlocks.unlock('cuscus')) {
        world.fx.text(this.x, this.y - 150, 'COUSIN CUSCUS UNLOCKED!', '#ffd23f', 28);
        MG.Audio.powerUp();
      }
    }

    // ---------------- drawing (also from Wi-Fi snapshots) ----------------
    snap() {
      const a = [CODE[this.kind], Math.round(this.x), Math.round(this.y), this.facing, Math.round(this.a * 100) / 100, this.mode, Math.round(this.t * 100) / 100, this.hidden ? 1 : 0];
      if (this.speechT > 0) a.push(this.speech);
      return a;
    }
    draw(ctx, world) {
      if (this.hidden || this.kind === 'emus') return;
      MG.NPC.drawState(ctx, this.kind, this.x, this.y, this.facing, this.a, this.mode, this.t, world, this.speechT > 0 ? this.speech : '');
    }

    static fromSnap(a) {
      return { kind: Object.prototype.hasOwnProperty.call(KIND, a[0]) ? KIND[a[0]] : null, x: a[1], y: a[2], facing: a[3], a: a[4], mode: a[5], t: a[6], hidden: !!a[7], speech: typeof a[8] === 'string' ? a[8].slice(0, 120) : '' };
    }
    // A speech bubble above an animal, kept on screen.
    static bubble(ctx, x, top, text, world) {
      const UI = MG.UI;
      const lines = UI.wrap(text, 30).slice(0, 4);
      ctx.font = `bold 13px ${UI.FONT}`;
      const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 22, h = lines.length * 17 + 14;
      const camX = world && world.camX !== undefined ? world.camX : x - W / 2;
      const bx = U.clamp(x - w / 2, camX + 8, camX + W - w - 8), by = Math.max(110, top - h - 12);
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.strokeStyle = '#2b193d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(bx, by, w, h, 10); ctx.fill(); ctx.stroke();
      const tx = U.clamp(x, bx + 14, bx + w - 14);
      ctx.beginPath(); ctx.moveTo(tx - 7, by + h - 1); ctx.lineTo(tx, Math.min(top, by + h + 12)); ctx.lineTo(tx + 7, by + h - 1); ctx.fill();
      lines.forEach((ln, i) => UI.text(ctx, ln, bx + w / 2, by + 15 + i * 17, 13, '#2b193d', 'center'));
    }
    static drawState(ctx, kind, x, y, facing, a, mode, t, world, speech) {
      const HEAD = { cassowary: 150, croc: 40, quokka: 66, treeKangaroo: 80, quoll: 50, emu: 120, pygmyPossum: 40, wallaby: 80, sloth: 70, truesmile: 66 };
      if (speech) MG.NPC.bubble(ctx, x, y - (HEAD[kind] || 70), speech, world);
      const A = MG.Art;
      const o = { t, facing };
      if (kind === 'emu') { A.shadow(ctx, x, MG.GROUND_Y, 30); A.emu(ctx, x, y, Object.assign(o, { run: true })); }
      else if (kind === 'cassowary') { A.shadow(ctx, x, MG.GROUND_Y, 34); A.cassowary(ctx, x, y, Object.assign(o, { kick: a, angry: a > 0 })); }
      else if (kind === 'croc') A.croc(ctx, x, y, Object.assign(o, mode === 1 ? { under: a } : { lunge: a }));
      else if (kind === 'quokka') { A.shadow(ctx, x, MG.GROUND_Y, 18); A.quokka(ctx, x, y, Object.assign(o, { shirt: true, wave: mode === 1, hop: mode === 2 })); }
      else if (kind === 'treeKangaroo') A.treeKangaroo(ctx, x, y, Object.assign(o, { sit: true, throwing: a }));
      else if (kind === 'quoll') { A.shadow(ctx, x, MG.GROUND_Y, 16); A.quoll(ctx, x, y, Object.assign(o, { run: mode === 1, scared: mode === 2, bite: a })); }
      else if (kind === 'pygmyPossum' && A.pygmyPossum) { A.shadow(ctx, x, y, 10); A.pygmyPossum(ctx, x, y, Object.assign(o, { wave: true })); }
      else if (kind === 'wallaby') { A.shadow(ctx, x, MG.GROUND_Y, 18); A.character(ctx, MG.charById('benny'), { x, y, facing, scale: 0.5, t, pose: y < MG.GROUND_Y - 4 ? 'jump' : 'idle' }); }
      else if (kind === 'sloth' && A.sloth) A.sloth(ctx, x, y, Object.assign(o, { hang: true, wave: true }));
      else if (kind === 'truesmile') { A.shadow(ctx, x, MG.GROUND_Y, 18); A.quokka(ctx, x, y, Object.assign(o, { trueSmile: true, wave: mode === 1, hop: mode === 2, talk: a > 0.3 })); }
    }
  };
})();
