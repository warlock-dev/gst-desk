// Connects GST desk to Firebase (Google sign-in + Firestore) when firebase-config.js is filled in.
const V = '10.12.2';
const cfg = window.FIREBASE_CONFIG;
const done = window.gstBootDone;
if (!cfg || !cfg.apiKey) { done && done(); }
else {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)
  ]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  const fs = F.getFirestore(app);
  const low = a => (a || []).map(x => String(x).toLowerCase().trim());
  const OWN = low(window.GST_OWNERS), STAFF = low(window.GST_STAFF);

  const gate = (msg, btn) => {
    let g = document.getElementById('fbgate');
    if (!g) { g = document.createElement('div'); g.id = 'fbgate'; g.className = 'modal'; g.style.zIndex = 99; document.body.append(g); }
    g.innerHTML = `<div class="sheet narrow" style="text-align:center"><h2 style="margin-bottom:10px">GST desk</h2><p class="mute">${msg}</p>${btn ? `<button class="pri" id="fbgo" style="margin-top:8px">${btn}</button>` : ''}</div>`;
    g.hidden = false;
    const b = document.getElementById('fbgo');
    if (b) b.onclick = async () => {
      if (auth.currentUser) await A.signOut(auth);
      try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); }
      catch (e) { if (e.code === 'auth/popup-blocked') A.signInWithRedirect(auth, new A.GoogleAuthProvider()); else gate('Sign-in did not finish: ' + (e.code || e.message), 'Try again'); }
    };
  };

  const wrapSnap = s => ({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data() })), metadata: { fromCache: s.metadata.fromCache } });
  const query = (path, cons = []) => ({
    orderBy: (f, dir) => query(path, [...cons, F.orderBy(f, dir)]),
    limit: n => query(path, [...cons, F.limit(n)]),
    onSnapshot: (cb, err) => F.onSnapshot(F.query(F.collection(fs, path), ...cons), s => cb(wrapSnap(s)), err),
    get: async () => wrapSnap(await F.getDocs(F.query(F.collection(fs, path), ...cons))),
    doc: id => ({ set: o => F.setDoc(F.doc(fs, path, id), o), delete: () => F.deleteDoc(F.doc(fs, path, id)) })
  });
  const db = { doc: p => ({ collection: c => query(p + '/' + c) }), collection: p => (p.startsWith('data/') ? { get: async () => ({ docs: [] }) } : query(p)) };

  let started = false;
  A.onAuthStateChanged(auth, u => {
    if (!u) { gate('Sign in once with your Google account. This device remembers you after that.', 'Sign in with Google'); return; }
    const em = (u.email || '').toLowerCase();
    const owner = OWN.includes(em);
    if (!owner && !STAFF.includes(em)) { gate(`${u.email} is not allowed to open this desk. Ask the owner to add it.`, 'Use another account'); return; }
    document.getElementById('fbgate')?.remove();
    if (started) return; started = true;
    window.gstUserName = owner ? '' : (u.displayName || '').split(' ')[0];
    window.gstUserEmail = owner ? '' : u.email;
    const dl = { save: async ({ filename, data }) => { const b = data instanceof Blob ? data : new Blob([data], { type: 'text/plain' }); const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 8000); } };
    window.claude = { use: async n => n === 'db' ? db : n === 'downloads' ? dl : n === 'user' ? { isOwner: async () => owner, id: async () => u.uid } : null };
    done && done();
  });
}
