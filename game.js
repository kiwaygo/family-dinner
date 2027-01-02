// Family Dinner Wars rules engine. Plain state in, plain state out; no page code here.
// Loaded by index.html as window.FDW, and by tests through require().
(function (root) {
  const DISH = [
    { n: 'Smashed cucumber', t: 'Veggie', f: 1 },
    { n: 'Garlic water spinach', t: 'Veggie', f: 1 },
    { n: 'Steamed fish', t: 'Protein', f: 2 },
    { n: 'Three-cup chicken', t: 'Protein', f: 2 },
    { n: 'Red-braised pork', t: 'Protein', f: 3 },
    { n: 'Fried rice', t: 'Carb', f: 3 },
    { n: 'Scallion pancake', t: 'Carb', f: 2 },
    { n: 'Mango pudding', t: 'Sweet', f: 1 },
  ];
  const CHAR = {
    Kid: { lo: 6, hi: 9, love: ['Carb', 'Sweet'], hate: ['Veggie'], power: 'No special power.', goal: '+3 if you are the first to leave the table.' },
    Grandma: { lo: 6, hi: 9, love: [], hate: [], power: "You can put food in other players' bowls even when they are full.", goal: "+1 for each food you put in someone else's bowl, +4 at most." },
    Teenager: { lo: 12, hi: 14, love: ['Protein'], hate: [], power: 'When you serve yourself, you may take a second helping of the same dish.', goal: 'None. Just eat.' },
    Parent: { lo: 8, hi: 11, love: ['Veggie'], hate: [], power: 'Veggies you give to others go straight to their belly.', goal: '+1 for each veggie your child ate, +3 at most. Your child is the Kid, or the next player if there is no Kid.' },
    Auntie: { lo: 7, hi: 10, love: ['Veggie'], hate: ['Sweet'], power: 'You may skip eating and just push food around your bowl.', goal: '+2 if you ate no sweets.' },
    Grandpa: { lo: 7, hi: 9, love: [], hate: [], power: 'You may play two action cards each turn.', goal: '+1 for every three action cards you played, +3 at most.' },
  };
  const CARD = {
    more: { n: 'Extra helping', k: 4, d: "Take one food from the dish in front of any player at the table and put it in another player's bowl." },
    no: { n: 'Send it back', k: 4, d: 'When someone else gives you food, send it back. You will be asked when it happens.' },
    you: { n: 'Pass it on', k: 3, d: "Move one food from your bowl to another player's bowl." },
    wed: { n: 'Awkward question', k: 3, d: 'Choose a player. Ask them something embarrassing. They are too flustered to turn the table or serve next turn.' },
    spin: { n: 'Spin the table', k: 2, d: 'Turn the table to any position you like.' },
    phone: { n: 'Guard my bowl', k: 2, d: 'Nobody can put food in your bowl until your next turn.' },
    age: { n: 'Hush everyone', k: 2, d: 'Every other player at the table discards one card at random.' },
    bill: { n: 'Grab the bill', k: 2, d: 'Worth 2 points at the end, unless someone else takes the bill from you.' },
    pack: { n: 'Pack it up', k: 2, d: 'Remove one food from your bowl from the game.' },
  };
  // What each character says for each action. The action is the same whoever plays it; only the words differ.
  const LINE = {
    Kid: {
      more: 'Try this one! Try it!', no: "Eww! I don't like it!", you: "I don't want it. You eat it!", spin: 'WAAAH! I want THAT one!', phone: 'My bowl is closed!',
      age: 'Everybody listen to my song!', bill: 'I have my red envelope money!', pack: "I'm saving this for later!",
      wed: { Grandma: 'Grandma, how old are you?', Teenager: 'Who do you text all night?', Parent: 'Did you ever get a bad grade?', Auntie: "Auntie, why don't you have a husband?", Grandpa: 'Grandpa, why do you snore so loud?' },
    },
    Grandma: {
      more: "You're too thin. Have some more!", no: 'Save it for the children.', you: 'I saved this one for you.', spin: 'Let me turn it. The best dish is over there.', phone: 'Let me finish this first.',
      age: "Did you hear about the neighbor's son?", bill: "Put your wallet away. I'm paying.", pack: "Don't waste it. I brought a container.",
      wed: { Kid: 'Why did your cousin get better grades?', Teenager: 'Are you seeing someone at school?', Parent: 'Is that how I taught you to raise a child?', Auntie: 'So, when are you getting married?', Grandpa: 'Did you tell them you got lost again?' },
    },
    Teenager: {
      more: 'You want this? Here.', no: "That's not on my meal plan.", you: "I'm not eating that. You have it.", spin: 'Ugh. The good stuff is always far away.', phone: "I'm on my phone.",
      age: 'Can everyone just stop talking?', bill: 'I got paid this week. My treat.', pack: 'Midnight snack.',
      wed: { Kid: 'Should I tell them what you broke?', Grandma: 'Did you forward that fake news again?', Parent: "Didn't you fail math too?", Auntie: 'Are you still on that dating app?', Grandpa: 'Did you forget your password again?' },
    },
    Parent: {
      more: 'One more bite, for me.', no: "I'm fine. You have it.", you: 'Here, have mine.', spin: "Let's turn it so everyone gets some.", phone: 'Sorry, work call.',
      age: 'Phones down. This is family time.', bill: 'I already gave them my card.', pack: "That's tomorrow's lunch.",
      wed: { Kid: 'Did you finish your homework?', Grandma: 'Did you skip your medicine again?', Teenager: 'What time did you get home last night?', Auntie: 'How is the new diet going?', Grandpa: 'Did the doctor say you could eat that?' },
    },
    Auntie: {
      more: "Treat yourself. I'll just watch.", no: "I'm watching my calories.", you: "I can't finish this. Help me out.", spin: 'Sorry, just looking for something lighter.', phone: "I'm taking a break between bites.",
      age: "I read an article about what you're all eating…", bill: 'I already paid on my way to the restroom.', pack: 'Half now, half tomorrow.',
      wed: { Kid: 'Who do you love more, Mom or Dad?', Grandma: 'So, who is your favorite child?', Teenager: 'Which university are you applying to?', Parent: 'When are you having another baby?', Grandpa: 'Did you lose at mahjong again?' },
    },
    Grandpa: {
      more: 'Eat up! You need your strength.', no: "My doctor won't allow it.", you: "My old teeth can't. You take it.", spin: 'Hold on to your chopsticks!', phone: "Shh. I'm resting my eyes.",
      age: 'When I was your age…', bill: 'Nobody else pays while I am here!', pack: 'Box it up. We never waste food.',
      wed: { Kid: 'Can you say your times tables?', Grandma: 'How much did you spend at the market?', Teenager: 'When will you get a haircut?', Parent: 'How much do you make now?', Auntie: "Have you called my friend's son yet?" },
    },
  };
  const line = (who, c, to) => c === 'wed' ? LINE[who].wed[to] || '' : LINE[who][c];
  const N = 4, D = 8, LIMIT = 3;
  let rnd = Math.random;
  const mod = (a, n) => ((a % n) + n) % n;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = a => [...new Set(a)];
  const full = L => L.reduce((s, d) => s + DISH[d].f, 0);
  const drop = (a, x) => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); };

  function start(chars) {
    const deck = [];
    for (const c in CARD) for (let i = 0; i < CARD[c].k; i++) deck.push(c);
    shuffle(deck);
    const G = {
      id: Math.random().toString(36).slice(2), en: 0, ev: [], tok: 1, step: '', ch: chars.slice(), ring: shuffle([0, 1, 2, 3, 4, 5, 6, 7]), left: Array(D).fill(3), off: 0,
      turn: Math.floor(rnd() * N), first: 0, round: 1, talks: 0, deck, disc: [], pend: null, log: [],
      p: chars.map(() => ({ bowl: [], belly: [], hand: [], gone: false, skip: false, phone: false, fed: 0, talked: 0 })),
      firstOut: -1, bill: -1, over: false,
    };
    G.first = G.turn;
    G.p.forEach(q => { for (let i = 0; i < 3; i++) q.hand.push(draw(G)); });
    say(G, `Dinner is served. ${G.ch[G.turn]} goes first.`);
    begin(G);
    return G;
  }
  function say(G, m) { G.log.push(m); if (G.log.length > 40) G.log.shift(); }
  // What just happened, for the table to act out: eat, give, refuse, card, leave, stay, push, none, skip.
  function ev(G, e) { G.en = (G.en || 0) + 1; (G.ev = G.ev || []).push({ n: G.en, ...e }); if (G.ev.length > 14) G.ev.shift(); }
  function draw(G) { if (!G.deck.length) { G.deck = shuffle(G.disc); G.disc = []; } return G.deck.pop(); }
  const slot = (G, i) => mod(2 * i + G.off, D);           // ring index of the dish in front of player i
  const room = (G, i, j) => !G.p[j].gone && !(G.p[j].phone && i !== j) &&
    (G.p[j].bowl.length < LIMIT || (G.ch[i] === 'Grandma' && i !== j));
  const inRange = (G, i) => { const c = CHAR[G.ch[i]], t = full(G.p[i].belly); return t >= c.lo && t <= c.hi; };
  const active = G => G.p.filter(q => !q.gone).length;

  function begin(G) {
    const i = G.turn, q = G.p[i];
    q.phone = false;
    if (!q.bowl.length) return toLeave(G);
    if (q.bowl.length === 1 && G.ch[i] !== 'Auntie') return eat(G, q.bowl[0]);
    G.step = 'eat';
  }
  function eat(G, d) {
    const q = G.p[G.turn];
    drop(q.bowl, d); q.belly.push(d); ev(G, { k: 'eat', i: G.turn, d });
    say(G, `${G.ch[G.turn]} eats ${DISH[d].n}.`);
    toLeave(G);
  }
  function toLeave(G) { if (!G.p[G.turn].bowl.length && inRange(G, G.turn)) G.step = 'leave'; else toServe(G); }
  function toServe(G) {
    const q = G.p[G.turn];
    if (q.skip) { q.skip = false; ev(G, { k: 'skip', i: G.turn }); say(G, `${G.ch[G.turn]} is too embarrassed to serve.`); return toTalk(G); }
    G.step = 'serve';
  }
  function toTalk(G) {
    G.talks = G.ch[G.turn] === 'Grandpa' ? 2 : 1;
    G.step = 'talk';
    if (!G.p[G.turn].hand.length) endTurn(G);
  }
  function endTurn(G) {
    const q = G.p[G.turn];
    if (!q.gone) while (q.hand.length < 3 && (G.deck.length || G.disc.length)) q.hand.push(draw(G));
    if (active(G) <= 1) return finish(G, 'Only one person is left at the table.');
    do {
      G.turn = (G.turn + 1) % N;
      if (G.turn === G.first) {
        if (G.left.filter(x => x > 0).length <= 2) return finish(G, 'The food is nearly gone.');
        G.round++;
      }
    } while (G.p[G.turn].gone);
    begin(G);
  }
  function finish(G, why) { G.over = true; G.step = 'over'; say(G, `${why} Dinner is over.`); }

  // i gives dish d to j. src is a ring index, or -1 when it comes from i's own bowl.
  function give(G, i, j, d, src, next) {
    const g = { i, j, d, src, next };
    ev(G, { k: 'give', i, j, d, src });
    if (i !== j && G.p[j].hand.includes('no')) { G.pend = g; G.step = 'react'; return; }
    land(G, g);
  }
  function land(G, g) {
    const { i, j, d } = g;
    const straight = i !== j && G.ch[i] === 'Parent' && DISH[d].t === 'Veggie';
    (straight ? G.p[j].belly : G.p[j].bowl).push(d);
    if (i !== j) G.p[i].fed++;
    say(G, i === j ? `${G.ch[i]} takes ${DISH[d].n}.`
      : straight ? `${G.ch[i]} makes ${G.ch[j]} eat ${DISH[d].n} on the spot.`
        : `${G.ch[i]} puts ${DISH[d].n} in ${G.ch[j]}'s bowl.`);
    carryOn(G, g);
  }
  function carryOn(G, g) {
    if (g.next === 'played') return played(G);
    if (g.next === 'serve' && g.i === g.j && G.ch[g.i] === 'Teenager' && G.left[g.src] && room(G, g.i, g.i)) { G.step = 'second'; return; }
    toTalk(G);
  }
  function played(G) {
    G.talks--;
    if (G.talks > 0 && G.p[G.turn].hand.length) G.step = 'talk'; else endTurn(G);
  }

  const actor = G => G.over ? -1 : G.step === 'react' ? G.pend.j : G.turn;

  // Every move the current actor may make. The host accepts nothing that is not in this list.
  function legal(G) {
    if (G.over) return [];
    const i = G.turn, q = G.p[i], A = [], others = [0, 1, 2, 3].filter(j => j !== i && !G.p[j].gone);
    if (G.step === 'react') return [{ t: 'accept' }, { t: 'refuse' }];
    if (G.step === 'eat') { uniq(q.bowl).forEach(d => A.push({ t: 'eat', d })); if (G.ch[i] === 'Auntie') A.push({ t: 'skipeat' }); }
    if (G.step === 'leave') A.push({ t: 'leave' }, { t: 'stay' });
    if (G.step === 'serve') {
      for (const s of [1, 0, -1]) if (G.left[mod(2 * i + G.off + s, D)]) for (const j of [i, ...others]) if (room(G, i, j)) A.push({ t: 'serve', s, to: j });
      if (!A.length) for (const s of [1, 0, -1]) A.push({ t: 'turn', s });
    }
    if (G.step === 'second') A.push({ t: 'again' }, { t: 'enough' });
    if (G.step === 'talk') {
      const fresh = !(G.ch[i] === 'Grandpa' && G.talks === 1);
      for (const c of uniq(q.hand)) {
        if (c === 'more') for (let p = 0; p < N; p++) { const k = slot(G, p); if (!G.p[p].gone && G.left[k]) others.forEach(j => room(G, i, j) && A.push({ t: 'play', c, k, to: j })); }
        if (c === 'you') uniq(q.bowl).forEach(d => others.forEach(j => room(G, i, j) && A.push({ t: 'play', c, d, to: j })));
        if (c === 'pack') uniq(q.bowl).forEach(d => A.push({ t: 'play', c, d }));
        if (c === 'wed') others.forEach(j => A.push({ t: 'play', c, to: j }));
        if (c === 'spin') for (let o = -3; o <= 4; o++) if (o) A.push({ t: 'play', c, o });
        if (c === 'phone' || c === 'age' || c === 'bill') A.push({ t: 'play', c });
        if (fresh) A.push({ t: 'discard', c });
      }
      if (!fresh) A.push({ t: 'done' });
    }
    return A;
  }
  const KEYS = ['t', 's', 'to', 'd', 'c', 'k', 'o'];
  const same = (a, b) => KEYS.every(k => a[k] === b[k]);

  function act(G, a) {
    if (!a || !legal(G).some(b => same(a, b))) return false;
    const i = G.turn, q = G.p[i], me = G.ch[i];
    G.tok++;
    switch (a.t) {
      case 'eat': eat(G, a.d); break;
      case 'skipeat': ev(G, { k: 'push', i }); say(G, `${me} pushes food around the bowl.`); toServe(G); break;
      case 'leave':
        q.gone = true; ev(G, { k: 'leave', i }); if (G.firstOut < 0) G.firstOut = i;
        say(G, `${me} leaves the table: “大家慢慢吃!”`);
        G.disc.push(...q.hand); q.hand = []; endTurn(G); break;
      case 'stay': ev(G, { k: 'stay', i }); toServe(G); break;
      case 'turn': G.off += a.s; ev(G, { k: 'none', i }); say(G, `${me} finds nothing to serve.`); toTalk(G); break;
      case 'serve': { G.off += a.s; const k = slot(G, i); G.left[k]--; give(G, i, a.to, G.ring[k], k, 'serve'); break; }
      case 'again': { const k = slot(G, i); G.left[k]--; give(G, i, i, G.ring[k], k, 'second'); break; }
      case 'enough': toTalk(G); break;
      case 'discard': drop(q.hand, a.c); G.disc.push(a.c); say(G, `${me} discards a card.`); endTurn(G); break;
      case 'done': endTurn(G); break;
      case 'accept': { const g = G.pend; G.pend = null; land(G, g); break; }
      case 'refuse': {
        const g = G.pend, r = G.p[g.j]; G.pend = null;
        ev(G, { k: 'refuse', i: g.j, j: g.i, d: g.d, src: g.src });
        drop(r.hand, 'no'); G.disc.push('no'); r.hand.push(draw(G));
        if (g.src >= 0) G.left[g.src]++; else G.p[g.i].bowl.push(g.d);
        say(G, `${G.ch[g.j]}: “${line(G.ch[g.j], 'no')}” (${CARD.no.n}) The ${DISH[g.d].n} goes back.`);
        carryOn(G, { ...g, next: g.next === 'played' ? 'played' : 'talk' }); break;
      }
      case 'play': {
        const c = a.c, T = a.to !== undefined ? G.ch[a.to] : '';
        drop(q.hand, c); q.talked++; ev(G, { k: 'card', i, c, j: a.to === undefined ? -1 : a.to, d: a.d === undefined ? -1 : a.d });
        if (c !== 'bill') G.disc.push(c);
        say(G, `${me}: “${line(me, c, T)}” (${CARD[c].n}${T ? ', ' + T : ''})`);
        if (c === 'more') { G.left[a.k]--; give(G, i, a.to, G.ring[a.k], a.k, 'played'); break; }
        if (c === 'you') { drop(q.bowl, a.d); give(G, i, a.to, a.d, -1, 'played'); break; }
        if (c === 'wed') { G.p[a.to].skip = true; say(G, `${T} turns red and will not serve next turn.`); }
        if (c === 'spin') { G.off += a.o; say(G, 'The table goes flying round.'); }
        if (c === 'phone') q.phone = true;
        if (c === 'pack') { drop(q.bowl, a.d); say(G, `${DISH[a.d].n} goes in a takeaway box.`); }
        if (c === 'age') G.p.forEach((r, j) => { if (j !== i && !r.gone && r.hand.length) { const x = r.hand[Math.floor(rnd() * r.hand.length)]; drop(r.hand, x); G.disc.push(x); } });
        if (c === 'bill') { if (G.bill >= 0) G.disc.push('bill'); G.bill = i; }
        played(G); break;
      }
    }
    return true;
  }

  function score(G, i) {
    const q = G.p[i], name = G.ch[i], c = CHAR[name], L = q.belly.concat(q.bowl), t = full(L), P = [];
    const cnt = (M, types) => M.filter(d => types.includes(DISH[d].t)).length;
    const all = j => G.p[j].belly.concat(G.p[j].bowl);
    const state = t < c.lo ? 'Hungry' : t > c.hi ? 'Stuffed' : 'Full';
    P.push([state, state === 'Full' ? 5 : -Math.min(5, t < c.lo ? c.lo - t : t - c.hi)]);
    const lv = Math.min(3, cnt(L, c.love)), ht = cnt(L, c.hate);
    if (lv) P.push(['Food you love', lv]);
    if (ht) P.push(['Food you hate', -ht]);
    if (q.gone) P.push(['Left early', 1]);
    let g = 0;
    if (name === 'Kid' && G.firstOut === i) g = 3;
    if (name === 'Grandma') g = Math.min(4, q.fed);
    if (name === 'Parent') { const k = G.ch.indexOf('Kid'); g = Math.min(3, cnt(all(k >= 0 ? k : (i + 1) % N), ['Veggie'])); }
    if (name === 'Auntie' && !cnt(L, ['Sweet'])) g = 2;
    if (name === 'Grandpa') g = Math.min(3, Math.floor(q.talked / 3));
    if (g) P.push(['Own goal', g]);
    if (G.bill === i) P.push(['The bill', 2]);
    return { total: P.reduce((s, x) => s + x[1], 0), parts: P, state, full: t };
  }

  // Simple computer player: looks one move ahead and adds a little randomness.
  function bot(G) {
    const A = legal(G), me = actor(G), i = G.turn;
    const sc = (j, L) => {
      const c = CHAR[G.ch[j]], t = full(L);
      return (t < c.lo ? -Math.min(5, c.lo - t) : t > c.hi ? -Math.min(5, t - c.hi) : 5) +
        Math.min(3, L.filter(d => c.love.includes(DISH[d].t)).length) - L.filter(d => c.hate.includes(DISH[d].t)).length;
    };
    const all = j => G.p[j].belly.concat(G.p[j].bowl);
    const gain = (j, d) => sc(j, all(j).concat(d)) - sc(j, all(j));
    const without = d => { const L = all(i); L.splice(L.lastIndexOf(d), 1); return sc(i, L) - sc(i, all(i)); };
    const val = (j, d) => {
      let v = gain(j, d);
      if (j !== i) {
        v *= -.5;
        if (G.ch[i] === 'Grandma' && G.p[i].fed < 4) v += 1.2;
        if (G.ch[i] === 'Parent' && G.ch[j] === 'Kid' && DISH[d].t === 'Veggie') v += 1;
      }
      return v + rnd() * .4;
    };
    const rate = a => {
      switch (a.t) {
        case 'serve': return val(a.to, G.ring[mod(2 * i + G.off + a.s, D)]);
        case 'again': return gain(i, G.ring[slot(G, i)]);
        case 'enough': return .01;
        case 'leave': return G.ch[i] === 'Kid' ? 1 : (G.ch[i] === 'Grandma' && G.p[i].fed < 4 ? .5 : .75);
        case 'stay': return rnd();
        case 'skipeat': return full(all(i)) >= 7 ? 1 : -1;
        case 'eat': return rnd() * .1;
        case 'refuse': return -gain(me, G.pend.d);
        case 'accept': return 0;
        case 'discard': return a.c === 'no' ? -.1 : rnd() * .1;
        case 'done': return .1;
        case 'play':
          if (a.c === 'more') return val(a.to, G.ring[a.k]) * .9;
          if (a.c === 'you') return without(a.d) + val(a.to, a.d);
          if (a.c === 'pack') return without(a.d);
          return { wed: .3, spin: .2, phone: sc(i, all(i)) > 4 ? 1.3 : .3, age: .2, bill: .6 }[a.c] + rnd() * .1;
      }
      return rnd();
    };
    let best = A[0], bv = -1e9;
    for (const a of A) { const v = rate(a); if (v > bv) { bv = v; best = a; } }
    return best;
  }
  const api = { DISH, CHAR, CARD, LINE, line, N, D, LIMIT, start, legal, act, actor, score, bot, full, slot, mod, setRandom: f => { rnd = f; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FDW = api;
})(typeof window !== 'undefined' ? window : globalThis);
