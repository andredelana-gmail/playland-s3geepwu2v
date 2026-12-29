// Color Train: critters ride around a picture made of blocks and throw balls at the blocks of their own
// colour. The number on a critter is how many balls it has. Under the blocks hides the real thing.
// What is learned sits inside the move: numbers count down with every hit, later they are written as sums,
// and the critter with "?" goes only when the child has found the number (or the letter) that fits.
(() => {
  const COLOR = { r: '#ff5d5d', o: '#ff8a3d', y: '#ffc928', g: '#2bb673', b: '#4aa3ff', p: '#a66cff', k: '#ff5d8f' };
  const DARK = { r: '#c93636', o: '#cc5f17', y: '#d99a00', g: '#1d8a56', b: '#2a78c8', p: '#7a45d0', k: '#cc3569' };
  // picture under the blocks, its name in the three languages, and the blocks
  const PICS = [
    ['🎈', 'balão balloon Ballon', '.rrrr. rryrrr ryrrrr rrrrrr .rrrr. ..rr.. ..b... ...b.. ..b...'],
    ['⭐', 'estrela star Stern', '...y... ..yyy.. yyyyyyy .ybyby. .yyyyy. yyybyyy y.....y'],
    ['🍎', 'maçã apple Apfel', '....g.. ...gg.. .rr.rr. rrrrrrr ryrrrrr ryrrrrr .rrrrr. ..r.r..'],
    ['🐟', 'peixe fish Fisch', '.y..bbb.. yy.bbbbb. yyybbbobb yyybbobbb yy.bbbbb. .y..bbb..'],
    ['🍦', 'sorvete ice_cream Eis', '..kkk.. .kkykk. kykkkyk kkkkkkk .ooooo. ..oyo.. ..ooo.. ...o...'],
    ['🌻', 'girassol sunflower Sonnenblume', '..yyy.. .yyyyy. yyoooyy yyoooyy .yyyyy. ..yyy.. ...g... .g.g.g. ..ggg..'],
    ['🚀', 'foguete rocket Rakete', '...r... ..rrr.. ..bbb.. ..byb.. ..bbb.. .rbbbr. rrbbbrr r.bbb.r ..yyy.. ...y...'],
    ['🐥', 'pintinho chick Küken', '..yyy... .yybyy.. ooyyyy.. .yyyy... ..yyyy.y .yyyyyyy .yyyyyy. ..yyyy.. ..o.o...'],
    ['🍉', 'melancia watermelon Wassermelone', 'ggggggggg grrrrrrrg grprprprg .grrrrrg. ..grprg.. ...ggg...'],
    ['🌈', 'arco-íris rainbow Regenbogen', '..rrrrr.. .ryyyyyr. ryygggyyr rygbbbgyr rygb.bgyr'],
    ['🍍', 'abacaxi pineapple Ananas', '..g.g.g.. ...ggg... ..ggggg.. ..yyyyy.. .yyoyoyy. .yoyyyoy. .yyoyoyy. ..yyyyy..'],
    ['👑', 'coroa crown Krone', 'y...y...y yy.yyy.yy yyyyyyyyy yrybybyry yyyyyyyyy ppppppppp'],
    ['⛵', 'barco boat Boot', '....y.... ...yyb... ..yyybb.. .yyyybbb. yyyyybbbb ....p.... rrrrrrrrr .rrrrrrr.'],
    ['🚗', 'carro car Auto', '..rrrrr.. .rbbrbbr. .rbbrbbr. rrrrrrrrr ryrrrrryr rrrrrrrrr .pp...pp. .pp...pp.'],
    ['🐞', 'joaninha ladybug Marienkäfer', '..ppppp.. ..pypyp.. .rrrprrr. rprrprrpr rrrrprrrr rprrprrpr .rrrprrr. ..rrprr..'],
    ['🐸', 'sapo frog Frosch', '.gg...gg. gbbg.gbbg ggggggggg ggggggggg gygggggyg grrrrrrrg .ggggggg.'],
    ['🌳', 'árvore tree Baum', '..ggggg.. .ggyggyg. gggggggyg gygggpggg .ggggygg. ..ggggg.. ....o.... ....o.... ...ooo...'],
    ['🦋', 'borboleta butterfly Schmetterling', 'bb.....bb bbb.y.bbb bpbbybbpb bbbbybbbb .bbbybbb. ..bbybb.. .bpbybpb. .bbb.bbb.'],
    ['🏠', 'casa house Haus', '....r.... ...rrr... ..rrrrr.. .rrrrrrr. yyyyyyyyy ybbyyybby ybbypybby yyyypyyyy yyyypyyyy'],
    ['🍓', 'morango strawberry Erdbeere', '...g... ..ggg.. ggggggg kkkkkkk kkkkkkk rkkkkkr kkkkkkk .kkkkk. ..kkk.. ...k...'],
    ['🍋', 'limão lemon Zitrone', '.gg...... gggyyyy.. ..yyyyyy. ..yyyyyyy ..yyyyyyy ..yyyyyyy ..yyyoooo ...ooooo. .....ooo.'],
    ['🍊', 'laranja orange Orange', '.ggg..... ..ggg.... ..oyyyy.. .ooyyyyy. ooooyyyyy ooooooyyy ooooooooo ooooooooo .ooorrrr. ..orrrr..'],
    ['🍇', 'uva grapes Trauben', '......... ....g.... .gggg.... gggggpppp ...pppppp ..ppppppp ..ppppppp ....pppp. .....pppp ......pp.'],
    ['🍒', 'cereja cherries Kirschen', '....ggg.. ...g..gg. ..g.g.ggg ..g...... ..g..g... kkkk.kkkk kkkk.kkkk kkkk.kkkk .kk...kk.'],
    ['🌽', 'milho corn Mais', '.....yyyy ....yyyyy ...yyyyyy .gyyyyyyy .gyyyyyy. ggyyyyyy. ggyggggg. gggggggg. ggggggg.. gg.g.....'],
    ['🥕', 'cenoura carrot Karotte', '.....ggg. ...oogggg ..ooyyggg ..oooyygg .oooooyy. .ooooooo. .ooorrr.. oorrrr... or.......'],
    ['🍆', 'berinjela eggplant Aubergine', '.g....... ggg...... ggpg..... pppp..... pppppppp. .pppppppp .pppppppp ..ppppppp ...ppppp.'],
    ['🍄', 'cogumelo mushroom Pilz', '..krrkk.. .kkrrkok. rkrrrkkkk rrrkkkkkk rrrkkkkkk rkkkkkkkk ...kkk... ...kko... ...kkk...'],
    ['🌹', 'rosa rose Rose', '.r.k.. rrrrr. rrrrr. rrrrr. rrrrr. .kkkr. ..g... ..g... ..gggg ..ggg.'],
    ['🌷', 'tulipa tulip Tulpe', 'kk.k.kk kkkkkkk kkkkkkk kkkkkkk kkkkkkk .kkkkk. ..kkk.. ...g... gg.g.gg .ggggg.'],
    ['🦊', 'raposa fox Fuchs', '..b...b.. .ooo.ooo. .ooooooo. .ooooooo. .ooooooo. ooooooooo ooooboooo .rrrkooo. ..kkkkk..'],
    ['🐳', 'baleia whale Wal', '..bb.b... .bbbb.b.. .....bbb. .bbbbb.bb bbbbbb.bb bbbbbb.bb bbbbbbbbb .bbbbbbbb .ppbbbbb. .bppppbb.'],
    ['🐙', 'polvo octopus Krake', '...ooo... ..ooooo.. .ooooooo. .pooooop. .rkkkoo.. .rkkkkkr. kkkkkkkkk .kkkkkkk. .kkk.kkk.'],
    ['🐢', 'tartaruga turtle Schildkröte', '...ggg... ..ggggg.. .gggbggg. gggbbbgg. gbbbbbbbg .gy...yg.'],
    ['🎁', 'presente present Geschenk', '.rr.r.rr. .rrrkrrr. ooykkkyyy oookkkyyy oookkkyyy .ookkkyy. .ookkkyy. .oookkyy. .ookkkyy. .ookkkyy.'],
    ['🎃', 'abóbora pumpkin Kürbis', '....o.... ..ooooo.. .ooooooo. ooooooooo oopppppoo rrrppppoo rrrrrrrrr .kkkrrkk.'],
    ['🚌', 'ônibus bus Bus', 'ppbkkkkkk bpbbbbbbk bpbbbbbbb bkbbbbbbp ooooooopk oppoooppp .pp...pp.'],
    ['🔑', 'chave key Schlüssel', '.....yyy. ....yyy.y ....yyyyy ....yyyyy ...yyyyy. ..ooy.... .ooo..... ooo...... oo.......'],
    ['🔔', 'sino bell Glocke', '....y.... ...oyy... ..ooyyy.. ..oooyy.. .ooooyyy. .ooooyyy. .oooyyyy. oooyyyyyy oooooyyyy ....o....'],
    ['☂️', 'guarda-chuva umbrella Regenschirm', '...ppp... .ppppppp. .ppppppp. ppppppppp ..p.p.p.. ....p.... ....p.... ....r.... ...rr....'],
    ['🧦', 'meias socks Socken', '..ggg.... ..ggg.ggg ..ggg.yyy ..ggg.ggg ..ggg.ggg .ggbb.ggg bggg.ggbb bbb.ggggb .b..bbgg. ....bbb..'],
    ['🦜', 'papagaio parrot Papagei', '.kkk..... ykkkk.... ookkk.... .kkyy.... kkyyy.... kkbyyy... kkkyyy... .kkbbykkk ..kkbbkk. ..ooo....'],
    ['🍕', 'pizza pizza Pizza', '......ooy ...oooooy ..ooooooy .ooooyrry ooooyykky oooyyykky .oookyyyy ...ooykky .....ooyy .......oy'],
    ['🍩', 'rosquinha donut Donut', '..rrrrr.. .rrrrrrr. rrrrrrrro rrrorrrro rrro.rrro rrrr.rrrr orrrrrrro .rrrrrrr. .rrkkkko. ..rkkkk..'],
    ['🧁', 'bolinho cupcake Törtchen', '....k.... ...kkk... ..kkkkk.. .kkkkkkk. kkkkkkkkk kkkkkkkkk .oookkoo. bbbbbbbbb .bbbbbbb. .bbbbbbb.'],
    ['🍬', 'bala candy Bonbon', '..k...... .kkyyy... kkykkkr.. kykkyyy.. .okykkkk. .okokokk. ..kokokkk ...rkkkk. ......k..'],
    ['🍭', 'pirulito lollipop Lutscher', '..bkk.... .bbkkk... ggggky... yyggyy... ykkbbg... .kkbbb... ......k.. .......k. ........k'],
    ['🪁', 'pipa kite Drachen', '.g....... gggg..... kkgbb.... kyybb.... yyybb..y. ..yyb..y. ...yb..b. ........k .........'],
    ['🐠', 'peixinho fish Fisch', '..bbbbyy. .pbbbbby. .ppbbbbb. pppbobbbo pppbbbbbo .pbbbbby. ..bbbboy.'],
    ['🐌', 'caracol snail Schnecke', 'oo....... oo.rrrr.. ooorrrrr. ooorrrrrr ooorrrrrr ooorrrrrr oookkkrr. oookkkkro rrorrkrro'],
    ['🐛', 'lagarta caterpillar Raupe', 'b........ .gg...... ggggg.... gbbgg.... ...gg.... ...ggg... ...bggggg ....bbbgg ....bbbb.'],
    ['🍐', 'pera pear Birne', '.gg...... gggyyy... ..yyyy... ...yyyy.. ...yyyyy. ...yyyyyy ..yyyyyyy ...yyyyyy ...yoooy. ....ooo..'],
    ['🏆', 'taça trophy Pokal', '..ooyyy.. ooooyyyyy o.ooyyy.y .ooooyyy. ...ooo... ....o.... ...ooy... .rkrrrkr. .kkyyykk. .kkkkkkk.'],
    ['🎩', 'cartola hat Hut', '..ppppp.. ..pbbbb.. ..ppppb.. ..ppppb.. .bpppbbb. bbkkkkkbb bpkkkkkpb .ppppppp.'],
    ['🥦', 'brócolis broccoli Brokkoli', '..gggggg. .ggggggg. .gggggggg .bbbggggg .gbbbbggg .ggbbgggg .gggbbbgg ggg...bb. gg.......'],
    ['🐘', 'elefante elephant Elefant', '.kbpkkkk. kbbppkkkk kbbppkkkk kbbbbkkkk b.bkppppk b.bpbb.bk ..kpb..bk'],
    ['🦄', 'unicórnio unicorn Einhorn', '......... ..bpbb... ..bpppb.. ..pppppp. .pppppppp ppppppppp ppp.ppppp ...pppkkk ...ppkkkk'],
    ['🎄', 'pinheiro tree Tannenbaum', '...... ...... ..gg.. ..gg.. .gggg. .gggg. gggggg bbbggg ..rr..'],
    ['🦖', 'dinossauro dinosaur Dinosaurier', 'gggg..... gggg..... .ggg..... .ggggg..g .gbgggggg ..bbbggg. ...b.g... ...b.g...'],
  ].map(([pic, names, rows], i) => ({ pic, i, names: names.split(' ').map((n) => n.replace('_', ' ')), rows: rows.split(' ') }));
  PP.PICS = PICS; // also for the questions in other languages (games/quiz.js)
  // the voice can say each name, when the child taps the picture
  PICS.forEach((p) => { PP.PART['pw_' + p.i] = 'words'; PP.LANGS.forEach((l, i) => { PP.SAY[l]['pw_' + p.i] = p.names[i]; }); });

  // One entry per group of 8 levels. kind = how numbers are written; ask = critters with "?"
  // (c plain, p plus, m minus, x times, a three to add, d share, l letters, mix = several of these)
  const STAGES = [
    { kind: 'c', max: 5 },
    { kind: 'c', max: 10, ask: 1 },
    { kind: 'p', max: 6, ask: 1, card: 'plus' },
    { kind: 'l', max: 8, ask: 1, card: 'sound' },
    { kind: 'p', max: 10, ask: 1 },
    { kind: 'm', max: 6, ask: 1, card: 'minus' },
    { kind: 'l', max: 10, ask: 2 },
    { kind: 'm', max: 10, ask: 1 },
    { kind: 'mix', of: 'pm', max: 10, ask: 2 },
    { kind: 'x', max: 10, ask: 1, card: 'times' },
    { kind: 'l', max: 10, ask: 2 },
    { kind: 'a', max: 9, ask: 1, card: 'three' },
    { kind: 'x', max: 15, ask: 1 },
    { kind: 'mix', of: 'pma', max: 12, ask: 2 },
    { kind: 'l', max: 12, ask: 3 },
    { kind: 'd', max: 8, ask: 1, card: 'div' },
    { kind: 'mix', of: 'xd', max: 12, ask: 2 },
    { kind: 'a', max: 15, ask: 2 },
    { kind: 'l', max: 14, ask: 3 },
    { kind: 'mix', of: 'pmxad', max: 18, ask: 3 },
    { kind: 'x', max: 18, ask: 2 },
    { kind: 'mix', of: 'pm', max: 18, ask: 3 },
    { kind: 'l', max: 16, ask: 3 },
    { kind: 'd', max: 12, ask: 2 },
    { kind: 'mix', of: 'pmxad', max: 20, ask: 3 },
  ];
  const COLS = 3, ON = 5; // lines of critters, riders at the same time

  // ---------- rules (no drawing) ----------
  const count = (grid, ch) => grid.reduce((s, r) => s + r.filter((v) => v === ch).length, 0);
  // the places along the track, in the order a rider passes them: under, right, over, left
  function stops(R, C) {
    const out = [];
    for (let c = 0; c < C; c++) out.push({ at: c + 1, side: 0, i: c });
    for (let r = R - 1; r >= 0; r--) out.push({ at: C + 1 + (R - r), side: 1, i: r });
    for (let c = C - 1; c >= 0; c--) out.push({ at: C + R + 2 + (C - c), side: 2, i: c });
    for (let r = 0; r < R; r++) out.push({ at: 2 * C + R + 3 + r + 1, side: 3, i: r });
    return out;
  }
  const lapLength = (R, C) => 2 * (R + C) + 4;
  // the first block a rider at this stop looks at
  function facing(grid, s) {
    const R = grid.length, C = grid[0].length, n = s.side % 2 ? C : R;
    for (let k = 0; k < n; k++) {
      const r = s.side === 0 ? R - 1 - k : s.side === 2 ? k : s.i, c = s.side === 1 ? C - 1 - k : s.side === 3 ? k : s.i;
      if (grid[r][c]) return { r, c, ch: grid[r][c] };
    }
    return null;
  }
  function lap(grid, ch, ammo) { // one rider alone, once around; takes the blocks out of the grid
    let hits = 0;
    for (const s of stops(grid.length, grid[0].length)) { if (hits >= ammo) break; const f = facing(grid, s); if (f && f.ch === ch) { grid[f.r][f.c] = ''; hits++; } }
    return hits;
  }
  const copy = (grid) => grid.map((r) => [...r]);

  function levelSpec(level) {
    const w = PP.wave(level, STAGES.length), S = STAGES[w.stage], n = Math.floor(level / PP.GROUP), size = (p) => p.rows.join('').replace(/\./g, '').length;
    // eight different pictures in every group, the small ones for the easy levels
    const eight = Array.from({ length: PP.GROUP }, (_, i) => PICS[(n * PP.GROUP + i) % PICS.length]).sort((a, b) => size(a) - size(b));
    const rank = Array.from({ length: PP.GROUP }, (_, i) => i).sort((a, b) => PP.wave(a, 1).d - PP.wave(b, 1).d).indexOf(level % PP.GROUP);
    return { ...S, d: w.d, pic: eight[rank], stage: w.stage, full: w.d >= (w.stage ? 0.35 : 0.6),  spots: w.stage === 0 ? (w.boss ? 4 : 5) : w.d < 0.3 ? 4 : w.d < 0.6 ? 3 : 2 };
  }
  // Riders in an order that works even without waiting places; harder levels mix the order a little
  function buildLevel(level) {
    const spec = levelSpec(level), used = spec.pic.rows.join('');
    // harder levels: blocks all around the picture too, so the outer colour has to go first
    const back = spec.full ? PP.pick([...'bgpk'].filter((c) => !used.includes(c) && !(c === 'k' && /[rp]/.test(used)))) || 'o' : '';
    const start = spec.pic.rows.map((r) => [...r].map((c) => (c === '.' ? back : c)));
    const colors = [...new Set(start.flat().filter(Boolean))], askable = colors.filter((c) => count(start, c) >= 2 && count(start, c) <= spec.max).sort(() => Math.random() - 0.5);
    const asks = (askable.length < colors.length ? askable : askable.slice(1)).slice(0, spec.ask && spec.d + spec.stage * 0.1 >= 0.1 ? spec.ask : 0);
    const make = () => {
      const g = copy(start), out = [], done = new Set();
      while (g.flat().some(Boolean)) {
        const deep = (c) => (PP.randi(0, 99) < 70 * spec.d ? 3 : 0); // some have more balls than one lap can use
        const can = colors.map((c) => ({ c, hits: count(g, c) && !done.has(c) ? lap(copy(g), c, asks.includes(c) ? 99 : spec.max) : 0 })).filter((o) => o.hits);
        if (!can.length) { for (const c of done) lap(g, c, 99); continue; }
        const good = can.filter((o) => o.hits >= 2 || count(g, o.c) === 1), pick = PP.pick(good.length ? good : can);
        if (asks.includes(pick.c)) { out.push({ ch: pick.c, n: count(g, pick.c), ask: true }); done.add(pick.c); lap(g, pick.c, 99); continue; }
        const n = pick.hits < 4 ? pick.hits : PP.randi(Math.ceil(pick.hits * 0.6), pick.hits);
        lap(g, pick.c, n); const more = lap(g, pick.c, Math.min(deep(), spec.max - n)); out.push({ ch: pick.c, n: n + more });
        for (const c of done) lap(g, c, 99); // the ones still waiting take what has opened up
      }
      return out;
    };
    let list = make();
    for (let i = 0; i < 6 && list.length > 16; i++) { const l = make(); if (l.length < list.length) list = l; }
    for (let i = 0; i < Math.round(spec.d * list.length * 1.4); i++) { const a = PP.randi(0, list.length - 3), b = a + PP.randi(1, 3); if (list[b]) [list[a], list[b]] = [list[b], list[a]]; }
    // each colour gets a letter when this is a level with letters
    const abc = {};
    if (spec.kind === 'l') PP.shuffle(PP.ABC[PP.lang()].filter((e) => e[1] !== spec.pic.pic).slice(0, Math.round(8 + 10 * spec.d))).slice(0, colors.length).forEach((e, i) => { abc[colors[i]] = e; });
    const riders = list.map((o, i) => ({ ...o, id: i, n: o.ask ? null : o.n, label: o.ask ? '?' : write(spec, o.n) }));
    const lines = Array.from({ length: COLS }, () => []); riders.forEach((k, i) => lines[i % COLS].push(k));
    return { spec, grid: start, lines, abc, total: start.flat().filter(Boolean).length };
  }
  // a number, or a sum that makes it
  const plus = (n) => { const a = PP.randi(1, n - 1); return `${a}+${n - a}`; }, minus = (n) => { const b = PP.randi(1, 4); return `${n + b}−${b}`; };
  const times = (n) => { const m = PP.shuffle([5, 2, 10, 3].filter((v) => n % v === 0 && n / v > 0)).find((v) => n / v <= 6); return m ? `${n / m}×${m}` : String(n); };
  const three = (n) => { if (n < 3) return plus(n); const a = PP.randi(1, n - 2), b = PP.randi(1, n - a - 1); return `${a}+${b}+${n - a - b}`; }, share = (n) => { const m = PP.pick(n <= 5 ? [2, 2, 5] : [2]); return `${n * m}÷${m}`; };
  function write(spec, n) {
    const kind = spec.kind === 'mix' ? PP.pick([...spec.of]) : spec.kind;
    if ('cl'.includes(kind) || n < 2 || Math.random() > 0.45 + 0.5 * spec.d) return String(n);
    return { p: plus, m: minus, x: times, a: three, d: share }[kind](n);
  }
  // three answers for a "?" critter that needs n
  function options(spec, n, second) {
    const kind = second ? 'c' : spec.kind === 'mix' ? PP.pick([...spec.of]) : spec.kind, vals = [n, ...PP.shuffle([n - 1, n + 1, n + 2, n - 2].filter((v) => v > 0)).slice(0, 2)];
    const f = { p: (v) => (v < 2 ? '1' : plus(v)), a: (v) => (v < 2 ? '1' : three(v)), d: share, m: minus, x: (v) => times(v) }[kind] || String;
    return PP.shuffle(vals.map((v) => ({ v, label: f(v) })));
  }

  // ---------- the word at the end ----------
  // When the picture is free its name has letters missing, and critters bring letters to choose from.
  // By group of levels: which letter is missing, how many, how many critters, and whether wrong ones sound close
  const WORDS = [
    { to: 2, gap: 'first', n: 1, pick: 2 },
    { to: 5, gap: 'first', n: 1, pick: 3 },
    { to: 8, gap: 'vowel', n: 1, pick: 3 },
    { to: 11, gap: 'last', n: 1, pick: 3 },
    { to: 14, gap: 'any', n: 1, pick: 4, close: true },
    { to: 18, gap: 'any', n: 2, pick: 4 },
    { to: 22, gap: 'any', n: 3, pick: 5 },
    { to: 99, gap: 'all', n: 5, pick: 5 },
  ];
  // letters that can sound the same: never offered against each other, a child could not know
  const SAME = { pt: ['ckqsxz', 'gj', 'eiy', 'ou', 'uvw', 'lu', 'mn'], en: ['ckqsxz', 'gj', 'eiy', 'aeo', 'uvw', 'fv', 'ou'], de: ['ckqsxz', 'gjk', 'iyj', 'uy', 'fvw', 'bp', 'dt', 'gk', 'ae'] };
  const CLOSE = { b: 'dpt', d: 'btp', p: 'btd', t: 'dbp', m: 'nbl', n: 'mrl', l: 'rnt', r: 'lnd', f: 'tps', v: 'bdf', s: 'ftr', c: 'tgd', g: 'dbt', a: 'oei', e: 'aou', i: 'auo', o: 'aie', u: 'aei' };
  const PLAIN = 'abcdefgilmnoprstuv', VOWEL = 'aeiou', bare = (c) => c.normalize('NFD')[0].toLowerCase();
  function gapsIn(word, lang) { // letters that can be heard one by one
    const w = [...word.toLowerCase()], out = [];
    w.forEach((c, i) => {
      const a = w[i - 1] || '', b = w[i + 1] || '', v = VOWEL.includes(c);
      if (!/[a-z]/.test(c) || 'hqxyw'.includes(c) || c === a || c === b) return;
      if (b === 'h' || (c === 'c' && b === 'k') || (c === 'k' && a === 'c') || (c === 's' && /^s(ch|t|p)/.test(w.slice(i).join('')) && lang === 'de') || (c === 'u' && 'gq'.includes(a))) return; // two letters, one sound
      if (v && (/[aeiouãõáéíóúâêôäöüy]/.test(a) || /[aeiouãõáéíóúâêôäöüy]/.test(b))) return;
      if (v && lang === 'en') return; // English vowels cannot be told by ear
      if (lang === 'de' && c === 'e' && i > 0 && /^e[rnlm]?$/.test(w.slice(i).join(''))) return;
      if (lang === 'pt' && v && i === w.length - 1 && c !== 'a') return; // bolo sounds like "bolu"
      if (lang === 'en' && (c === 'e' || (c === 'g' && a === 'n') || (c === 'k' && b === 'n') || (c === 'r' && v))) return;
      out.push(i);
    });
    return out;
  }
  function wordPlan(level, lang, pic, spec = levelSpec(level)) {
    if (level < 2) return null; // the first two stages are only about the train
    // the easy stages of a group go one step back, so it rises and falls like the rest
    const at = WORDS.findIndex((x) => spec.stage < x.to), T = WORDS[Math.max(0, at - (spec.d < 0.15 && spec.stage > 1 ? 1 : 0))];
    const name = pic.names[PP.LANGS.indexOf(lang)], all = [...name], ok = gapsIn(name, lang), vowels = ok.filter((i) => i && VOWEL.includes(all[i].toLowerCase()));
    let miss;
    if (T.gap === 'first') miss = [0];
    else if (T.gap === 'vowel' && vowels.length) miss = [PP.pick(vowels)];
    else if (T.gap === 'last' && ok.length) miss = [ok[ok.length - 1]];
    else if (T.gap === 'all' && all.length <= 5 && all.every((c) => /\p{L}/u.test(c))) miss = all.map((c, i) => i);
    else miss = PP.shuffle(ok).slice(0, Math.min(3, T.n)).sort((a, b) => a - b);
    if (!miss.length) miss = [0];
    // big letters first, small ones later
    const small = spec.stage >= 8, cased = (c, i) => (small ? (i === 0 ? all[0] : c.toLowerCase()) : c.toUpperCase());
    const need = miss.map((i) => all[i].toLowerCase()), start = miss[0] === 0 && small && all[0] !== all[0].toLowerCase();
    const clash = (c) => need.some((n) => bare(n) === c || SAME[lang].some((g) => g.includes(bare(n)) && g.includes(c)));
    // against a vowel stand vowels, against a consonant consonants
    const pool = (miss.length === all.length ? [] : [...PLAIN]).filter((c) => !clash(c) && (need.length > 1 || VOWEL.includes(c) === VOWEL.includes(bare(need[0]))));
    const near = T.close ? [...(CLOSE[bare(need[0])] || '')].filter((c) => pool.includes(c)) : [];
    const extra = [...near, ...PP.shuffle(pool.filter((c) => !near.includes(c)))].slice(0, Math.max(0, T.pick - need.length));
    const show = (c, first) => (!small ? c.toUpperCase() : first && start ? c.toUpperCase() : c);
    const tiles = PP.shuffle([...need.map((c, i) => ({ c, s: show(c, i === 0) })), ...extra.map((c) => ({ c, s: show(c, miss.length === 1) }))]);
    return { name, letters: all.map(cased), miss, need, tiles, step: 0 };
  }

  // ---------- blocks ----------
  const cache = new Map();
  function block(g, ch, x, y, s, letter) {
    const z = Math.max(8, Math.round(s * 2)), key = ch + z + (letter || '');
    let c = cache.get(key);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = z; const q = c.getContext('2d'), m = z * 0.03, r = z * 0.2;
      q.fillStyle = DARK[ch]; PP.roundRect(q, m, m, z - 2 * m, z - 2 * m, r); q.fill();
      const l = q.createLinearGradient(0, 0, 0, z); l.addColorStop(0, '#fff'); l.addColorStop(0.28, COLOR[ch]); l.addColorStop(1, COLOR[ch]);
      q.fillStyle = l; PP.roundRect(q, m, m, z - 2 * m, z * 0.84, r); q.fill();
      q.fillStyle = 'rgba(255,255,255,.4)'; PP.roundRect(q, z * 0.17, z * 0.11, z * 0.42, z * 0.12, z * 0.06); q.fill();
      if (letter) { q.font = `700 ${z * 0.62}px Fredoka, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = z * 0.12; q.strokeStyle = DARK[ch]; q.strokeText(letter, z / 2, z * 0.5); q.fillStyle = '#fff'; q.fillText(letter, z / 2, z * 0.5); }
      if (cache.size > 90) cache.clear();
      cache.set(key, c);
    }
    g.drawImage(c, x, y, s, s);
  }
  function tag(g, s, x, y, size, color) { // the number a rider carries
    g.font = `700 ${size}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.max(size * 1.35, g.measureText(s).width + size * 0.7);
    g.fillStyle = color; PP.roundRect(g, x - w / 2 - 2.5, y - size * 0.66 - 2.5, w + 5, size * 1.32 + 5, size * 0.6); g.fill();
    g.fillStyle = '#fff'; PP.roundRect(g, x - w / 2, y - size * 0.66, w, size * 1.32, size * 0.55); g.fill();
    g.fillStyle = '#1d2b36'; g.fillText(s, x, y + size * 0.06);
  }
  function rider(g, k, x, y, r, t, pic, moving) { // a critter (or the picture of a word) in its wagon
    const c = COLOR[k.ch];
    if (pic) PP.drawEmoji(g, pic, x, y - r * 0.5, r * 2); else if (k.ask && k.n == null) { g.globalAlpha = 0.95; PP.critter(g, x, y - r * 0.35, r * 0.95, c, 0, k.id, false); g.globalAlpha = 1; } else PP.critter(g, x, y - r * 0.35, r * 0.95, c, moving ? t : 0, k.id, false);
    g.fillStyle = pic ? '#8a6d4f' : DARK[k.ch]; PP.roundRect(g, x - r, y + r * 0.35, r * 2, r * 0.62, r * 0.2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; PP.roundRect(g, x - r * 0.85, y + r * 0.42, r * 1.7, r * 0.14, r * 0.07); g.fill();
    for (const s of [-0.55, 0.55]) { g.fillStyle = '#33414d'; g.beginPath(); g.arc(x + s * r, y + r * 1.02, r * 0.24, 0, 7); g.fill(); g.fillStyle = '#c9d3dc'; g.beginPath(); g.arc(x + s * r, y + r * 1.02, r * 0.1, 0, 7); g.fill(); }
  }
  function track(g, x, y, W, H, s, t) { // rails around the board; x, y = middle of the rail at the top left
    const path = (dy = 0) => PP.roundRect(g, x, y + dy, W, H, s * 0.7);
    g.save(); g.shadowColor = 'rgba(20,16,60,.4)'; g.shadowBlur = 18; g.shadowOffsetY = 9; g.lineWidth = s * 1.3; g.strokeStyle = '#4c3bb8'; path(4); g.stroke(); g.restore();
    g.lineWidth = s * 1.3; g.strokeStyle = '#7a66f0'; path(); g.stroke();
    g.lineWidth = s * 1.02; g.strokeStyle = '#efeaff'; path(); g.stroke();
    g.setLineDash([s * 0.18, s * 0.5]); g.lineDashOffset = -t * s * 2; g.lineWidth = s * 0.78; g.strokeStyle = '#cabff8'; path(); g.stroke(); g.setLineDash([]);
    for (const q of [-0.24, 0.24]) { g.lineWidth = s * 0.07; g.strokeStyle = '#8d7fd6'; PP.roundRect(g, x - q * s, y - q * s, W + 2 * q * s, H + 2 * q * s, s * (0.7 + q)); g.stroke(); }
  }

  // ---------- playing ----------
  function start(stage, api) {
    const view = PP.fitCanvas(stage), { g } = view, canvas = view.c, lv = buildLevel(api.level), { spec, grid, lines, abc } = lv, R = grid.length, C = grid[0].length, STOPS = stops(R, C), LAP = lapLength(R, C), letters = spec.kind === 'l', SPOTS = spec.spots;
    let word = null, left = lv.total, slots = Array(SPOTS).fill(null), belt = [], balls = [], pops = [], says = [], t = 0, idle = 0, hint = null, rescues = 0, wrong = 0, done = 0, asking = null, helping = false, raf = 0, shake = 0;
    const timers = new Set(), later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    const box = document.createElement('div'); box.className = 'ct-ask'; box.hidden = true; stage.append(box);
    const hud = () => api.mission({ emoji: '🎨', count: String(left) });
    hud(); const world = PP.worldOf('color-train', api.level), fx = PP.fx(); let tick = 0;
    if (letters) PP.sayOnce('ct_letters'); else PP.sayOnce('ct_go');

    const riderPic = (k) => (letters ? (k.given || abc[k.ch])[1] : null);
    const fronts = () => lines.map((l) => l[0]).filter(Boolean);
    // what this rider would hit now, once around
    const worth = (k) => { const n = k.n == null ? count(grid, k.ch) : k.n; return lap(copy(grid), k.ch, n); };
    function best() {
      const list = [...slots.filter(Boolean).map((k) => ({ k, w: worth(k) + 0.6 })), ...fronts().map((k) => ({ k, w: worth(k) }))].filter((o) => o.w >= 1);
      return list.sort((a, b) => (b.w / Math.max(1, b.k.n || 1)) - (a.w / Math.max(1, a.k.n || 1)) || b.w - a.w)[0];
    }

    function tap(k) {
      if (done || asking || helping || !k) return false;
      idle = 0; hint = null;
      const i = slots.indexOf(k), l = lines.findIndex((q) => q[0] === k);
      if (i < 0 && l < 0) return false;
      if (belt.length >= ON) { shake = 0.4; PP.sfx.nope(); return false; }
      if (k.ask && k.n == null) { ask(k, l); return true; }
      if (i >= 0) slots[i] = null; else lines[l].shift();
      go(k); return true;
    }
    function go(k) {
      k.home = null; k.p = Math.min(0, ...belt.map((b) => b.p - 2.1)); k.next = 0; k.hits = 0; k.label = String(k.n); k.x = null;
      belt.push(k); PP.sfx.whoosh();
    }
    // The critter with "?": which number takes exactly the blocks that glow? (Or: which picture starts with this letter?)
    function ask(k, l) {
      const need = count(grid, k.ch), again = !!k.tried;
      asking = k; PP.sfx.pop(); PP.sayOnce(letters ? 'ct_askl' : 'ct_ask');
      let opts;
      if (letters) { const me = abc[k.ch], used = Object.values(abc).map((e) => e[0]); opts = PP.shuffle([me, ...PP.shuffle(PP.ABC[PP.lang()].filter((e) => !used.includes(e[0]) && e[1] !== me[1])).slice(0, 2)].map((e) => ({ v: e, label: e[1], ok: e === me }))); }
      else opts = options(spec, need, again).map((o) => ({ ...o, ok: o.v === need }));
      const right = opts.find((o) => o.ok);
      box.replaceChildren(); const head = document.createElement('b'); head.textContent = letters ? abc[k.ch][0] : again || spec.stage > 1 ? String(need) : '?'; head.style.background = COLOR[k.ch]; box.append(head);
      for (const o of opts) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = o.label; b.dataset.ok = o.ok ? '1' : ''; if (letters) b.setAttribute('aria-label', o.v[2]);
        b.onclick = () => {
          if (asking !== k) return; PP.sfx.tap(); asking = null; box.hidden = true; idle = 0;
          if (!again) PP.log.answer('ct_' + (letters ? 'l' : spec.kind === 'mix' ? { '+': 'p', '−': 'm', '×': 'x', '÷': 'd' }[(right.label.match(/[+−×÷]/) || ['c'])[0]] || 'c' : spec.kind === 'a' ? 'p' : spec.kind), o.ok, letters ? { q: abc[k.ch][0], a: o.v[2], r: right.v[2] } : { q: String(need), a: o.label, r: right.label });
          if (!o.ok) { wrong++; k.tried = true; }
          k.n = letters ? need : o.v; k.off = letters && !o.ok; if (letters) k.given = o.v;
          lines[l].shift(); go(k);
        };
        box.append(b);
      }
      box.hidden = false;
    }

    function finish(k) { // the end of the track, or out of balls
      belt = belt.filter((b) => b !== k);
      const rest = count(grid, k.ch);
      if (k.ask && (k.off || k.n <= 0) && rest) { // too few, or the wrong letter: it comes back and asks again
        says.push({ s: k.off ? '🤔' : `+${rest}?`, x: k.x, y: k.y, life: 1.6 }); PP.sfx.nope();
        k.n = null; k.given = null; k.off = false; k.label = '?'; k.x = null; lines.reduce((a, b) => (b.length < a.length ? b : a)).unshift(k); return;
      }
      if (k.n <= 0) { says.push({ s: '⭐', x: k.x, y: k.y, life: 0.9 }); PP.sfx.pop(); return; }
      if (!rest) { says.push({ s: `+${k.n}`, x: k.x, y: k.y, life: 1.6, bad: true }); return; } // more balls than blocks
      const i = slots.indexOf(null);
      if (i >= 0) { slots[i] = k; return; }
      // no place to wait: Leo takes everybody back into the lines, never "game over"
      helping = true; rescues++; PP.log.stuck(); PP.sfx.nope(); PP.sayOnce('ct_room'); PP.toast(PP.t('room') + ' 💨');
      later(() => { for (const q of [...slots.filter(Boolean), k]) { q.x = null; lines.reduce((a, b) => (b.length < a.length ? b : a)).push(q); } slots.fill(null); helping = false; PP.sfx.whoosh(); }, 900);
    }

    const won = () => api.win(rescues === 0 && wrong === 0 ? 3 : rescues + wrong <= 2 ? 2 : 1, 'ct_win');
    // ----- the word: critters come with letters, the right one jumps into the gap -----
    function openWord() {
      const colors = PP.shuffle(Object.keys(COLOR));
      word.tiles.forEach((k, i) => { Object.assign(k, { ch: colors[i], id: i, x: null, in: 0, no: 0, gone: false, used: false }); });
      word.open = true; idle = 0; PP.sfx.whoosh(); PP.sayOnce(word.miss.length > 1 ? 'ct_words' : 'ct_word');
    }
    function tapLetter(k) {
      if (!word || !word.open || word.fly || word.over || k.gone || k.used) return false;
      idle = 0; hint = null; const need = word.need[word.step];
      if (word.tried !== word.step) { // the first try of this gap goes into the diary
        word.tried = word.step; const q = word.letters.map((c, i) => (word.miss.indexOf(i) >= word.step ? '_' : c)).join('');
        PP.log.answer('ct_l', k.c === need, { q, a: k.s, r: word.letters[word.miss[word.step]] }); if (k.c !== need) wrong++;
      }
      if (k.c !== need) { // not this one: it shakes its head, and the name is said as a help
        k.no = 0.6; if (!word.need.slice(word.step).includes(k.c)) k.gone = true;
        PP.sfx.nope(); PP.say('pw_' + spec.pic.i); return false;
      }
      k.used = true; PP.sfx.whoosh(); word.fly = { k, t: 0, i: word.miss[word.step] }; return true;
    }
    function moveWord(dt) {
      for (const k of word.tiles) { k.in = Math.min(1, (k.in || 0) + dt * 2.2); k.no = Math.max(0, (k.no || 0) - dt); }
      if (word.fly && (word.fly.t += dt * 2.2) >= 1) {
        word.fly = null; word.step++; PP.sfx.coin(word.step * 2);
        if (word.step >= word.need.length) { word.over = 0.01; PP.sfx.good(); PP.confetti(50); later(won, 1700); }
      }
      if (word.over) word.over += dt;
      else if (!word.fly) { idle += dt; if (idle > 12 && !hint) hint = word.tiles.find((k) => !k.used && k.c === word.need[word.step]); }
    }

    function update(dt) {
      t += dt; tick = dt; shake = Math.max(0, shake - dt);
      if (!asking) {
        const speed = (lines.every((l) => !l.length) ? 13 : 9) * dt;
        for (const k of [...belt]) {
          k.p += speed;
          while (k.next < STOPS.length && STOPS[k.next].at <= k.p) {
            const s = STOPS[k.next++], f = k.n > 0 && !k.off && facing(grid, s);
            if (!f || f.ch !== k.ch) continue;
            grid[f.r][f.c] = ''; k.n--; k.hits++; k.label = String(k.n); left--; hud();
            balls.push({ k, at: s.at, r: f.r, c: f.c, ch: f.ch, life: 0.16 }); PP.sfx.up(k.hits);
            if (!left && !done) { done = 0.01; later(() => PP.confetti(60), 350); PP.sfx.good(); word = wordPlan(api.level, PP.lang(), spec.pic); if (word) later(openWord, 1100); else later(won, 2300); }
          }
          if (k.p >= LAP || (k.n <= 0 && k.hits)) finish(k);
        }
      }
      if (done) done += dt;
      if (word && word.open) moveWord(dt);
      balls = balls.filter((b) => { b.life -= dt; if (b.life <= 0) { pops.push({ ...b, life: 0.3 }); const L = layout(); fx.pop(L.x + (b.c + 0.5) * L.s, L.y + (b.r + 0.5) * L.s, COLOR[b.ch], 6, L.s / 60); } return b.life > 0; });
      pops = pops.filter((p) => (p.life -= dt) > 0); says = says.filter((s) => (s.life -= dt) > 0);
      // a rider whose colour is gone has nothing to wait for
      slots = slots.map((k) => { if (k && !count(grid, k.ch)) { says.push({ s: `+${k.n}`, x: k.x, y: k.y, life: 1.6, bad: true }); return null; } return k; });
      if (!done && !asking && !belt.length && !helping) { idle += dt; if (idle > 7 && !hint) { const b = best(); hint = b && b.k; } }
    }

    // ----- places -----
    function layout() {
      const { w, h } = view, wide = w > h * 1.05, top = 74, bw = wide ? w * 0.56 : w, bh = wide ? h - top - 8 : (h - top) * 0.62, s = Math.min((bw - 14) / (C + 2.9), (bh - 8) / (R + 2.9), 58);
      const x = (wide ? bw / 2 + 8 : w / 2) - C * s / 2, y = top + (bh - (R + 2.9) * s) / 2 + 1.45 * s;
      const px = wide ? bw + 14 : 10, pw = w - px - 10, py = wide ? top + 6 : top + bh + 4, ph = h - py - 8;
      const r = Math.min(pw / 5 * 0.36, ph * (wide ? 0.09 : 0.105), 34), sy = py + r * 1.55, qy = sy + r * 4.3, gap = Math.min(r * 3.5, (h - qy - r * 1.4) / 1.6);
      return { w, h, s, x, y, r, px, pw, sy, qy, gap, wide, rr: Math.min(s * 0.92, 36) };
    }
    const railAt = (p, L) => { // a place on the track; the track starts at the bottom left corner
      const a = C + 1, b = R + 1, o = 0.8 * L.s, X = (u) => L.x + (u - 0.5) * L.s, Y = (v) => L.y + (v - 0.5) * L.s; p = Math.max(-6, p);
      if (p <= a) return { x: p < 0 ? L.x - o + p * L.s : PP.clamp(X(p), L.x - o, L.x + C * L.s + o), y: L.y + R * L.s + o };
      if (p <= a + b) return { x: L.x + C * L.s + o, y: PP.clamp(Y(R + 1 - (p - a)), L.y - o, L.y + R * L.s + o) };
      if (p <= 2 * a + b) return { x: PP.clamp(X(C + 1 - (p - a - b)), L.x - o, L.x + C * L.s + o), y: L.y - o };
      return { x: L.x - o, y: PP.clamp(Y(p - 2 * a - b), L.y - o, L.y + R * L.s + o) };
    };
    const slotAt = (i, L) => ({ x: L.px + L.pw / 2 + (i - (SPOTS - 1) / 2) * L.pw / 5, y: L.sy });
    const lineAt = (c, i, L) => ({ x: L.px + (c + 0.5) * L.pw / COLS, y: L.qy + i * L.gap });
    const letterAt = (i, L) => { const n = word.tiles.length, step = Math.min(L.pw / n, L.r * 4.6); return { x: L.px + L.pw / 2 + (i - (n - 1) / 2) * step, y: L.wide ? L.h * 0.5 : L.sy + (L.h - L.sy) * 0.36, r: Math.min(step * 0.4, L.r * 1.7), step }; };
    // where every letter of the name stands, across the foot of the board
    function wordCells(L) {
      const W = Math.min(L.w - 16, (C + 2.4) * L.s), name = word ? word.letters : [...spec.pic.names[PP.LANGS.indexOf(PP.lang())]];
      let size = Math.min(L.s * 1.7, 62); g.font = `700 ${size}px Fredoka, sans-serif`;
      const gap = 0.1, wide = (c, i) => (word && word.miss.includes(i) ? Math.max(g.measureText(c).width, size * 0.72) : g.measureText(c).width) + size * gap;
      let ws = name.map(wide); const sum = ws.reduce((a, b) => a + b, 0), f = Math.min(1, W / sum); size *= f; ws = ws.map((v) => v * f);
      let x = PP.clamp(L.x + C * L.s / 2 - sum * f / 2, 8, L.w); const y = L.y + R * L.s - size * 0.45;
      return { size, y, cells: name.map((c, i) => { const o = { c, x: x + ws[i] / 2, w: ws[i] }; x += ws[i]; return o; }) };
    }
    const glide = (k, to, f = 0.2) => { if (k.x == null) { k.x = to.x; k.y = to.y; } k.x += (to.x - k.x) * f; k.y += (to.y - k.y) * f; };

    function draw() {
      const L = layout(), { w, h, s } = L; PP.world(g, world, w, h);
      const o = 0.8 * s; track(g, L.x - o, L.y - o, C * s + 2 * o, R * s + 2 * o, s, t);
      g.fillStyle = '#eef0ff'; PP.roundRect(g, L.x - s * 0.12, L.y - s * 0.12, (C + 0.24) * s, (R + 0.24) * s, s * 0.3); g.fill();
      // the real thing shows where blocks are gone
      const big = Math.min(C, R) * s * 0.98, cx = L.x + C * s / 2, cy = L.y + R * s / 2;
      g.save();
      if (!done) { g.beginPath(); spec.pic.rows.forEach((row, r) => [...row].forEach((v, c) => { if ((spec.full || v !== '.') && !grid[r][c]) g.rect(L.x + c * s, L.y + r * s, s, s); })); g.clip(); }
      const grow = done ? 0.85 + 0.22 * Math.min(1, done * 2.5) + 0.03 * Math.sin(t * 5) : 0.85; PP.drawEmoji(g, spec.pic.pic, cx, cy - (done ? s * 0.5 : 0), big * grow * 0.88);
      g.restore();
      const glow = asking && 0.5 + 0.5 * Math.sin(t * 7);
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const v = grid[r][c]; if (!v) continue;
        const mine = asking && v === asking.ch; if (asking && !mine) g.globalAlpha = 0.35;
        block(g, v, L.x + c * s, L.y + r * s, s, letters ? abc[v][0] : ''); g.globalAlpha = 1;
        if (mine) { g.lineWidth = 3; g.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * glow})`; PP.roundRect(g, L.x + c * s + 1.5, L.y + r * s + 1.5, s - 3, s - 3, s * 0.2); g.stroke(); }
      }
      for (const b of balls) block(g, b.ch, L.x + b.c * s, L.y + b.r * s, s, letters ? abc[b.ch][0] : '');
      for (const p of pops) { const z = s * (1 + (0.3 - p.life) * 2); g.globalAlpha = p.life / 0.3; block(g, p.ch, L.x + (p.c + 0.5) * s - z / 2, L.y + (p.r + 0.5) * s - z / 2, z); g.globalAlpha = 1; }
      fx.draw(g, tick);
      if (done > 0.5) drawName(L);
      if (word) { drawLetters(L); return; }
      // waiting places
      const dx = shake ? Math.sin(t * 60) * shake * 14 : 0;
      for (let i = 0; i < SPOTS; i++) { const p = slotAt(i, L); PP.tray(g, p.x - L.pw / 5 * 0.45 + dx, p.y - L.r * 1.45, L.pw / 5 * 0.9, L.r * 2.9, L.r * 0.5, '#8f7df0', '#4a3dae'); }
      { const y = L.qy - L.r * 1.75; PP.glass(g, L.px, y, L.pw, h - y + 30, 26, 0.34); }
      const show = (k, r, moving) => { const pic = k.ask && k.n == null ? null : riderPic(k); rider(g, k, k.x, k.y, r, t, letters && k.ask && k.n == null ? null : pic, moving); if (!(letters && k.ask && k.n == null)) tag(g, k.label, k.x + (moving ? 0 : r * 0.1), k.y + r * 0.62, Math.max(12, r * (k.label.length > 2 ? 0.62 : 0.8)), COLOR[k.ch]); else tag(g, abc[k.ch][0] + '?', k.x, k.y + r * 0.62, Math.max(12, r * 0.75), COLOR[k.ch]); };
      lines.forEach((l, c) => { for (let i = Math.min(l.length, 3) - 1; i >= 0; i--) { const k = l[i], p = lineAt(c, i, L); glide(k, p); if (p.y - L.r > h) continue; g.globalAlpha = i ? 0.6 : 1; show(k, L.r * (i ? 0.8 : 1.12), false); g.globalAlpha = 1; } });
      slots.forEach((k, i) => { if (k) { const p = slotAt(i, L); glide(k, { x: p.x + dx, y: p.y - L.r * 0.1 }); show(k, L.r, false); } });
      for (const k of [...belt].reverse()) { const p = railAt(k.p, L); if (k.p < 0.5) glide(k, p, 0.35); else { k.x = p.x; k.y = p.y; } show(k, L.rr, true); }
      for (const b of balls) { const p = railAt(b.at, L), e = 1 - b.life / 0.16, x = p.x + (L.x + (b.c + 0.5) * s - p.x) * e, y = p.y + (L.y + (b.r + 0.5) * s - p.y) * e; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, s * 0.27, 0, 7); g.fill(); g.fillStyle = COLOR[b.ch]; g.beginPath(); g.arc(x, y, s * 0.2, 0, 7); g.fill(); }
      for (const q of says) { const y = q.y - 26 - (1.6 - q.life) * 22; g.globalAlpha = Math.min(1, q.life * 2); if (/\d/.test(q.s)) tag(g, q.s, PP.clamp(q.x, 40, w - 40), y, 24, q.bad ? '#e0701a' : '#e0336b'); else PP.drawEmoji(g, q.s, PP.clamp(q.x, 24, w - 24), y, 34); g.globalAlpha = 1; }
      if (hint) PP.drawEmoji(g, '👆', hint.x + L.r * 0.4, hint.y + L.r * 1.1 + Math.sin(t * 6) * 6, L.r * 1.5);
    }

    function drawName(L) { // the first letter in colour, or the gaps to fill
      const { size, y, cells } = wordCells(L), bounce = word && word.over ? Math.max(0, 1 - word.over) : 0;
      g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round';
      if (word) { const a = cells[0], b = cells[cells.length - 1], x = a.x - a.w / 2 - size * 0.2; g.fillStyle = 'rgba(255,255,255,.92)'; PP.roundRect(g, x, y - size * 0.72, b.x + b.w / 2 + size * 0.2 - x, size * 1.38, size * 0.34); g.fill(); }
      const passes = [(c, x, yy) => { g.lineWidth = size * 0.2; g.strokeStyle = '#fff'; g.strokeText(c.c, x, yy); }, (c, x, yy, i, m) => { g.fillStyle = m >= 0 || (!word && !i) ? '#e0336b' : '#1d2b36'; g.fillText(c.c, x, yy); }];
      g.font = `700 ${size}px Fredoka, sans-serif`;
      passes.forEach((pass, n) => cells.forEach((c, i) => {
        const m = word ? word.miss.indexOf(i) : -1, yy = y - Math.sin(Math.min(1, bounce) * Math.PI * 3 + i * 0.5) * bounce * size * 0.18;
        if (m < 0 || m < word.step) { pass(c, c.x, yy, i, m); return; }
        if (!n) return;
        const now = m === word.step && word.open, z = c.w - size * 0.08; // an empty place; the one to fill now glows
        g.fillStyle = now ? `rgba(255,201,40,${0.45 + 0.35 * Math.sin(t * 6)})` : 'rgba(122,104,232,.16)'; PP.roundRect(g, c.x - z / 2, y - size * 0.55, z, size * 1.02, size * 0.18); g.fill();
        g.lineWidth = Math.max(2, size * 0.06); g.strokeStyle = now ? '#e08a00' : '#8f7df0'; g.setLineDash([size * 0.16, size * 0.12]); g.stroke(); g.setLineDash([]);
      }));
    }
    function drawLetters(L) {
      const { w, h, s } = L; fx.draw(g, tick);
      { const y = L.wide ? h * 0.5 - L.r * 4 : L.sy - L.r * 1.2; PP.glass(g, L.px, y, L.pw, L.wide ? L.r * 8 : h - y + 30, 26, 0.34); }
      // the picture can be tapped to hear its name
      if (word.open && !word.over) { const e = Math.min(34, s * 1.1) * (1 + 0.06 * Math.sin(t * 4)), x = L.x + C * s - e * 0.4, y = L.y + e * 0.5; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, e * 0.72, 0, 7); g.fill(); PP.drawEmoji(g, '🔊', x, y, e * 0.86); }
      const tile = (k, x, y, z) => block(g, k.ch, x - z / 2, y - z / 2, z, k.s);
      if (word.open) word.tiles.forEach((k, i) => {
        const p = letterAt(i, L), e = 1 - (1 - k.in) ** 3, x = p.x + (1 - e) * w * 0.8 + (k.no ? Math.sin(t * 45) * 7 * k.no : 0), hop = word.over ? Math.abs(Math.sin(t * 8 + i)) * p.r * 0.5 : k.used ? 0 : Math.sin(t * 3 + i) * 2;
        k.x = p.x; k.y = p.y; g.globalAlpha = k.gone && !word.over ? 0.35 : 1;
        rider(g, k, x, p.y - hop, p.r, t, null, word.over || k.in < 1); if (!k.used) tile(k, x, p.y + p.r * 0.72 - hop, p.r * 1.35);
        g.globalAlpha = 1;
      });
      if (word.fly) { const f = word.fly, c = wordCells(L), to = c.cells[f.i], e = f.t * f.t * (3 - 2 * f.t), p = letterAt(word.tiles.indexOf(f.k), L), z = p.r * 1.35; tile(f.k, p.x + (to.x - p.x) * e, p.y + p.r * 0.72 + (c.y - p.y - p.r * 0.72) * e - Math.sin(e * Math.PI) * 70, z + (c.size - z) * e); }
      if (hint) PP.drawEmoji(g, '👆', hint.x + L.r * 0.5, hint.y + L.r * 2.6 + Math.sin(t * 6) * 6, L.r * 1.6);
    }

    const down = (e) => {
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, L = layout();
      if (word) {
        if (!word.open) return;
        const i = word.tiles.findIndex((k, n) => { const p = letterAt(n, L); return Math.abs(x - p.x) < p.step / 2 && Math.abs(y - p.y) < p.r * 2.4; });
        if (i >= 0) tapLetter(word.tiles[i]); else if (x > L.x && x < L.x + C * L.s && y > L.y && y < L.y + R * L.s) PP.say('pw_' + spec.pic.i);
        return;
      }
      for (let i = 0; i < SPOTS; i++) { const p = slotAt(i, L); if (slots[i] && Math.abs(x - p.x) < L.pw / 5 / 2 && Math.abs(y - p.y) < L.r * 1.7) { tap(slots[i]); return; } }
      for (let c = 0; c < COLS; c++) { const p = lineAt(c, 0, L); if (lines[c][0] && Math.abs(x - p.x) < L.pw / COLS / 2 && y > p.y - L.r * 2 && y < p.y + L.gap * 1.6) { tap(lines[c][0]); return; } }
    };
    canvas.addEventListener('pointerdown', down);
    let last = performance.now();
    function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); draw(); raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    return {
      stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); canvas.removeEventListener('pointerdown', down); box.remove(); view.destroy(); },
      repeat() { if (word) { PP.say([word.miss.length > 1 ? 'ct_words' : 'ct_word', 'pw_' + spec.pic.i]); return; } PP.say(asking ? (letters ? 'ct_askl' : 'ct_ask') : letters ? 'ct_letters' : 'ct_go'); const b = !asking && best(); hint = b && b.k; },
      _state: () => ({ spec, grid, lines, slots, belt, left, rescues, wrong, asking, done, tap, best, box, helping, abc, word, tapLetter }), // for tests
    };
  }

  PP.games.push({
    id: 'color-train', card: (level) => (level % PP.GROUP ? null : levelSpec(level).card),
    colors: ['#7a68e8', '#4a3ab8'], start, stages: 200,
    _test: { PICS, STAGES, levelSpec, buildLevel, lap, count, copy, stops, options, write, wordPlan, gapsIn, WORDS },
  });
})();
