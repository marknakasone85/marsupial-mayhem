// The bigger ending (29 Nov 2026, the owner's idea): the True Smiles (loyal quokkas) to free from the
// Quokka Pens, the Warden, the Croc Emperor's horn, the Battle of Grin Beach (waves of reptiles, the
// battle bar, champions taking turns, the last stand), the finale, three stickers, and Wi-Fi friends.
function fresh() { localStorage.clear(); MG.Stickers.toasts.length = 0; }
function lv(id) { return MG.LEVELS.findIndex(function (L) { return L.id === id; }); }
function press(code, n) { key(code, true); frames(1); key(code, false); frames(n === undefined ? 2 : n); }
function play(id, players) {
  MG.Engine.setScene(new MG.CampaignScene(players ? { level: lv(id), players: players } : { charId: 'boomer', level: lv(id) }));
  return scene();
}
// a quiet spot: nothing else on the map, the gates open
function arena(id, x, players) {
  var sc = play(id, players);
  sc.enemies = []; sc.crates = []; sc.pickups = []; sc.coins = []; sc.npcs = []; sc.boss = null; sc.allies = []; sc.waves = [];
  sc.gates.forEach(function (g) { g.opened = true; });
  sc.fighters.forEach(function (f, i) { f.x = (x || 600) + i * 40; f.facing = 1; if (f.joey) f.joey.cool = 99; });
  sc.camX = Math.max(0, (x || 600) - 300); sc.t = 5;
  frames(3);
  return sc;
}
fresh();
var PENS = lv('grin-pens'), BEACH = lv('grin-beach');

// ---- the maps: appended, nothing moved, and the new path on Grin Isle
check(PENS === 27 && BEACH === 28 && MG.LEVELS[0].id === 'outback-1' && lv('darwin-1') === 26 && lv('grin-4') === 24,
  'the Quokka Pens and the Battle of Grin Beach are appended as maps 28 and 29 (no map moved or replaced)');
check(MG.LEVELS[PENS].name === 'THE QUOKKA PENS' && MG.LEVELS[BEACH].name === 'THE BATTLE OF GRIN BEACH', '...named THE QUOKKA PENS and THE BATTLE OF GRIN BEACH');
var grin = MG.WORLDS.find(function (w) { return w.id === 'grinisle'; });
check(grin.levels.join() === 'grin-1,grin-2,grin-3,grin-pens,grin-4,grin-beach' && MG.MAP_STOPS['grin-pens'] && MG.MAP_STOPS['grin-beach'],
  'Grin Isle goes: the party, Souvenir Street, the lighthouse, the pens, the lair, the beach (each a stop on the world map)');
var order = MG.WorldMapScene.walkOrder(), gi = order.indexOf('grin-3');
check(order.slice(gi, gi + 4).join() === 'grin-3,grin-pens,grin-4,grin-beach', 'the arrow keys walk them in that order');
fresh(); MG.Progress.clear('grin-3');
check(MG.Progress.isOpen(PENS) && !MG.Progress.isOpen(lv('grin-4')) && !MG.Progress.isOpen(BEACH), 'beating the Grand Grinner opens the pens (the lair waits)');
check(MG.Progress.next(lv('grin-3')) === PENS, '..."Next Map" after the lighthouse is the pens');
MG.Progress.clear('grin-pens');
check(MG.Progress.isOpen(lv('grin-4')) && MG.Progress.next(PENS) === lv('grin-4'), 'the pens open the lair, and "Next Map" goes there');
MG.Progress.clear('grin-4');
check(MG.Progress.isOpen(BEACH) && MG.Progress.next(lv('grin-4')) === BEACH, 'the lair opens the beach');
MG.Progress.clear('grin-beach');
check(MG.Progress.next(BEACH) === -1, '...and the beach is the end of the road');
fresh(); MG.Progress.clear('city-4'); MG.Progress.clear('rainforest-3');
check(MG.Progress.next(lv('city-4')) === lv('rift-1') && MG.Progress.next(lv('rainforest-3')) === lv('cane-1') && MG.Progress.next(lv('iom-1')) === -1 && MG.Progress.next(lv('darwin-1')) === -1,
  'the other "Next Map" buttons are unchanged');
var L4 = MG.LEVELS[lv('grin-4')];
check(L4.after === 'grin-pens' && L4.boss.defeatText === 'THE CROC EMPEROR CRAWLS OFF... TO SOUND HIS HORN!' && /^Into the lair/.test(L4.tip),
  'the lair isn\'t the last map any more: the beaten Emperor crawls off to sound his horn');

// ---- cages: a True Smile inside each
fresh();
var sc = arena('grin-pens', 600);
var cage = sc.addEnemy('cage', 680); sc.enemies.push(cage);
var hp0 = cage.hp, x0 = cage.x, decals0 = sc.fx.decals.length, gore0 = sc.fx.parts.filter(function (p) { return p.color === '#d62828'; }).length;
press('KeyF', 20);
check(cage.alive && cage.hp < hp0 && cage.x === x0, 'a punch rattles a cage (no knockback)');
for (var q = 0; q < 12 && cage.alive; q++) press('KeyF', 20);
check(!cage.alive && sc.freed === 1, 'a few more punches and the door bursts open');
var ts = sc.npcs.filter(function (n) { return n.kind === 'truesmile'; });
check(ts.length === 1 && ts[0].o.freed, '...and the True Smile inside joins the team');
check(sc.fx.decals.length === decals0 && sc.fx.parts.filter(function (p) { return p.color === '#d62828'; }).length === gore0, 'no blood, even with blood on');
frames(60);
check(sc.enemies.indexOf(cage) >= 0 && cage.dying > 100, 'the open cage stays where it was');
var hit = cage.takeHit({ dmg: 99, kbx: 100, kby: -100 }, sc);
check(hit === 'miss', '...and it can\'t be hit any more');
sc.score = 0; var c2 = sc.addEnemy('cage', 700); sc.enemies.push(c2); c2.takeHit({ dmg: 99, blast: true, kbx: 0, kby: 0 }, sc);
check(!c2.alive && sc.freed === 2 && sc.score === MG.ENEMY_TYPES.cage.score, 'a grenade blast opens one too (and it scores)');
var c3 = sc.addEnemy('cage', 900); sc.enemies.push(c3); var t3 = c3.hp; frames(60);
check(c3.alive && c3.hp === t3 && c3.x === 900, 'a cage never moves and never hurts anyone');
// cages count for the gates, but the one up high (spare) doesn't
fresh(); sc = play('grin-pens');
var cages = sc.enemies.filter(function (e) { return e.d.cage; }), spare = cages.filter(function (e) { return e.spare; });
check(cages.length === 6 && spare.length === 1 && spare[0].y < MG.GROUND_Y - 100, 'the pens have 6 cages, one of them hidden up high on a platform');
var zone1 = sc.enemies.filter(function (e) { return e.alive && e.zone === 1 && !e.spare; }).length;
check(sc.pestsLeft(1) === zone1 && zone1 === sc.enemies.filter(function (e) { return e.alive && e.zone === 1; }).length - 1, 'cages count for the gate in front of them (the one up high doesn\'t)');
sc.enemies.filter(function (e) { return e.zone === 0; }).forEach(function (e) { e.alive = false; e.dying = 0; });
frames(2);
check(sc.gates[0].opened, '...so the gate opens once the pests are gone and the cages are open');
// more players: cages stay the same
fresh(); sc = play('grin-pens', [{ id: 0, cid: 'boomer', local: 'P1' }, { id: 1, cid: 'tank', local: 'P2' }]);
var cg = sc.enemies.find(function (e) { return e.d.cage; }), pr = sc.enemies.find(function (e) { return e.type === 'perentie'; });
check(cg.maxHp === MG.ENEMY_TYPES.cage.hp && pr.maxHp > MG.ENEMY_TYPES.perentie.hp, '2 players make the pests tougher, but not the cages');
// the art
var artErr = null;
try { [false, true].forEach(function (open) { MG.Art.cage(makeCtx(), 100, 470, { t: 1, open: open, rattle: 0.2, flash: !open }); }); } catch (e) { artErr = '' + e; }
check(!artErr, 'a cage draws, shut (a True Smile waving inside) and open' + (artErr ? ': ' + artErr : ''));

// ---- the True Smiles: they follow the team, snap you out of the Hypnotic Grin, and toss hearts
fresh(); sc = arena('grin-pens', 800);
for (q = 0; q < 3; q++) sc.npcs.push(new MG.NPC({ kind: 'truesmile', x: 700 - q * 30 }));
var me = sc.player; me.x = 1400; frames(160);
var line = sc.npcs.filter(function (n) { return n.kind === 'truesmile'; });
check(line.every(function (n) { return n.x < me.x && me.x - n.x < 260; }) && line[0].x > line[1].x && line[1].x > line[2].x, 'they run along behind the team in a little line');
me.dizzy(2.2); frames(2);
check(!(me.dizzyT > 0) && line.some(function (n) { return n.a > 0; }), 'someone dizzy (the Hypnotic Grin) gets snapped out of it by a real smile');
me.hypno = 0.8; me.hypnoT = 0.25; frames(200);
check(me.hypno === 0, '...and someone half-hypnotised too');
me.hp = me.maxHp * 0.4; sc.tsHeartT = 0.01; var hp1 = me.hp, hearts0 = sc.pickups.filter(function (p) { return p.type === 'heart'; }).length; frames(3);
check((sc.pickups.filter(function (p) { return p.type === 'heart'; }).length === hearts0 + 1 || me.hp > hp1) && sc.tsHeartT > 10 && line[0].speechT > 0, 'now and then the first in line tosses a heart to someone who\'s hurt');
var snapped = line[0].snap(), back = MG.NPC.fromSnap(snapped);
check(back.kind === 'truesmile', 'a Wi-Fi friend gets them in updates too');
artErr = null;
try { MG.NPC.drawState(makeCtx(), 'truesmile', 300, 470, 1, 1, 2, 1, { camX: 0 }, 'Hi!'); MG.Art.quokka(makeCtx(), 0, 0, { trueSmile: true, hop: true, t: 1 }); } catch (e) { artErr = '' + e; }
check(!artErr, 'a True Smile draws (with its golden wattle crown)' + (artErr ? ': ' + artErr : ''));

// ---- the Warden
var wd = MG.ENEMY_TYPES.warden;
check(wd && wd.boss && wd.native && wd.art === 'perentie' && wd.warden && MG.LEVELS[PENS].boss.type === 'warden', 'the pens\' boss is THE WARDEN, a huge perentie jailer');
check(MG.BossRush.all().every(function (b) { return b.type !== 'warden'; }) && MG.BossRush.all().length === 12, '...left out of the Boss Rush (still 12 bosses)');
fresh(); sc = play('grin-pens');
var W8 = sc.boss; sc.gates.forEach(function (g) { g.opened = true; }); sc.fighters.forEach(function (f) { f.x = W8.x - 200; }); frames(3);
check(sc.bossAwake, 'he wakes in his arena');
var moves = {}, seen = {};
wd.moves.forEach(function (m) { moves[m] = 1; });
var allSeen = function () { return Object.keys(moves).every(function (m) { return seen[m]; }); };
for (q = 0; q < 60 * 30 && !allSeen(); q++) { sc.player.hp = sc.player.maxHp; sc.player.invuln = 1; if (W8.state) seen[W8.state.replace('Wind', '')] = 1; frames(1); }
check(Object.keys(moves).every(function (m) { return seen[m]; }), 'his moves: dash, tail sweep, calling reptiles, bite (' + Object.keys(seen).join(', ') + ')');
artErr = null;
try { ['dashWind', 'dash', 'tailWind', 'biteWind', 'bite', 'spawnWind', 'idle'].forEach(function (st) { W8.state = st; W8.stateT = 0.2; W8.draw(makeCtx(), sc); }); } catch (e) { artErr = '' + e; }
check(!artErr, '...every pose draws, with his cap and keys' + (artErr ? ': ' + artErr : ''));
var leftCage = sc.addEnemy('cage', W8.x - 100); sc.enemies.push(leftCage);
W8.takeHit({ dmg: 9999, kbx: 0, kby: 0, big: true, dir: 1 }, sc);
check(!W8.alive && leftCage.alive && sc.fx.texts.some(function (t) { return /DROPS HIS KEYS/.test(t.str); }), 'beaten, he drops his keys; a cage still shut stays shut (free it yourself)');

// ---- the Battle of Grin Beach
fresh(); sc = play('grin-beach');
var LB = sc.L;
check(LB.battle && LB.sky === 'sunset' && LB.waves.length === 4 && LB.gates.length === 4, 'a battle at sunset: 4 waves, each behind a gate');
check(sc.allies.length === 4 && sc.allies.every(function (a) { return a.def.id !== 'boomer'; }) && sc.allyPool.length === 11, 'champions take turns: 4 at once, from the 11 you aren\'t playing');
var sc3 = play('grin-beach', [0, 1, 2].map(function (i) { return { id: i, cid: ['zip', 'tank', 'earl'][i], local: i ? null : 'SOLO' }; }));
check(sc3.allies.length === 2 && sc3.allyPool.length === 9 && sc3.allies.every(function (a) { return ['zip', 'tank', 'earl'].indexOf(a.def.id) < 0; }), '...fewer with more players (3 players: 2 at once, from the other 9)');
sc = play('grin-beach');
check(sc.npcs.filter(function (n) { return n.kind === 'truesmile'; }).length === 3 && sc.npcs.some(function (n) { return n.kind === 'quoll'; }) && sc.npcs.some(function (n) { return n.kind === 'treeKangaroo'; }),
  '...with 3 True Smiles, a quoll and a tree-kangaroo');
check(Math.abs(sc.battleK() - 0.3) < 0.001, 'the battle bar starts with the reptiles holding most of the beach');
check(sc.pestsLeft(0) > 0, 'the first gate stays shut before its wave has even come');
var hud = sc.hudModel();
check(hud.battle > 0 && !hud.boss, 'the HUD shows the battle bar');
var allies0 = sc.allies.map(function (a) { return a.def.id; }).join(), wv = sc.waves[0];
MG.Engine.hitstop = 0; sc.player.x = LB.waves[0].x + 10;
for (q = 0; q < 60 && !wv.started; q++) frames(1);
frames(1);
check(wv.started && wv.next === 1 && sc.enemies.some(function (e) { return e.alive && e.wave === wv; }), 'reaching the first wave: its first group comes running in');
check(sc.fx.texts.some(function (t) { return t.str === LB.waves[0].say; }) && sc.fx.texts.some(function (t) { return t.str === 'WAVE 1 OF 4'; }), '...with a banner: ' + LB.waves[0].say + ', WAVE 1 OF 4');
check(sc.allies.map(function (a) { return a.def.id; }).join() !== allies0 && sc.fx.texts.some(function (t) { return /FRESH LEGS/.test(t.str); }), '...and two fresh champions swap in');
var spawned = sc.enemies.filter(function (e) { return e.wave === wv; });
check(spawned.every(function (e) { return e.zone === 0 && e.aggro && e.x < sc.gates[0].x; }), 'they belong to the first gate');
spawned.forEach(function (e) { e.takeHit({ dmg: 9999, kbx: 0, kby: 0, big: true, dir: 1 }, sc); });
for (q = 0; q < 60 && wv.next < 2; q++) frames(1);
check(wv.next === 2, 'beat a group and the next one comes');
var k1 = sc.battleK();
for (q = 0; q < 60 * 30 && !wv.done; q++) { sc.enemies.forEach(function (e) { if (e.alive && e.wave === wv) e.takeHit({ dmg: 9999, kbx: 0, kby: 0, big: true, dir: 1 }, sc); }); sc.player.invuln = 1; frames(1); }
frames(2);
check(wv.done && sc.gates[0].opened && sc.battleK() > k1, 'beat the whole wave: its gate opens and the battle bar moves on');
// the sea wave
var seaW = sc.waves[2]; sc.gates.forEach(function (g, i) { if (i < 2) g.opened = true; }); sc.waves[1].done = true;
sc.player.x = LB.waves[2].x + 10; sc.camX = sc.player.x - 300; frames(2);
check(seaW.started && sc.enemies.some(function (e) { return e.alive && e.wave === seaW && e.type === 'crocLand'; }), 'THE SALTIES COME ASHORE: crocs out of the sea');
// a champion knocked out: a fresh one comes in
var a0 = sc.allies[0]; a0.state = 'ko'; a0.reviveT = 6.1; var ids0 = sc.allies.map(function (a) { return a.def.id; });
frames(2);
check(sc.allies[0] !== a0 && sc.fx.texts.some(function (t) { return /JOINS THE FIGHT/.test(t.str); }), 'a champion knocked out is replaced by a fresh one');
// the last stand
fresh(); sc = play('grin-beach');
sc.waves.forEach(function (w) { w.done = true; }); sc.gates.forEach(function (g) { g.opened = true; });
sc.enemies.filter(function (e) { return e !== sc.boss; }).forEach(function (e) { e.alive = false; e.dying = 0; });
sc.player.x = sc.arenaX + 160; frames(3);
check(sc.bossAwake && sc.boss.type === 'crocEmperor' && sc.fx.texts.some(function (t) { return t.str === 'THE CROC EMPEROR\'S LAST STAND!'; }), 'at the end: THE CROC EMPEROR\'S LAST STAND!');
check(sc.hudModel().boss.name === 'THE CROC EMPEROR\'S LAST STAND' && sc.hudModel().battle > 0, '...his name on the boss bar, the battle bar still up');
check(sc.boss.maxHp === Math.round(MG.ENEMY_TYPES.crocEmperor.hp * 1.25), '...and he\'s sturdier than in his lair (a quarter more health)');
var kBefore = sc.battleK(); sc.boss.takeHit({ dmg: 400, kbx: 0, kby: 0 }, sc);
check(sc.battleK() > kBefore, 'hurting him pushes the battle bar too');
sc.boss.takeHit({ dmg: 99999, kbx: 0, kby: 0, big: true, dir: 1 }, sc);
check(sc.battleK() === 1 && sc.fx.texts.some(function (t) { return /OFF TO SUNBAKE\.\.\. FOREVER/.test(t.str); }) && sc.fx.texts.some(function (t) { return t.str === 'GRIN BEACH IS OURS!'; }),
  'beaten: THE CROC EMPEROR IS OFF TO SUNBAKE... FOREVER! and GRIN BEACH IS OURS!');
// the whole battle by bots, solo (a CPU-style player who walks right and punches)
function runBeach(players) {
  fresh(); var s2 = play('grin-beach', players);
  for (var i = 0; i < 60 * 420 && s2.state !== 'won'; i++) {
    if (s2.state === 'dead') { if (s2.menu && s2.checkpoint) s2.respawn(); else if (s2.menu) break; }
    s2.slots.forEach(function (sl, k) {
      var f = sl.f;
      var near = s2.targets('player').filter(function (t) { return t.alive && Math.abs(t.x - f.x) < 100 && Math.abs((t.box.y + t.box.h / 2) - (f.y - f.h / 2)) < 110; });
      var right = near.length ? near[0].x > f.x : true, p = [];
      if (near.length && (i + k * 4) % 10 === 0) p.push('attackP');
      if (near.length && (i + k * 9) % 41 === 0) p.push('bigP');
      if (f.canSpecial && near.length) p.push('specialP');
      if ((i + k * 13) % 90 === 0) p.push('jumpP');
      sl.local = null;
      s2.netInput(sl.id, { n: i + 1, l: right ? 0 : 1, r: right ? 1 : 0, d: 0, s: f.weapon ? 1 : 0, j: 1, p: p });
    });
    frames(1);
  }
  return { won: s2.state === 'won', secs: Math.round(i / 60), all: s2.waves.every(function (w) { return w.done; }), k: s2.battleK() };
}
var r1 = runBeach([{ id: 0, cid: 'zip', local: null }]);
check(r1.won && r1.all && r1.k === 1, 'a bot alone wins the whole battle (every wave, then the last stand) in ' + r1.secs + ' s');

// ---- the stickers
fresh(); sc = play('grin-pens');
sc.enemies.filter(function (e) { return e.d.cage && !e.spare; }).forEach(function (e) { e.takeHit({ dmg: 999, kbx: 0, kby: 0 }, sc); });
sc.boss.alive = false; sc.win();
check(!MG.Stickers.has('jailbreak'), 'leave the one up high in its cage: no Jailbreak! sticker');
fresh(); sc = play('grin-pens');
sc.enemies.filter(function (e) { return e.d.cage; }).forEach(function (e) { e.takeHit({ dmg: 999, kbx: 0, kby: 0 }, sc); });
check(sc.freed === 6, 'free all 6 True Smiles...');
sc.boss.alive = false; sc.win();
check(MG.Stickers.has('jailbreak'), '...and the Jailbreak! sticker is yours');
fresh(); sc = play('grin-beach'); sc.bossAwake = true; sc.boss.alive = false; frames(1); sc.win();
check(MG.Stickers.has('laststand') && MG.Stickers.has('grinbeach'), 'win the battle without a knockout in the last stand: Last Stand and Battle of Grin Beach');
fresh(); sc = play('grin-beach'); sc.bossAwake = true; sc.player.joey.rescueUsed = true; sc.player.takeHit({ dmg: 9999, kbx: 0, kby: 0, stun: 0.1 }, sc); frames(40);
sc.slots[0].f.state = 'idle'; sc.boss.alive = false; sc.win();
check(!MG.Stickers.has('laststand') && MG.Stickers.has('grinbeach'), 'knocked out in the last stand: no Last Stand (the battle sticker still)');
check(['jailbreak', 'grinbeach', 'laststand'].every(function (id) { return MG.Stickers.byId[id] && MG.Stickers.byId[id].hidden; }), 'all three are secrets in the book until earned (no spoilers)');

// ---- the story
fresh(); ['opening', 'invasion', 'rainforest', 'canefields', 'world3done', 'tasmania', 'quoll', 'city', 'rift', 'ghost', 'plot1', 'plot2', 'plot3', 'plot4', 'plot5'].forEach(MG.Story.markSeen.bind(MG.Story));
MG.Progress.clear('grin-3');
check(MG.Story.pending() === 'truesmiles', 'after the lighthouse: NOT EVERY QUOKKA SMILED FOR THE DEAL');
MG.Story.markSeen('truesmiles'); MG.Progress.clear('grin-pens'); MG.Progress.clear('grin-4');
check(MG.Story.pending() === 'horn', 'after the lair: THE EMPEROR\'S HORN');
MG.Story.markSeen('horn'); MG.Progress.clear('grin-beach');
check(MG.Story.pending() === 'finale', 'after the battle: the finale');
check(!MG.STORY.ending && MG.STORY.finale.length >= 5 && MG.STORY.finale[MG.STORY.finale.length - 1].title === 'THE END', 'the old 3-panel ending became a bigger finale (6 panels), still ending with THE END');
var titles = MG.STORY.finale.map(function (p) { return p.title; }).join(' | ');
check(/PARADE/.test(titles) && /SUNBAKING/.test(titles) && /TRUE SMILES/.test(titles) && /TOURNAMENT RESUMES/.test(titles), 'with sunbaking reptiles, the True Smiles leading the quokkas home, a parade, and the tournament resuming');
var sErr = null;
['truesmiles', 'horn', 'finale'].forEach(function (id) { MG.STORY[id].forEach(function (pp, k) { [0, 0.5, 1.5, 3, 9].forEach(function (tt) { try { MG.Story.drawPanel(MG.Engine.ctx, id, k, tt); } catch (e) { if (!sErr) sErr = id + ' ' + k + ' at ' + tt + ': ' + e; } }); }); });
check(!sErr, 'every new panel draws, from start to finish' + (sErr ? ': ' + sErr : ''));
// a player who finished before: the new story plays, then the new maps
fresh(); Object.keys(MG.STORY).forEach(function (id) { if (['truesmiles', 'horn', 'finale'].indexOf(id) < 0) MG.Story.markSeen(id); });
MG.LEVELS.slice(0, 27).forEach(function (L) { MG.Progress.clear(L.id); });
var ps = []; var st; while ((st = MG.Story.pending())) { ps.push(st); MG.Story.markSeen(st); }
check(ps.join() === 'truesmiles,horn' && MG.Progress.isOpen(PENS) && MG.Progress.isOpen(BEACH), 'someone who already finished the old ending sees the new story and gets both new maps');

// ---- the art: battle in the distance, flags, fences, signs; every frame of the maps draws
artErr = null;
try {
  MG.Art.battleBack(makeCtx(), 0, 1, MG.GROUND_Y, true); MG.Art.battleBack(makeCtx(), 5000, 3, MG.GROUND_Y, false);
  ['penFence', 'penSign', 'warFlag', 'conch'].forEach(function (ty) { MG.Art.decor(makeCtx(), { type: ty, x: 300, side: 'reptile', text: 'HI' }, MG.GROUND_Y, 1); });
} catch (e) { artErr = '' + e; }
check(!artErr && MG.Art.DECOR_TYPES_FINALE.length === 4, 'the armies far off, the battle flags, the pens\' fences and signs, the Emperor\'s shell horn draw' + (artErr ? ': ' + artErr : ''));
var drew = [];
var realBB = MG.Art.battleBack; MG.Art.battleBack = function () { drew.push(1); return realBB.apply(this, arguments); };
fresh(); sc = play('grin-beach'); frames(3); var onBeach = drew.length;
sc = play('grin-pens'); drew = []; frames(3);
MG.Art.battleBack = realBB;
check(onBeach > 0 && drew.length === 0, 'the armies show on the beach only');

// ---- Wi-Fi: a friend's view of the battle and the pens
function asHost() { MG.Net.role = 'host'; MG.Net.id = 0; MG.Net.status = 'connected'; MG.Net.code = '1234'; MG.Net.token = 'host'; MG.Net.lastHeard = performance.now(); }
var realSend = MG.Net.send; MG.Net.send = function () { return true; };
asHost();
[PENS, BEACH].forEach(function (li) {
  fresh();
  MG.Engine.setScene(new MG.CampaignScene({ level: li, net: true, players: [{ id: 0, cid: 'boomer', local: null }, { id: 1, cid: 'tank', local: null }] }));
  var hs = scene(), guest = new MG.RemoteScene({ level: li });
  MG.Net.id = 1; guest.enter(); MG.Net.onMessage = null;
  if (li === PENS) { var cg2 = hs.enemies.find(function (e) { return e.d.cage; }); cg2.takeHit({ dmg: 999, kbx: 0, kby: 0 }, hs); }
  else { hs.slots[0].f.x = hs.L.waves[0].x + 20; }
  var gErr = null, snap = null;
  for (var i = 0; i < 40; i++) {
    frames(1);
    if (i % 2) continue;
    snap = JSON.parse(JSON.stringify(MG.Sync.snapshot(hs)));
    try { guest.onNet(snap); guest.update(1 / 30); guest.draw(MG.Engine.ctx); } catch (e) { if (!gErr) gErr = '' + e; }
  }
  if (li === PENS) check(!gErr && snap.en.some(function (e) { return e[1] === 'cage' && !e[6]; }) && snap.np.some(function (n) { return n[0] === 'm'; }), 'a Wi-Fi friend sees the cages and the freed True Smile' + (gErr ? ': ' + gErr : ''));
  else check(!gErr && snap.ba > 0.29 && snap.al.length === 3 && hs.enemies.some(function (e) { return e.wave; }), 'a Wi-Fi friend sees the battle: its bar, the champions (3 with 2 players) and the waves' + (gErr ? ': ' + gErr : ''));
});
// after a win, Back to Lobby offers the next map on the path (29 Nov 2026 review: it offered the next in the list)
var lobbyAfter = function (id) {
  fresh(); MG.LEVELS.forEach(function (L) { if (L.id !== 'grin-beach') MG.Progress.clear(L.id); });
  if (id !== 'grin-beach') { MG.Progress.clear('grin-3'); }
  var cleared = MG.Progress.cleared(); ['grin-pens', 'grin-4', 'grin-beach'].forEach(function (k) { delete cleared[k]; }); MG.Save.set('cleared', cleared);
  MG.Engine.setScene(new MG.CampaignScene({ level: lv(id), net: true, players: [{ id: 0, cid: 'boomer', local: null }] }));
  var hs = scene(); hs.boss && (hs.boss.alive = false); hs.win(); hs.backToLobby();
  return scene() instanceof MG.LobbyScene ? MG.LEVELS[scene().level].id : sceneName();
};
var la = [lobbyAfter('grin-3'), lobbyAfter('grin-pens'), lobbyAfter('grin-4'), lobbyAfter('grin-beach')];
check(la.join() === 'grin-pens,grin-4,grin-beach,grin-beach', 'Wi-Fi Back to Lobby after a win offers the next map on the path: the pens, the lair, the beach, then the beach again (' + la.join(', ') + ')');
// a friend who drops in as a champion who's fighting: the champion swaps out
fresh(); MG.Engine.setScene(new MG.CampaignScene({ level: BEACH, net: true, players: [{ id: 0, cid: 'boomer', local: null }] }));
var hb = scene(), twin = hb.allies[0].def.id;
hb.onNet({ t: 'pick', cid: twin, ready: true }, 1);
check(hb.slots.length === 2 && hb.slots[1].cid === twin && hb.allies.every(function (a) { return a.def.id !== twin; }) && hb.allyPool.indexOf(twin) < 0, 'a friend who drops in as ' + twin + ' (fighting as a champion) takes over: that champion swaps out');
MG.Net.send = realSend; MG.Net.role = null; MG.Net.id = null; MG.Net.status = 'off'; MG.Net.token = null; MG.Net.onMessage = null;

// ---- a map's story comes first, however you get there (the world map, "Next Map", the shop's PLAY)
fresh(); Object.keys(MG.STORY).forEach(function (id) { if (['truesmiles', 'horn', 'lair'].indexOf(id) < 0) MG.Story.markSeen(id); });
MG.LEVELS.slice(0, 24).forEach(function (L) { MG.Progress.clear(L.id); });
sc = play('grin-3'); sc.boss.alive = false; sc.win();
var nextItem = sc.menu.items.find(function (i) { return i.label === 'Next Map'; });
nextItem.act(); frames(2);
check(scene() instanceof MG.StoryScene && scene().id === 'truesmiles', '"Next Map" after the lighthouse: the True Smiles\' story first...');
for (q = 0; q < 30 && scene() instanceof MG.StoryScene; q++) { frames(25); press('Space', 2); }
check(sceneName() === 'Campaign' && scene().L.id === 'grin-pens', '...then the Quokka Pens');
scene().boss.alive = false; scene().win(); scene().menu.items.find(function (i) { return i.label === 'Next Map'; }).act(); frames(2);
check(scene() instanceof MG.StoryScene && scene().id === 'lair', '"Next Map" after the pens: the lair\'s story first (it used to be skipped this way)');
for (q = 0; q < 30 && scene() instanceof MG.StoryScene; q++) { frames(25); press('Space', 2); }
scene().boss.alive = false; scene().win();
var shopItem = scene().menu.items.find(function (i) { return /^Shop/.test(i.label); }); shopItem.act(); frames(2);
var shop = scene(); check(shop instanceof MG.ShopScene && shop.level === BEACH, 'after the lair the shop\'s PLAY points at the beach...');
shop.done();
check(scene() instanceof MG.StoryScene && scene().id === 'horn', '...and PLAY shows the Emperor\'s horn first');
for (q = 0; q < 30 && scene() instanceof MG.StoryScene; q++) { frames(25); press('Space', 2); }
check(sceneName() === 'Campaign' && scene().L.id === 'grin-beach', '...then the battle');
sc = scene(); sc.restart(); frames(2);
check(sceneName() === 'Campaign' && scene().L.id === 'grin-beach', 'Restart goes straight back in (the story was seen)');

// ---- the battle bar with 3 or 4 players sits under their panels, out of their way
var spots = [], realText = MG.UI.text;
MG.UI.text = function (ctx, str, x, y) { if (str === 'MARSUPIALS') spots.push([x, y]); return realText.apply(this, arguments); };
fresh(); sc = play('grin-beach', [0, 1, 2, 3].map(function (i) { return { id: i, cid: ['boomer', 'tank', 'zip', 'earl'][i], local: i === 0 ? 'P1' : i === 1 ? 'P2' : null }; }));
frames(2); spots = []; MG.CampaignHUD.draw(makeCtx(), sc.hudModel());
var many = spots.slice(); spots = [];
sc.bossAwake = true; MG.CampaignHUD.draw(makeCtx(), sc.hudModel()); var manyBoss = spots.slice(); spots = [];
fresh(); sc = play('grin-beach', [{ id: 0, cid: 'boomer', local: 'P1' }, { id: 1, cid: 'tank', local: 'P2' }]); frames(2);
spots = []; MG.CampaignHUD.draw(makeCtx(), sc.hudModel()); var two = spots.slice();
MG.UI.text = realText;
check(many.length === 1 && many[0][1] >= 115 && two.length === 1 && two[0][1] < 60, 'with 3-4 players the battle bar is one slim row under their panels (2 players: top right, as before)');
check(manyBoss.length === 0, '...and in the last stand the boss bar takes its place');

fresh();
done('finale');
