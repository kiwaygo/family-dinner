// The guided first dinner. A fixed deal and a fixed script, so every learner sees the same story.
// Each entry is one beat: next = read and continue, me = the learner's move, bot = someone else's move.
(function (root) {
  const F = root.FDW, name = n => F.DISH.findIndex(d => d.n === n);
  const serve = (n, to) => (a, G) => a.t === 'serve' && a.to === to && G.ring[F.mod(2 * G.turn + G.off + a.s, 8)] === name(n);
  const play = (c, to) => a => a.t === 'play' && a.c === c && (to === undefined || a.to === to);
  const discard = a => a.t === 'discard';
  const steps = [
    { say: 'Welcome to dinner! You are the Kid. Everyone shares the dishes on the turntable. Your goal is to leave the table full, but not stuffed.', next: 1 },
    { say: 'Every food has a fullness number. You are full when the food you ate adds up to 6 to 9. That is the green part of the dial around your face. The dark line shows how much you have eaten.', next: 1 },
    { say: 'It is your turn to serve. You can reach the dish in front of you and one on each side. You love carbs, so tap the fried rice, then tap yourself to put it in your own bowl.', me: serve('Fried rice', 0) },
    { say: "After serving, you play one action card. Tap “Grab the bill” below, then play it. It is worth 2 points if nobody takes it from you.", me: play('bill') },
    { say: 'Now it is Grandma’s turn. Watch the table.', bot: serve('Smashed cucumber', 0) },
    { say: "Anyone can put food in your bowl! You hate veggies, and each one costs you a point. Luckily you drew “Send it back”, so use it.", me: a => a.t === 'refuse' },
    { say: 'Everyone has the same actions, but says them in their own way. Look for the colored tag: Grandma plays “Awkward question”, so the Teenager will be too embarrassed to serve.', bot: play('wed', 2) },
    { say: 'The Teenager misses a chance to serve.', bot: discard },
    { say: 'Every character has a special power. The Parent makes you eat veggies on the spot.', bot: serve('Garlic water spinach', 0) },
    { say: 'Each player ends their turn with an action card.', bot: discard },
    { say: 'Your turn again. You always start by eating from your bowl, so the rice is in your belly: 3 for rice and 1 for spinach makes 4. You need at least 6.', next: 1 },
    { say: 'Scallion pancake has a fullness of 2, which is just enough. Tap it, then tap yourself.', me: serve('Scallion pancake', 0) },
    { say: 'You can only leave with an empty bowl, so the others may keep feeding you to make you stay. Play “Guard my bowl” and nobody can feed you this round.', me: play('phone') },
    { say: 'Nobody can reach your bowl now.', bot: serve('Three-cup chicken', 1) },
    { say: 'Nobody can reach your bowl now.', bot: discard },
    { say: 'The Teenager needs 12 to 14 to be full, so they eat a lot.', bot: serve('Red-braised pork', 2) },
    { say: 'The Teenager may take a second helping, but not this time.', bot: a => a.t === 'enough' },
    { say: 'Almost your turn.', bot: discard },
    { say: 'Almost your turn.', bot: serve('Steamed fish', 3) },
    { say: 'Almost your turn.', bot: discard },
    { say: 'You ate the pancake. You are full and your bowl is empty, so you may leave. The Kid gets 3 extra points for leaving first.', me: a => a.t === 'leave' },
    { end: 1 },
  ];
  function deal() {
    const G = F.start(['Kid', 'Grandma', 'Teenager', 'Parent']);
    const hands = [['bill', 'you', 'spin'], ['more', 'wed', 'age'], ['wed', 'age', 'pack'], ['more', 'you', 'pack']];
    G.p.forEach((q, i) => Object.assign(q, { hand: hands[i], bowl: [], belly: [] }));
    Object.assign(G, { ring: [7, 5, 6, 0, 3, 4, 2, 1], off: 0, turn: 0, first: 0, round: 1, step: 'serve', disc: [], log: ['Dinner is served. Kid goes first.'], deck: ['no', 'no', 'no', 'bill', 'more', 'phone', 'spin', 'wed', 'you', 'more', 'phone', 'no'] });
    return G;
  }
  root.LESSON = { steps, deal, count: steps.filter(s => s.next || s.me).length };
})(window);
