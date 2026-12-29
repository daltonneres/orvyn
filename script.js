/* Orvyn — site */
(() => {
  const $ = s => document.querySelector(s);
  const digits = s => String(s).replace(/\D/g, '');
  const fmtDate = s => { try { return new Date(s + 'T12:00:00').toLocaleDateString('pt-BR') } catch (e) { return s } };
  const waLink = (n, t) => `https://wa.me/${n}?text=${encodeURIComponent(t)}`;

  /* Salva o pedido no Firebase (se estiver configurado). Se falhar, o WhatsApp continua funcionando */
  const salvarLead = lead => {
    try {
      const c = window.FIREBASE_CONFIG;
      if (!window.firebase || !c || !c.apiKey || /^COLE/.test(c.apiKey)) return Promise.resolve();
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(c);
      return app.firestore().collection('leads').add({ ...lead, criado: firebase.firestore.FieldValue.serverTimestamp() });
    } catch (e) { return Promise.resolve() }
  };

  /* WhatsApp (DDI+DDD+número). O do Dalton também recebe os pedidos de agendamento */
  const DALTON = '554691183094';
  const GUILHERME = '5546933001459';

  /* Faixas infinitas: dois grupos idênticos + animação até -50% = loop sem emenda */
  document.querySelectorAll('.strip').forEach(s => {
    const g = '<div class="grp">' + '<span>Orvyn</span>'.repeat(14) + '</div>';
    s.innerHTML = `<div class="track">${g}${g}</div>`;
    /* quem se incomoda com movimento pode parar as duas faixas */
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'faixa-ctl';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pausa" d="M8 5v14M16 5v14"/><path class="toca" d="M8 5l11 7-11 7z"/></svg>';
    s.after(b);
  });
  const faixas = document.querySelectorAll('.faixa-ctl');
  const rotulo = () => { const p = document.documentElement.classList.contains('faixas-paradas'); faixas.forEach(b => b.setAttribute('aria-label', p ? 'Retomar animação da faixa' : 'Pausar animação da faixa')) };
  faixas.forEach(b => b.addEventListener('click', () => { document.documentElement.classList.toggle('faixas-paradas'); rotulo() }));
  rotulo();

  /* Menu do celular: fecha ao escolher uma seção */
  const menu = $('#menu');
  if (menu && menu.hidePopover) menu.addEventListener('click', e => { if (e.target.closest('a')) menu.hidePopover() });


  /* Entradas ao rolar: só quando a pessoa não pediu menos movimento; sem isso, tudo já nasce visível */
  const anima = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const aoVer = (el, faz, quanto = .35) => new IntersectionObserver((l, o) => l.forEach(x => { if (x.isIntersecting) { o.disconnect(); faz() } }), { threshold: quanto }).observe(el);
  if (anima) document.querySelectorAll('[data-ver]').forEach(el => { el.classList.add('espera'); aoVer(el, () => el.classList.remove('espera')) });

  /* Mapa: os estados atendidos acendem a partir do Paraná e o número acompanha */
  const cnt = $('#cnt'), mapa = $('.tiles');
  if (cnt && mapa) {
    const ufs = [...mapa.querySelectorAll('i')], pos = i => i.style.gridArea.split('/').slice(0, 2).map(Number);
    const casa = pos(ufs.find(i => i.textContent === 'PR')), dist = i => { const [l, c] = pos(i); return Math.hypot(l - casa[0], c - casa[1]) };
    const on = ufs.filter(i => i.classList.contains('on')).sort((a, b) => dist(a) - dist(b)), nomes = on.map(i => i.dataset.uf);
    cnt.textContent = on.length;
    mapa.setAttribute('aria-label', 'Mapa do Brasil. Estados já atendidos: ' + nomes.slice(0, -1).join(', ') + ' e ' + nomes.at(-1));
    if (anima) {
      ufs.forEach(i => i.style.setProperty('--d', Math.round(dist(i) * 70) + 'ms'));
      mapa.classList.add('espera'); on.forEach(i => i.classList.remove('on'));
      aoVer(mapa, () => {
        mapa.classList.remove('espera'); cnt.textContent = 0;
        on.forEach((i, n) => setTimeout(() => { i.classList.add('on', 'acende'); cnt.textContent = n + 1 }, 80 + n * 110));
      });
    }
    const uf = $('#uf'), mostra = e => {
      const i = e.target.closest('i'); if (!i) return;
      const ja = on.includes(i); uf.classList.toggle('nao', !ja);
      uf.querySelector('span').textContent = i.dataset.uf + (ja ? ': já atendemos' : ': seu projeto pode ser o primeiro');
      ufs.forEach(x => x.classList.toggle('foco', x === i));
    };
    mapa.addEventListener('pointerover', mostra); mapa.addEventListener('click', mostra);
  }

  /* Botão de voltar ao início */
  const up = $('.up');
  if (up) {
    const toggle = () => up.classList.toggle('show', window.scrollY > 600);
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }

  /* Janela: escolha de quem falar → WhatsApp direto, ou agendamento com os dois */
  const dlg = $('#dlg'), pick = $('#pick'), form = $('#fm'), msg = $('#fmsg');
  /* fala = assunto do card de serviço que abriu a janela, se houver */
  const linksWa = fala => [['guilherme', GUILHERME, 'Guilherme'], ['dalton', DALTON, 'Dalton']].forEach(([id, tel, n]) => {
    document.querySelector(`[data-wa=${id}]`).href = waLink(tel, `Olá, ${n}! Vim pelo site da Orvyn e quero conversar${fala ? ' sobre ' + fala : ''}.`);
  });
  linksWa();
  const titulo = id => dlg.setAttribute('aria-labelledby', id);
  const erroTel = t => { $('#fte').textContent = t; $('#ft').toggleAttribute('aria-invalid', !!t); if (t) $('#ft').setAttribute('aria-invalid', 'true') };
  const showPick = () => { pick.hidden = false; form.hidden = true; msg.textContent = ''; erroTel(''); titulo('dt') };
  /* dia de hoje no fuso de quem visita (em UTC, à noite o Brasil perderia o dia atual) */
  const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  /* no documento, para valer também nos botões criados depois (vitrine de projetos) */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-agendar]'); if (!b) return;
    e.preventDefault();
    showPick();
    linksWa(b.dataset.fala);
    if (b.dataset.tema) { form.querySelectorAll('[name=tema]').forEach(c => { c.checked = c.value === b.dataset.tema }); $('.dd').open = true }
    $('#fd').min = hoje();
    dlg.showModal();
  });
  document.querySelectorAll('.opt[data-wa]').forEach(a => a.addEventListener('click', () => dlg.close()));
  $('#both').addEventListener('click', () => { pick.hidden = true; form.hidden = false; titulo('dt2'); $('#fn').focus() });
  $('#fb').addEventListener('click', showPick);
  $('#fx0').addEventListener('click', () => dlg.close());
  $('#fechar').addEventListener('click', () => dlg.close());
  $('#ft').addEventListener('input', () => erroTel(''));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form);
    const lead = {
      nome: String(f.get('nome')).trim(),
      tel: String(f.get('tel')).trim(),
      data: f.get('data'),
      hora: f.get('hora'),
      assunto: f.getAll('tema').concat(String(f.get('assunto') || '').trim() || []).join(', '),
      com: 'ambos', status: 'novo'
    };
    if (digits(lead.tel).length < 10) { erroTel('Digite o telefone com DDD, por exemplo (46) 99999-9999.'); $('#ft').focus(); return }

    const url = waLink(DALTON, `Olá, Dalton! Sou ${lead.nome} (${lead.tel}). Quero agendar um bate-papo com você e o Guilherme, da Orvyn, no dia ${fmtDate(lead.data)} às ${lead.hora}.` + (lead.assunto ? ` Assunto: ${lead.assunto}.` : ''));
    window.open(url, '_blank'); /* dentro do clique, para o navegador não bloquear */
    salvarLead(lead).catch(err => console.warn('Lead não salvo:', err));

    form.hidden = true;
    form.reset();

    msg.textContent = `Prontinho, ${lead.nome.split(' ')[0]}! Abrimos o WhatsApp do Dalton com o seu pedido: é só tocar em enviar. Ele confirma o horário e manda o link da chamada.`;
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Não abriu? Toque aqui.';
    msg.append(' ', a);
  });
})();
