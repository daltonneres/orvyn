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
    novoId: c => col(c).doc().id,
    /* mensalidade: o id é fixo por cliente e mês, então dois aparelhos abertos juntos não criam cobrança repetida */
    criarMensal: (id, d, cliente, mes, auto) => db.runTransaction(async t => {
      const doc = col('documentos').doc(id), cli = col('clientesDados').doc(cliente), [s, c] = [await t.get(doc), await t.get(cli)], ult = (c.exists && c.data().ultMens) || '';
      if (s.exists || (auto && ult >= mes)) return false;
      t.set(doc, { ...d, criado: firebase.firestore.FieldValue.serverTimestamp() });
      if (mes > ult) t.set(cli, { ultMens: mes }, { merge: true });
      return true;
    }),
    /* conta fixa: um lançamento por conta e mês, mesmo com dois aparelhos abertos; o que foi excluído não volta sozinho */
    criarConta: (id, d, conta, mes) => db.runTransaction(async t => {
      const fin = col('financeiro').doc(id), ref = col('config').doc(conta), [f, c] = [await t.get(fin), await t.get(ref)];
      if (f.exists || !c.exists || (c.data().ult || '') >= mes) return false;
      t.set(fin, { ...d, criado: firebase.firestore.FieldValue.serverTimestamp() });
      t.set(ref, { ult: mes }, { merge: true });
      return true;
    }),
    /* grava tudo junto ou nada: add(col, dados) · novo(col, id, dados) · set(col, id, dados) · update(col, id, dados) · limpa(col, id, campos) · remove(col, id) · volta(col, id, dados) recupera da cópia de segurança com a data original */
    lote: ops => {
      const b = db.batch(), F = firebase.firestore.FieldValue, faz = {
        add: (c, d) => b.set(col(c).doc(), { ...d, criado: F.serverTimestamp() }),
        novo: (c, id, d) => b.set(col(c).doc(id), { ...d, criado: F.serverTimestamp() }),
        set: (c, id, d) => b.set(col(c).doc(id), d, { merge: true }),
        update: (c, id, d) => b.update(col(c).doc(id), d),
        limpa: (c, id, ks) => b.update(col(c).doc(id), Object.fromEntries(ks.map(k => [k, F.delete()]))),
        volta: (c, id, d) => b.set(col(c).doc(id), { ...d, criado: typeof d.criado === 'number' ? firebase.firestore.Timestamp.fromMillis(d.criado) : F.serverTimestamp() }),
        remove: (c, id) => b.delete(col(c).doc(id))
      };
      ops.forEach(([op, ...a]) => faz[op](...a));
      return b.commit();
    },
    remove: (c, id) => col(c).doc(id).delete()
  };
})();
