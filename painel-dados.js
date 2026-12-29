/* Camada de dados do painel: Firebase Auth (login) + Firestore (leads, projetos, financeiro, agenda).
   API: ready, onAuth(cb), signIn(email,senha,lembrar), reset(email), signOut(),
        listen(colecao, cb, erroCb) → função que para de ouvir, add(colecao, dados), update(colecao, id, dados), remove(colecao, id) */
(() => {
  const cfg = window.FIREBASE_CONFIG;
  if (!window.firebase || !cfg || !cfg.apiKey || /^COLE/.test(cfg.apiKey)) { window.PAINEL_DADOS = { ready: false }; return; }
  const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
  const auth = app.auth(), db = app.firestore();
  const col = n => db.collection(n);
  const ms = x => (x.criado && x.criado.toMillis ? x.criado.toMillis() : 0);
  const MSG = {
    'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/user-not-found': 'E-mail ou senha incorretos.', 'auth/invalid-email': 'Esse e-mail não parece válido.',
    'auth/user-disabled': 'Esse acesso foi desativado.', 'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
    'auth/network-request-failed': 'Sem conexão. Verifique a internet e tente de novo.', 'auth/missing-email': 'Digite seu e-mail no campo acima primeiro.'
  };
  const fail = err => { throw new Error(MSG[err && err.code] || 'Algo deu errado. Tente de novo.') };
  window.PAINEL_DADOS = {
    ready: true,
    onAuth: cb => auth.onAuthStateChanged(u => cb(u ? { email: u.email } : null)),
    /* lembrar = continua conectado neste aparelho; senão, só até fechar o navegador */
    signIn: (email, senha, lembrar = true) => auth.setPersistence(lembrar ? 'local' : 'session').then(() => auth.signInWithEmailAndPassword(email, senha)).catch(fail),
    reset: email => auth.sendPasswordResetEmail(email).catch(fail),
    signOut: () => auth.signOut(),
    listen: (c, cb, errCb, onlyId) => onlyId ? col(c).doc(onlyId).onSnapshot(
      s => cb(s.exists ? [{ id: s.id, ...s.data() }] : []), e => { console.error(e); errCb && errCb(e) }) : col(c).onSnapshot(
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) })).sort((a, b) => ms(b) - ms(a))),
      e => { console.error(e); errCb && errCb(e) }),
    add: (c, d) => col(c).add({ ...d, criado: firebase.firestore.FieldValue.serverTimestamp() }),
    set: (c, id, d) => col(c).doc(id).set(d, { merge: true }),
    update: (c, id, d) => col(c).doc(id).update(d),
    /* só agenda se o horário ainda estiver livre (evita marcar duas vezes) */
    book: (id, d) => db.runTransaction(async t => {
      const ref = col('agenda').doc(id), s = await t.get(ref);
      if (!s.exists || s.data().tipo !== 'livre') throw new Error('ocupado');
      t.update(ref, d);
    }),
    /* grava tudo junto ou nada: ['add', colecao, dados] ou ['update', colecao, id, dados] */
    lote: ops => {
      const b = db.batch();
      ops.forEach(([op, c, x, y]) => op === 'add' ? b.set(col(c).doc(), { ...x, criado: firebase.firestore.FieldValue.serverTimestamp() }) : b.update(col(c).doc(x), y));
      return b.commit();
    },
    remove: (c, id) => col(c).doc(id).delete()
  };
})();
