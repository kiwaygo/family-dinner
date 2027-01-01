// Live connection for the stand-alone page. No accounts and no server of our own:
// players meet on free public MQTT relays. Every message is encrypted with a key that
// exists only in the invite link (after the #, which browsers never send to a server).
// All relays are used at once, so the game survives any one of them failing.
// It offers the same calls as the Claude page (user, db, room), so the game code is shared.
(function () {
  const RELAYS = window.FDW_RELAYS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const BEAT = window.FDW_BEAT || 6000, GONE = BEAT * 4;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const rand = n => b64(crypto.getRandomValues(new Uint8Array(n)));
  const parse = h => { const m = /^#?([\w-]{12})\.([\w-]{22})$/.exec(h || ''); return m && { room: m[1], key: m[2] }; };

  const peer = rand(9);
  let acct = store.get('fdw-acct'); if (!acct) { acct = rand(9); store.set('fdw-acct', acct); }
  let at = null, key = null, clients = [], seq = 0, lastBeat = 0, lastNeed = 0, presence = {}, doc = null, ready = null;
  const others = new Map(), on = { doc: [], peers: [], conn: [] };
  const topic = () => `fdw1/${at.room}`;
  const connected = () => clients.some(c => c.connected);
  const isHostHere = () => !!presence.host;

  const list = () => [{ peer, by: null, isMe: true, sameTab: true, presence, updatedAt: 0 },
    ...[...others].map(([id, o]) => ({ peer: id, by: null, isMe: o.acct === acct, sameTab: false, presence: o.presence, updatedAt: o.seen }))];
  const tellPeers = () => { const peers = list(); on.peers.forEach(f => f({ peers })); };
  const tellConn = () => { const c = connected(); on.conn.forEach(f => f(c)); };
  const snap = () => ({ exists: !!doc, data: () => doc || undefined, metadata: { fromCache: false } });

  let out = Promise.resolve(), inn = Promise.resolve();
  function post(t, d) {
    const m = { t, d, peer, acct, n: ++seq, v: doc ? doc.v : 0 };
    out = out.then(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(m))));
      const u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12);
      clients.forEach(k => k.connected && k.publish(topic(), u));
    }).catch(() => {});
    return out;
  }
  function beat() { lastBeat = Date.now(); return post('p', presence); }
  function sendDoc() { if (doc) post('s', doc); }
  async function open(u) {
    try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)))); } catch { return null; }
  }
  function hear(m) {
    if (!m || m.peer === peer || typeof m.peer !== 'string') return;
    let o = others.get(m.peer);
    if (m.t === 'bye') { if (o) { others.delete(m.peer); tellPeers(); } return; }
    const fresh = !o;
    if (fresh) { o = { acct: m.acct, presence: {}, n: 0, sn: 0, seen: 0 }; others.set(m.peer, o); }
    o.seen = Date.now();
    if (m.t === 'p' && m.n > o.n) {                       // the same message arrives once per relay
      o.n = m.n; const was = JSON.stringify(o.presence); o.presence = m.d && typeof m.d === 'object' ? m.d : {};
      if (fresh || was !== JSON.stringify(o.presence)) tellPeers();
    }
    if (m.t === 's' && m.d && typeof m.d.v === 'number' && !isHostHere() && (!doc || m.d.v > doc.v)) { doc = m.d; keep(); on.doc.forEach(f => f(snap())); }
    if (m.t === 'need' && m.n > o.sn) { o.sn = m.n; if (isHostHere()) sendDoc(); }
    if (fresh) { beat(); if (isHostHere()) sendDoc(); }    // greet a newcomer at once
    if (o.presence.host && m.v > (doc ? doc.v : 0) && Date.now() - lastNeed > 1200) setTimeout(() => { if (m.v > (doc ? doc.v : 0)) { lastNeed = Date.now(); post('need'); } }, 400);
    if (Date.now() - lastBeat > BEAT) beat();              // keeps a page in a background tab present
  }
  const keep = () => { if (api.owner()) store.set('fdw-game-' + at.room, JSON.stringify(doc)); };
  function dial() {
    clients.forEach(c => { c.removeAllListeners(); c.on('error', () => {}); c.end(true); });
    clients = RELAYS.map(url => {
      const c = mqtt.connect(url, { clientId: 'fdw' + rand(9), clean: true, keepalive: 25, reconnectPeriod: 2500, connectTimeout: 9000, queueQoSZero: false, resubscribe: false });
      c.on('connect', () => c.subscribe(topic(), e => { if (!e) { beat(); if (isHostHere()) sendDoc(); } tellConn(); }));
      c.on('message', (t, u) => { const copy = new Uint8Array(u); inn = inn.then(() => open(copy)).then(hear).catch(e => console.error(e)); });
      c.on('close', tellConn); c.on('error', () => {});
      return c;
    });
  }
  function join() {
    if (ready) return ready;
    return ready = (async () => {
      key = await crypto.subtle.importKey('raw', un64(at.key), 'AES-GCM', false, ['encrypt', 'decrypt']);
      if (api.owner()) { try { doc = JSON.parse(store.get('fdw-game-' + at.room)); } catch {} }
      dial();
      setInterval(() => {
        let cut = false; for (const [id, o] of others) if (Date.now() - o.seen > GONE) { others.delete(id); cut = true; }
        if (cut) tellPeers();
        if (Date.now() - lastBeat > BEAT - 500) beat();
      }, BEAT / 3);
      let hid = 0;
      document.addEventListener('visibilitychange', () => {   // phones cut connections in the background
        if (document.hidden) hid = Date.now();
        else if (Date.now() - hid > 8000) dial(); else beat();
      });
      addEventListener('pagehide', () => post('bye'));
      addEventListener('pageshow', e => { if (e.persisted) dial(); });
    })();
  }
  const api = {
    hasTable: () => !!at,
    owner: () => !!at && store.get('fdw-host') === at.room,
    last: () => { const l = parse(store.get('fdw-last')); return l && store.get('fdw-host') === l.room ? l : null; },
    create() { at = { room: rand(9), key: rand(16) }; store.set('fdw-host', at.room); api.go(); },
    resume() { at = api.last(); api.go(); },
    go() { const h = `#${at.room}.${at.key}`; store.set('fdw-last', h); history.replaceState(null, '', h); },
    link: () => location.href.split('#')[0] + `#${at.room}.${at.key}`,
    relays: () => clients.filter(c => c.connected).length,
    async use(n) {
      await join();
      if (n === 'user') return { isOwner: async () => api.owner() };
      if (n === 'db') return { doc: () => ({
        onSnapshot(f) { on.doc.push(f); setTimeout(() => f(snap())); },
        get: async () => snap(),
        set: async d => { doc = d; keep(); sendDoc(); },
      }) };
      if (n === 'room') return {
        presence: async p => { presence = { ...presence, ...p }; for (const k in presence) if (presence[k] === null) delete presence[k]; beat(); tellPeers(); },
        onPeers(f) { on.peers.push(f); setTimeout(() => f({ peers: list() })); },
        onConnection(f) { on.conn.push(f); setTimeout(() => f(connected())); },
        on() {}, emit: async () => {}, connected,
      };
      return null;
    },
  };
  at = parse(location.hash);
  addEventListener('hashchange', () => { const n = parse(location.hash); if (n && (!at || n.room !== at.room || n.key !== at.key)) location.reload(); });
  window.LINK = api;
})();
