// The Marsupial World map (docs/DESIGN.md, "The Marsupial World map") and the story panels.
// A made-up continent based on Australia's regions. Each map is a stop on a path; clearing one
// opens the next. Worlds 4-7 come in Milestone 7 (shown as "coming soon").
MG.WORLDS = [
  { id: 'outback', name: 'THE OUTBACK', levels: ['outback-1', 'outback-2', 'outback-3', 'outback-4'], story: 'invasion' },
  { id: 'rainforest', name: 'THE RAINFOREST', levels: ['rainforest-1', 'rainforest-2', 'rainforest-3'], story: 'rainforest' },
  { id: 'canefields', name: 'CANE FIELDS & COAST', levels: ['cane-1', 'cane-2', 'cane-3', 'cane-4'], story: 'canefields' },
  { id: 'tasmania', name: 'TASMANIA & THE ALPS', levels: ['alps-1', 'alps-2', 'alps-3'], story: 'tasmania' },
  { id: 'city', name: 'THE CITY', levels: ['city-1', 'city-2', 'city-3', 'city-4'], story: 'city' },
  { id: 'rift', name: 'TIME RIFT (BONUS)', levels: ['rift-1', 'rift-2', 'rift-3'], story: 'rift', bonus: true },
  { id: 'grinisle', name: 'GRIN ISLE', levels: ['grin-1', 'grin-2', 'grin-3', 'grin-pens', 'grin-4', 'grin-beach'] },
  { id: 'isleofman', name: 'SECRET BONUS', levels: ['iom-1'], bonus: true },
  { id: 'topend', name: 'THE TOP END (BONUS)', levels: ['darwin-1'], bonus: true }, // around Darwin, after the Rainforest
];
MG.WORLDS_SOON = []; // every world is open now (Milestone 7)
// Where each map's stop sits on the 960x540 world map, and the platypus's shop.
MG.MAP_STOPS = {
  shop: [255, 360],
  'outback-1': [330, 330], 'outback-2': [395, 288], 'outback-3': [470, 316], 'outback-4': [520, 252],
  'rainforest-1': [590, 196], 'rainforest-2': [648, 140], 'rainforest-3': [716, 104],
  'cane-1': [784, 160], 'cane-2': [806, 222], 'cane-3': [780, 282], 'cane-4': [742, 334],
  'alps-1': [650, 420], 'alps-2': [585, 428], 'alps-3': [694, 486],
  'city-1': [600, 380], 'city-2': [638, 356], 'city-3': [676, 372], 'city-4': [712, 396],
  'rift-1': [272, 206], 'rift-2': [322, 166], 'rift-3': [374, 192],
  // Grin Isle's six stops round its smiling hill (the pens and the beach added on 29 Nov 2026)
  'grin-1': [146, 306], 'grin-2': [112, 276], 'grin-3': [64, 278], 'grin-pens': [34, 326], 'grin-4': [66, 360], 'grin-beach': [120, 358],
  'iom-1': [150, 95],
  'darwin-1': [466, 116],
};

// Story panels: a title, a few lines, and who's in the picture (cast: char, quokka, platypus, pest, ...).
// They play on the world map: the opening the first time, the invasion after the first map, an intro
// for each new world, and "meanwhile" cutscenes (plot1-plot5) that show the players what the heroes
// don't know: the jolly sponsor's secret deal with the reptilians, one step after each world.
// Cutscene panels: meanwhile (a caption in letterbox bars), dark, props ({ decor } / { crate }),
// bursts [{ at, x, y, text }], banner { at, text }; cast extras: from + walk (walks in), at (appears),
// says [[time, text, for]], shadow + eyes/teeth (a silhouette), grin, dizzy, laugh, angryAt (times).
MG.STORY = {
  opening: [
    { theme: 'outback', title: 'THE GREAT POUCH TOURNAMENT', lines: ['Every year the toughest marsupials in Marsupial World', 'meet in the Outback to decide who is CHAMPION.'],
      cast: [{ who: 'char', cid: 'boomer', x: 200 }, { who: 'char', cid: 'tank', x: 340 }, { who: 'char', cid: 'zip', x: 470, f: -1 }, { who: 'char', cid: 'drowsy', x: 590, f: -1 }, { who: 'char', cid: 'chompers', x: 720, f: -1 }] },
    { theme: 'outback', title: 'PROUDLY SPONSORED BY GRIN ISLE HOLIDAYS', lines: ['"Smile, champions! Everyone say GRIN ISLE!"', 'The jolly quokka sponsor hands out medals and takes selfies.'],
      cast: [{ who: 'char', cid: 'stripes', x: 260 }, { who: 'quokka', sponsor: true, x: 480, s: 2, f: -1 }, { who: 'char', cid: 'benny', x: 700, f: -1 }] },
    { theme: 'outback', title: 'EGG-LAYERS CAN\'T ENTER!', lines: ['"Can I enter? I\'ve got venomous ankle spurs!"', '"Sorry, mate. Marsupials only."', '"Fine. Then I\'ll open a SHOP!"'],
      cast: [{ who: 'platypus', x: 300 }, { who: 'quokka', sponsor: true, x: 560, s: 1.6, f: -1 }, { who: 'char', cid: 'boomer', x: 720, f: -1 }] },
    { theme: 'outback', title: 'LET THE TOURNAMENT BEGIN!', lines: ['First event: the Tournament Trail.', 'May the best marsupial win!'],
      cast: [{ who: 'char', cid: 'bins', x: 260 }, { who: 'char', cid: 'earl', x: 400 }, { who: 'char', cid: 'paddles', x: 560, f: -1 }, { who: 'char', cid: 'deadfred', x: 700, f: -1 }] },
  ],
  invasion: [
    { theme: 'outback', title: 'THE INVASION!', lines: ['Rabbits, feral cats and feral pigs stormed the tournament!', 'And there are pests all across Marsupial World.', 'Real fact: two dozen rabbits let go in 1859 grew into plagues that stripped the land bare.'],
      cast: [{ who: 'pest', type: 'rabbit', x: 220 }, { who: 'pest', type: 'pig', x: 360 }, { who: 'pest', type: 'cat', x: 520 }, { who: 'pest', type: 'rabbit', x: 640 }, { who: 'char', cid: 'boomer', x: 790, f: -1 }] },
    { theme: 'outback', title: 'THE SMILE SQUAD TO THE RESCUE!', lines: ['"Don\'t worry, champs! The quokkas\' Smile Squad is here to help!"', '"Chase the pests out of every region. We\'ll be right behind you,', 'with hearts, tips and supply drops!"'],
      cast: [{ who: 'quokka', shirt: true, x: 300, s: 1.5 }, { who: 'quokka', sponsor: true, x: 480, s: 2 }, { who: 'quokka', shirt: true, x: 660, s: 1.5, f: -1 }] },
    { theme: 'outback', title: 'FOR HOME!', lines: ['The champions put the trophy aside and team up.', 'First stop: the rest of the Outback, and the WARREN WARLORD.'],
      cast: [{ who: 'char', cid: 'stinker', x: 250 }, { who: 'char', cid: 'chompers', x: 400 }, { who: 'char', cid: 'zip', x: 540, f: -1 }, { who: 'char', cid: 'tank', x: 690, f: -1 }] },
  ],
  rainforest: [
    { theme: 'rainforest', title: 'WORLD 2: THE RAINFOREST', lines: ['The pests went bush, deep into the rainforest.', 'Watch out for cassowaries, and look up: a tree-kangaroo is on your side.', 'Somewhere in the leaves waits BIG TOM, the biggest feral cat of all.'],
      cast: [{ who: 'cassowary', x: 260 }, { who: 'treeKangaroo', x: 480, y: 330 }, { who: 'pest', type: 'cat', x: 680, f: -1 }] },
  ],
  canefields: [
    { theme: 'canefields', title: 'WORLD 3: CANE FIELDS & COAST', lines: ['Cane toads everywhere! Real fact: they were brought here in 1935 to eat cane beetles.', 'They\'re poisonous, and they spread right across the north.', 'Press JUMP to swim, and stay away from the crocodiles\' eyes...'],
      cast: [{ who: 'pest', type: 'toad', x: 240 }, { who: 'pest', type: 'toad', x: 330 }, { who: 'quoll', x: 520, scared: true, f: -1 }, { who: 'char', cid: 'paddles', x: 700, f: -1 }] },
  ],
  tasmania: [
    { theme: 'alps', title: 'WORLD 4: TASMANIA & THE ALPS', lines: ['Snow gums, alpine huts and a wild southern coast.', 'The pests have hypnotised the pademelons! Knock them out and they snap out of it.', 'Real fact: foxes never settled in Tasmania. Rabbits and feral cats did, though.'],
      cast: [{ who: 'pest', type: 'pademelon', x: 260 }, { who: 'pygmyPossum', x: 440 }, { who: 'char', cid: 'chompers', x: 640, f: -1 }] },
  ],
  quoll: [
    { theme: 'tasmania', title: 'THE QUOLL CHAMPION', lines: ['"Sorry, champs! Somebody told me YOU brought the pests to Marsupial World."', '"Who told you that?"  "Er... a very friendly, very smiley quokka."', 'Hmm. Funny, that.'],
      cast: [{ who: 'quoll', champ: true, x: 300, s: 2 }, { who: 'char', cid: 'boomer', x: 560, f: -1 }, { who: 'char', cid: 'stripes', x: 700, f: -1 }] },
    { theme: 'tasmania', title: 'A NEW FRIEND: THE QUOLL CHAMPION', lines: ['"I was tricked! From now on, I fight beside you."', 'Real fact: the spotted-tailed quoll is the largest meat-eating marsupial on the mainland.'],
      cast: [{ who: 'char', cid: 'boomer', x: 260 }, { who: 'quoll', champ: true, x: 470, from: 980, walk: 1.6, s: 1.8, f: -1, says: [[1.8, 'Let\'s find that smiley quokka!']] }, { who: 'char', cid: 'stripes', x: 680, f: -1 }] },
  ],
  city: [
    { theme: 'city', title: 'WORLD 5: THE CITY', lines: ['A harbour city of laneways, rooftops and wheelie bins: Bins\'s home turf!', 'Real fact: red foxes were brought over in the 1800s for hunting, and city foxes are real.', 'They answer to FOXY ROXY and her fox gang.'],
      cast: [{ who: 'char', cid: 'bins', x: 260 }, { who: 'pest', type: 'fox', x: 520, f: -1 }, { who: 'pest', type: 'fox', x: 640, f: -1 }] },
  ],
  rift: [
    { theme: 'rift', title: 'A CRACK IN TIME!', lines: ['A strange glowing crack has opened: the TIME RIFT, a bonus world.', 'Through it: the giants of ancient Marsupial World, very confused and very grumpy.', 'Real fact: Diprotodon, the biggest marsupial ever, was about the size of a rhino.'],
      cast: [{ who: 'diprotodon', x: 300 }, { who: 'char', cid: 'tank', x: 640, f: -1 }] },
  ],
  ghost: [
    { theme: 'rift', title: 'A SHY STRIPED LEGEND', lines: ['In the Time Rift, a quiet striped hunter has been watching you.', 'Real fact: the last known thylacine (Tasmanian tiger) died in 1936.', 'Here in the rift, one still roams... GHOST THE THYLACINE JOINS YOU!'],
      cast: [{ who: 'char', cid: 'ghost', x: 480, s: 1.3 }] },
  ],
  betrayal: [
    { theme: 'grinisle', title: 'THE VICTORY PARTY', lines: ['Grin Isle! Bunting, souvenirs, and a party for the champions.', '"Welcome, welcome! Everybody SMILE for one last selfie..."'],
      cast: [{ who: 'quokka', sponsor: true, x: 480, s: 2 }, { who: 'char', cid: 'boomer', x: 250 }, { who: 'char', cid: 'zip', x: 720, f: -1 }] },
    { theme: 'grinisle', title: 'IT\'S A TRAP!', lines: ['The quokkas drop their smiles.', '"You fools! WE shipped the pests in, for our friends the reptiles!"', '"It\'s all part of OPERATION MARSUPIAL WORLD CONQUEST!"'],
      cast: [{ who: 'quokka', angry: true, x: 480, s: 2 }, { who: 'pest', type: 'perentie', x: 230 }, { who: 'pest', type: 'frilledLizard', x: 730, f: -1 }] },
    { theme: 'grinisle', title: 'FRIENDS FROM EVERY MAP', lines: ['Everyone you helped along the way comes running:', 'the tree-kangaroo, the quolls, the pygmy possum... and the platypus keeps the shop open!'],
      cast: [{ who: 'treeKangaroo', x: 180, from: -60, walk: 1.4 }, { who: 'quoll', x: 330, from: -60, walk: 1.6, s: 1.2 }, { who: 'pygmyPossum', x: 450, from: -60, walk: 1.8 },
        { who: 'quoll', champ: true, x: 600, from: 1020, walk: 1.6, s: 1.5, f: -1 }, { who: 'platypus', x: 790, from: 1040, walk: 1.8, s: 0.9, says: [[2.2, 'Egg-layers can\'t fight... but I CAN sell you stuff!']] }] },
    { theme: 'grinisle', title: 'JOIN FORCES!', lines: ['Rivals no more: every good marsupial in Marsupial World teams up.', 'CPU champions fight beside you from now on. FOR MARSUPIAL WORLD!'],
      cast: [{ who: 'char', cid: 'stinker', x: 200 }, { who: 'char', cid: 'tank', x: 330 }, { who: 'char', cid: 'drowsy', x: 460 }, { who: 'char', cid: 'chompers', x: 600, f: -1 }, { who: 'char', cid: 'benny', x: 740, f: -1 }] },
  ],
  lair: [
    { theme: 'lair', title: 'THE REPTILIANS\' LAIR', lines: ['Under Grin Isle: a cave full of eggs, crystals and very cross reptiles.', 'On a stone throne waits their leader: THE CROC EMPEROR.', 'Real fact: the saltwater crocodile is the largest living reptile.'],
      cast: [{ who: 'pest', type: 'crocLand', x: 480, emperor: true, s: 0.9 }] },
  ],
  // ---------------- the villains' side of the story ("meanwhile" cutscenes)
  plot1: [
    { theme: 'lair', meanwhile: 'MEANWHILE, UNDER GRIN ISLE...', title: 'THE SECRET DEAL', dark: true,
      lines: ['Deep under the sunny holiday island, the jolly tournament sponsor sneaks into a secret cave.', 'Someone big is waiting in the dark...'],
      props: [{ decor: { type: 'throne', x: 830, h: 230 } }, { decor: { type: 'crystal', x: 120 } }],
      cast: [
        { who: 'pest', type: 'perentie', x: 560, s: 0.8, f: -1, shadow: true, eyes: [[52, -44]], seed: 2 },
        { who: 'pest', type: 'crocLand', emperor: true, x: 760, s: 1.05, f: -1, shadow: true, eyes: [[62, -63], [51, -65]], teeth: [86, -40, 48], seed: 1 },
        { who: 'quokka', sponsor: true, x: 330, from: -80, walk: 2.4, s: 1.4, says: [[2.6, 'Your Scaliness? It\'s me!']] },
      ] },
    { theme: 'lair', meanwhile: 'MEANWHILE, UNDER GRIN ISLE...', title: 'THE SECRET DEAL', dark: true,
      lines: ['The quokkas have a secret friend: the leader of the reptilians.'],
      props: [{ decor: { type: 'throne', x: 830, h: 230 } }, { decor: { type: 'crystal', x: 120 } }],
      cast: [
        { who: 'pest', type: 'perentie', x: 560, s: 0.8, f: -1, shadow: true, eyes: [[52, -44]], seed: 2, says: [[3.8, 'Hsss hsss hsss!']] },
        { who: 'pest', type: 'crocLand', emperor: true, x: 760, s: 1.05, f: -1, shadow: true, eyes: [[62, -63], [51, -65]], teeth: [86, -40, 48], seed: 1, says: [[0.3, 'Well? Did the champions fall for it?', 1.7]] },
        { who: 'quokka', sponsor: true, x: 330, s: 1.4, says: [[2.0, 'Hook, line and sinker! They think the Smile Squad is HELPING them!']] },
      ] },
    { theme: 'lair', meanwhile: 'MEANWHILE, UNDER GRIN ISLE...', title: 'THE SECRET DEAL', dark: true,
      lines: ['The plan: the quokkas ship pests all over Marsupial World to wear the marsupials out...', '...then the reptilians take over. And the champions have no idea!'],
      props: [{ decor: { type: 'throne', x: 830, h: 230 } }, { decor: { type: 'crystal', x: 120 } }],
      bursts: [{ at: 1.4, x: 590, y: 215, text: 'DEAL!' }],
      banner: { at: 2.1, text: 'OPERATION MARSUPIAL WORLD CONQUEST', y: 120, size: 28 },
      cast: [
        { who: 'pest', type: 'perentie', x: 880, s: 0.8, f: -1, shadow: true, eyes: [[52, -44]], seed: 2, laugh: 2.3 },
        { who: 'pest', type: 'crocLand', emperor: true, x: 680, from: 760, walk: 1.2, s: 1.05, f: -1, shadow: true, eyes: [[62, -63], [51, -65]], teeth: [86, -40, 48], seed: 1, laugh: 2.3, says: [[2.5, 'MWAHAHA!']] },
        { who: 'quokka', sponsor: true, x: 470, from: 330, walk: 1.2, s: 1.4, laugh: 2.3, says: [[2.7, 'HEE HEE HEE!']] },
      ] },
  ],
  plot2: [
    { theme: 'grinisle', sky: 'sunset', meanwhile: 'MEANWHILE, ON GRIN ISLE\'S DOCKS...', title: 'THE NEXT SHIPMENT',
      lines: ['Every pest crate is stamped GRIN ISLE. The Smile Squad ships them out when nobody\'s looking...'],
      props: [{ decor: { type: 'wharf', x: 760, w: 300 } }, { crate: { x: 560, label: 'GRIN ISLE' } }, { crate: { x: 610, label: 'GRIN ISLE' } }, { crate: { x: 585, y: 406, label: 'GRIN ISLE' } }],
      cast: [
        { who: 'quokka', shirt: true, x: 200, from: 60, walk: 1, s: 1.2, says: [[0.6, 'Bad news, boss! Big Tom got beaten!', 1.6]] },
        { who: 'quokka', sponsor: true, x: 390, s: 1.4, says: [[2.2, 'No worries. Send the next lot... CANE TOADS!']] },
        { who: 'pest', type: 'toad', x: 690, from: 600, at: 3.0, walk: 0.8, s: 0.8, f: 1 },
        { who: 'pest', type: 'toad', x: 760, from: 610, at: 3.3, walk: 0.9, s: 0.8, f: 1 },
      ] },
    { theme: 'grinisle', sky: 'sunset', meanwhile: 'MEANWHILE, ON GRIN ISLE\'S DOCKS...', title: 'THE NEXT SHIPMENT',
      lines: ['...and a saltie is sent up north to stir up trouble around Darwin.'],
      props: [{ decor: { type: 'wharf', x: 760, w: 300 } }, { crate: { x: 560, label: 'GRIN ISLE' } }, { crate: { x: 610, label: 'GRIN ISLE' } }],
      cast: [
        { who: 'quokka', sponsor: true, x: 390, s: 1.4, says: [[0.4, 'And tell the salties in the Top End to make some trouble!', 1.8]] },
        { who: 'pest', type: 'crocLand', x: 780, from: 980, walk: 1.6, s: 0.7, f: -1, says: [[2.4, 'Hsss! With pleasure.']] },
      ] },
  ],
  plot3: [
    { theme: 'lair', meanwhile: 'MEANWHILE, UNDER GRIN ISLE...', title: 'A NEW TRICK', dark: true,
      lines: ['The champions keep winning. The quokkas need a new trick...'],
      props: [{ decor: { type: 'throne', x: 830, h: 230 } }],
      cast: [
        { who: 'pest', type: 'crocLand', emperor: true, x: 760, s: 1.05, f: -1, shadow: true, eyes: [[62, -63], [51, -65]], teeth: [86, -40, 48], seed: 1, says: [[1.9, 'Then use your little trick. That SMILE of yours...']] },
        { who: 'quokka', sponsor: true, x: 330, s: 1.4, angry: true, says: [[0.3, 'Grrr! They beat the Cane Toad King too!', 1.5]] },
      ] },
    { theme: 'tasmania', meanwhile: 'MEANWHILE, IN TASMANIA...', title: 'THE HYPNOTIC GRIN',
      lines: ['The HYPNOTIC GRIN! Anyone who stares at it gets dizzy and does what the quokkas say.'],
      cast: [
        { who: 'quokka', sponsor: true, x: 340, s: 1.4, grin: 0.6, still: true, says: [[1.4, 'Look into my smile...', 1.6]] },
        { who: 'pest', type: 'pademelon', x: 600, s: 0.9, f: -1, dizzy: 1.6, says: [[3.0, 'Yes... master...']] },
        { who: 'pest', type: 'pademelon', x: 720, s: 0.8, f: -1, dizzy: 2.0, seed: 3 },
      ] },
    { theme: 'tasmania', meanwhile: 'MEANWHILE, IN TASMANIA...', title: 'A LIE FOR THE QUOLL',
      lines: ['...and the quokkas whisper a lie to the proud quoll champion.'],
      cast: [
        { who: 'quokka', sponsor: true, x: 360, s: 1.4, says: [[0.4, 'Psst! Those champions brought the pests. Go and get them!', 1.9]] },
        { who: 'quoll', champ: true, x: 620, s: 1.6, f: -1, says: [[2.5, 'WHAT?! Grrr! Leave it to me!']] },
      ] },
  ],
  plot4: [
    { theme: 'lair', meanwhile: 'MEANWHILE, UNDER GRIN ISLE...', title: 'THE PARTY PLAN', dark: true,
      lines: ['The quoll champion has joined the champions. The reptilians\' leader has a nasty idea.'],
      props: [{ decor: { type: 'throne', x: 830, h: 230 } }],
      cast: [
        { who: 'pest', type: 'crocLand', emperor: true, x: 760, s: 1.05, f: -1, shadow: true, eyes: [[62, -63], [51, -65]], teeth: [86, -40, 48], seed: 1, laugh: 4, says: [[2.0, 'Then stop waiting. Throw them a VICTORY PARTY... on Grin Isle.']] },
        { who: 'quokka', sponsor: true, x: 330, s: 1.4, angry: true, says: [[0.3, 'The quoll saw through us! The champions keep getting stronger!', 1.6]] },
      ] },
    { theme: 'grinisle', meanwhile: 'MEANWHILE, ON GRIN ISLE...', title: 'THE PARTY PLAN',
      lines: ['The city foxes will keep the champions busy. Meanwhile, Grin Isle gets ready for a "party".'],
      props: [{ decor: { type: 'partyBanner', x: 300 } }, { decor: { type: 'souvenirShop', x: 760, w: 240 } }],
      cast: [
        { who: 'pest', type: 'perentie', x: 930, from: 1080, at: 2.4, walk: 0.9, s: 0.7, f: -1, says: [[3.3, 'Hsss... where do I hide?']] },
        { who: 'quokka', shirt: true, x: 180, s: 1.2 },
        { who: 'quokka', sponsor: true, x: 440, s: 1.4, says: [[0.6, 'Bunting up! Reptiles, HIDE! And everyone... SMILE!']] },
      ] },
  ],
  plot5: [
    { theme: 'grinisle', meanwhile: 'MEANWHILE, ON GRIN ISLE...', title: 'PLACES, EVERYONE!',
      lines: ['Grin Isle is ready for the victory party. The champions are on their way...', '...and so is every reptile in Marsupial World.'],
      props: [{ decor: { type: 'partyBanner', x: 300 } }, { decor: { type: 'selfieBoard', x: 620 } }, { decor: { type: 'souvenirShop', x: 820, w: 220 } }],
      cast: [
        { who: 'pest', type: 'taipan', x: 548, s: 0.7, f: -1, at: 1.4 },
        { who: 'pest', type: 'perentie', x: 930, from: 1080, at: 1.8, walk: 0.9, s: 0.7, f: -1, says: [[2.9, 'Hsss! Ready when you are!']] },
        { who: 'quokka', sponsor: true, x: 380, s: 1.4, says: [[0.4, 'They said YES! The champions are coming!', 1.6], [2.4, 'Places, everyone... and SMILE!']] },
      ] },
  ],
  topend: [
    { theme: 'topend', title: 'BONUS: THE TOP END', lines: ['Up north around Darwin, the saltwater crocodiles have gone very grumpy.', 'They\'ve teamed up with feral pigs and cats and taken over the harbour!', 'Real fact: salties live in rivers, swamps and the sea, and can swim a long way along the coast.'],
      cast: [{ who: 'pest', type: 'crocLand', x: 250, s: 0.7 }, { who: 'pest', type: 'pig', x: 470 }, { who: 'char', cid: 'paddles', x: 700, f: -1 }] },
    { theme: 'topend', title: 'THE SMILE SQUAD SAYS...', lines: ['"Salties? Nah, they never bother us quokkas!"', '"Off you go, champs. Mind the snappy end!"'],
      cast: [{ who: 'quokka', shirt: true, x: 360, s: 1.5 }, { who: 'char', cid: 'boomer', x: 620, f: -1 }] },
  ],
  isleofman: [
    { theme: 'isleofman', title: 'BENNY\'S SECRET ISLAND', lines: ['"Psst! I know a place far, far away where my cousins live wild."', 'Real fact: a small colony of feral red-necked wallabies lives on the Isle of Man.', 'A bonus map full of coins!'],
      cast: [{ who: 'char', cid: 'benny', x: 360, s: 1.2 }, { who: 'char', cid: 'benny', x: 600, f: -1 }] },
  ],
  // ---- the bigger ending (29 Nov 2026, the owner's idea): the True Smiles, the Emperor's horn, the
  // Battle of Grin Beach, and a bigger finale with a parade of everyone you met
  truesmiles: [
    { theme: 'grinisle', sky: 'sunset', title: 'NOT EVERY QUOKKA SMILED FOR THE DEAL', lines: ['The Grand Grinner is beaten... but what\'s that noise down on the cliffs?', '"Psst! Down here! HELP!"'],
      props: [{ decor: { type: 'penFence', x: 640, w: 300 } }],
      cast: [
        { who: 'char', cid: 'boomer', x: 220 }, { who: 'char', cid: 'zip', x: 340 },
        { who: 'cage', x: 560, s: 1, says: [[0.6, 'Psst! Over here!', 1.6]] }, { who: 'cage', x: 730, s: 1, says: [[2.2, 'Get us out, champs!']] },
      ] },
    { theme: 'grinisle', sky: 'sunset', title: 'THE TRUE SMILES', lines: ['These quokkas said NO to Operation Marsupial World Conquest,', 'so the Grand Grinner locked them up in the reptiles\' pens.', '"Our smiles are REAL. Get us out, and we\'ll help you win!"'],
      cast: [
        { who: 'quokka', trueSmile: true, x: 330, s: 1.3 }, { who: 'quokka', trueSmile: true, x: 480, s: 1.5, says: [[0.8, 'A real smile beats a fake one any day!']] },
        { who: 'quokka', trueSmile: true, x: 630, s: 1.3, f: -1 },
      ] },
    { theme: 'grinisle', title: 'TO THE QUOKKA PENS!', lines: ['Break the cages to free the True Smiles. Their real smiles snap you out of the Hypnotic Grin.', 'Real fact: quokkas are a vulnerable species, so the real ones need looking after too.'],
      cast: [
        { who: 'pest', type: 'perentie', x: 690, s: 0.9, f: -1, warden: true, says: [[1.0, 'Hsss! Nobody gets past the WARDEN!']] },
        { who: 'cage', x: 470, s: 1 }, { who: 'char', cid: 'boomer', x: 230 },
      ] },
  ],
  horn: [
    { theme: 'grinisle', sky: 'sunset', title: 'THE EMPEROR\'S HORN', lines: ['Beaten, the Croc Emperor crawls out of his lair and up onto the beach...', '...and blows his great shell horn.'],
      bursts: [{ at: 1.2, x: 300, y: 250, text: 'HOOOONK!' }],
      props: [{ decor: { type: 'conch', x: 416, dy: -38 } }],
      cast: [{ who: 'pest', type: 'crocLand', emperor: true, x: 540, s: 0.8, f: -1, says: [[2.0, 'HSSS! EVERY REPTILE IN MARSUPIAL WORLD... TO ME!']] }] },
    { theme: 'grinisle', sky: 'sunset', title: 'EVERY REPTILE ANSWERS', lines: ['Out of the jungle and out of the sea they come:', 'goannas, snakes, frilled lizards, thorny devils and saltwater crocodiles!'],
      cast: [
        // ...and a whole army more, further up the beach
        { who: 'pest', type: 'perentie', x: 170, y: 414, s: 0.55, f: -1, shadow: true }, { who: 'pest', type: 'crocLand', x: 330, y: 410, s: 0.45, f: -1, shadow: true },
        { who: 'pest', type: 'frilledLizard', x: 460, y: 414, s: 0.6, f: -1, shadow: true }, { who: 'pest', type: 'perentie', x: 560, y: 412, s: 0.5, f: -1, shadow: true },
        { who: 'pest', type: 'crocLand', x: 700, y: 410, s: 0.45, f: -1, shadow: true }, { who: 'pest', type: 'thornyDevil', x: 830, y: 414, s: 0.8, f: -1, shadow: true },
        { who: 'pest', type: 'taipan', x: 905, y: 414, s: 0.7, f: -1, shadow: true },
        { who: 'pest', type: 'perentie', x: 260, from: 1100, walk: 1.4, s: 0.7, f: -1 }, { who: 'pest', type: 'frilledLizard', x: 400, from: 1100, at: 0.3, walk: 1.3, s: 0.8, f: -1 },
        { who: 'pest', type: 'taipan', x: 520, from: 1100, at: 0.5, walk: 1.2, s: 0.9, f: -1 }, { who: 'pest', type: 'thornyDevil', x: 620, from: 1100, at: 0.7, walk: 1.2, s: 1, f: -1 },
        { who: 'pest', type: 'crocLand', x: 790, from: 1150, at: 0.9, walk: 1.4, s: 0.6, f: -1, says: [[2.4, 'Hsss! Charge!']] },
      ] },
    { theme: 'grinisle', sky: 'sunset', title: '...AND SO DOES EVERY MARSUPIAL!', lines: ['All twelve champions, the True Smiles, the quolls, the tree-kangaroo,', 'and every joey in every pouch.'],
      banner: { at: 2.4, text: 'THE BATTLE OF GRIN BEACH!', y: 250, size: 36 },
      cast: [
        { who: 'char', cid: 'tank', x: 140, from: -120, walk: 1.2 }, { who: 'char', cid: 'boomer', x: 260, from: -120, at: 0.2, walk: 1.2 },
        { who: 'char', cid: 'chompers', x: 380, from: -120, at: 0.4, walk: 1.2 }, { who: 'char', cid: 'zip', x: 490, from: -120, at: 0.6, walk: 1.2 },
        { who: 'quokka', trueSmile: true, x: 590, from: -120, at: 0.8, walk: 1.2 }, { who: 'char', cid: 'bins', x: 690, from: -120, at: 1.0, walk: 1.2 },
        { who: 'quoll', champ: true, x: 820, from: -120, at: 1.2, walk: 1.2, says: [[2.0, 'FOR MARSUPIAL WORLD!']] },
      ] },
  ],
  finale: [
    { theme: 'grinisle', sky: 'sunset', title: 'GRIN BEACH IS OURS!', lines: ['The Croc Emperor is beaten, and the reptiles\' army scatters.', 'Marsupial World is saved!'],
      bursts: [{ at: 0.5, x: 300, y: 250, text: 'HOORAY!' }, { at: 1.1, x: 660, y: 230, text: 'WE DID IT!' }],
      cast: [
        { who: 'char', cid: 'boomer', x: 150, laugh: 0 }, { who: 'char', cid: 'tank', x: 270, laugh: 0.2 }, { who: 'char', cid: 'zip', x: 380, laugh: 0.4 },
        { who: 'quokka', trueSmile: true, x: 480, laugh: 0.1 }, { who: 'char', cid: 'drowsy', x: 580, f: -1, laugh: 0.3 }, { who: 'char', cid: 'bins', x: 690, f: -1, laugh: 0.5 },
        { who: 'char', cid: 'stinker', x: 810, f: -1, laugh: 0.6 },
      ] },
    { theme: 'grinisle', title: 'BACK TO SUNBAKING', lines: ['The reptiles go back to what reptiles love best: lying in the sun.', 'They were tricked by the quokkas too, after all.'],
      cast: [
        { who: 'pest', type: 'crocLand', emperor: true, x: 300, s: 0.65, says: [[0.6, 'Hsss... this is nicer than conquering, actually.']] },
        { who: 'pest', type: 'perentie', x: 600, s: 0.7, f: -1 }, { who: 'pest', type: 'frilledLizard', x: 780, s: 0.8, f: -1, says: [[2.4, 'Ahh. Warm rocks.']] },
      ] },
    { theme: 'grinisle', title: 'THE TRUE SMILES LEAD THE WAY', lines: ['The True Smiles bring the other quokkas home. They\'re banned from this year\'s tournament...', '...but allowed back next year, if they behave. (Smile! A real one this time.)'],
      cast: [
        { who: 'quokka', trueSmile: true, x: 300, from: 900, walk: 2.2, s: 1.2 }, { who: 'quokka', angry: true, x: 420, from: 1020, walk: 2.2, s: 1.1 },
        { who: 'quokka', sponsor: true, angry: true, x: 560, from: 1160, walk: 2.2, s: 1.2, says: [[2.6, 'Fine. FINE. We\'re sorry.']] },
        { who: 'quokka', trueSmile: true, x: 700, from: 1300, walk: 2.2, s: 1.2 },
      ] },
    { theme: 'outback', title: 'THE BIG PARADE', lines: ['Everyone you met along the way comes to celebrate.'],
      bursts: [{ at: 3.1, x: 480, y: 220, text: 'PARTY TIME!' }],
      cast: [
        { who: 'char', cid: 'boomer', x: 120, from: 1060, walk: 3 }, { who: 'treeKangaroo', x: 230, from: 1170, walk: 3 }, { who: 'char', cid: 'earl', x: 330, from: 1270, walk: 3 },
        { who: 'quoll', champ: true, x: 440, from: 1380, walk: 3 }, { who: 'pygmyPossum', x: 530, from: 1470, walk: 3 }, { who: 'char', cid: 'paddles', x: 620, from: 1560, walk: 3 },
        { who: 'quokka', trueSmile: true, x: 710, from: 1650, walk: 3 }, { who: 'char', cid: 'deadfred', x: 800, from: 1740, walk: 3 },
        { who: 'platypus', x: 880, from: 1820, walk: 3, says: [[3.2, 'Shop\'s open for the party!']] },
      ] },
    { theme: 'outback', title: 'THE GREAT POUCH TOURNAMENT RESUMES!', lines: ['And this year, the platypus finally gets to watch.', '"Best seat in the house!"'],
      cast: [{ who: 'platypus', x: 480 }, { who: 'char', cid: 'stinker', x: 260 }, { who: 'char', cid: 'chompers', x: 700, f: -1 }] },
    { theme: 'outback', title: 'THE END', lines: ['Thanks for playing MARSUPIAL MAYHEM!', 'Try a Tournament Duel or the Boss Rush, replay any map for a better score, and look for the secrets.'],
      cast: [{ who: 'char', cid: 'boomer', x: 260 }, { who: 'char', cid: 'drowsy', x: 480 }, { who: 'char', cid: 'deadfred', x: 700, f: -1 }] },
  ],
  world3done: [
    { theme: 'coast', title: 'THREE WORLDS CLEARED!', lines: ['The Outback, the Rainforest and the Cane Fields are pest-free (for now).', '"Brilliant work, champs! When it\'s all over, you\'re invited', 'to a VICTORY PARTY on Grin Isle! Keep smiling!"'],
      cast: [{ who: 'char', cid: 'boomer', x: 240 }, { who: 'quokka', sponsor: true, x: 480, s: 2 }, { who: 'char', cid: 'paddles', x: 700, f: -1 }] },
  ],
};
