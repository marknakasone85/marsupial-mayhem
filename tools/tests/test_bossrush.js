// The Boss Rush (28 Nov 2026): every boss you've beaten, one after another, weakest to toughest,
// against the clock. Health carries over with a top-up, best times are saved per number of bosses,
// 1 or 2 players on one keyboard, every boss's arena works.
var R = MG.BossRush;
function reset() { localStorage.clear(); MG.Stickers.toasts.length = 0; Object.keys(MG.STORY).forEach(function (id) { MG.Story.markSeen(id); }); }
// a canvas that remembers the text drawn on it
var drawn = [];
var tctx = new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; if (k === 'measureText') return function (s) { return { width: String(s).length * 9 }; }; if (k === 'fillText') return function (s) { drawn.push(String(s)); }; if (k === 'createLinearGradient' || k === 'createRadialGradient') return function () { return { addColorStop: noop }; }; return noop; }, set: function (t, k, v) { t[k] = v; return true; } });
function texts(sc) { drawn = []; sc.draw(tctx); return drawn.join(' | '); }
function clearMaps(ids) { ids.forEach(function (id) { MG.Progress.clear(id); }); }
function knockOut(sc) { sc.boss.takeHit({ dmg: 99999, kbx: 100, kby: -300, big: true, dir: 1, from: sc.player }, sc); }
function untilScene(test, max) { for (var i = 0; i < (max || 600) && !test(); i++) frames(1); return test(); }
var solo = [{ id: 0, cid: 'boomer', local: 'SOLO' }];
var duo = [{ id: 0, cid: 'boomer', local: 'P1' }, { id: 1, cid: 'tank', local: 'P2' }];

reset();
// ---- the bosses
var all = R.all();
var bossMaps = MG.LEVELS.filter(function (L) { return L.boss && L.boss.rush !== false; });
check(all.length === bossMaps.length && all.length === 12 && all.every(function (b) { return b.id !== 'grin-pens' && b.id !== 'grin-beach'; }), 'all 12 bosses are in the rush (every map with a boss; the Warden and the Croc Emperor\'s last stand are left out)');
check(all.every(function (b, i) { return !i || MG.ENEMY_TYPES[all[i - 1].type].hp <= MG.ENEMY_TYPES[b.type].hp; }) && all[0].type === 'bigBuck' && all[all.length - 1].type === 'crocEmperor',
  'weakest to toughest: Big Buck first, the Croc Emperor last');
check(R.beaten().length === 0, 'none beaten on a new computer');
check(R.fmt(83.4) === '1:23.4' && R.fmt(59.96) === '0:59.9' && R.fmt(600) === '10:00.0' && R.fmt(0) === '0:00.0', 'times read like 1:23.4');

// ---- the title screen: locked until a boss is beaten
MG.Engine.setScene(new MG.MenuScene()); frames(2);
var item = menuItem(scene().menu, 'BOSS RUSH');
check(!!item, 'the title screen has BOSS RUSH');
item.act(); frames(2);
check(sceneName() === 'Menu' && scene().info && /first map/.test(scene().info.join(' ')), '...which says how to open it until a boss is beaten');
var m = scene().menu, last = m.rect(m.items.length - 1);
check(m.items.length === 9 && last.y + last.h <= 500 && m.rect(0).y >= 214, 'the title menu still fits (9 lines with WI-FI, above the copyright line)');

// ---- every boss's arena
var arenaOK = true, why = '';
all.forEach(function (b) {
  var L = R.arena(b.i);
  MG.Engine.setScene(new MG.BossRushScene({ players: solo, run: { order: [b.i], round: 0, time: 0, score: 0, ko: false } }));
  var sc = scene();
  var bad = [];
  if (L.length < MG.W) bad.push('short');
  if (sc.enemies.length !== 1 || sc.enemies[0] !== sc.boss || sc.boss.type !== b.type) bad.push('pests');
  if (sc.gates.length || sc.crates.length || sc.npcs.length) bad.push('gates/crates/animals');
  if (!(sc.boss.x > sc.arenaX + 50 && sc.boss.x < L.length - 40)) bad.push('boss outside');
  if (!(sc.player.x > sc.arenaX + 100 && sc.player.x < sc.boss.x - 80)) bad.push('player outside');
  if (sc.waterAt(sc.player.x) || sc.waterAt(sc.boss.x)) bad.push('water');
  if (sc.camX > sc.arenaX + 1 || sc.camX + MG.W < sc.boss.x + 40) bad.push('camera');
  var src = MG.LEVELS[b.i];
  if ((src.allies || []).length !== sc.allies.length || sc.allies.some(function (f) { return f.x < sc.arenaX; })) bad.push('champions');
  // the fight starts after the banner, and the boss gets going
  var before = sc.player.x, ax = sc.allies.map(function (f) { return f.x; }).join();
  key('KeyD', true); key('ArrowRight', true);
  frames(60);
  var held = !sc.bossAwake && Math.abs(sc.player.x - before) < 1 && sc.allies.map(function (f) { return f.x; }).join() === ax && sc.boss.hp === sc.boss.maxHp;
  key('KeyD', false); key('ArrowRight', false);
  untilScene(function () { return sc.bossAwake; }, 120);
  if (!held) bad.push('not held during the banner');
  if (!sc.bossAwake) bad.push('never woke');
  var moved = false, hx = sc.boss.x;
  for (var k = 0; k < 60 * 6 && !moved; k++) { frames(1); if (sc.boss.state !== 'idle' || Math.abs(sc.boss.x - hx) > 5 || sc.player.hp < sc.player.maxHp) moved = true; }
  if (!moved) bad.push('boss did nothing');
  try { sc.draw(tctx); } catch (e) { bad.push('draw ' + e); }
  if (bad.length) { arenaOK = false; why += ' ' + b.type + ': ' + bad.join(', '); }
});
check(arenaOK, 'every boss gets its own arena: its scenery, no gates or pests, players and boss on dry land, the champions on Grin Isle, held during the banner, then fighting' + why);
MG.Engine.setScene(new MG.MenuScene());

// ---- a whole rush with 3 bosses
reset();
clearMaps(['outback-1', 'outback-4', 'rainforest-3']);
var progressBefore = JSON.stringify(MG.Progress.cleared()), joeyBefore = MG.joeyLevel('boomer');
MG.Engine.setScene(new MG.MenuScene()); frames(2);
menuItem(scene().menu, 'BOSS RUSH').act(); frames(2);
check(scene() instanceof MG.BossRushMenuScene, 'with a boss beaten, BOSS RUSH opens its menu');
var rm = scene();
check(rm.previews.filter(Boolean).length === 3 && rm.previews.length === 12, '...the 3 beaten bosses are drawn, the other 9 are "?" (no spoilers)');
var t = texts(rm);
check(/3 of 12 bosses/.test(t) && /Best time: none yet/.test(t) && t.indexOf('BIG TOM') >= 0 && t.indexOf('CROC EMPEROR') < 0, '...says 3 of 12, no best time yet, and names only the bosses you know');
var lastBtn = rm.menu.rect(rm.menu.items.length - 1), lastCard = rm.card(11);
check(lastBtn.y + lastBtn.h <= 490 && lastCard.y + lastCard.h <= 352 && rm.card(5).x + rm.card(5).w <= 960, '...cards in two rows, every button above the key bar');
var bars = [], realBar = MG.UI.keyBar;
MG.UI.keyBar = function (c, items) { bars.push(items.filter(Array.isArray).map(function (it) { return it[1]; })); return realBar.apply(this, arguments); };
rm.draw(tctx); MG.UI.keyBar = realBar;
check(bars.length === 1 && bars[0].indexOf('title screen') >= 0, '...with the labelled key bar');

menuItem(rm.menu, '1 PLAYER').act(); frames(2);
check(sceneName() === 'Select' && scene().mode === 'rush', '1 PLAYER opens the character select');
tap('Escape'); frames(2);
check(scene() instanceof MG.BossRushMenuScene, '...and Esc goes back to the Boss Rush menu');
menuItem(scene().menu, '1 PLAYER').act(); frames(2);
tap('Enter'); frames(2);
var sc = scene();
check(sc instanceof MG.BossRushScene && sc.player.def.id === 'boomer' && sc.boss.type === 'bigBuck' && sc.run.order.length === 3,
  '...Enter picks Boomer and the rush starts with Big Buck (3 bosses)');
check(sc.run.order.map(function (i) { return MG.LEVELS[i].boss.type; }).join() === 'bigBuck,warrenWarlord,bigTom', '...then the Warren Warlord and Big Tom');
t = texts(sc);
check(/BOSS 1 OF 3/.test(t) && t.indexOf('BIG BUCK') >= 0 && !/TOURNAMENT TRAIL/.test(t), 'a banner: BOSS 1 OF 3, BIG BUCK (not the map\'s name)');
var hud = sc.hudModel();
check(hud.rush && hud.rush.round === 1 && hud.rush.of === 3 && hud.strips.length === 1, 'the HUD has the clock (boss 1 of 3) and the key strip at the bottom');
var finishes = 0, realFinish = MG.Art.finish;
MG.Art.finish = function () { finishes++; };
frames(Math.round(R.INTRO * 60) + 10);
sc.draw(tctx); MG.Art.finish = realFinish;
check(finishes === 0, 'no finish line in the arena');
check(sc.bossAwake && sc.run.time > 0 && sc.run.time < 0.3, 'the clock starts when the fight does');
t = texts(sc);
check(/FIGHT!/.test(t) && /TIME 0:00/.test(t), '...FIGHT! and the time');
frames(60);
check(Math.abs(sc.run.time - (1 + 10 / 60)) < 0.15 + 0.05, '...and counts the seconds');
// the pause menu is the rush's
sc.pause();
var labels = sc.menu.items.map(label);
check(labels.indexOf('Restart Boss Rush') >= 0 && labels.indexOf('Quit Boss Rush') >= 0 && labels.indexOf('Controls') >= 0, 'pause: Controls, Restart Boss Rush, Quit Boss Rush');
var tPaused = sc.run.time; frames(30);
check(sc.run.time === tPaused, '...and the clock stops while paused');
sc.resume();
// knocked down to 30 health, then Big Buck falls
sc.player.hp = 30; sc.player.grenades = 4;
var max = sc.player.maxHp, score = sc.score, time1;
knockOut(sc);
check(!sc.boss.alive, 'Big Buck is beaten');
frames(5); time1 = sc.run.time; frames(80);
check(sc.run.time === time1, 'the clock stops when the boss falls');
untilScene(function () { return sc.clearT > 1.7; }, 400);
t = texts(sc);
check(/NEXT: WARREN WARLORD/.test(t), '...and says who\'s next');
var first = sc;
untilScene(function () { return scene() !== first; }, 400);
sc = scene();
check(sc instanceof MG.BossRushScene && sc.boss.type === 'warrenWarlord' && sc.run.round === 1, 'then the Warren Warlord, in his own arena');
check(Math.abs(sc.player.hp - Math.min(max, 30 + max * R.HEAL)) < 0.01 && sc.player.grenades === 4, 'health carries over with a top-up (+40%), and so do grenades');
check(sc.score >= score && sc.run.time === time1 && sc.L.theme === MG.LEVELS[MG.LEVELS.findIndex(function (L) { return L.id === 'outback-4'; })].theme, '...the score and the clock carry on');
frames(Math.round(R.INTRO * 60) + 20); knockOut(sc);
var second = sc; untilScene(function () { return scene() !== second; }, 400); sc = scene();
check(sc.boss.type === 'bigTom' && sc.lastRound, 'Big Tom is the last one');
t = texts(sc);
check(/LAST BOSS!/.test(t), '...the banner says LAST BOSS!');
frames(Math.round(R.INTRO * 60) + 20); knockOut(sc);
untilScene(function () { return sc.state === 'won'; }, 400);
check(sc.state === 'won' && sc.menu, 'all 3 beaten: BOSS RUSH COMPLETE');
var best = R.best(3);
check(best > 0 && Math.abs(best - sc.run.time) < 0.11 && sc.newBest && R.most() === 3, '...the best time for 3 bosses is saved, and the most bosses beaten');
frames(70);
t = texts(sc);
check(/BOSS RUSH COMPLETE!/.test(t) && /3 BOSSES IN/.test(t) && /NEW BEST TIME!/.test(t) && !/STAGE CLEAR/.test(t), '...says 3 BOSSES IN (time) and NEW BEST TIME!');
labels = sc.menu.items.map(label);
lastBtn = sc.menu.rect(sc.menu.items.length - 1);
check(labels.join() === 'Play Again,Other Marsupials,Main Menu' && lastBtn.y + lastBtn.h <= 490, '...then Play Again, Other Marsupials, Main Menu (above the key bar)');
check(JSON.stringify(MG.Progress.cleared()) === progressBefore && MG.joeyLevel('boomer') === joeyBefore && !MG.Stickers.has('flawless'),
  'the rush doesn\'t count as clearing maps (progress, joeys and stickers stay as they were)');

// a slower run isn't a new best; a faster one is
check(!R.record(3, best + 5) && R.best(3) === best && R.record(3, best - 1) && R.best(3) === Math.round((best - 1) * 10) / 10, 'a slower time isn\'t a best; a faster one is');
menuItem(sc.menu, 'Play Again').act(); frames(2);
check(scene() instanceof MG.BossRushScene && scene().run.round === 0 && scene().run.time === 0 && scene().boss.type === 'bigBuck', 'Play Again starts from the first boss with the clock at 0');

// ---- knocked out: the rush ends
sc = scene();
frames(Math.round(R.INTRO * 60) + 20); knockOut(sc);
first = sc; untilScene(function () { return scene() !== first; }, 400); sc = scene();
frames(Math.round(R.INTRO * 60) + 20);
// (the joey's rescue saves you once per rush)
for (var n = 0; n < 6 && sc.player.state !== 'ko'; n++) { sc.player.invuln = 0; sc.player.takeHit({ dmg: 9999, kbx: 0, kby: 0, big: true, dir: 1 }, sc); frames(60); }
untilScene(function () { return !!sc.menu; }, 400);
check(sc.state === 'dead' && sc.menu, 'knocked out: the rush is over');
t = texts(sc);
check(/KNOCKED OUT!/.test(t) && /Bosses beaten: 1 of 3/.test(t) && /WARREN WARLORD wins this time/.test(t) && !sc.hudModel().boss, '...says how many bosses you beat, and who won (the boss bar makes room)');
labels = sc.menu.items.map(label);
check(labels.join() === 'Try Again,Other Marsupials,Main Menu', '...Try Again, Other Marsupials, Main Menu');
check(R.most() === 3, '...the most bosses beaten stays 3');
menuItem(sc.menu, 'Other Marsupials').act(); frames(2);
check(sceneName() === 'Select' && scene().mode === 'rush', 'Other Marsupials goes back to the character select');

// ---- quitting from the pause menu goes to the Boss Rush menu
R.start(solo); sc = scene(); frames(10); sc.pause();
menuItem(sc.menu, 'Quit Boss Rush').act(); frames(2);
check(scene() instanceof MG.BossRushMenuScene, 'Quit Boss Rush goes back to the Boss Rush menu');
t = texts(scene());
check(/Best time: \d+:\d\d\.\d/.test(t), '...which now shows the best time');

// ---- 2 players on one keyboard
menuItem(scene().menu, '2 PLAYERS (one keyboard)').act(); frames(2);
check(sceneName() === 'Select' && scene().mode === 'rush2' && scene().twoPickers, '2 PLAYERS: two marsupials to pick');
tap('KeyF'); tap('Comma'); frames(2);
sc = scene();
check(sc instanceof MG.BossRushScene && sc.slots.length === 2 && sc.slots[0].local === 'P1' && sc.slots[1].local === 'P2', '...both play on one keyboard');
check(sc.boss.maxHp === Math.round(MG.ENEMY_TYPES.bigBuck.hp * 1.5 * MG.difficulty().hp), '...against a tougher boss (as in the adventure)');
check(sc.fighters.every(function (f) { return f.x > sc.arenaX + 100 && f.x < sc.boss.x; }) && sc.hudModel().strips.length === 2 && sc.hudModel().rush, '...both in the arena, each with a key strip, and the clock');
frames(Math.round(R.INTRO * 60) + 20);
for (n = 0; n < 6 && sc.slots[1].f.state !== 'ko'; n++) { sc.slots[1].f.invuln = 0; sc.slots[1].f.takeHit({ dmg: 9999, kbx: 0, kby: 0, big: true, dir: 1 }, sc); frames(30); }
frames(5); knockOut(sc);
first = sc; untilScene(function () { return scene() !== first; }, 400); sc = scene();
check(sc.slots.length === 2 && sc.slots[1].f.state !== 'ko' && Math.abs(sc.slots[1].f.hp - sc.slots[1].f.maxHp * 0.5) < 0.01, '...a knocked-out partner comes back for the next boss with half health');
check(sc.run.ko === true, '...and the run remembers someone was knocked out');

// ---- coins from a boss reach the wallet
reset(); clearMaps(['outback-1']);
R.start(solo); sc = scene();
var coins0 = MG.Gear.coins('p1');
frames(Math.round(R.INTRO * 60) + 20); knockOut(sc);
frames(Math.round(R.CLEAR * 60) - 10);
check(MG.Gear.coins('p1') > coins0, 'the boss\'s coins fly into your wallet before the next boss');
untilScene(function () { return sc.state === 'won'; }, 200);
check(sc.state === 'won' && R.best(1) > 0, 'a rush of just 1 boss works too');
MG.Engine.setScene(new MG.MenuScene());
reset();
done('bossrush');
