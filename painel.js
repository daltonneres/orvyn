/* Painel Orvyn: login + início, leads, projetos, financeiro e agenda (dados em painel-dados.js) */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const digits = s => String(s || '').replace(/\D/g, '');
  const fmtD = s => { try { return new Date(s + 'T12:00:00').toLocaleDateString('pt-BR') } catch (e) { return s || '' } };
  const phone = t => { const p = digits(t); return p.length <= 11 ? '55' + p : p };
  const wa = (n, t) => `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
  const brl = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const STATUS = { novo: 'Novo', contatado: 'Contatado', agendado: 'Agendado', concluido: 'Concluído', perdido: 'Perdido' };
  const PST = { andamento: 'Em andamento', aguardando: 'Aguardando', concluido: 'Concluído' };
  const PCLS = { andamento: 'contatado', aguardando: 'novo', concluido: 'concluido' };
  const PESSOAS = { guilherme: 'Guilherme', dalton: 'Dalton', ambos: 'Os dois', vendas: 'Vendas' };
  const EQUIPE = { 'oguilhermedsn@orvyn.com': 'guilherme', 'daltonjoseneres7@gmail.com': 'dalton' };
  /* Acesso de vendas: qualquer e-mail que NÃO esteja em EQUIPE entra com acesso restrito (sem projetos, portfólio, feedbacks e financeiro).
     Para mostrar o nome da pessoa no painel, acrescente o e-mail aqui. */
  const VENDAS = { 'acesso.maria17@gmail.com': 'Maria' };
  const VIEWS_VENDAS = ['inicio', 'leads', 'clientes', 'servicos', 'mensagens', 'agenda', 'comissoes', 'pix', 'calculadora', 'config'];
  /* Regra de comissão da vendedora: 30% por venda e bônus ao passar de 10 vendas no mês */
  const COM = { pct: 30, bonusMais: 10, bonus: 100 };
  const PIXT = { cpf: 'CPF', cnpj: 'CNPJ', email: 'E-mail', tel: 'Telefone', aleatoria: 'Chave aleatória' };
  const COLS_TODAS = ['leads', 'clientes', 'projetos', 'portfolio', 'financeiro', 'agenda', 'feedbacks', 'servicos', 'mensagens', 'vendas', 'pix', 'documentos', 'config', 'clientesDados', 'tickets'];
  const COLS_VENDAS = ['leads', 'clientes', 'agenda', 'servicos', 'mensagens', 'vendas', 'pix'];
  const MCAT = { abordagem: 'Primeira abordagem', followup: 'Follow-up', agendamento: 'Agendamento', proposta: 'Proposta', posvenda: 'Pós-venda', outro: 'Outra' };
  const SERV_PADRAO = [
    { nome: 'Site Institucional com Painel Administrativo', descricao: 'Site completo, responsivo e personalizado, com painel administrativo, área de login, integração com Firebase e chatbot.', valor: 'R$ 600,00 único + R$ 95,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Landing Page', descricao: 'Página única e objetiva, focada em conversão (ex.: divulgar um curso ou produto). Mensalidade de suporte à parte.', valor: 'R$ 290,00 único + R$ 32,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Desenvolvimento de Sites', descricao: 'Sites modernos, rápidos e responsivos, focados em conversão e presença digital.', valor: 'R$ 577,50 único + R$ 54,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Sistemas Web', descricao: 'APIs, dashboards e sistemas completos sob medida.', valor: 'R$ 418,00 único + R$ 60,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Desenvolvimento de Games', descricao: 'Criação de jogos web e experiências interativas com foco em engajamento.', valor: 'R$ 320,50 único + R$ 19,90/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Automação & Chatbots', descricao: 'Automação de atendimentos e processos com integração ao WhatsApp.', valor: 'R$ 270,00 único + R$ 39,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Design & Identidade Visual', descricao: 'Criação de artes, banners, posts e identidade visual profissional.', valor: 'R$ 100,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Banco de Dados', descricao: 'Estruturação, otimização e manutenção de bancos de dados seguros.', valor: 'R$ 242,00 único + R$ 59,90/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Coleta de Leads', descricao: 'Captação inteligente com formulários, WhatsApp e automações.', valor: 'R$ 150,00 único + R$ 21,90/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Recuperação de iPhone', descricao: 'Suporte para desbloqueio, recuperação de acesso e reset com segurança.', valor: 'R$ 32,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Remoção de Vírus', descricao: 'Limpeza completa de vírus e malwares, com ou sem formatação.', valor: 'R$ 20,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Desbloqueio Android', descricao: 'Recuperação de acesso em aparelhos bloqueados por conta Google.', valor: 'R$ 30,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Formatação Completa', descricao: 'Instalação do Windows, drivers, Office e otimização total do sistema.', valor: 'R$ 84,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'E-Commerce Digital', descricao: 'Uma infraestrutura completa para vender, gerenciar e integrar um negócio no ambiente digital.', valor: 'R$ 1.640,00 único + R$ 84,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Estratégia Digital & Captação de Leads', descricao: 'Estruturar a presença digital da empresa, ampliar seu alcance, fortalecer seu posicionamento e criar um processo organizado para transformar atenção em oportunidades de negócio.', valor: 'R$ 29,90/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Story Maker (Pacote de Stories)', descricao: 'Criação de stories para Instagram com a identidade da marca: pacote com 5 stories, em artes estáticas ou animadas.', valor: 'R$ 80,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Story Maker Mensal', descricao: 'Produção mensal de 15 stories com linha visual da marca, prontos para postar.', valor: 'R$ 220,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Videomaker: Reels e Vídeos Curtos', descricao: 'Captação e edição de vídeo curto (até 60 segundos) para Reels, TikTok e Shorts, com legendas e trilha.', valor: 'R$ 150,00 por vídeo', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Videomaker Mensal', descricao: 'Pacote mensal de 6 vídeos curtos captados e editados, com legendas, trilha e formato de cada rede.', valor: 'R$ 560,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Vídeo Institucional', descricao: 'Vídeo de apresentação da empresa com roteiro, captação, edição e trilha (até 2 minutos).', valor: 'R$ 450,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Cartão Digital / Link na Bio', descricao: 'Página única com seus links, WhatsApp, redes e serviços, ideal para a bio do Instagram.', valor: 'R$ 90,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Cardápio Digital com QR Code', descricao: 'Cardápio online para restaurantes e lanchonetes, fácil de atualizar, com QR Code para as mesas e pedido por WhatsApp.', valor: 'R$ 150,00 único + R$ 25,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Google Meu Negócio', descricao: 'Criação e otimização do perfil da empresa para aparecer no Google e no Maps.', valor: 'R$ 120,00 único', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Manutenção e Suporte de Site', descricao: 'Atualizações, correções, backup e suporte contínuo para o seu site.', valor: 'R$ 49,00/mês', prazo: '', inclui: '', resp: 'dalton' },
    { nome: 'Post para feed (Instagram/Facebook)', descricao: 'Design gráfico.', valor: 'R$ 29,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Stories (arte única)', descricao: 'Design gráfico.', valor: 'R$ 14,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Carrossel (até 8 slides)', descricao: 'Design gráfico.', valor: 'R$ 49,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Thumbnail do YouTube', descricao: 'Design gráfico.', valor: 'R$ 19,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Banner (YouTube, Facebook ou LinkedIn)', descricao: 'Design gráfico.', valor: 'R$ 24,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Logo e identidade visual', descricao: 'Design gráfico.', valor: 'R$ 129,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Cartaz / flyer / panfleto', descricao: 'Design gráfico.', valor: 'R$ 49,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Cardápio / tabela de preços', descricao: 'Design gráfico.', valor: 'R$ 39,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Corte para Reels/Shorts (até 60s)', descricao: 'Edição de vídeo.', valor: 'R$ 49,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Vídeo editado (até 3 min)', descricao: 'Edição de vídeo.', valor: 'R$ 129,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Legendas e sincronia com o áudio (por minuto)', descricao: 'Legendas sincronizadas ao ritmo do áudio.', valor: 'R$ 40,00 por minuto', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Logo animado (15 seg)', descricao: 'Motion design.', valor: 'R$ 99,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Arte animada para post', descricao: 'Motion design.', valor: 'R$ 49,90', prazo: '', inclui: '', resp: 'guilherme' },
    { nome: 'Vídeo com mascote 3D e transições', descricao: 'Motion design.', valor: 'R$ 149,90', prazo: '', inclui: '', resp: 'guilherme' }
  ];

  const MSG_PADRAO = [
    { titulo: 'Primeira abordagem', categoria: 'abordagem', texto: 'Olá, {nome}! Tudo bem? Aqui é {atendente}, da Orvyn, uma agência de design e desenvolvimento. Acredito que podemos ajudar o seu negócio com {servico}. Posso te contar rapidinho como funciona?' },
    { titulo: 'Abordagem curta', categoria: 'abordagem', texto: 'Oi, {nome}! Sou {atendente}, da Orvyn. Trabalhamos com {servico} para quem quer sair do lugar comum. Posso te mandar alguns exemplos?' },
    { titulo: 'Follow-up 1 (sem resposta)', categoria: 'followup', texto: 'Oi, {nome}! Passando para saber se você viu a minha mensagem sobre {servico}. Se fizer sentido, te mando exemplos de projetos nossos. Sem compromisso!' },
    { titulo: 'Follow-up final', categoria: 'followup', texto: '{nome}, não quero ser insistente, então vou deixar a porta aberta: se {servico} voltar a ser prioridade, é só me chamar por aqui. Um abraço da Orvyn!' },
    { titulo: 'Convite para conversa', categoria: 'agendamento', texto: '{nome}, que tal um bate-papo rápido de 15 minutos com o Guilherme e o Dalton, por chamada de vídeo, para entender o que você precisa em {servico}? Me diz um dia e horário que fique bom para você.' },
    { titulo: 'Envio de proposta', categoria: 'proposta', texto: '{nome}, segue a proposta de {servico} que montamos para você. Qualquer dúvida, estou por aqui. Posso te ligar para explicar os detalhes?' },
    { titulo: 'Pedido de feedback', categoria: 'posvenda', texto: 'Olá, {nome}! Aqui é {atendente}, da Orvyn. A sua opinião é muito importante para a gente: como foi trabalhar com a Orvyn? Responda por aqui mesmo, em poucas palavras, e se puder dê uma nota de 1 a 5. Obrigado!' },
    { titulo: 'Reativar contato antigo', categoria: 'followup', texto: 'Oi, {nome}! Faz um tempo que conversamos. Passando para saber como estão as coisas e se {servico} ainda faz sentido para você. A Orvyn está com agenda aberta!' }
  ];
  const aplicaVars = (t, v) => String(t || '').replace(/\{nome\}/g, v.nome || '').replace(/\{servico\}/g, v.serv || 'o que você precisa').replace(/\{atendente\}/g, v.atendente || '');
  const FORIGEM = { whatsapp: 'WhatsApp', reuniao: 'Reunião', instagram: 'Instagram', email: 'E-mail', outro: 'Outro' };
  const PTYPES = { identidade: 'Identidade visual', landing: 'Landing page', site: 'Site', sistema: 'Sistema', app: 'App', video: 'Vídeo', social: 'Social media', outro: 'Outro' };
  const catLabel = p => p.categoria === 'outro' && p.categoriaOutro ? 'Outro: ' + p.categoriaOutro : (PTYPES[p.categoria] || p.categoria || 'Projeto');
  const validUrl = (value, optional = false) => {
    if (!value && optional) return '';
    try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch (_) { return ''; }
  };
  const diaMais = n => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4 + n * 864e5).toISOString().slice(0, 10);
  const stars = n => '★'.repeat(Number(n) || 0) + '☆'.repeat(5 - (Number(n) || 0));
  const saud = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite' };
  const vis = a => q ? a.filter(x => Object.values(x).filter(v => typeof v === 'string').join(' ').toLowerCase().includes(q)) : a;
  const opts = (o, cur) => Object.entries(o).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v}</option>`).join('');

  /* ---------- tema ---------- */
  const themeBtn = $('#themeToggle');
  const setTheme = t => {
    if (t === 'escuro') document.documentElement.dataset.theme = 'escuro'; else delete document.documentElement.dataset.theme;
    themeBtn.innerHTML = ic(t === 'escuro' ? 'sun' : 'moon');
    try { localStorage.setItem('orvyn_tema', t) } catch (e) {}
  };
  let saved = null; try { saved = localStorage.getItem('orvyn_tema') } catch (e) {}
  setTheme(saved || (matchMedia('(prefers-color-scheme:dark)').matches ? 'escuro' : 'claro'));
  themeBtn.onclick = () => setTheme(document.documentElement.dataset.theme === 'escuro' ? 'claro' : 'escuro');

  /* ---------- preferências deste aparelho (nunca guarda a senha) ---------- */
  let prefs = {}; try { prefs = JSON.parse(localStorage.getItem('orvyn_prefs')) || {} } catch (e) {}
  const setPref = o => { Object.assign(prefs, o); try { localStorage.setItem('orvyn_prefs', JSON.stringify(prefs)) } catch (e) {} };
  const aplicaLista = () => document.body.classList.toggle('em-linhas', prefs.lista === 'linhas');
  aplicaLista();

  /* ---------- login ---------- */
  const D = window.PAINEL_DADOS || { ready: false };
  const lockErr = $('#lockError');
  const showErr = (t, ok) => { lockErr.textContent = t; lockErr.classList.toggle('ok', !!ok); lockErr.classList.remove('hidden') };
  const mostraLogin = () => { $('#lockScreen').classList.remove('verificando'); $('#lockEmail').value = $('#lockEmail').value || prefs.email || ''; $('#lockLembrar').checked = prefs.lembrar !== false };
  if (!D.ready) { mostraLogin(); showErr('O banco de dados não foi conectado. Confira o firebase-config.js.'); $('#lockSubmit').disabled = true; return; }
  $('#lockForm').onsubmit = async e => {
    e.preventDefault(); lockErr.classList.add('hidden');
    const btn = $('#lockSubmit'); btn.disabled = true;
    const mail = $('#lockEmail').value.trim(), lembrar = $('#lockLembrar').checked;
    try { await D.signIn(mail, $('#lockPassword').value, lembrar); setPref({ lembrar, email: lembrar ? mail : '' }) } catch (err) { showErr(err.message) }
    btn.disabled = false;
  };
  $('#lockForgot').onclick = async () => {
    const mail = $('#lockEmail').value.trim();
    if (!mail) return showErr('Digite seu e-mail no campo acima primeiro.');
    try { await D.reset(mail); showErr('Enviamos um e-mail com o link para trocar a senha.', true) } catch (err) { showErr(err.message) }
  };
  $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); render() };
  $('#btnLogout').onclick = () => D.signOut();

  /* ---------- estado e menu ---------- */
  let papel = 'socio', disp = { nome: '', tel: '', serv: '' }, pf = 'todos', q = '', openNew = false, view = 'inicio', filter = 'todos', mine = true, mes = hoje().slice(0, 7), eu = null, nome = '', unsubs = [];
  let data = { leads: [], clientes: [], projetos: [], portfolio: [], financeiro: [], agenda: [], feedbacks: [], servicos: [], mensagens: [], vendas: [], pix: [], documentos: [], config: [], clientesDados: [], tickets: [] };
  setInterval(() => { const clock = $('#panelClock'); if (clock) clock.textContent = new Date().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' }); }, 60000);
  const menu = $('#sidebarMenu'), toggle = $('#navToggle');
  const abreMenu = on => { menu.classList.toggle('open', on); toggle.classList.toggle('open', on); toggle.setAttribute('aria-expanded', on) };
  toggle.onclick = () => abreMenu(!menu.classList.contains('open'));
  const go = (v, f) => {
    if (papel === 'vendas' && !VIEWS_VENDAS.includes(v)) v = 'inicio';
    view = v; hc = ''; if (f) filter = f; setPref({ view: v });
    $$('.nav-btn').forEach(b => { const on = b.dataset.view === v; b.classList.toggle('active', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current') });
    const at = $('.nav-btn.active'); if (at && innerWidth > 820) at.scrollIntoView({ block: 'nearest' });
    abreMenu(false);
    render();
  };
  $$('.nav-btn').forEach(b => b.onclick = () => go(b.dataset.view));

  /* ---------- peças ---------- */
  const mineOf = a => mine && eu ? a.filter(x => !x.resp || x.resp === eu || x.resp === 'ambos' || x.por === eu) : a;
  const by = s => data.leads.filter(l => l.status === s);
  const quem = r => PESSOAS[r] || '';
  const head = (t, d, chips) => `<header class="view-header"><div class="view-heading"><div><h1 class="view-title">${t}</h1><p class="view-desc">${d}</p></div><time id="panelClock" class="panel-clock">${new Date().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })}</time></div></header>` +
    (chips ? `<div class="chips"><button class="chip${mine ? ' on' : ''}" data-mine="1">Só meus</button><button class="chip${mine ? '' : ' on'}" data-mine="0">Todos</button></div>` : '');
  const form = (col, campos, rotulo, semResp) => `<details class="novo"><summary>${ic('plus')} ${rotulo || 'Adicionar novo'}</summary><form class="fgrid" data-form="${col}">${campos}${semResp ? '' : `<select class="input" name="resp" aria-label="Responsável">${opts(PESSOAS, eu)}</select>`}<button class="btn btn-primary" type="submit">Adicionar</button></form></details>`;
  const item = (col, x, cls, titulo, meta, stamp, ctl) => `
    <article class="lead st-${cls}" data-col="${col}" data-id="${esc(x.id)}">
      <div class="lead-top"><div><h3>${esc(titulo)}</h3><div class="lead-meta">${meta}</div></div>${stamp}</div>
      <div class="lead-ctl">${ctl}${papel === 'vendas' ? '' : '<button class="btn btn-danger btn-sm" data-act="del">Excluir</button>'}</div>
    </article>`;
  const meta = (...p) => p.filter(Boolean).map(esc).join(' · ');
  const proj = p => item('projetos', p, PCLS[p.status] || 'novo', p.nome, meta(p.clienteNome || p.cliente, p.valor && brl(p.valor), p.mensalidade ? brl(p.mensalidade) + '/mês' : '', p.prazo && 'prazo ' + fmtD(p.prazo), quem(p.resp)),
    `<span class="stamp ${PCLS[p.status] || 'novo'}">${PST[p.status] || ''}</span>${p.prazo && p.status !== 'concluido' && p.prazo < hoje() ? ' <span class="stamp perdido">Atrasado</span>' : ''}`,
    `<select class="input sel" data-act="status" aria-label="Status">${opts(PST, p.status)}</select>${edForm('projetos', p)}${btEd}<button class="btn btn-ghost btn-sm" type="button" data-g="prj-tk">Novo ticket</button><button class="btn btn-ghost btn-sm" type="button" data-g="entrega">PDF de entrega</button>`);
  const portfolioItem = p => item('portfolio', p, p.publicado ? 'agendado' : 'novo', p.nome,
    meta(catLabel(p), quem(p.resp), p.exemplo && 'exemplo'),
    `<span class="stamp ${p.publicado ? 'agendado' : 'novo'}">${p.publicado ? 'Publicado' : 'Rascunho'}</span>`,
    `${p.descricao ? `<p class="portfolio-copy">${esc(p.descricao)}</p>` : ''}${p.entregas ? `<p class="portfolio-copy"><b>O que foi criado:</b> ${esc(p.entregas)}</p>` : ''}${p.link ? `<a class="btn btn-ghost btn-sm" href="${esc(p.link)}" target="_blank" rel="noopener">Abrir projeto</a>` : ''}<button class="btn btn-ghost btn-sm" data-act="edit-portfolio">Editar</button><button class="btn btn-primary btn-sm" data-act="publish">${p.publicado ? 'Tirar do site' : 'Publicar no site'}</button><form class="portfolio-edit hidden" data-portfolio-edit><input class="input" name="nome" value="${esc(p.nome)}" placeholder="Nome do projeto" required><select class="input" name="categoria">${opts(PTYPES,p.categoria)}</select><input class="input${p.categoria === 'outro' ? '' : ' hidden'}" name="categoriaOutro" value="${esc(p.categoriaOutro)}" placeholder="Explique que tipo de projeto é"><textarea class="input textarea" name="descricao" placeholder="Descrição pública" required>${esc(p.descricao)}</textarea><textarea class="input textarea" name="entregas" placeholder="O que foi criado?">${esc(p.entregas)}</textarea><input class="input" name="link" type="url" value="${esc(p.link)}" placeholder="Link público para acessar o projeto"><button class="btn btn-primary btn-sm" type="submit">Salvar edição</button><button class="btn btn-ghost btn-sm" data-act="cancel-edit" type="button">Cancelar</button></form><form class="media-form" data-portfolio-media><input class="input" name="mediaNome" placeholder="Nome da mídia" required><input class="input" name="mediaUrl" type="url" placeholder="Link direto da mídia (https://...)" required><select class="input" name="mediaTipo" aria-label="Tipo de mídia"><option value="imagem">Imagem / logo</option><option value="video">Vídeo direto</option><option value="link">Link / protótipo</option></select><button class="btn btn-ghost btn-sm" type="submit">Adicionar mídia</button></form>${(p.midias||[]).map(x=>`<a class="btn btn-ghost btn-sm" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.nome)}</a>`).join('')}`);
  const fbItem = f => item('feedbacks', f, f.publicado ? 'agendado' : 'novo', f.clienteNome || 'Cliente', meta(FORIGEM[f.origem], f.projetoNome, quem(f.resp), f.exemplo && 'exemplo'),
    `<span class="stamp ${f.publicado ? 'agendado' : 'novo'}">${f.publicado ? 'No site' : 'Interno'}</span>`,
    `<p class="portfolio-copy"><span class="stars">${stars(f.nota)}</span> “${esc(f.texto)}”</p><button class="btn btn-ghost btn-sm" data-act="auth">${f.autorizado ? 'Autorização ✓' : 'Marcar como autorizado'}</button><button class="btn btn-primary btn-sm" data-act="publish">${f.publicado ? 'Tirar do site' : 'Publicar no site'}</button><p class="portfolio-copy"><b>Anexar mídia</b> (link direto de foto, vídeo ou áudio)</p><form class="media-form" data-fb-media><input class="input" name="mediaNome" placeholder="Nome (ex.: print da conversa)" required><input class="input" name="mediaUrl" type="url" placeholder="Link direto (https://...)" required><select class="input" name="mediaTipo" aria-label="Tipo de mídia"><option value="imagem">Foto / print</option><option value="video">Vídeo</option><option value="audio">Áudio</option><option value="link">Outro link</option></select><button class="btn btn-ghost btn-sm" type="submit">Adicionar mídia</button></form>${(f.midias || []).map(x => `<a class="btn btn-ghost btn-sm" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.nome)}</a>`).join('')}`);
  const fin = f => item('financeiro', f, f.tipo, f.descricao, meta(fmtD(f.data), quem(f.resp)),
    `<span class="stamp ${f.tipo === 'entrada' ? 'agendado' : 'perdido'}">${f.tipo === 'entrada' ? '+' : '−'} ${brl(f.valor)}</span>`, edForm('financeiro', f) + btEd);
  const ag = a => { const t = hoje(), c = a.data === t ? 'agendado' : a.data < t ? 'concluido' : 'novo';
    if (a.tipo === 'reuniao') return item('agenda', a, c, a.titulo, meta(fmtD(a.data) + ' às ' + a.hora, 'com ' + quem(a.resp), a.tel, a.assunto), `<span class="stamp agendado">${a.enviado ? 'Link enviado' : 'Agendada'}</span>`,
      `<input class="input meet" type="url" placeholder="Cole o link do Meet" value="${esc(a.meet || '')}" aria-label="Link do Meet"><a class="btn btn-ghost btn-sm" href="https://meet.google.com/new" target="_blank" rel="noopener">Criar Meet</a><button class="btn btn-primary btn-sm" data-act="send-meet">Enviar link no WhatsApp</button>${a.slot ? '<button class="btn btn-ghost btn-sm" data-act="liberar">Desmarcar</button>' : ''}`);
    return item('agenda', a, c, a.titulo, meta(fmtD(a.data) + (a.hora ? ' às ' + a.hora : ''), quem(a.resp)),
      a.data === t ? '<span class="stamp agendado">Hoje</span>' : a.data < t ? '<span class="stamp concluido">Passado</span>' : '', '') };
  const lead = l => item('leads', l, l.status, l.nome, meta(l.tel, l.manual ? 'prospecção em ' + fmtD(l.data) + (l.resp ? ' · ' + quem(l.resp) : '') : 'pediu ' + fmtD(l.data) + ' às ' + l.hora),
    `<span class="stamp ${esc(l.status)}">${STATUS[l.status] || esc(l.status)}</span>`, '').replace('<div class="lead-ctl">', `${l.assunto ? `<p class="lead-sub" style="width:100%">${esc(l.assunto)}</p>` : ''}<div class="lead-ctl">${leadCli(l)}
        <a class="btn btn-ghost btn-sm" data-act="contact" href="${wa(phone(l.tel), l.manual ? aplicaVars((data.mensagens.find(m => m.categoria === 'abordagem') || MSG_PADRAO[0]).texto, { nome: String(l.nome || '').split(' ')[0], serv: l.assunto, atendente: nome }) : `Olá, ${l.nome}! Aqui é da Orvyn. Recebemos o seu pedido de conversa. Pode ser ${fmtD(l.data)} às ${l.hora}?`)}" target="_blank" rel="noopener">Chamar no WhatsApp</a>
        <input class="input meet" type="url" placeholder="Cole o link do Meet" value="${esc(l.meet || '')}" aria-label="Link do Meet">
        <a class="btn btn-ghost btn-sm" href="https://meet.google.com/new" target="_blank" rel="noopener">Criar Meet</a>
        <button class="btn btn-primary btn-sm" data-act="send">Confirmar e enviar link</button>
        <select class="input sel" data-act="status" aria-label="Status">${opts(STATUS, l.status)}</select>`);
  let mf = 'todos';
  const semDel = h => papel === 'vendas' ? h.replace('<button class="btn btn-danger btn-sm" data-act="del">Excluir</button>', '') : h;
  const nrm = t => String(t || '').trim().toLowerCase();
  const servFaltam = () => SERV_PADRAO.filter(p => !data.servicos.some(x => nrm(x.nome) === nrm(p.nome)));
  const servAntigos = () => data.servicos.filter(x => !x.valor && x.resp === 'dalton' && ['sites e landing pages', 'desenvolvimento web'].includes(nrm(x.nome)));
  const servItem = x => semDel(item('servicos', x, 'agendado', x.nome, meta(x.prazo && 'prazo ' + x.prazo, quem(x.resp)),
    `<span class="stamp stamp-val ${x.valor ? 'agendado' : 'novo'}">${x.valor ? esc(x.valor) : 'Valor a definir'}</span>`,
    `${x.descricao ? `<p class="portfolio-copy">${esc(x.descricao)}</p>` : ''}${x.inclui ? `<p class="portfolio-copy"><b>Incluso:</b> ${esc(x.inclui)}</p>` : ''}<button class="btn btn-ghost btn-sm" data-act="copy-serv">Copiar resumo</button>${papel === 'vendas' ? '' : `<button class="btn btn-ghost btn-sm" data-act="edit-serv">Editar</button><form class="portfolio-edit hidden" data-serv-edit><input class="input" name="nome" value="${esc(x.nome)}" placeholder="Nome" required><input class="input" name="valor" value="${esc(x.valor)}" placeholder="Valor (ex.: a partir de R$ 800)"><input class="input" name="prazo" value="${esc(x.prazo)}" placeholder="Prazo médio"><textarea class="input textarea" name="descricao" placeholder="Descrição">${esc(x.descricao)}</textarea><input class="input" name="inclui" value="${esc(x.inclui)}" placeholder="O que está incluso"><button class="btn btn-primary btn-sm" type="submit">Salvar</button><button class="btn btn-ghost btn-sm" data-act="cancel-serv" type="button">Cancelar</button></form>`}`));
  const msgItem = x => item('mensagens', x, 'novo', x.titulo, meta(MCAT[x.categoria] || 'Outra', quem(x.resp)), '',
    `<p class="portfolio-copy msg-prev">${esc(aplicaVars(x.texto, { nome: disp.nome, serv: disp.serv, atendente: nome }))}</p><button class="btn btn-primary btn-sm" data-act="msg-wa">Abrir no WhatsApp</button><button class="btn btn-ghost btn-sm" data-act="msg-copy">Copiar</button><button class="btn btn-ghost btn-sm" data-act="edit-msg">Editar</button><form class="portfolio-edit hidden" data-msg-edit><input class="input" name="titulo" value="${esc(x.titulo)}" required><select class="input" name="categoria">${opts(MCAT, x.categoria)}</select><textarea class="input textarea" name="texto" required>${esc(x.texto)}</textarea><button class="btn btn-primary btn-sm" type="submit">Salvar</button><button class="btn btn-ghost btn-sm" data-act="cancel-msg" type="button">Cancelar</button></form>`);
  /* ---------- importar serviços (texto, TXT ou PDF) ---------- */
  let impTxt = '', impItens = [], impMsg = '';
  const parseServicos = txt => {
    const t = String(txt || '').replace(/\r/g, '').replace(/\t/g, ' ').trim(); if (!t) return [];
    const campo = /^\s*(nome|servi[cç]o|valor|pre[cç]o|investimento|prazo|descri[cç][aã]o|inclui|incluso|entregas)\s*[:\-–]\s*(.*)$/i;
    const PRECO = /((?:a partir de|desde|de)\s+)?R\$\s*\d[\d.,]*(?:\s*(?:\/|por|ao)\s*(?:mês|mes|projeto|hora|post|vídeo|video))?/i;
    let blocos = t.split(/\n\s*\n+/).map(b => b.split('\n').map(l => l.trim()).filter(Boolean)).filter(b => b.length);
    if (blocos.length === 1 && blocos[0].length > 1 && !blocos[0].some(l => campo.test(l))) blocos = blocos[0].map(l => [l]);
    return blocos.map(b => {
      const it = { nome: '', valor: '', prazo: '', descricao: '', inclui: '', on: true }, desc = [];
      b.forEach((l, i) => {
        const m = l.match(campo);
        if (m) {
          const k = m[1].toLowerCase(), v = m[2].trim();
          if (/^(nome|servi)/.test(k)) it.nome = v;
          else if (/valor|pre[cç]o|investimento/.test(k)) it.valor = v;
          else if (k === 'prazo') it.prazo = v;
          else if (/inclui|incluso|entregas/.test(k)) it.inclui = v;
          else desc.push(v);
          return;
        }
        if (i === 0 && !it.nome) {
          let h = l.replace(/^[\s•·*\-–—]+/, '').replace(/^\d+[.)]\s+/, '');
          const pm = h.match(PRECO); if (pm) { it.valor = it.valor || pm[0].trim(); h = h.replace(pm[0], ' '); }
          h = h.replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim();
          const sp = h.match(/^(.{2,80}?)\s*(?:\s[-–—|]\s|:\s)\s*(.+)$/);
          if (sp) { it.nome = sp[1]; const r = sp[2].replace(/^[\s\-–—:|,]+|[\s\-–—:|,]+$/g, ''); if (r) desc.unshift(r); } else it.nome = h;
          it.nome = it.nome.replace(/[\s\-–—:|,]+$/, '').trim();
        } else desc.push(l);
      });
      if (!it.valor) { const pm = b.join(' ').match(PRECO); if (pm) it.valor = pm[0].trim(); }
      it.nome = it.nome.slice(0, 80); it.descricao = desc.join(' ').trim();
      return it;
    }).filter(x => x.nome);
  };
  const loadPdfJs = () => window.pdfjsLib ? Promise.resolve(window.pdfjsLib) : new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; ok(window.pdfjsLib) };
    s.onerror = () => no(new Error('pdfjs')); document.head.appendChild(s);
  });
  const lerPdf = async file => {
    const lib = await loadPdfJs(), pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise; let out = '';
    for (let n = 1; n <= pdf.numPages; n++) {
      const tc = await (await pdf.getPage(n)).getTextContent(); let last = null, line = '';
      for (const it of tc.items) {
        const y = Math.round(it.transform[5]);
        if (last !== null && Math.abs(y - last) > 2) { out += line.trim() + '\n'; if (Math.abs(y - last) > 22) out += '\n'; line = ''; }
        line += it.str; last = y;
      }
      out += line.trim() + '\n\n';
    }
    return out.trim();
  };
  const lerArquivo = async file => {
    if (!file) return;
    impMsg = 'Lendo o arquivo…'; render();
    try {
      impTxt = /\.pdf$/i.test(file.name) || file.type === 'application/pdf' ? await lerPdf(file) : await file.text();
      impItens = parseServicos(impTxt);
      impMsg = !impTxt.trim() ? 'Não consegui ler texto nesse arquivo. Se o PDF for uma imagem escaneada, cole o texto ou cadastre um a um.'
        : impItens.length ? `${impItens.length} serviço(s) encontrado(s). Revise antes de salvar.` : 'Li o arquivo, mas não achei serviços. Ajuste o texto abaixo e clique em Analisar.';
    } catch (err) { impMsg = 'Não foi possível ler o arquivo. Cole o texto na caixa abaixo.'; }
    if (document.activeElement) document.activeElement.blur(); render();
  };
  const impPanel = () => `<details class="novo imp"${impTxt || impItens.length ? ' open' : ''}><summary>${ic('upload')} Importar serviços (texto ou PDF)</summary><div class="imp-body">
    <p class="portfolio-copy">Cole a lista de serviços ou envie um PDF/TXT. Separe cada serviço com uma linha em branco. Você revisa e corrige tudo antes de salvar.</p>
    <input class="input" type="file" id="impFile" accept=".pdf,.txt,application/pdf,text/plain" aria-label="Enviar PDF ou TXT">
    ${impMsg ? `<p class="portfolio-copy imp-msg">${esc(impMsg)}</p>` : ''}
    <textarea class="input textarea" id="impTxt" rows="7" placeholder="Exemplo:\n\nSite institucional - a partir de R$ 1.500\nPrazo: 7 a 10 dias\nPágina completa com design e publicação.\n\nIdentidade visual - R$ 900\nLogotipo, paleta e manual de marca.">${esc(impTxt)}</textarea>
    <div class="lead-ctl"><button class="btn btn-ghost btn-sm" data-act="imp-parse" type="button">Analisar texto</button>${impItens.length ? `<button class="btn btn-primary btn-sm" data-act="imp-save" type="button">Salvar os marcados</button>` : ''}${impTxt || impItens.length ? `<button class="btn btn-ghost btn-sm" data-act="imp-clear" type="button">Limpar</button>` : ''}</div>
    ${impItens.map((x, i) => `<div class="imp-row"><label class="check"><input type="checkbox" data-imp-on="${i}"${x.on ? ' checked' : ''}> Importar</label><input class="input" data-imp="${i}" data-k="nome" value="${esc(x.nome)}" placeholder="Nome"><input class="input" data-imp="${i}" data-k="valor" value="${esc(x.valor)}" placeholder="Valor"><input class="input" data-imp="${i}" data-k="prazo" value="${esc(x.prazo)}" placeholder="Prazo"><textarea class="input textarea" data-imp="${i}" data-k="descricao" placeholder="Descrição">${esc(x.descricao)}</textarea><input class="input" data-imp="${i}" data-k="inclui" value="${esc(x.inclui)}" placeholder="O que está incluso"></div>`).join('')}
  </div></details>`;
  /* ---------- comissões e Pix ---------- */
  const calcCom = ms => {
    const L = data.vendas.filter(v => (v.data || '').startsWith(ms)), ok = L.filter(v => v.status !== 'pendente'),
      abertas = ok.filter(v => v.status === 'confirmada'), pagas = ok.filter(v => v.status === 'paga'),
      soma = a => a.reduce((s, v) => s + (Number(v.valor) || 0), 0), n = ok.length,
      bonusOk = n > COM.bonusMais, bonusPago = ok.some(v => v.bonusPago), bonusDevido = bonusOk && !bonusPago;
    return { L, ok, abertas, pend: L.filter(v => v.status === 'pendente'), n, total: soma(ok), comissao: soma(ok) * COM.pct / 100, bonusOk, bonusDevido,
      aPagar: soma(abertas) * COM.pct / 100 + (bonusDevido ? COM.bonus : 0), pago: soma(pagas) * COM.pct / 100 + (bonusPago ? COM.bonus : 0) };
  };
  const VST = { pendente: ['novo', 'Aguardando confirmação'], confirmada: ['contatado', 'Confirmada'], paga: ['agendado', 'Comissão paga'] };
  const vendaItem = v => item('vendas', v, VST[v.status] ? VST[v.status][0] : 'novo', v.cliente || 'Cliente',
    meta(v.servico, fmtD(v.data), brl(v.valor), 'comissão ' + brl((Number(v.valor) || 0) * COM.pct / 100), v.obs),
    `<span class="stamp ${VST[v.status] ? VST[v.status][0] : 'novo'}">${VST[v.status] ? VST[v.status][1] : ''}</span>`,
    v.status === 'pendente' && papel !== 'vendas' ? '<button class="btn btn-primary btn-sm" data-act="v-confirm">Confirmar venda</button>' : '');
  const pixCard = id => {
    const p = data.pix.find(x => x.id === id) || {}, minha = id === eu;
    return `<article class="lead st-agendado pix-card"><div class="lead-top"><div><h3>${esc(PESSOAS[id])}${minha ? ' (você)' : ''}</h3><div class="lead-meta">${p.chave ? meta(PIXT[p.tipo], p.titular, p.banco) : 'Chave ainda não cadastrada'}</div></div>${p.chave ? '<span class="stamp agendado">Cadastrada</span>' : '<span class="stamp novo">Pendente</span>'}</div>` +
      (p.chave ? `<p class="portfolio-copy pix-key">${esc(p.chave)}</p><div class="lead-ctl"><button class="btn btn-ghost btn-sm" data-act="pix-copy" data-chave="${esc(p.chave)}" type="button">Copiar chave</button></div>` : '') +
      (minha ? `<form class="media-form" data-pix="${esc(id)}"><select class="input" name="tipo" aria-label="Tipo de chave">${opts(PIXT, p.tipo || 'cpf')}</select><input class="input" name="chave" value="${esc(p.chave)}" placeholder="Chave Pix" required><input class="input" name="titular" value="${esc(p.titular)}" placeholder="Nome do titular"><input class="input" name="banco" value="${esc(p.banco)}" placeholder="Banco"><button class="btn btn-primary btn-sm" type="submit">Salvar chave</button></form>` : '') + '</article>';
  };
  const empty = t => `<p class="empty">${t}</p>`;
  const tile = (v, f, label, val, cls) => `<button class="stat-card" data-go="${v}"${f ? ` data-f="${f}"` : ''}><span class="stat-label">${label}</span><span class="stat-value ${cls}">${val}</span></button>`;
  const soma = (arr, tipo) => arr.filter(f => f.tipo === tipo).reduce((s, f) => s + (Number(f.valor) || 0), 0);
  const agFut = () => mineOf(data.agenda).filter(a => a.tipo !== 'livre' && a.data >= hoje()).sort((a, b) => (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')));

  let dia = hoje(), mesAg = hoje().slice(0, 7);
  const porHora = (a, b) => (a.hora || '').localeCompare(b.hora || '');
  const calendario = () => {
    const [y, m] = mesAg.split('-').map(Number), ini = new Date(y, m - 1, 1).getDay(), n = new Date(y, m, 0).getDate(), t = hoje();
    let h = `<div class="cal"><div class="cal-top"><button class="btn btn-ghost btn-sm" data-cal="-1" aria-label="Mês anterior">‹</button><b>${new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b><button class="btn btn-ghost btn-sm" data-cal="1" aria-label="Próximo mês">›</button></div><div class="cal-grid">` +
      ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat(ini);
    for (let d = 1; d <= n; d++) {
      const iso = `${mesAg}-${String(d).padStart(2, '0')}`, l = data.agenda.filter(a => a.data === iso), livres = iso < t ? 0 : l.filter(a => a.tipo === 'livre').length, oc = l.filter(a => a.tipo !== 'livre').length;
      h += `<button class="cal-dia${iso === dia ? ' on' : ''}${iso < t ? ' passou' : ''}" data-dia="${iso}">${d}${livres ? `<i class="livre">${livres} livre${livres > 1 ? 's' : ''}</i>` : ''}${oc ? `<i>${oc} marc.</i>` : ''}</button>`;
    }
    return h + '</div></div>';
  };
  const slotLivre = a => item('agenda', a, 'agendado', a.hora + ' com ' + quem(a.resp), meta(fmtD(a.data)), '<span class="stamp agendado">Livre</span>',
    a.data < hoje() ? '' : `<form class="media-form" data-book><input class="input" name="cliente" list="dlAg" placeholder="Nome do cliente" required><input class="input" name="tel" type="tel" placeholder="WhatsApp com DDD" required><input class="input" name="assunto" placeholder="Assunto (opcional)"><button class="btn btn-primary btn-sm" type="submit">Agendar reunião</button></form>`);
  const doDia = () => {
    const l = data.agenda.filter(a => a.data === dia).sort(porHora);
    return `<h2 class="sec-title">Dia ${fmtD(dia)}</h2><datalist id="dlAg">${[...data.leads, ...data.clientes].map(x => `<option value="${esc(x.nome)}">`).join('')}</datalist>` +
      (l.length ? l.map(a => a.tipo === 'livre' ? slotLivre(a) : ag(a)).join('') : empty('Nenhum horário neste dia.'));
  };
  const abrirHorarios = () => `<details class="novo"><summary>${ic('clock')} Abrir horários para reunião</summary><form class="fgrid" data-slots><input class="input" name="data" type="date" value="${dia < hoje() ? hoje() : dia}" min="${hoje()}" required aria-label="Data"><input class="input" name="horas" placeholder="Horários: 09:00, 10:30, 14:00" required><select class="input" name="resp" aria-label="Com quem">${opts({ guilherme: 'Guilherme', dalton: 'Dalton', ambos: 'Os dois' }, eu)}</select><select class="input" name="semanas" aria-label="Repetir"><option value="1">Só nesse dia</option><option value="4">Repetir por 4 semanas</option><option value="8">Repetir por 8 semanas</option></select><button class="btn btn-primary" type="submit">Abrir horários</button></form></details>`;

  const fbDe = c => data.feedbacks.filter(f => f.clienteId === c.id || String(f.clienteNome || '').trim().toLowerCase() === String(c.nome || '').trim().toLowerCase());
  const cliItem = c => item('clientes', c, c.situacao === 'inativo' ? 'concluido' : 'agendado', c.nome, meta(c.tel, c.descricao, quem(c.resp), c.plano, vMens(c) && brl(vMens(c)) + '/mês', fbDe(c).length && fbDe(c).length + ' feedback(s)'), c.situacao === 'inativo' ? '<span class="stamp concluido">Inativo</span>' : '',
    (papel === 'vendas' ? '' : '<button class="btn btn-primary btn-sm" data-g="cli" type="button">Abrir cadastro</button>' + (hc ? '' : '<button class="btn btn-ghost btn-sm" data-g="hist" type="button">Histórico</button>') + '<button class="btn btn-ghost btn-sm" data-act="cli-doc" type="button">Criar documento</button><button class="btn btn-ghost btn-sm" data-g="cli-tk" type="button">Novo ticket</button>' + (validUrl(c.pasta, true) ? `<a class="btn btn-ghost btn-sm" href="${esc(validUrl(c.pasta))}" target="_blank" rel="noopener">Pasta</a>` : '')) +
    (c.tel ? `<a class="btn btn-ghost btn-sm" href="${wa(phone(c.tel), `Olá, ${c.nome}! Aqui é da Orvyn. A sua opinião é muito importante para a gente: como foi trabalhar com a Orvyn? Responda por aqui mesmo, em poucas palavras, e se puder dê uma nota de 1 a 5. Obrigado!`)}" target="_blank" rel="noopener">Pedir feedback</a>` : ''));
  const temEx = () => data.portfolio.some(x => x.exemplo) || data.feedbacks.some(x => x.exemplo);
  const exBanner = () => `<div class="portfolio-import"><span>Quer ver como fica no site? Os exemplos entram já publicados, marcados como “exemplo”, e você remove com um clique.</span><button class="btn btn-ghost btn-sm" data-act="${temEx() ? 'unseed' : 'seed'}">${temEx() ? 'Remover exemplos' : 'Criar exemplos'}</button></div>`;
  const pfChips = () => '<div class="chips">' + ['todos', ...Object.keys(PTYPES)].map(k => `<button class="chip${k === pf ? ' on' : ''}" data-pf="${k}">${k === 'todos' ? 'Todos' : PTYPES[k]} (${k === 'todos' ? data.portfolio.length : data.portfolio.filter(p => p.categoria === k).length})</button>`).join('') + '</div>';
  /* ---------- documentos e configurações (modelos e PDF em painel-docs.js) ---------- */
  const DOC = window.ORVYN_DOCS, semAcesso = {};
  let exAberto = false, dv = null, df = 'todos'; /* dv = documento aberto no formulário; df = filtro da lista */
  const cfgDe = id => data.config.find(x => x.id === id) || {};
  const DST = { emitido: ['novo', 'Emitido'], enviado: ['contatado', 'Enviado'], assinado: ['agendado', 'Assinado'], aberta: ['novo', 'Em aberto'], paga: ['agendado', 'Paga'], cancelado: ['concluido', 'Cancelado'], aprovada: ['agendado', 'Aprovada'], recusada: ['concluido', 'Recusada'] };
  const ASSINA = { ambos: 'Os dois sócios', dalton: 'Dalton', guilherme: 'Guilherme' };
  const emAberto = () => data.documentos.filter(d => d.tipo === 'cobranca' && d.status === 'aberta').reduce((s, d) => s + (Number(d.valor) || 0), 0);
  const campo = (n, rot, tipo, v, op) => `<label class="campo${tipo === 'area' ? ' largo' : ''}">${rot.replace(' *', '')}${tipo === 'area' ? `<textarea class="input textarea" name="${n}"${/\*$/.test(rot) ? ' required' : ''}>${esc(v)}</textarea>`
    : tipo === 'opcao' ? `<select class="input" name="${n}">${opts(op, v)}</select>`
    : `<input class="input" name="${n}" value="${esc(v)}" type="${{ valor: 'number', numero: 'number', data: 'date', email: 'email', tel: 'tel', url: 'url' }[tipo] || 'text'}"${tipo === 'lista' ? ` list="${op}"` : ''}${tipo === 'valor' ? ' step="0.01" min="0"' : tipo === 'numero' ? ' min="0" step="any"' : ''}${/\*$/.test(rot) ? ' required' : ''}>`}</label>`;
  const doCliente = c => ({ clienteId: c.id, cliNome: c.nome || '', cliDoc: c.documento || '', cliRep: c.representante || '', cliTel: c.tel || '', cliEmail: c.email || '', cliEnd: [c.endereco, c.cidade].filter(Boolean).join(', '), usaSistema: c.usaSistema || '' });
  const novoDoc = (tipo, base = {}) => {
    const ag = cfgDe('agencia'), d = { tipo, data: hoje(), assina: 'ambos' };
    DOC.TIPOS[tipo].campos.forEach(([n, , , p]) => { d[n] = p === '@hoje' ? hoje() : p === '@mais15' ? diaMais(15) : p === '@eu' ? eu : p[0] === '@' ? (ag[p.slice(1)] || DOC.PADROES[p.slice(1)]) : p });
    if (tipo === 'contrato') d.modelo = 2;
    if (tipo === 'proposta') d.itens = [];
    return { ...d, ...base };
  };
  const proxNumero = tipo => {
    const pre = `${DOC.TIPOS[tipo].sigla}-${hoje().slice(0, 4)}-`;
    return pre + String(Math.max(0, ...data.documentos.filter(d => (d.numero || '').startsWith(pre)).map(d => Number(d.numero.slice(pre.length)) || 0)) + 1).padStart(3, '0');
  };
  /* cópia dos dados de quem emite, para o PDF sair igual no futuro */
  const contexto = d => {
    const limpa = o => { const { id, criado, ...r } = o; return r }, px = data.pix.find(x => x.id === d.pixDe) || {}, dono = cfgDe(d.pixDe);
    return { agencia: limpa(cfgDe('agencia')), socios: (d.assina === 'ambos' ? ['dalton', 'guilherme'] : [d.assina]).map(id => ({ ...limpa(cfgDe(id)), nome: cfgDe(id).nome || PESSOAS[id] })),
      ...(d.tipo === 'cobranca' ? { pix: { tipo: px.tipo || '', chave: px.chave || '', titular: px.titular || dono.nome || PESSOAS[d.pixDe] || '', banco: px.banco || '', cidade: String(dono.cidade || '').split(/[\/,\-]/)[0].trim() } } : {}) };
  };
  const faltaDoc = d => {
    const f = [];
    if (d.tipo === 'cobranca') {
      const px = data.pix.find(x => x.id === d.pixDe) || {}, fp = DOC.forma(d);
      if (fp === 'Pix' && !px.chave) f.push(`a chave Pix de ${PESSOAS[d.pixDe]} (tela Pix)`);
      else if (fp === 'Pix' && !DOC.chaveOk(px.tipo, px.chave)) f.push(`corrigir a chave Pix de ${PESSOAS[d.pixDe]}, que não combina com o tipo escolhido (tela Pix)`);
      if (fp === 'Cartão' && !Number(d.taxa)) f.push('a taxa da maquininha');
      if (fp === 'Boleto' && !d.linkPag) f.push('o link ou a linha digitável do boleto');
    }
    else if (d.tipo !== 'proposta') (d.assina === 'ambos' ? ['dalton', 'guilherme'] : [d.assina]).forEach(id => { if (!cfgDe(id).cpf || !cfgDe(id).nome) f.push(`nome completo e CPF de ${PESSOAS[id]} (Configurações)`) });
    if (['contrato', 'cancelamento'].includes(d.tipo) && (!d.cliDoc || !d.cliEnd)) f.push('CPF/CNPJ e endereço do cliente');
    return f;
  };
  const textoFalta = l => `Falta preencher: ${l.join('; ')}. O documento sai sem essa informação.`;
  const SO_EM = { pixDe: ['Pix'], taxa: ['Cartão'], linkPag: ['Cartão', 'Boleto'] }; /* campos da cobrança que só aparecem em certas formas de pagamento */
  const formDoc = () => {
    const T = DOC.TIPOS[dv.tipo], falta = faltaDoc(dv);
    return `<form class="painel-form" data-doc-form><h2>${dv.id ? 'Editar ' + esc(dv.numero) : esc(T.nome)}</h2><p>${T.desc}. O PDF é baixado ao salvar.</p>
      <div class="aviso${falta.length ? '' : ' hidden'}">${esc(textoFalta(falta))}</div>
      <div class="campos"><h3>Cliente</h3>${campo('clienteId', 'Buscar no cadastro', 'opcao', dv.clienteId, { '': 'Digitar os dados', ...Object.fromEntries(data.clientes.map(c => [esc(c.id), esc(c.nome)])) })}
      ${campo('cliNome', 'Nome ou empresa *', '', dv.cliNome)}${campo('cliDoc', 'CPF ou CNPJ', '', dv.cliDoc)}${campo('cliRep', 'Quem assina pela empresa', '', dv.cliRep)}${campo('cliTel', 'WhatsApp', 'tel', dv.cliTel)}${campo('cliEmail', 'E-mail', 'email', dv.cliEmail)}${campo('cliEnd', 'Endereço completo', '', dv.cliEnd)}
      <h3>Documento</h3>${data.projetos.length ? campo('projetoId', 'Puxar de um projeto', 'opcao', dv.projetoId, { '': 'Nenhum', ...Object.fromEntries(data.projetos.map(p => [esc(p.id), esc(p.nome)])) }) : ''}
      ${dv.tipo === 'proposta' ? itensForm() : ''}${T.campos.filter(([n]) => dv.tipo !== 'cobranca' || !SO_EM[n] || SO_EM[n].includes(DOC.forma(dv))).map(([n, r, t, , op]) => campo(n, r, t, dv[n], op)).join('')}
      ${campo('assina', { recibo: 'Quem recebeu', cobranca: 'Serviço de quem', proposta: 'Proposta de quem' }[dv.tipo] || 'Quem assina pela Orvyn', 'opcao', dv.assina, ASSINA)}${campo('data', 'Data do documento *', 'data', dv.data)}</div>
      <div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar e baixar PDF</button><button class="btn btn-ghost" type="button" data-doc="fechar">Cancelar</button></div></form>`;
  };
  const docItem = d => {
    const venc = d.tipo === 'cobranca' && d.status === 'aberta' && d.vencimento && d.vencimento < hoje(), passou = d.tipo === 'proposta' && ['emitido', 'enviado'].includes(d.status) && d.validade && d.validade < hoje(), prop = d.tipo === 'proposta', [cls, rot] = venc ? ['perdido', 'Vencida'] : passou ? ['perdido', 'Prazo encerrado'] : DST[d.status] || DST.emitido, T = DOC.TIPOS[d.tipo];
    if (!T) return '';
    const fechado = d.status === 'assinado' || d.status === 'aprovada' || d.status === 'paga' || d.tipo === 'recibo';
    return item('documentos', d, cls, d.cliNome || T.nome, meta(T.nome, d.numero, Number(d.valor) && brl(d.tipo === 'cobranca' ? DOC.totalDe(d) : d.valor), prop && Number(d.mensalidade) && brl(d.mensalidade) + '/mês', prop && 'válida até ' + fmtD(d.validade), ['cobranca', 'recibo'].includes(d.tipo) && DOC.forma(d), d.tipo === 'cobranca' ? 'vence ' + fmtD(d.vencimento) : fmtD(d.data)), d.tipo === 'recibo' ? '' : `<span class="stamp ${cls}">${rot}</span>`,
      `<p class="portfolio-copy">${esc(d.servico)}</p><button class="btn btn-primary btn-sm" data-doc="baixar">Baixar PDF</button><button class="btn btn-ghost btn-sm" data-doc="enviar">Enviar ao cliente</button>` +
      (d.tipo === 'cobranca' && d.status === 'aberta' ? '<button class="btn btn-ghost btn-sm" data-doc="pagar">Recebi o pagamento</button><button class="btn btn-ghost btn-sm" data-g="lembrar" type="button">Lembrar no WhatsApp</button>' : '') +
      (fechado ? '' : '<button class="btn btn-ghost btn-sm" data-doc="editar">Editar</button>') +
      (prop && d.status !== 'recusada' && !data.documentos.some(x => x.propostaId === d.id) ? '<button class="btn btn-ghost btn-sm" data-g="aprova" type="button">Cliente aprovou: criar contrato</button>' : '') + (ASSINAVEIS.includes(d.tipo) && d.status !== 'cancelado' ? assinado(d) : '') +
      (['cobranca', 'recibo'].includes(d.tipo) ? '' : `<select class="input sel" data-act="status" aria-label="Situação">${opts(prop ? { emitido: 'Emitida', enviado: 'Enviada', aprovada: 'Aprovada', recusada: 'Recusada' } : { emitido: 'Emitido', enviado: 'Enviado', assinado: 'Assinado', cancelado: 'Cancelado' }, d.status)}</select>`));
  };
  const avisoRegras = c => semAcesso[c] ? '<div class="aviso">O banco de dados ainda não liberou esta área. Publique as novas regras do Firestore para salvar aqui. O PDF pode ser baixado mesmo assim.</div>' : '';
  const telaDocs = () => {
    const l = vis(data.documentos).filter(d => df === 'todos' || (df === 'falta' ? faltaAssinar(d) : d.tipo === df)), nf = data.documentos.filter(faltaAssinar).length;
    return head('Documentos', 'Contratos, termos, cobranças e recibos em PDF, já com os dados da Orvyn e do cliente.') + avisoRegras('documentos') +
      `<div class="doc-tipos">${Object.entries(DOC.TIPOS).map(([k, t]) => `<button class="doc-tipo${dv && !dv.id && dv.tipo === k ? ' on' : ''}" type="button" data-doc-tipo="${k}">${ic(t.ico)}<b>${t.nome}</b><small>${t.desc}</small></button>`).join('')}</div>` + (dv ? formDoc() : '') +
      `<details class="novo"${exAberto ? ' open' : ''} data-exemplos><summary>Ver exemplos preenchidos</summary><div class="imp-body"><p class="portfolio-copy">Um PDF completo de cada documento, com dados fictícios. Abre em outra aba e nada é salvo.</p><div class="lead-ctl">${Object.entries(DOC.TIPOS).map(([k, t]) => `<button class="btn btn-ghost btn-sm" type="button" data-exemplo="${k}">${t.nome}</button>`).join('')}</div></div></details>` +
      `<h2 class="sec-title">Emitidos</h2><div class="chips">${['todos', ...Object.keys(DOC.TIPOS)].map(k => { const n = data.documentos.filter(d => k === 'todos' || d.tipo === k).length; return k === 'todos' || n ? `<button class="chip${k === df ? ' on' : ''}" data-df="${k}">${k === 'todos' ? 'Todos' : DOC.TIPOS[k].nome} (${n})</button>` : '' }).join('')}${nf || df === 'falta' ? `<button class="chip${df === 'falta' ? ' on' : ''}" data-df="falta">Falta assinar (${nf})</button>` : ''}</div>` +
      (l.length ? l.map(docItem).join('') : empty('Nenhum documento aqui ainda. Escolha um modelo acima para criar o primeiro.'));
  };
  const cfgForm = (id, tit, desc, campos) => { const x = cfgDe(id); return `<form class="painel-form" data-cfg="${id}"><h2>${tit}</h2><p>${desc}</p><div class="campos">${campos.map(([n, r, t, p]) => campo(n, r, t, x[n] ?? p ?? '')).join('')}</div><div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar</button></div></form>` };
  const SOCIO = [['nome', 'Nome completo *'], ['cpf', 'CPF *'], ['endereco', 'Endereço (rua, número e bairro)'], ['cidade', 'Cidade/UF'], ['email', 'E-mail', 'email'], ['tel', 'WhatsApp', 'tel']];
  const telaConfig = () => head('Configurações', papel === 'vendas' ? 'Como o painel aparece neste aparelho.' : 'O que você salva aqui entra sozinho nos contratos, cobranças e recibos.') +
    `<section class="painel-form"><h2>Este aparelho</h2><p>Vale só neste navegador e é salvo na hora.</p><div class="campos">
      ${campo('p_tema', 'Tema', 'opcao', document.documentElement.dataset.theme === 'escuro' ? 'escuro' : 'claro', { claro: 'Claro', escuro: 'Escuro' })}
      ${campo('p_inicio', 'Ao abrir o painel, mostrar', 'opcao', prefs.inicio || 'ultima', { ultima: 'A última tela usada', inicio: 'O início' })}
      ${campo('p_lista', 'Listas', 'opcao', prefs.lista || 'cartoes', { cartoes: 'Em cartões', linhas: 'Uma por linha' })}</div></section>` +
    (papel === 'vendas' ? '' : `<section class="painel-form"><h2>Cópia de segurança</h2><p>Baixa um arquivo com tudo o que está no painel. Ele tem CPF, endereço e contratos dos clientes: guarde em um lugar só de vocês e não envie por mensagem.</p><div id="bkpArea">${bkpHtml()}</div></section>` + avisoRegras('config') +
      cfgForm(eu, 'Meus dados', 'Aparecem nos documentos que você assina.', SOCIO) +
      cfgForm(eu === 'dalton' ? 'guilherme' : 'dalton', `Dados de ${PESSOAS[eu === 'dalton' ? 'guilherme' : 'dalton']}`, 'Necessários para os contratos assinados pelos dois.', SOCIO) +
      cfgForm('agencia', 'Orvyn', 'Deixe o CNPJ em branco se ainda não houver: os contratos saem em nome dos dois sócios.', [['razao', 'Nome ou razão social', '', 'Orvyn'], ['documento', 'CNPJ'], ['endereco', 'Endereço'], ['cidade', 'Cidade/UF que aparece na assinatura'], ['email', 'E-mail', 'email', 'agencia.orvyn@gmail.com'], ['tel', 'WhatsApp', 'tel'], ['foro', 'Foro dos contratos (cidade/UF)'],
        ['entrada', 'Entrada padrão (%)', 'numero', DOC.PADROES.entrada], ['revisoes', 'Rodadas de ajustes', 'numero', DOC.PADROES.revisoes], ['garantia', 'Garantia (dias)', 'numero', DOC.PADROES.garantia], ['taxa', 'Taxa da maquininha (%)', 'numero', ''], ['multa', 'Multa por atraso (%)', 'numero', DOC.PADROES.multa], ['juros', 'Juros ao mês (%)', 'numero', DOC.PADROES.juros], ['aviso', 'Aviso para cancelar mensalidade (dias)', 'numero', DOC.PADROES.aviso]]));

  /* ---------- clientes completos, mensalidades, tickets e calculadora ---------- */
  /* Só estes campos ficam em /clientes, que a equipe de vendas lê. O resto vai para /clientesDados, só dos sócios. */
  const CLI_ABERTO = ['nome', 'tel', 'descricao', 'resp'];
  const CLI_PRIV = ['documento', 'representante', 'email', 'endereco', 'cidade', 'nascimento', 'tipo', 'clienteDesde', 'situacao', 'carteira', 'pasta', 'emergNome', 'emergTel', 'indicadoPor', 'obs', 'usaSistema', 'plano', 'valorPlano', 'diaVenc', 'formaPag', 'cobranca', 'pixDe', 'auto', 'dominio', 'domVenc', 'hospVenc', 'fimContrato'];
  const SN = { sim: 'Sim', nao: 'Não' }, UM = { dalton: 'Dalton', guilherme: 'Guilherme' };
  let hc = '', avisoContas = '', contasFeito = false, bkp = null, bkpMsg = '', brutoCli = [], fv = null, fvIni = '', autoFeito = false, avisoMens = '', mesMens = hoje().slice(0, 7), tkCli = '';
  const chegou = new Set();
  const juntaClientes = () => { const m = new Map(data.clientesDados.map(d => [d.id, d])); data.clientes = brutoCli.map(c => ({ ...c, ...(m.get(c.id) || {}), id: c.id })) };
  const recebe = (c, list) => {
    if (c === 'clientes') brutoCli = list; else data[c] = list;
    if (c === 'clientes' || c === 'clientesDados') juntaClientes();
    chegou.add(c);
    if (papel === 'socio' && !contasFeito && c === 'config') { contasFeito = true; autoContas() }
    if (papel === 'socio' && !autoFeito && ['clientes', 'clientesDados', 'documentos', 'config', 'pix'].every(x => chegou.has(x))) { autoFeito = true; autoMens() }
  };
  const expostos = () => brutoCli.filter(c => CLI_PRIV.some(k => c[k]));
  const salvaCliente = (id, o) => {
    const novo = !id, cid = id || D.novoId('clientes'), velho = brutoCli.find(c => c.id === cid) || {}, tem = CLI_PRIV.filter(k => k in velho), ops = [];
    const aberto = Object.fromEntries(CLI_ABERTO.filter(k => k in o).map(k => [k, o[k]])), dados = data.clientesDados.find(c => c.id === cid) || {};
    const priv = { ...Object.fromEntries(tem.filter(k => !dados[k]).map(k => [k, velho[k]])), ...Object.fromEntries(Object.entries(o).filter(([k]) => CLI_PRIV.includes(k) || k === 'ultMens')) };
    if (novo) ops.push(['novo', 'clientes', cid, aberto]); else if (Object.keys(aberto).length) ops.push(['update', 'clientes', cid, aberto]);
    if (Object.keys(priv).length) ops.push(['set', 'clientesDados', cid, priv]);
    if (tem.length) ops.push(['limpa', 'clientes', cid, tem]);
    return ops.length ? D.lote(ops).then(() => cid) : Promise.resolve(cid);
  };
  const apagaCliente = id => D.lote([['remove', 'clientes', id], ...(semAcesso.clientesDados ? [] : [['remove', 'clientesDados', id]])]);
  const doPorNome = (id, n) => data.clientes.find(c => c.id === id) || (n ? data.clientes.find(c => nrm(c.nome) === nrm(n)) : undefined);

  const abreFv = x => { fv = x; fvIni = JSON.stringify(x) };
  const sujo = () => fv && JSON.stringify(fv) !== fvIni;
  const novoCliente = (base = {}) => ({ k: 'cliente', tipo: 'pf', clienteDesde: hoje(), situacao: 'ativo', carteira: 'orvyn', resp: eu, usaSistema: 'nao', diaVenc: '10', formaPag: 'Pix', cobranca: 'ambos', pixDe: eu, auto: 'nao', ...base });
  const formCliente = () => {
    const f = fv, c = (n, r, t, op) => campo(n, r, t, f[n], op);
    return `<form class="painel-form" data-fv><h2>${f.id ? 'Editar cliente' : 'Novo cliente'}</h2><p>Só o nome é obrigatório. A equipe de vendas vê apenas nome, WhatsApp, responsável e o que estamos desenvolvendo.</p><div class="campos">
      <h3>Dados</h3>${c('nome', 'Nome ou empresa *')}${c('tipo', 'Tipo', 'opcao', { pf: 'Pessoa física', pj: 'Empresa' })}${c('documento', f.tipo === 'pj' ? 'CNPJ' : 'CPF')}${f.tipo === 'pj' ? c('representante', 'Quem assina pela empresa') : c('nascimento', 'Data de nascimento', 'data')}
      ${c('tel', 'WhatsApp com DDD', 'tel')}${c('email', 'E-mail', 'email')}${c('endereco', 'Endereço (rua, número e bairro)')}${c('cidade', 'Cidade/UF')}
      <h3>Contato de emergência</h3>${c('emergNome', 'Nome')}${c('emergTel', 'Telefone', 'tel')}
      <h3>Relacionamento</h3>${c('carteira', 'Carteira', 'opcao', { orvyn: 'Orvyn', dalton: 'Dalton', guilherme: 'Guilherme' })}${c('resp', 'Responsável', 'opcao', PESSOAS)}${c('clienteDesde', 'Cliente desde', 'data')}${c('situacao', 'Situação', 'opcao', { ativo: 'Ativo', inativo: 'Inativo' })}
      ${c('indicadoPor', 'Indicado por', 'lista', 'dlInd')}${c('descricao', 'O que estamos desenvolvendo')}${c('pasta', 'Pasta de documentos (link)', 'url')}
      <h3>Plano e cobrança</h3>${c('plano', 'Plano contratado', 'lista', 'dlPlano')}${c('valorPlano', 'Mensalidade (R$)', 'valor')}${c('diaVenc', 'Dia do vencimento', 'numero')}${c('formaPag', 'Forma de pagamento', 'opcao', { Pix: 'Pix', Dinheiro: 'Dinheiro', Cartão: 'Cartão', Boleto: 'Boleto' })}
      ${c('cobranca', 'De quem é a receita', 'opcao', { ambos: 'Dividida entre os dois', ...UM })}${c('pixDe', 'Pix de quem recebe', 'opcao', UM)}${c('auto', 'Criar a cobrança todo mês', 'opcao', SN)}${c('usaSistema', 'Usa sistema (pode ser bloqueado)', 'opcao', SN)}
      <h3>Vencimentos (o Início avisa 30 dias antes)</h3>${c('dominio', 'Domínio (ex.: cliente.com.br)')}${c('domVenc', 'Domínio vence em', 'data')}${c('hospVenc', 'Hospedagem vence em', 'data')}${c('fimContrato', 'Contrato termina em', 'data')}
      ${c('obs', 'Observações', 'area')}</div>
      <datalist id="dlInd">${data.clientes.filter(x => x.id !== f.id).map(x => `<option value="${esc(x.nome)}">`).join('')}</datalist><datalist id="dlPlano">${data.servicos.map(x => `<option value="${esc(x.nome)}">`).join('')}</datalist>
      <div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar cliente</button><button class="btn btn-ghost" type="button" data-g="fecha">Cancelar</button></div></form>`;
  };
  const avisoCli = () => semAcesso.clientesDados ? '<div class="aviso">O banco ainda não liberou o cadastro completo. Publique as novas regras do Firestore antes de salvar clientes.</div>'
    : expostos().length ? `<div class="portfolio-import"><span>${expostos().length} cliente(s) têm CPF, endereço ou outros dados no cadastro que a equipe de vendas consegue ler.</span><button class="btn btn-primary btn-sm" type="button" data-g="protege">Mover para a área dos sócios</button></div>` : '';

  /* edição rápida de projeto e lançamento, dentro do próprio cartão */
  const edForm = (col, x) => `<form class="portfolio-edit hidden" data-ed="${col}">${(col === 'projetos'
    ? [['nome', 'Nome *'], ['clienteId', 'Cliente', 'opcao', { '': 'Sem cliente', ...Object.fromEntries(data.clientes.map(c => [esc(c.id), esc(c.nome)])) }], ['descricao', 'Descrição'], ['valor', 'Valor total (R$)', 'valor'], ['mensalidade', 'Mensalidade (R$)', 'valor'], ['prazo', 'Prazo', 'data']]
    : col === 'config' ? [['nome', 'Conta *'], ['valor', 'Valor por mês (R$) *', 'valor'], ['dia', 'Dia do vencimento', 'numero'], ['ativa', 'Lançar todo mês', 'opcao', SN]]
    : [['tipo', 'Tipo', 'opcao', { entrada: 'Entrada', saida: 'Saída' }], ['descricao', 'Descrição *'], ['valor', 'Valor (R$) *', 'valor'], ['data', 'Data *', 'data']]).map(([n, r, t, op]) => campo(n, r, t, n === 'clienteId' ? (doPorNome(x.clienteId, x.clienteNome) || {}).id || '' : x[n], op)).join('')}${campo('resp', 'Responsável', 'opcao', x.resp, PESSOAS)}<button class="btn btn-primary btn-sm" type="submit">Salvar</button><button class="btn btn-ghost btn-sm" type="button" data-g="ed">Cancelar</button></form>`;
  const btEd = '<button class="btn btn-ghost btn-sm" type="button" data-g="ed">Editar</button>';

  /* ---------- mensalidades ---------- */
  const vMens = c => Number(c.valorPlano) || 0;
  const comPlano = () => data.clientes.filter(c => c.situacao !== 'inativo' && vMens(c) > 0);
  const nomeMes = m => new Date(m + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const somaMes = (m, n) => { const [y, k] = m.split('-').map(Number), d = new Date(y, k - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` };
  const docMens = (c, m) => data.documentos.find(d => d.id === `men-${c.id}-${m}`);
  const vencDe = (c, m) => { const [y, k] = m.split('-').map(Number); return `${m}-${String(Math.min(Math.max(1, Math.floor(Number(c.diaVenc)) || 10), new Date(y, k, 0).getDate())).padStart(2, '0')}` };
  const jaCliente = (c, m) => !c.clienteDesde || c.clienteDesde.slice(0, 7) <= m;
  const cobrancaMes = (c, m) => {
    const d = novoDoc('cobranca', { ...doCliente(c), servico: `Mensalidade de ${nomeMes(m)}${c.plano ? ': ' + c.plano : ''}`, valor: vMens(c), vencimento: vencDe(c, m), pagamento: c.formaPag || 'Pix', pixDe: c.pixDe || (c.cobranca in UM ? c.cobranca : eu), assina: c.cobranca || 'ambos', mensal: m });
    d.numero = `COB-${m.slice(2).replace('-', '')}-${c.id.slice(-5).toUpperCase()}`; d.titulo = `${d.numero} ${d.cliNome}`; d.status = 'aberta'; d.hora = new Date().toTimeString().slice(0, 5); d.ctx = contexto(d);
    return d;
  };
  /* sem a chave Pix a cobrança sairia sem como pagar; as outras faltas (taxa, link do boleto) podem ser completadas depois */
  const semPix = c => (c.formaPag || 'Pix') === 'Pix' ? faltaDoc(cobrancaMes(c, mesMens))[0] : '';
  const criaMens = (c, m, auto) => D.criarMensal(`men-${c.id}-${m}`, cobrancaMes(c, m), c.id, m, auto);
  const autoMens = async () => {
    const atual = hoje().slice(0, 7); let n = 0, erro = 0;
    for (const c of comPlano().filter(x => x.auto === 'sim' && x.ultMens && !semPix(x))) {
      for (let m = somaMes(c.ultMens, 1), i = 0; m <= atual && i < 12; m = somaMes(m, 1), i++) { if (!jaCliente(c, m)) continue; try { if (await criaMens(c, m, true)) n++ } catch (e) { console.error(e); erro++; break } }
    }
    if (n || erro) { avisoMens = [n && `${n} cobrança(s) de mensalidade criada(s) automaticamente. Falta enviar aos clientes.`, erro && 'Algumas mensalidades não puderam ser criadas. Tente pela tela Mensalidades.'].filter(Boolean).join(' '); if (!typing()) render() }
  };
  const projSoltos = () => data.projetos.filter(p => p.status !== 'concluido' && Number(p.mensalidade) > 0 && !vMens(doPorNome(p.clienteId, p.clienteNome) || {}));
  const totalMensal = () => mineOf(comPlano()).reduce((s, c) => s + vMens(c), 0) + mineOf(projSoltos()).filter(p => p.status === 'andamento').reduce((s, p) => s + Number(p.mensalidade), 0);
  const pendMens = () => comPlano().filter(c => jaCliente(c, mesMens) && !docMens(c, mesMens));
  const telaMens = () => {
    const pend = pendMens(), feitas = data.documentos.filter(d => d.mensal === mesMens && d.tipo === 'cobranca'), s = f => feitas.filter(f).reduce((t, d) => t + (Number(d.valor) || 0), 0), prontos = pend.filter(c => !semPix(c)), soltos = projSoltos();
    const card = (t, v, cl) => `<div class="stat-card"><span class="stat-label">${t}</span><span class="stat-value sm ${cl}">${v}</span></div>`;
    return head('Mensalidades', 'Uma cobrança por cliente em cada mês, sem repetir. Quem está no automático é lançado quando um dos sócios abre o painel.') + avisoRegras('documentos') + avisoCli() + (avisoMens ? `<div class="aviso">${esc(avisoMens)}</div>` : '') +
      `<div class="fgrid"><input class="input" type="month" id="mesMens" value="${esc(mesMens)}" aria-label="Mês"></div><div class="cards-grid finance-cards">${card('Previsto', brl(s(() => true) + pend.reduce((t, c) => t + vMens(c), 0)), '')}${card('Recebido', brl(s(d => d.status === 'paga')), 'agendado')}${card('Em aberto', brl(s(d => d.status === 'aberta')), 'contatado')}${card('Ainda não gerado', brl(pend.reduce((t, c) => t + vMens(c), 0)), 'novo')}</div>` +
      (pend.length ? `<div class="sec-linha"><h2 class="sec-title">Falta gerar (${pend.length})</h2>${prontos.length ? `<button class="btn btn-primary btn-sm" type="button" data-g="gera-todas">Gerar ${prontos.length} cobrança${prontos.length > 1 ? 's' : ''}</button>` : ''}</div>` +
        pend.map(c => `<article class="lead st-novo" data-cli="${esc(c.id)}"><div class="lead-top"><div><h3>${esc(c.nome)}</h3><div class="lead-meta">${meta(c.plano, brl(vMens(c)), 'vence ' + fmtD(vencDe(c, mesMens)), c.formaPag || 'Pix', c.auto === 'sim' && 'automático')}</div></div></div>${semPix(c) ? `<p class="portfolio-copy">Falta: ${esc(semPix(c))}</p>` : ''}<div class="lead-ctl"><button class="btn btn-primary btn-sm" type="button" data-g="gera"${semPix(c) ? ' disabled' : ''}>Gerar cobrança</button><button class="btn btn-ghost btn-sm" type="button" data-g="cli">Editar plano</button></div></article>`).join('') : '') +
      `<h2 class="sec-title">Geradas em ${esc(nomeMes(mesMens))}</h2>` + (feitas.length ? feitas.map(docItem).join('') : empty(comPlano().length ? 'Nenhuma mensalidade gerada neste mês.' : 'Nenhum cliente com plano. Abra Clientes e preencha o valor da mensalidade.')) +
      (soltos.length ? '<h2 class="sec-title">Projetos com mensalidade fora do cadastro do cliente</h2>' + soltos.map(p => { const c = doPorNome(p.clienteId, p.clienteNome); return `<article class="lead st-novo" data-prj="${esc(p.id)}"><div class="lead-top"><div><h3>${esc(p.nome)}</h3><div class="lead-meta">${meta(p.clienteNome || 'sem cliente', brl(p.mensalidade) + '/mês')}</div></div></div><div class="lead-ctl">${c ? '<button class="btn btn-ghost btn-sm" type="button" data-g="passa">Passar para o cadastro do cliente</button>' : '<span class="portfolio-copy">Edite o projeto e escolha o cliente.</span>'}</div></article>` }).join('') : '');
  };
  /* quem está devendo e quem vence nos próximos 5 dias */
  const aCobrar = () => data.documentos.filter(d => d.tipo === 'cobranca' && d.status === 'aberta' && d.vencimento && d.vencimento <= diaMais(5)).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  const msgLembrete = d => {
    const h = hoje(), quando = d.vencimento < h ? `venceu em ${fmtD(d.vencimento)}` : d.vencimento === h ? 'vence hoje' : `vence em ${fmtD(d.vencimento)}`, px = (d.ctx || {}).pix || {};
    return `Olá, ${d.cliNome}! Aqui é da Orvyn. Passando para lembrar da cobrança de ${brl(DOC.totalDe(d))}, referente a ${d.servico}, que ${quando}.` + (d.usaSistema === 'sim' && d.vencimento < h ? ' Com mais de 15 dias de atraso, o sistema pode ser bloqueado, conforme o contrato, até o pagamento ser confirmado.' : '') +
      (DOC.forma(d) === 'Pix' && px.chave ? `\n\nPix copia e cola:\n${DOC.pixCopiaECola({ ...px, valor: d.valor })}` : d.linkPag ? `\n\nPara pagar: ${d.linkPag}` : '') + '\n\nSe você já pagou, pode desconsiderar esta mensagem.';
  };

  /* ---------- tickets ---------- */
  const TST = { aberto: 'A fazer', fazendo: 'Fazendo', cliente: 'Aguardando cliente', entregue: 'Entregue' }, TPR = { urgente: 'Urgente', alta: 'Alta', normal: 'Normal', baixa: 'Baixa' }, TCL = { urgente: 'perdido', alta: 'contatado', normal: 'novo', baixa: 'concluido' };
  const novoTicket = (base = {}) => ({ k: 'ticket', titulo: '', prioridade: 'normal', status: 'aberto', resp: eu, prazo: '', ...base });
  const formTicket = () => { const f = fv, c = (n, r, t, op) => campo(n, r, t, f[n], op); return `<form class="painel-form" data-fv><h2>${f.id ? 'Editar ticket #' + esc(f.numero) : 'Novo ticket'}</h2><div class="campos">${c('titulo', 'O que precisa ser feito *')}${c('clienteId', 'Cliente', 'opcao', { '': 'Interno, sem cliente', ...Object.fromEntries(data.clientes.map(x => [esc(x.id), esc(x.nome)])) })}${c('projetoId', 'Projeto', 'opcao', { '': 'Nenhum', ...Object.fromEntries(data.projetos.map(x => [esc(x.id), esc(x.nome)])) })}${c('prioridade', 'Prioridade', 'opcao', TPR)}${c('resp', 'Quem faz', 'opcao', { dalton: 'Dalton', guilherme: 'Guilherme', ambos: 'Os dois' })}${c('prazo', 'Prazo', 'data')}${c('status', 'Situação', 'opcao', TST)}${c('descricao', 'Detalhes', 'area')}</div><div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar ticket</button><button class="btn btn-ghost" type="button" data-g="fecha">Cancelar</button></div></form>` };
  const tkItem = t => {
    const c = data.clientes.find(x => x.id === t.clienteId), p = data.projetos.find(x => x.id === t.projetoId), atras = t.prazo && t.prazo < hoje() && t.status !== 'entregue', notas = t.notas || [];
    return `<article class="lead tk st-${TCL[t.prioridade] || 'novo'}" data-col="tickets" data-id="${esc(t.id)}"><div class="lead-meta">#${esc(t.numero)} · ${esc(TPR[t.prioridade] || '')}${atras ? ' · <b class="neg">atrasado</b>' : ''}</div><h3>${esc(t.titulo)}</h3><div class="lead-meta">${meta(c ? c.nome : t.clienteNome || 'Interno', p && p.nome, t.prazo && 'prazo ' + fmtD(t.prazo), quem(t.resp))}</div>${t.descricao ? `<p class="portfolio-copy tk-txt">${esc(t.descricao)}</p>` : ''}
      <details class="tk-notas"><summary>Andamento (${notas.length})</summary>${notas.map(n => `<p><b>${esc(quem(n.por))}, ${fmtD(n.data)}:</b> ${esc(n.texto)}</p>`).join('')}<form data-nota><input class="input" name="texto" placeholder="O que foi feito" aria-label="Anotação" required><button class="btn btn-ghost btn-sm" type="submit">Anotar</button></form></details>
      <select class="input sel" data-act="status" aria-label="Situação">${opts(TST, t.status)}</select><div class="lead-ctl"><button class="btn btn-ghost btn-sm" type="button" data-g="tk-ed">Editar</button><button class="btn btn-ghost btn-sm" type="button" data-g="entrega">PDF de entrega</button><button class="btn btn-danger btn-sm" data-act="del">Excluir</button></div></article>`;
  };
  const telaTickets = () => {
    const ord = Object.keys(TPR), l = vis(mineOf(data.tickets)).filter(t => !tkCli || t.clienteId === tkCli).sort((a, b) => ord.indexOf(a.prioridade) - ord.indexOf(b.prioridade) || (a.prazo || '9').localeCompare(b.prazo || '9')), cl = data.clientes.filter(c => data.tickets.some(t => t.clienteId === c.id));
    return head('Tickets', 'O que cada um está fazendo, para quem e até quando.', 1) + avisoRegras('tickets') + (fv && fv.k === 'ticket' ? formTicket() : `<div class="tk-topo"><button class="btn btn-primary" type="button" data-g="tk-novo">${ic('plus')} Novo ticket</button>${cl.length ? `<select class="input sel" id="tkCli" aria-label="Filtrar por cliente"><option value="">Todos os clientes</option>${cl.map(c => `<option value="${esc(c.id)}"${c.id === tkCli ? ' selected' : ''}>${esc(c.nome)}</option>`).join('')}</select>` : ''}</div>`) +
      `<div class="quadro">${Object.entries(TST).map(([k, n]) => { const x = l.filter(t => t.status === k); return `<section><h2>${n} <span>${x.length}</span></h2>${(k === 'entregue' ? x.slice(0, 15) : x).map(tkItem).join('') || '<p class="quadro-vazio">Nada aqui.</p>'}</section>` }).join('')}</div>`;
  };

  /* ---------- proposta: serviços do catálogo ---------- */
  const valorCat = s => { let valor = 0, mensal = 0; for (const m of String(s || '').matchAll(/R\$\s*(\d[\d.,]*)\s*((?:\/|por|ao)\s*m[eê]s|mensa)?/gi)) { const n = numBR(m[1].replace(/[.,]+$/, '')) || 0; if (m[2]) mensal = mensal || n; else valor = valor || n } return { valor, mensal } };
  const itTotais = () => { const t = DOC.totProp(dv); return `Valor único: <b>${brl(t.total)}</b>${t.desconto ? ` (já com desconto de ${brl(t.desconto)})` : ''}. Por mês: <b>${brl(t.mensal)}</b>.` };
  const itensForm = () => `<h3>Serviços da proposta</h3><div class="largo itens"><div class="lead-ctl"><select class="input sel" id="itCat" aria-label="Adicionar do catálogo"><option value="">Adicionar do catálogo…</option>${data.servicos.map(s => `<option value="${esc(s.id)}">${esc(s.nome)}${s.valor ? ' · ' + esc(s.valor) : ''}</option>`).join('')}</select><button class="btn btn-ghost btn-sm" type="button" data-g="it-novo">Adicionar outro serviço</button></div>
    ${dv.itens.map((x, i) => `<div class="it-row">${[['nome', 'Serviço', 'text'], ['desc', 'Descrição', 'text'], ['qtd', 'Qtd.', 'number'], ['valor', 'Valor único (R$)', 'number'], ['mensal', 'Por mês (R$)', 'number']].map(([k, r, t]) => `<label class="campo">${r}<input class="input" type="${t}"${t === 'number' ? ` min="0" step="${k === 'qtd' ? 'any' : '0.01'}"` : ''} data-it="${i}" data-k="${k}" value="${esc(x[k])}"></label>`).join('')}<button class="btn btn-danger btn-sm" type="button" data-g="it-tira" data-i="${i}" aria-label="Tirar ${esc(x.nome || 'serviço')}">Tirar</button></div>`).join('') || '<p class="portfolio-copy">Escolha um serviço do catálogo para começar. Os valores podem ser mudados só nesta proposta.</p>'}
    <p class="portfolio-copy" id="itTot">${itTotais()}</p></div>`;
  const viraContrato = d => {
    const c = doPorNome(d.clienteId, d.cliNome), g = k => d[k] || '';
    return novoDoc('contrato', { ...(c ? doCliente(c) : {}), clienteId: c ? c.id : '', cliNome: g('cliNome'), ...Object.fromEntries(['cliDoc', 'cliRep', 'cliTel', 'cliEmail', 'cliEnd'].filter(k => d[k]).map(k => [k, d[k]])),
      propostaId: d.id, assina: d.assina, servico: g('servico'), valor: d.valor || '', mensalidade: d.mensalidade || '', entrada: g('entrada'), parcelas: g('parcelas') || '1', pagamento: g('pagamento') || DOC.TODAS, prazoDias: g('prazoDias') || '30', revisoes: g('revisoes') || '2', extra: g('extra'), ...(c && c.diaVenc ? { diaVenc: c.diaVenc } : {}),
      entregas: d.itens.map(i => `${i.nome}${Number(i.qtd) > 1 ? ` (${i.qtd} unidades)` : ''}${i.desc ? ': ' + i.desc : ''}`).join('\n') });
  };

  /* ---------- documentos assinados ---------- */
  const ASSINAVEIS = ['contrato', 'imagem', 'entrega', 'cancelamento', 'privacidade'];
  const faltaAssinar = d => ASSINAVEIS.includes(d.tipo) && ['emitido', 'enviado'].includes(d.status);
  const assinado = d => (d.linkAssinado ? `<a class="btn btn-ghost btn-sm" href="${esc(validUrl(d.linkAssinado))}" target="_blank" rel="noopener">Abrir assinado</a>` : '') + `<button class="btn btn-ghost btn-sm" type="button" data-g="assinou">${d.linkAssinado ? 'Trocar o link' : d.status === 'assinado' ? 'Guardar o link do assinado' : 'Já foi assinado'}</button><form class="portfolio-edit hidden" data-assinado>${campo('linkAssinado', 'Link do arquivo assinado (Drive, por exemplo)', 'url', d.linkAssinado)}${campo('assinadoEm', 'Assinado em', 'data', d.assinadoEm || hoje())}<button class="btn btn-primary btn-sm" type="submit">Salvar</button></form>`;

  /* ---------- vencimentos do cliente ---------- */
  const VCT = { domVenc: 'Domínio', hospVenc: 'Hospedagem', fimContrato: 'Contrato' };
  const vencimentos = (cs, ate) => cs.flatMap(c => Object.keys(VCT).filter(k => c[k] && c[k] <= ate).map(k => ({ c, k, data: c[k] }))).sort((a, b) => a.data.localeCompare(b.data));
  const vencItem = ({ c, k, data: dt }) => { const ja = dt < hoje(), longe = dt > diaMais(30), oq = VCT[k] + (k === 'domVenc' && c.dominio ? ' ' + c.dominio : ''), txt = k === 'fimContrato' ? `Olá, ${c.nome}! Aqui é da Orvyn. O nosso contrato ${ja ? 'terminou' : 'termina'} em ${fmtD(dt)}. Vamos conversar sobre a renovação?` : `Olá, ${c.nome}! Aqui é da Orvyn. ${k === 'domVenc' ? 'O domínio' + (c.dominio ? ' ' + c.dominio : '') : 'A hospedagem do seu site'} ${ja ? 'venceu' : 'vence'} em ${fmtD(dt)}. Podemos cuidar da renovação para o site não sair do ar?`;
    return `<article class="lead st-${ja ? 'perdido' : longe ? 'agendado' : 'contatado'}" data-cli="${esc(c.id)}"><div class="lead-top"><div><h3>${esc(c.nome)}</h3><div class="lead-meta">${meta(oq, (ja ? 'venceu em ' : 'vence em ') + fmtD(dt), quem(c.resp))}</div></div><span class="stamp ${ja ? 'perdido' : longe ? 'agendado' : 'contatado'}">${ja ? 'Vencido' : longe ? 'Em dia' : 'A vencer'}</span></div><div class="lead-ctl"><button class="btn btn-primary btn-sm" type="button" data-g="renova" data-k="${k}">Renovado por 1 ano</button>${digits(c.tel).length >= 10 ? `<a class="btn btn-ghost btn-sm" href="${wa(phone(c.tel), txt)}" target="_blank" rel="noopener">Avisar no WhatsApp</a>` : ''}<button class="btn btn-ghost btn-sm" type="button" data-g="cli">Mudar a data</button></div></article>` };

  /* ---------- histórico do cliente ---------- */
  const telaHist = c => {
    const dele = (a, n) => a.filter(x => x.clienteId ? x.clienteId === c.id : nrm(x[n]) && nrm(x[n]) === nrm(c.nome)), docs = dele(data.documentos, 'cliNome'), t = f => docs.filter(f), val = l => l.reduce((s, d) => s + (Number(d.valor) || 0), 0);
    const card = (r, v, cl = '') => `<div class="stat-card"><span class="stat-label">${r}</span><span class="stat-value sm ${cl}">${v}</span></div>`, tks = dele(data.tickets, 'clienteNome'), vs = vencimentos([c], '9999');
    const sec = (tit, l, f) => l.length ? `<h2 class="sec-title">${tit} (${l.length})</h2>` + l.map(f).join('') : '', linha = (r, v) => v ? `<div><dt>${r}</dt><dd>${esc(v)}</dd></div>` : '';
    const partes = sec('Vencimentos', vs, vencItem) + sec('Cobranças em aberto', t(d => d.tipo === 'cobranca' && d.status === 'aberta'), docItem) + sec('Tickets em andamento', tks.filter(x => x.status !== 'entregue'), tkItem) + sec('Projetos', dele(data.projetos, 'clienteNome'), proj) +
      sec('Propostas, contratos e termos', t(d => !['cobranca', 'recibo'].includes(d.tipo)), docItem) + sec('Recibos', t(d => d.tipo === 'recibo'), docItem) + sec('Cobranças encerradas', t(d => d.tipo === 'cobranca' && d.status !== 'aberta'), docItem) + sec('Tickets entregues', tks.filter(x => x.status === 'entregue'), tkItem) + sec('Feedbacks', fbDe(c), fbItem);
    return head('Histórico do cliente', 'Tudo o que já foi feito, combinado e pago.') + '<div class="tk-topo"><button class="btn btn-ghost btn-sm" type="button" data-g="hist-sai">Voltar aos clientes</button></div>' + cliItem(c) +
      `<div class="cards-grid finance-cards">${card('Já pago (recibos)', brl(val(t(d => d.tipo === 'recibo'))), 'agendado')}${card('Em aberto', brl(val(t(d => d.tipo === 'cobranca' && d.status === 'aberta'))), 'contatado')}${card('Mensalidade', vMens(c) ? brl(vMens(c)) : '—')}${card('Cliente desde', c.clienteDesde ? fmtD(c.clienteDesde) : '—')}</div>` +
      `<dl class="ficha">${linha('CPF ou CNPJ', c.documento)}${linha('E-mail', c.email)}${linha('Endereço', [c.endereco, c.cidade].filter(Boolean).join(', '))}${linha('Contato de emergência', [c.emergNome, c.emergTel].filter(Boolean).join(', '))}${linha('Indicado por', c.indicadoPor)}${linha('Observações', c.obs)}</dl>` + (partes || empty('Ainda não há projetos, documentos ou tickets deste cliente.'));
  };

  /* ---------- lead vira cliente ---------- */
  const cliDoLead = l => data.clientes.find(c => digits(l.tel).length >= 10 && digits(c.tel) ? phone(c.tel) === phone(l.tel) : nrm(c.nome) === nrm(l.nome));
  const leadCli = l => (cliDoLead(l) ? '<span class="stamp agendado">Já é cliente</span>' : '<button class="btn btn-ghost btn-sm" type="button" data-g="lead-cli">Virar cliente</button>') + (papel === 'socio' ? '<button class="btn btn-ghost btn-sm" type="button" data-g="lead-prop">Fazer proposta</button>' : '');

  /* ---------- contas fixas: ficam em /config com id "conta-…", área só dos sócios ---------- */
  const contas = () => data.config.filter(x => /^conta-/.test(x.id)), contaOn = x => x.ativa !== 'nao' && Number(x.valor) > 0;
  const autoContas = async () => {
    const atual = hoje().slice(0, 7); let n = 0;
    try {
      for (const c of contas().filter(x => contaOn(x) && x.ult)) for (let m = somaMes(c.ult, 1), i = 0; m <= atual && i < 12; m = somaMes(m, 1), i++) {
        const venc = vencDe({ diaVenc: c.dia }, m); if (venc > hoje()) break;
        if (await D.criarConta(`fixa-${c.id.slice(6)}-${m}`, { tipo: 'saida', descricao: `${c.nome} (conta fixa)`, valor: Number(c.valor), data: venc, resp: c.resp || 'ambos', contaId: c.id }, c.id, m)) n++;
      }
    } catch (e) { console.error(e); avisoContas = 'Algumas contas fixas não puderam ser lançadas. Abra o painel de novo com internet.' }
    if (n) avisoContas = `${n} conta(s) fixa(s) lançada(s) nas saídas.`;
    if ((n || avisoContas) && !typing()) render();
  };
  const contaItem = x => item('config', x, contaOn(x) ? 'contatado' : 'concluido', x.nome, meta('todo dia ' + (x.dia || 10), quem(x.resp)), `<span class="stamp ${contaOn(x) ? 'contatado' : 'concluido'}">${contaOn(x) ? brl(x.valor) + '/mês' : 'Pausada'}</span>`, edForm('config', x) + btEd);
  const telaContas = () => { const l = contas(), tot = l.filter(contaOn).reduce((s, x) => s + Number(x.valor), 0);
    return `<h2 class="sec-title">Contas fixas da Orvyn${tot ? ` (${brl(tot)} por mês)` : ''}</h2>` + (avisoContas ? `<div class="aviso">${esc(avisoContas)}</div>` : '') + '<p class="portfolio-copy sec-txt">Hospedagem, ferramentas e assinaturas. No dia do vencimento, a saída é lançada quando um dos sócios abre o painel.</p>' +
      `<details class="novo"><summary>${ic('plus')} Adicionar conta fixa</summary><form class="campos conta-form" data-conta>${campo('nome', 'Conta *', '', '')}${campo('valor', 'Valor por mês (R$) *', 'valor', '')}${campo('dia', 'Dia do vencimento *', 'numero', '10')}<label class="campo">Lançar a partir de<input class="input" type="month" name="inicio" value="${hoje().slice(0, 7)}" required></label>${campo('resp', 'De quem é o gasto', 'opcao', 'ambos', ASSINA)}<button class="btn btn-primary" type="submit">Adicionar</button></form></details>` + l.map(contaItem).join('') };

  /* ---------- resumo do mês ---------- */
  const resumoMes = m => {
    const l = data.financeiro.filter(f => (f.data || '').startsWith(m)).sort((a, b) => a.data.localeCompare(b.data)), c = calcCom(m), par = (p, t) => l.filter(f => f.tipo === t).reduce((s, f) => s + (Number(f.valor) || 0) * (f.resp === p ? 1 : f.resp === 'ambos' ? .5 : 0), 0);
    const linha = f => ({ data: f.data, descricao: f.descricao || '', quem: quem(f.resp) || '-', valor: Number(f.valor) || 0 }), E = soma(l, 'entrada'), S = soma(l, 'saida'), partes = ['dalton', 'guilherme'].map(p => [PESSOAS[p], par(p, 'entrada'), par(p, 'saida')]);
    const re = E - partes[0][1] - partes[1][1], rs = S - partes[0][2] - partes[1][2]; if (Math.abs(re) > .004 || Math.abs(rs) > .004) partes.push(['Sem sócio definido', re, rs]);
    return { tipo: 'resumo', numero: 'Resumo ' + m, data: hoje(), ctx: { agencia: contexto({ assina: 'ambos' }).agencia }, dados: { mes: nomeMes(m), entradas: E, saidas: S, partes, listaE: l.filter(f => f.tipo === 'entrada').map(linha), listaS: l.filter(f => f.tipo === 'saida').map(linha),
      aberto: data.documentos.filter(d => d.tipo === 'cobranca' && d.status === 'aberta' && (d.vencimento || '').startsWith(m)).reduce((s, d) => s + DOC.totalDe(d), 0), com: { n: c.n, total: c.total, devido: c.aPagar + c.pago, pago: c.pago, aPagar: c.aPagar } } };
  };

  /* ---------- cópia de segurança ---------- */
  const NCOL = { leads: 'Lead', clientes: 'Cliente', clientesDados: 'Dados do cliente', projetos: 'Projeto', portfolio: 'Portfólio', financeiro: 'Lançamento', agenda: 'Agenda', feedbacks: 'Feedback', servicos: 'Serviço', mensagens: 'Mensagem', vendas: 'Venda', pix: 'Pix', documentos: 'Documento', config: 'Configuração', tickets: 'Ticket' };
  const bruto = c => c === 'clientes' ? brutoCli : data[c];
  const bkpDias = () => { const q0 = cfgDe('backup').quando; return q0 ? Math.round((Date.parse(hoje()) - Date.parse(q0)) / 864e5) : null };
  const bkpHtml = () => { const u = cfgDe('backup');
    return `<p class="portfolio-copy">${u.quando ? `Última cópia: ${fmtD(u.quando)}, por ${esc(quem(u.por))}.` : 'Nenhuma cópia foi feita ainda.'}</p><div class="lead-ctl"><button class="btn btn-primary" type="button" data-g="bkp">Baixar cópia de segurança</button></div>
      <details class="novo"${bkp || bkpMsg ? ' open' : ''}><summary>Recuperar algo que foi excluído</summary><div class="imp-body"><p class="portfolio-copy">Escolha uma cópia baixada antes. O painel mostra o que existe nela e não existe mais aqui. Nada do que está no painel é alterado.</p><input class="input" type="file" id="bkpFile" accept=".json,application/json" aria-label="Arquivo da cópia">
      ${bkpMsg ? `<p class="portfolio-copy imp-msg">${esc(bkpMsg)}</p>` : ''}${bkp ? `<div class="bkp-lista">${bkp.map((x, i) => `<label class="check"><input type="checkbox" data-bkp="${i}"${x.on ? ' checked' : ''}> ${NCOL[x.c]}: ${esc(x.nome)}</label>`).join('')}</div><div class="lead-ctl"><button class="btn btn-ghost btn-sm" type="button" data-g="bkp-todos">Marcar todos</button><button class="btn btn-primary btn-sm" type="button" data-g="bkp-volta">Recuperar os marcados</button></div>` : ''}</div></details>` };
  const mostraBkp = () => { const a = $('#bkpArea'); if (a) a.innerHTML = bkpHtml() };
  const baixaCopia = async () => {
    const espera = COLS_TODAS.filter(c => !semAcesso[c] && !chegou.has(c)), sem = COLS_TODAS.filter(c => semAcesso[c]);
    if (espera.length) return alert('Os dados ainda estão carregando. Espere alguns segundos e tente de novo.');
    if (sem.length && !confirm(`O banco não liberou: ${sem.map(c => NCOL[c]).join(', ')}. A cópia vai sair sem isso. Continuar?`)) return;
    const dados = Object.fromEntries(COLS_TODAS.filter(c => !semAcesso[c]).map(c => [c, bruto(c).map(x => ({ ...x, criado: x.criado && x.criado.toMillis ? x.criado.toMillis() : typeof x.criado === 'number' ? x.criado : null }))]));
    const u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'orvyn', versao: 1, feitaEm: new Date().toISOString(), dados })], { type: 'application/json' })), a = document.createElement('a');
    a.href = u; a.download = `orvyn-copia-${hoje()}${sem.length ? '-incompleta' : ''}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
    if (!sem.length) await D.set('config', 'backup', { quando: hoje(), por: eu }).catch(e => console.error(e)); mostraBkp();
  };
  const leCopia = async file => {
    bkp = null; bkpMsg = ''; if (!file) return mostraBkp();
    try {
      const j = JSON.parse(await file.text()); if (j.app !== 'orvyn' || !j.dados) throw new Error('arquivo');
      const some = c => { const tem = new Set(bruto(c).map(x => x.id)); return (Array.isArray(j.dados[c]) ? j.dados[c] : []).filter(x => x && typeof x.id === 'string' && x.id && !x.id.includes('/') && !tem.has(x.id)) };
      const cli = some('clientes'), priv = some('clientesDados'), nomeCli = id => ([...cli, ...brutoCli].find(c => c.id === id) || {}).nome;
      const l = COLS_TODAS.filter(c => c !== 'clientesDados' && !semAcesso[c] && chegou.has(c)).flatMap(c => (c === 'clientes' ? cli : some(c)).map(x => ({ c, d: x, nome: x.titulo || x.nome || x.clienteNome || x.cliente || x.descricao || x.id, junto: c === 'clientes' ? priv.find(p => p.id === x.id) : null })));
      priv.filter(p => !cli.some(c => c.id === p.id) && nomeCli(p.id)).forEach(p => l.push({ c: 'clientesDados', d: p, nome: nomeCli(p.id) }));
      if (l.length) { bkp = l; bkpMsg = `${l.length} item(ns) desta cópia não estão mais no painel. Marque o que quer de volta.` } else bkpMsg = 'Tudo o que está nesta cópia já está no painel.';
    } catch (e) { console.error(e); bkpMsg = 'Este arquivo não é uma cópia de segurança do painel.' }
    mostraBkp();
  };
  const voltaCopia = async b => {
    const l = (bkp || []).filter(x => x.on); if (!l.length) return alert('Marque pelo menos um item.');
    b.disabled = true; const ops = [], depois = [];
    /* conta fixa e mensalidade automática recuperadas voltam a contar deste mês, sem cobrar o tempo em que ficaram fora */
    const mAnt = somaMes(hoje().slice(0, 7), -1), emDia = (o, k) => o[k] && o[k] < mAnt ? { ...o, [k]: mAnt } : o;
    l.forEach(x => {
      const { id, ...d0 } = x.d, d = emDia(emDia(d0, 'ult'), 'ultMens');
      if (x.c === 'leads') { ops.push(['volta', 'leads', id, { ...d, status: 'novo', manual: true }]); if (STATUS[d.status] && d.status !== 'novo') depois.push(['update', 'leads', id, { status: d.status }]) } /* as regras só aceitam lead criado como "novo" */
      else ops.push(['volta', x.c, id, d]);
      if (x.junto) { const { id: i2, ...p } = x.junto; ops.push(['volta', 'clientesDados', i2, emDia(p, 'ultMens')]) }
    });
    try { for (const o of [ops, depois]) for (let i = 0; i < o.length; i += 400) await D.lote(o.slice(i, i + 400)); bkp = null; bkpMsg = `${l.length} item(ns) recuperado(s).` } catch (e) { bkpMsg = 'Nem tudo foi recuperado. Escolha o arquivo de novo para ver o que falta.'; bkp = null; semRegra(e) }
    mostraBkp();
  };

  /* ---------- calculadora ---------- */
  let cc = { exp: '', valor: '', taxa: '', parc: '1', atr: '', venc: '', pago: hoje() };
  const numBR = s => { s = String(s ?? '').trim(); return Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, '') : s) };
  /* lê a conta sem executar código; "200 + 10%" soma 10% de 200 */
  const conta = txt => {
    const t = String(txt).replace(/\s|R\$/g, '').replace(/[x×*]/gi, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').match(/[\d.,]+|[-+*/()%]|./g) || []; let i = 0;
    const erro = () => { throw new Error('conta') };
    const fator = () => {
      const k = t[i++]; if (k === '-') { const f = fator(); return { v: -f.v, p: f.p } } if (k === '+') return fator();
      let v; if (k === '(') { v = soma2(); if (t[i++] !== ')') erro() } else { v = /^[\d.,]+$/.test(k || '') ? numBR(k) : NaN; if (!Number.isFinite(v)) erro() }
      let p = false; while (t[i] === '%') { i++; v /= 100; p = true } return { v, p };
    };
    const termo = () => { let a = fator(); while (t[i] === '*' || t[i] === '/') { const o = t[i++], b = fator(); a = { v: o === '*' ? a.v * b.v : a.v / b.v, p: false } } return a };
    const soma2 = () => { let a = termo().v; while (t[i] === '+' || t[i] === '-') { const o = t[i++], b = termo(), n = b.p ? a * b.v : b.v; a = o === '+' ? a + n : a - n } return a };
    const r = soma2(); if (i < t.length || !Number.isFinite(r)) erro(); return Math.round((r + Number.EPSILON) * 1e8) / 1e8;
  };
  const fmtN = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 8 });
  const resConta = () => { if (!cc.exp.trim()) return '0'; try { return fmtN(conta(cc.exp)) } catch (e) { return '…' } };
  const resCartao = () => {
    const v = numBR(cc.valor), t = numBR(cc.taxa) / 100, n = Math.max(1, Math.floor(numBR(cc.parc)) || 1); if (!(v > 0) || !(t >= 0 && t < 1)) return 'Preencha o valor e a taxa.';
    const tot = Math.round(v * (1 + t) * 100) / 100, liq = Math.round(v / (1 - t) * 100) / 100;
    return `Cobrar com a taxa somada: <b>${brl(tot)}</b>${n > 1 ? `, em ${n}x de ${brl(tot / n)}` : ''}.<br>Para sobrarem exatos ${brl(v)}: <b>${brl(liq)}</b>${n > 1 ? `, em ${n}x de ${brl(liq / n)}` : ''}.`;
  };
  const resAtraso = () => {
    const v = numBR(cc.atr), a = { ...DOC.PADROES, ...Object.fromEntries(Object.entries(cfgDe('agencia')).filter(([, x]) => x !== '')) }; if (!(v > 0) || !cc.venc || !cc.pago) return 'Preencha o valor e as datas.';
    const dias = Math.round((Date.parse(cc.pago) - Date.parse(cc.venc)) / 864e5); if (dias <= 0) return `Sem atraso: <b>${brl(v)}</b>.`;
    const mu = v * numBR(a.multa) / 100, ju = v * numBR(a.juros) / 100 / 30 * dias;
    return `${dias} dia(s) de atraso: <b>${brl(v + mu + ju)}</b>.<br>Multa de ${esc(a.multa)}%: ${brl(mu)}. Juros de ${esc(a.juros)}% ao mês: ${brl(ju)}.`;
  };
  const telaCalc = () => { if (!cc.taxa) cc.taxa = cfgDe('agencia').taxa || ''; const c = (n, r, t) => campo('c_' + n, r, t, cc[n]);
    return head('Calculadora', 'Contas do dia a dia, taxa da maquininha e atraso.') + `<div class="calc-grid"><section class="painel-form calc"><label class="campo">Conta<input class="input" id="cExp" name="c_exp" inputmode="decimal" autocomplete="off" value="${esc(cc.exp)}" placeholder="Ex.: 1.800 / 2 + 10%"></label><output id="rConta" class="calc-res">${resConta()}</output>
      <div class="teclas">${['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '%', '='].map(k => `<button type="button" data-tecla="${k}"${k === 'C' ? ' aria-label="Limpar"' : ''}${'÷×−+='.includes(k) ? ' class="op"' : ''}>${k}</button>`).join('')}<button type="button" data-tecla="⌫" class="larga">Apagar último</button></div></section>
      <div><section class="painel-form"><h2>Cartão</h2><div class="campos">${c('valor', 'Valor do serviço (R$)')}${c('taxa', 'Taxa da maquininha (%)')}${c('parc', 'Parcelas')}</div><p class="calc-txt" id="rCartao">${resCartao()}</p></section>
      ${papel === 'vendas' ? '' : `<section class="painel-form"><h2>Pagamento atrasado</h2><div class="campos">${c('atr', 'Valor (R$)')}${c('venc', 'Vencimento', 'data')}${c('pago', 'Pago em', 'data')}</div><p class="calc-txt" id="rAtraso">${resAtraso()}</p></section>`}</div></div>`; };

  /* ---------- telas ---------- */
  /* nome acessível nos campos que só têm texto de exemplo, e estado dos filtros */
  const acessivel = () => {
    $$('#main :is(input,textarea)[placeholder]:not([aria-label])').forEach(i => { if (!i.labels.length) i.setAttribute('aria-label', i.placeholder) });
    $$('#main :is(.chip,.doc-tipo,.cal-dia)').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
  };
  function render() { if (openNew && view === 'clientes' && papel === 'socio') { if (!sujo()) abreFv(novoCliente()); openNew = false } if (openNew && view === 'tickets') { if (!sujo()) abreFv(novoTicket()); openNew = false } render0(); groupLists(); acessivel(); if (openNew) { const d = $('#main details.novo'); if (d) { d.open = true; const f = d.querySelector('input,textarea'); f && f.focus(); } openNew = false; } }
  function groupLists() {
    let run = []; const flush = () => { if (!run.length) return; const w = document.createElement('div'); w.className = 'list'; run[0].before(w); run.forEach(x => w.append(x)); run = []; };
    [...$('#main').children].forEach(c => c.matches('article.lead') ? run.push(c) : flush()); flush();
  }
  function render0() {
    const novos = by('novo').length, nc = $('#newCount');
    nc.textContent = novos; nc.classList.toggle('hidden', !novos);
    const m = $('#main');
    const clock = new Date().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' });
    const clockEl = $('#panelClock'); if (clockEl) clockEl.textContent = clock;
    if (q && view === 'inicio') {
      const secs = [['Leads', data.leads, lead], ['Clientes', data.clientes, cliItem], ['Projetos', data.projetos, proj], ['Portfólio', data.portfolio, portfolioItem], ['Feedbacks', data.feedbacks, fbItem]].map(([t, a, f]) => [t, vis(a), f]).filter(x => x[1].length);
      m.innerHTML = head('Busca', `Resultados para “${esc(q)}” em todo o painel.`) + (secs.length ? secs.map(([t, a, f]) => `<h2 class="sec-title">${t} (${a.length})</h2>` + a.map(f).join('')).join('') : empty('Nada encontrado.'));
    } else if (view === 'leads') {
      const list = vis(filter === 'todos' ? data.leads : by(filter));
      m.innerHTML = head('Leads', 'Pessoas que pediram conversa pelo site. Chame, combine o horário e envie o link da chamada.') +
        `<div class="chips">${['todos', ...Object.keys(STATUS)].map(k => `<button class="chip${k === filter ? ' on' : ''}" data-filter="${k}">${k === 'todos' ? 'Todos' : STATUS[k]} (${k === 'todos' ? data.leads.length : by(k).length})</button>`).join('')}</div>` +
        form('leads', '<input class="input" name="nome" placeholder="Nome do lead ou da empresa" required><input class="input" name="tel" type="tel" placeholder="WhatsApp com DDD" required><input class="input" name="assunto" placeholder="Interesse ou observação (ex.: loja sem site)">', 'Adicionar lead que encontrei') +
        (list.length ? list.map(lead).join('') : empty('Nenhum lead aqui ainda.'));
    } else if (view === 'comissoes') {
      const c = calcCom(mes), ro = papel === 'vendas', falta = Math.max(0, COM.bonusMais + 1 - c.n), maria = data.pix.find(x => x.id === 'vendas');
      const card = (t, v, cl) => `<div class="stat-card"><span class="stat-label">${t}</span><span class="stat-value sm ${cl}">${v}</span></div>`;
      const lista = [...vis(c.L)].sort((a, b) => (b.data || '').localeCompare(a.data || ''));
      m.innerHTML = head('Comissões', ro ? `Suas vendas do mês. Você ganha ${COM.pct}% de cada venda confirmada e um bônus de ${brl(COM.bonus)} ao passar de ${COM.bonusMais} vendas no mês.` : `Vendas da Maria. Comissão de ${COM.pct}% por venda confirmada e bônus de ${brl(COM.bonus)} ao passar de ${COM.bonusMais} vendas no mês.`) +
        `<div class="fgrid"><input class="input" type="month" id="mes" value="${esc(mes)}" aria-label="Mês"></div>` +
        `<div class="cards-grid finance-cards">${card('Vendas confirmadas', c.n, 'agendado')}${card('Total vendido', brl(c.total), '')}${card(`Comissão (${COM.pct}%)`, brl(c.comissao), 'contatado')}${card('Bônus', c.bonusOk ? brl(COM.bonus) + ' ✓' : `faltam ${falta} venda(s)`, c.bonusOk ? 'agendado' : '')}${card(ro ? 'A receber' : 'A pagar', brl(c.aPagar), 'novo')}${card(ro ? 'Já recebido' : 'Já pago', brl(c.pago), '')}${c.pend.length ? card('Aguardando confirmação', c.pend.length, 'contatado') : ''}</div>` +
        (!ro && c.aPagar > 0 ? `<div class="portfolio-import"><span>Pagar <b>${brl(c.aPagar)}</b> à Maria${maria && maria.chave ? ` · Pix (${esc(PIXT[maria.tipo] || '')}): <b>${esc(maria.chave)}</b>` : ' · ela ainda não cadastrou a chave Pix'}</span>${maria && maria.chave ? `<button class="btn btn-ghost btn-sm" data-act="pix-copy" data-chave="${esc(maria.chave)}" type="button">Copiar chave</button>` : ''}<button class="btn btn-primary btn-sm" data-act="v-pay" type="button">Marcar como pago</button></div>` : '') +
        '<h2 class="sec-title">Registrar venda</h2>' +
        form('vendas', `<input class="input" name="cliente" placeholder="Cliente" required><select class="input" name="servico" aria-label="Serviço"><option value="">Serviço</option>${data.servicos.map(x => `<option>${esc(x.nome)}</option>`).join('')}</select><input class="input" name="valor" type="number" min="0" step="0.01" placeholder="Valor da venda (R$)" required><input class="input" name="data" type="date" value="${hoje()}" required aria-label="Data da venda"><input class="input" name="obs" placeholder="Observação (opcional)">`, ro ? 'Registrar venda (aguarda confirmação)' : 'Registrar venda', true) +
        (lista.length ? lista.map(vendaItem).join('') : empty('Nenhuma venda neste mês.'));
    } else if (view === 'pix') {
      const ids = papel === 'vendas' ? ['vendas'] : ['dalton', 'guilherme', 'vendas'];
      m.innerHTML = head('Chaves Pix', papel === 'vendas' ? 'Cadastre a chave Pix onde a Orvyn vai pagar as suas comissões.' : 'Cada um cadastra a sua chave: é ela que vai para os clientes pagarem e onde cada um recebe a sua parte dos serviços. A chave da Maria é para pagarmos a comissão dela.') +
        ids.map(pixCard).join('');
    } else if (view === 'servicos') {
      const l = vis(data.servicos), ro = papel === 'vendas';
      m.innerHTML = head('Serviços e valores', 'Tudo o que a Orvyn vende, com descrição e valores. Use como consulta durante o atendimento.') +
        (!ro && (servFaltam().length || servAntigos().length) ? `<div class="portfolio-import"><span>${data.servicos.length ? `Seu catálogo tem ${servFaltam().length} serviço(s) que ainda não estão aqui${servAntigos().length ? ` e ${servAntigos().length} antigo(s) sem valor que serão trocados` : ''}.` : `Carregue o catálogo de ${SERV_PADRAO.length} serviços com os valores já preenchidos. Depois é só ajustar o que precisar.`}</span><button class="btn btn-ghost btn-sm" data-act="seed-serv">${data.servicos.length ? 'Atualizar catálogo' : 'Carregar meu catálogo'}</button></div>` : '') +
        (ro ? '' : impPanel() + form('servicos', '<input class="input" name="nome" placeholder="Nome do serviço" required><input class="input" name="valor" placeholder="Valor (ex.: a partir de R$ 800)"><input class="input" name="prazo" placeholder="Prazo médio (ex.: 5 a 7 dias)"><textarea class="input textarea" name="descricao" placeholder="Descrição para explicar ao cliente" required></textarea><input class="input" name="inclui" placeholder="O que está incluso">', 'Adicionar serviço')) +
        (l.length ? l.map(servItem).join('') : empty('Nenhum serviço cadastrado ainda.'));
    } else if (view === 'mensagens') {
      const l = vis(data.mensagens), base = l.length ? l : [];
      const cats = ['todos', ...Object.keys(MCAT)];
      m.innerHTML = head('Mensagens prontas', 'Escolha o cliente e o serviço, depois copie ou abra a mensagem direto no WhatsApp.') +
        `<div class="disparo"><b>Disparo rápido</b><div class="fgrid"><input class="input" id="dNome" placeholder="Nome do cliente" value="${esc(disp.nome)}"><input class="input" id="dTel" type="tel" placeholder="WhatsApp com DDD" value="${esc(disp.tel)}"><select class="input" id="dServ" aria-label="Serviço"><option value="">Serviço (opcional)</option>${data.servicos.map(x => `<option${x.nome === disp.serv ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></div><p class="portfolio-copy">As palavras {nome}, {servico} e {atendente} são trocadas automaticamente.</p></div>` +
        `<div class="chips">${cats.map(k => `<button class="chip${k === mf ? ' on' : ''}" data-mf="${k}">${k === 'todos' ? 'Todas' : MCAT[k]}</button>`).join('')}</div>` +
        (!data.mensagens.length && papel !== 'vendas' ? `<div class="portfolio-import"><span>Carregue 8 modelos prontos (abordagem, follow-up, proposta e mais) e edite como quiser.</span><button class="btn btn-ghost btn-sm" data-act="seed-msg">Carregar modelos</button></div>` : '') +
        form('mensagens', '<input class="input" name="titulo" placeholder="Título da mensagem" required><select class="input" name="categoria" aria-label="Categoria">' + opts(MCAT, 'abordagem') + '</select><textarea class="input textarea" name="texto" placeholder="Texto. Use {nome}, {servico} e {atendente}" required></textarea>', 'Adicionar mensagem') +
        (base.filter(x => mf === 'todos' || x.categoria === mf).map(msgItem).join('') || empty('Nenhuma mensagem aqui ainda.'));
    } else if (view === 'clientes' && hc && papel === 'socio' && data.clientes.some(c => c.id === hc)) { m.innerHTML = telaHist(data.clientes.find(c => c.id === hc));
    } else if (view === 'clientes') {
      const l = vis(mineOf(data.clientes));
      m.innerHTML = head('Clientes', 'Cadastro e responsáveis pelos relacionamentos.', 1) + (papel !== 'vendas' ? avisoCli() + (fv && fv.k === 'cliente' ? formCliente() : `<div class="tk-topo"><button class="btn btn-primary" type="button" data-g="cli-novo">${ic('plus')} Novo cliente</button></div>`) :
        form('clientes', '<input class="input" name="nome" placeholder="Nome do cliente" required><input class="input" name="tel" type="tel" placeholder="Telefone"><input class="input" name="descricao" placeholder="O que estamos desenvolvendo">')) +
        (l.length ? l.map(cliItem).join('') : empty('Nenhum cliente cadastrado.'));
    } else if (view === 'projetos') {
      const ord = Object.keys(PST), l = [...vis(mineOf(data.projetos))].sort((a, b) => ord.indexOf(a.status) - ord.indexOf(b.status));
      m.innerHTML = head('Projetos', 'O que está em andamento, para quem e até quando.', 1) +
        form('projetos', `<input class="input" name="nome" placeholder="Nome do projeto" required><select class="input" name="clienteId"><option value="">Cliente (opcional)</option>${data.clientes.map(c=>`<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('')}</select><input class="input" name="descricao" placeholder="Descrição do projeto"><input class="input" name="valor" type="number" min="0" step="0.01" placeholder="Valor total (R$)"><input class="input" name="mensalidade" type="number" min="0" step="0.01" placeholder="Mensalidade (R$)"><input class="input" name="prazo" type="date" aria-label="Prazo">`) +
        (l.length ? l.map(proj).join('') : empty('Nenhum projeto ainda.'));
    } else if (view === 'portfolio') {
      const l = vis(mineOf(data.portfolio)).filter(p => pf === 'todos' || p.categoria === pf);
      const jaImportados = new Set(data.portfolio.map(p => p.origemProjetoId).filter(Boolean));
      const paraImportar = mineOf(data.projetos).filter(p => !jaImportados.has(p.id));
      m.innerHTML = head('Portfólio', 'Cadastre trabalhos públicos. Valores e andamento interno continuam em Projetos e Financeiro.', 1) + exBanner() + pfChips() +
        (paraImportar.length ? `<div class="portfolio-import"><span>${paraImportar.length} projeto(s) interno(s) podem virar rascunho.</span><button class="btn btn-ghost btn-sm" data-act="import-projects">Trazer para o portfólio</button></div>` : '') +
        form('portfolio', `<input class="input" name="nome" placeholder="Nome público do projeto" required><select class="input" name="categoria">${opts(PTYPES,'identidade')}</select><input class="input hidden" name="categoriaOutro" placeholder="Explique que tipo de projeto é"><textarea class="input textarea" name="descricao" placeholder="Descrição para quem visita o site" required></textarea><textarea class="input textarea" name="entregas" placeholder="O que foi criado? Ex.: identidade, site e painel"></textarea><input class="input" name="link" type="url" placeholder="Link público para acessar o projeto">`) +
        (l.length ? l.map(portfolioItem).join('') : empty('Nenhum trabalho no portfólio ainda. Cadastre um acima; ele só aparece no site depois de publicado.'));
    } else if (view === 'financeiro') {
      const l = mineOf(data.financeiro).filter(f => (f.data || '').startsWith(mes)).sort((a, b) => b.data.localeCompare(a.data));
      const e = soma(l, 'entrada'), s = soma(l, 'saida'), card = (t, v, c) => `<div class="stat-card"><span class="stat-label">${t}</span><span class="stat-value sm ${c}">${brl(v)}</span></div>`;
      const share = person => l.filter(f=>f.tipo==='entrada' && (f.resp===person || f.resp==='ambos')).reduce((sum,f)=>sum+(Number(f.valor)||0)*(f.resp==='ambos'?0.5:1),0);
      m.innerHTML = head('Financeiro', 'Entradas e saídas do mês.', 1) +
        `<div class="fgrid"><input class="input" type="month" id="mes" value="${esc(mes)}" aria-label="Mês"></div>` +
        `<div class="cards-grid finance-cards">${card('Entradas', e, 'agendado')}${card('Saídas', s, 'neg')}${card('Saldo', e - s, e - s >= 0 ? 'agendado' : 'neg')}${card('Dalton faturou', share('dalton'), 'contatado')}${card('Guilherme faturou', share('guilherme'), 'contatado')}</div>` +
        '<div class="tk-topo"><button class="btn btn-ghost btn-sm" type="button" data-g="resumo">Baixar o resumo do mês em PDF</button></div><h2 class="sec-title">Novo lançamento</h2>' +
        form('financeiro', `<select class="input" name="tipo" aria-label="Tipo"><option value="entrada">Entrada</option><option value="saida">Saída</option></select><input class="input" name="descricao" placeholder="Descrição" required><input class="input" name="valor" type="number" step="0.01" min="0" placeholder="Valor (R$)" required><input class="input" name="data" type="date" value="${hoje()}" required aria-label="Data">`) +
        (l.length ? l.map(fin).join('') : empty('Nenhum lançamento neste mês.')) + avisoRegras('config') + telaContas();
    } else if (view === 'agenda') {
      const t = hoje(), fut = agFut(), pas = mineOf(data.agenda).filter(a => a.tipo !== 'livre' && a.data < t).sort((a, b) => b.data.localeCompare(a.data)).slice(0, 10);
      m.innerHTML = head('Agenda', 'Toque em um dia para ver os horários livres e agendar.', 1) + calendario() + doDia() +
        form('agenda', `<input class="input" name="titulo" placeholder="Compromisso" required><input class="input" name="data" type="date" value="${t}" required aria-label="Data"><input class="input" name="hora" type="time" aria-label="Horário">`) + (papel === 'vendas' ? '' : abrirHorarios()) +
        '<h2 class="sec-title">Próximos</h2>' + (fut.length ? fut.map(ag).join('') : empty('Nada marcado.')) +
        (pas.length ? '<h2 class="sec-title">Anteriores</h2>' + pas.map(ag).join('') : '');
    } else if (view === 'mensalidades') { m.innerHTML = telaMens();
    } else if (view === 'tickets') { m.innerHTML = telaTickets();
    } else if (view === 'calculadora') { m.innerHTML = telaCalc();
    } else if (view === 'documentos') { m.innerHTML = telaDocs();
    } else if (view === 'config') { m.innerHTML = telaConfig();
    } else if (view === 'feedbacks') {
      const l = mineOf(data.feedbacks), n = l.length, med = n ? l.reduce((s, f) => s + (Number(f.nota) || 0), 0) / n : 0;
      const card = (t, v, c) => `<div class="stat-card"><span class="stat-label">${t}</span><span class="stat-value sm ${c}">${v}</span></div>`;
      const cl = data.clientes.map(c => `<option value="${esc(c.nome)}">`).join(''), pj = data.projetos.map(p => `<option value="${esc(p.nome)}">`).join('');
      m.innerHTML = head('Feedbacks', 'O que os clientes dizem da Orvyn. Só vai para o site o que o cliente autorizou.', 1) + exBanner() +
        `<div class="cards-grid finance-cards">${card('Nota média', n ? med.toFixed(1).replace('.', ',') + ' / 5' : '—', 'agendado')}${card('Recebidos', n, '')}${card('No site', l.filter(f => f.publicado).length, 'contatado')}${card('Sem autorização', l.filter(f => !f.autorizado).length, 'neg')}</div>` +
        '<h2 class="sec-title">Novo feedback</h2>' +
        form('feedbacks', `<input class="input" name="clienteNome" list="dlCli" placeholder="Cliente (nome, empresa)" required><datalist id="dlCli">${cl}</datalist><input class="input" name="projetoNome" list="dlPrj" placeholder="Projeto (opcional)"><datalist id="dlPrj">${pj}</datalist><select class="input" name="nota" aria-label="Nota"><option value="5">★★★★★ (5)</option><option value="4">★★★★ (4)</option><option value="3">★★★ (3)</option><option value="2">★★ (2)</option><option value="1">★ (1)</option></select><select class="input" name="origem" aria-label="Onde recebemos">${opts(FORIGEM, 'whatsapp')}</select><textarea class="input textarea" name="texto" placeholder="O que o cliente disse (pode colar a mensagem)" required></textarea><input class="input" name="midiaUrl" type="url" placeholder="Link de foto, vídeo ou áudio (opcional, https://...)"><select class="input" name="midiaTipo" aria-label="Tipo da mídia"><option value="imagem">Foto / print</option><option value="video">Vídeo</option><option value="audio">Áudio</option><option value="link">Outro link</option></select><label class="check"><input type="checkbox" name="autorizado"> Cliente autorizou usar no site</label>`) +
        (n ? vis(l).map(fbItem).join('') : empty('Nenhum feedback ainda. Use "Pedir feedback" em Clientes para chamar no WhatsApp.'));
    } else if (papel === 'vendas') {
      const fut = agFut();
      m.innerHTML = head(`${saud()}, ${esc(nome)}`, novos ? `Há ${novos} lead${novos > 1 ? 's novos esperando' : ' novo esperando'} contato.` : 'Tudo em dia por aqui.', 1) +
        `<div class="quick">${[['leads', 'Lead'], ['clientes', 'Cliente'], ['agenda', 'Compromisso']].map(([v, t]) => `<button class="qbtn" data-go="${v}" data-new="1">${ic('plus')} ${t}</button>`).join('')}<button class="qbtn" data-go="mensagens">${ic('message-circle')} Mensagens prontas</button><button class="qbtn" data-go="servicos">${ic('tags')} Serviços e valores</button></div>` +
        `<div class="cards-grid">${tile('leads', 'novo', 'Leads novos', novos, 'novo')}${tile('leads', 'contatado', 'Contatados', by('contatado').length, 'contatado')}${tile('leads', 'agendado', 'Agendados', by('agendado').length, 'agendado')}${tile('clientes', '', 'Clientes', mineOf(data.clientes).length, '')}${tile('comissoes', '', 'Minha comissão no mês', brl(calcCom(hoje().slice(0, 7)).comissao + (calcCom(hoje().slice(0, 7)).bonusOk ? COM.bonus : 0)), 'sm')}</div>` +
        (novos ? '<h2 class="sec-title">Leads para responder</h2>' + by('novo').slice(0, 4).map(lead).join('') : '') +
        '<h2 class="sec-title">Próximos compromissos</h2>' + (fut.length ? fut.slice(0, 3).map(ag).join('') : empty('Nada marcado.'));
    } else {
      const em7 = diaMais(7), atenc = mineOf(data.projetos).filter(p => p.status !== 'concluido' && p.prazo && p.prazo <= em7).sort((a, b) => a.prazo.localeCompare(b.prazo)),
        fbs = mineOf(data.feedbacks), med = fbs.length ? fbs.reduce((s, f) => s + (Number(f.nota) || 0), 0) / fbs.length : 0,
        mrr = totalMensal(), cob = aCobrar(), vct = vencimentos(mineOf(data.clientes).filter(c => c.situacao !== 'inativo'), diaMais(30)), ass = data.documentos.filter(d => d.tipo === 'contrato' && faltaAssinar(d)), bd = chegou.has('config') && !semAcesso.config ? bkpDias() : 0, tks = mineOf(data.tickets).filter(t => t.status !== 'entregue'), sm = hoje().slice(0, 7), fm = mineOf(data.financeiro).filter(f => (f.data || '').startsWith(sm)), fut = agFut();
      m.innerHTML = head(`${saud()}, ${esc(nome)}`, novos ? `Você tem ${novos} lead${novos > 1 ? 's novos esperando' : ' novo esperando'} resposta.` : cob.length || atenc.length || vct.length || tks.some(t => t.prazo && t.prazo < hoje()) ? 'Há prazos ou cobranças para olhar hoje.' : 'Tudo em dia por aqui.', 1) +
        `<div class="quick">${[['clientes', 'Cliente'], ['tickets', 'Ticket'], ['projetos', 'Projeto'], ['financeiro', 'Lançamento'], ['agenda', 'Compromisso'], ['feedbacks', 'Feedback']].map(([v, t]) => `<button class="qbtn" data-go="${v}" data-new="1">${ic('plus')} ${t}</button>`).join('')}</div>` +
        (avisoMens ? `<div class="portfolio-import"><span>${esc(avisoMens)}</span><button class="btn btn-ghost btn-sm" data-go="mensalidades">Ver mensalidades</button></div>` : '') +
        (avisoContas ? `<div class="portfolio-import"><span>${esc(avisoContas)}</span><button class="btn btn-ghost btn-sm" data-go="financeiro">Ver financeiro</button></div>` : '') +
        (bd === null || bd > 30 ? `<div class="portfolio-import"><span>${bd === null ? 'Vocês ainda não têm cópia de segurança do painel.' : `A última cópia de segurança foi há ${bd} dias.`}</span><button class="btn btn-ghost btn-sm" data-go="config">Fazer cópia</button></div>` : '') +
        `<div class="cards-grid">${tile('leads', 'novo', 'Leads novos', novos, 'novo')}${tile('tickets', '', 'Tickets em andamento', tks.length, 'contatado')}${tile('agenda', '', 'Compromissos', fut.length, 'agendado')}${tile('projetos', '', 'Projetos ativos', mineOf(data.projetos).filter(p => p.status === 'andamento').length, 'contatado')}${tile('financeiro', '', 'Saldo do mês', brl(soma(fm, 'entrada') - soma(fm, 'saida')), 'sm')}${tile('mensalidades', '', 'Mensalidades ativas', brl(mrr), 'sm')}${tile('comissoes', '', 'Comissão a pagar', brl(calcCom(hoje().slice(0, 7)).aPagar), 'sm')}${tile('documentos', '', 'Cobranças em aberto', brl(emAberto()), 'sm')}${tile('feedbacks', '', 'Nota média', fbs.length ? med.toFixed(1).replace('.', ',') : '—', 'agendado')}</div>` +
        (novos ? '<h2 class="sec-title">Leads para responder</h2>' + by('novo').slice(0, 3).map(lead).join('') : '') + (cob.length ? `<h2 class="sec-title">Cobranças vencidas ou a vencer em 5 dias (${cob.length})</h2>` + cob.slice(0, 6).map(docItem).join('') : '') + (vct.length ? `<h2 class="sec-title">Vencidos ou a vencer em 30 dias (${vct.length})</h2>` + vct.map(vencItem).join('') : '') + (ass.length ? `<h2 class="sec-title">Contratos que faltam assinar (${ass.length})</h2>` + ass.slice(0, 4).map(docItem).join('') : '') + '<h2 class="sec-title">Próximos compromissos</h2>' + (fut.length ? fut.slice(0, 3).map(ag).join('') : empty('Nada marcado.')) +
        (atenc.length ? '<h2 class="sec-title">Prazos nos próximos 7 dias</h2>' + atenc.map(proj).join('') : '') +
        (fbs.length ? '<h2 class="sec-title">Últimos feedbacks</h2>' + fbs.slice(0, 2).map(fbItem).join('') : '');
    }
  }

  /* ---------- ações ---------- */
  const falha = () => alert('Não foi possível salvar. Verifique a conexão.');
  const upd = (c, id, d) => Promise.resolve(D.update(c, id, d)).catch(falha);
  $('#main').addEventListener('click', e => {
    const cd = e.target.closest('[data-dia]'); if (cd) { dia = cd.dataset.dia; return render() }
    const cm = e.target.closest('[data-cal]'); if (cm) { const [y, m] = mesAg.split('-').map(Number), d = new Date(y, m - 1 + Number(cm.dataset.cal), 1); mesAg = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; return render() }
    const pfb = e.target.closest('[data-pf]'); if (pfb) { pf = pfb.dataset.pf; return render() }
    if (e.target.closest('[data-act="seed"]')) {
      if (temEx()) return;
      Promise.all([
        D.add('portfolio', { nome: 'Projeto de exemplo', categoria: 'site', descricao: 'Este é um exemplo para você ver como um trabalho aparece no site. Pode excluir quando quiser.', entregas: 'Identidade visual, site e painel de gestão', link: '', midias: [], publicado: true, resp: eu, exemplo: true }),
        D.add('feedbacks', { clienteNome: 'Cliente de exemplo, Empresa Exemplo', projetoNome: 'Projeto de exemplo', nota: 5, origem: 'whatsapp', texto: 'Este é um depoimento de exemplo para mostrar como os feedbacks aparecem no site.', autorizado: true, publicado: true, midias: [], resp: eu, exemplo: true })
      ]).catch(falha); return;
    }
    if (e.target.closest('[data-act="unseed"]')) {
      const ex = [...data.portfolio.filter(x => x.exemplo).map(x => ['portfolio', x.id]), ...data.feedbacks.filter(x => x.exemplo).map(x => ['feedbacks', x.id])];
      if (!ex.length || !confirm(`Remover ${ex.length} exemplo(s) do painel e do site?`)) return;
      Promise.all(ex.map(([c, id]) => D.remove(c, id))).catch(() => alert('Não foi possível remover.')); return;
    }
    const f = e.target.closest('[data-filter]'); if (f) { filter = f.dataset.filter; return render() }
    const mi = e.target.closest('[data-mine]'); if (mi) { mine = mi.dataset.mine === '1'; setPref({ mine }); return render() }
    const g = e.target.closest('[data-go]'); if (g) { openNew = !!g.dataset.new; return go(g.dataset.go, g.dataset.f) }
    const importBtn = e.target.closest('[data-act="import-projects"]');
    if (importBtn) {
      const imported = new Set(data.portfolio.map(p => p.origemProjetoId).filter(Boolean));
      const pending = mineOf(data.projetos).filter(p => !imported.has(p.id));
      if (!pending.length || !confirm(`Criar ${pending.length} rascunho(s) no portfólio? Eles ficarão ocultos do site até serem revisados e publicados.`)) return;
      Promise.all(pending.map(p => D.add('portfolio', {
        nome: p.nome || 'Projeto sem nome', categoria: 'outro', descricao: p.descricao || '', entregas: '',
        link: validUrl(p.link, true), midias: [], publicado: false, resp: p.resp || eu, origemProjetoId: p.id
      }))).then(() => alert('Rascunhos criados. Revise as descrições e links antes de publicar.')).catch(falha);
      return;
    }
    const pxc = e.target.closest('[data-act="pix-copy"]');
    if (pxc) { const t = pxc.dataset.chave || ''; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { pxc.textContent = 'Copiado ✓' }).catch(() => prompt('Copie a chave:', t)); return; }
    if (e.target.closest('[data-act="v-pay"]')) {
      const c = calcCom(mes); if (!c.abertas.length) return;
      if (!confirm(`Marcar ${c.abertas.length} venda(s) como pagas e lançar uma saída de ${brl(c.aPagar)} no financeiro?`)) return;
      Promise.all([...c.abertas.map((v, i) => D.update('vendas', v.id, { status: 'paga', pagoEm: hoje(), ...(i === 0 && c.bonusDevido ? { bonusPago: true } : {}) })),
        D.add('financeiro', { tipo: 'saida', descricao: `Comissão Maria (${mes.slice(5)}/${mes.slice(0, 4)})`, valor: c.aPagar, data: hoje(), resp: 'ambos' })]).catch(falha);
      return;
    }
    if (e.target.closest('[data-act="imp-parse"]')) { impItens = parseServicos(impTxt); impMsg = impItens.length ? `${impItens.length} serviço(s) encontrado(s). Revise antes de salvar.` : 'Não encontrei serviços nesse texto. Separe cada serviço com uma linha em branco.'; return render() }
    if (e.target.closest('[data-act="imp-clear"]')) { impTxt = ''; impItens = []; impMsg = ''; return render() }
    if (e.target.closest('[data-act="imp-save"]')) {
      const sel = impItens.filter(x => x.on && String(x.nome).trim());
      if (!sel.length) { alert('Marque pelo menos um serviço com nome.'); return }
      Promise.all(sel.map(x => D.add('servicos', { nome: x.nome.trim(), valor: String(x.valor).trim(), prazo: String(x.prazo).trim(), descricao: String(x.descricao).trim(), inclui: String(x.inclui).trim(), resp: eu })))
        .then(() => { impTxt = ''; impItens = []; impMsg = `${sel.length} serviço(s) salvo(s).`; render() }).catch(falha);
      return;
    }
    const mfb = e.target.closest('[data-mf]'); if (mfb) { mf = mfb.dataset.mf; return render() }
    if (e.target.closest('[data-act="seed-serv"]')) {
      const antigos = servAntigos(), faltam = servFaltam();
      if (data.servicos.length && !confirm(`Adicionar ${faltam.length} serviço(s) e remover ${antigos.length} antigo(s) sem valor (Sites e landing pages, Desenvolvimento web)?`)) return;
      Promise.all([...antigos.map(x => D.remove('servicos', x.id)), ...faltam.map(x => D.add('servicos', x))]).catch(falha); return;
    }
    if (e.target.closest('[data-act="seed-msg"]')) { Promise.all(MSG_PADRAO.map(x => D.add('mensagens', { ...x, resp: eu }))).catch(falha); return; }
    const card = e.target.closest('.lead'), act = e.target.closest('[data-act]');
    if (!card || !act) return;
    const c = card.dataset.col, id = card.dataset.id, x = data[c].find(i => i.id === id); if (!x) return;
    if (act.dataset.act === 'del') {
      if (confirm(`Excluir "${x.nome || x.titulo || x.descricao || x.cliente}"?`)) Promise.resolve(c === 'clientes' ? apagaCliente(id) : D.remove(c, id)).catch(() => alert('Não foi possível excluir.'));
      return;
    }
    const copiar = t => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { act.textContent = 'Copiado ✓'; setTimeout(() => render(), 1200) }).catch(() => prompt('Copie o texto abaixo:', t));
    if (act.dataset.act === 'v-confirm') { upd('vendas', id, { status: 'confirmada', confirmadoEm: hoje() }); return; }
    if (act.dataset.act === 'copy-serv') { copiar(`${x.nome}${x.valor ? ' - ' + x.valor : ''}${x.prazo ? ' (prazo: ' + x.prazo + ')' : ''}\n${x.descricao || ''}${x.inclui ? '\nIncluso: ' + x.inclui : ''}`); return; }
    if (act.dataset.act === 'edit-serv') { card.querySelector('[data-serv-edit]')?.classList.toggle('hidden'); return; }
    if (act.dataset.act === 'cancel-serv') { card.querySelector('[data-serv-edit]')?.classList.add('hidden'); return; }
    if (act.dataset.act === 'edit-msg') { card.querySelector('[data-msg-edit]')?.classList.toggle('hidden'); return; }
    if (act.dataset.act === 'cancel-msg') { card.querySelector('[data-msg-edit]')?.classList.add('hidden'); return; }
    if (act.dataset.act === 'msg-copy' || act.dataset.act === 'msg-wa') {
      const txt = aplicaVars(x.texto, { nome: disp.nome, serv: disp.serv, atendente: nome });
      if (act.dataset.act === 'msg-copy') { copiar(txt); return; }
      if (digits(disp.tel).length < 10) { const t = $('#dTel'); if (t) { t.focus(); t.placeholder = 'Digite o WhatsApp primeiro'; } return; }
      window.open(wa(phone(disp.tel), txt), '_blank'); return;
    }
    if (act.dataset.act === 'edit-portfolio') { card.querySelector('[data-portfolio-edit]')?.classList.toggle('hidden'); return; }
    if (act.dataset.act === 'cancel-edit') { card.querySelector('[data-portfolio-edit]')?.classList.add('hidden'); return; }
    if (act.dataset.act === 'auth') { upd(c, id, x.autorizado ? { autorizado: false, publicado: false } : { autorizado: true }); return; }
    if (act.dataset.act === 'publish') {
      if (c === 'feedbacks' && !x.publicado && !x.autorizado) { alert('Marque a autorização do cliente antes de publicar.'); return; }
      if (c === 'portfolio' && !x.publicado && !String(x.descricao || '').trim()) {
        card.querySelector('[data-portfolio-edit]')?.classList.remove('hidden');
        alert('Adicione uma descrição antes de publicar este trabalho.'); return;
      }
      upd(c,id,{publicado:!x.publicado}); return;
    }
    if (act.dataset.act === 'liberar') { if (confirm('Desmarcar e liberar o horário?')) upd('agenda', id, { tipo: 'livre', titulo: 'Horário livre', cliente: '', tel: '', assunto: '', meet: '', por: '', enviado: false }); return; }
    if (act.dataset.act === 'send-meet') {
      const inp = card.querySelector('.meet'), v = inp.value.trim();
      if (!/^https:\/\//.test(v)) { inp.focus(); inp.placeholder = 'Cole aqui o link do Meet primeiro'; return }
      window.open(wa(phone(x.tel), `Olá, ${x.cliente}! Aqui é da Orvyn. Sua reunião está confirmada para ${fmtD(x.data)} às ${x.hora}. É só entrar pelo link: ${v} . Até lá!`), '_blank');
      upd('agenda', id, { meet: v, enviado: true }); return;
    }
    if (c !== 'leads') return;
    if (act.dataset.act === 'contact' && x.status === 'novo') upd(c, id, { status: 'contatado' });
    if (act.dataset.act === 'send') {
      const inp = card.querySelector('.meet'), v = inp.value.trim();
      if (!/^https?:\/\//.test(v)) { inp.focus(); inp.placeholder = 'Cole aqui o link do Meet primeiro'; return }
      window.open(wa(phone(x.tel), `Olá, ${x.nome}! Aqui é da Orvyn. Seu bate-papo com Guilherme e Dalton está confirmado para ${fmtD(x.data)} às ${x.hora}. É só entrar pelo link: ${v} . Qualquer coisa, é só responder aqui. Até lá!`), '_blank');
      upd(c, id, { meet: v, status: 'agendado' });
    }
  });
  $('#main').addEventListener('input', e => {
    if (e.target.name === 'cliente' && e.target.closest('[data-book]')) { const x = [...data.leads, ...data.clientes].find(i => nrm(i.nome) === nrm(e.target.value)); if (x && x.tel) e.target.form.elements.tel.value = x.tel; return }
    if (e.target.id === 'impTxt') { impTxt = e.target.value; return }
    if (e.target.dataset && 'imp' in e.target.dataset) { const it = impItens[+e.target.dataset.imp]; if (it) it[e.target.dataset.k] = e.target.value; return }
    const k = { dNome: 'nome', dTel: 'tel' }[e.target.id]; if (!k) return;
    disp[k] = e.target.value; $$('.msg-prev').forEach((p, i) => { const c = p.closest('.lead'); const x = data.mensagens.find(i2 => i2.id === c.dataset.id); if (x) p.textContent = aplicaVars(x.texto, { nome: disp.nome, serv: disp.serv, atendente: nome }); });
  });
  $('#main').addEventListener('change', e => {
    if (e.target.id === 'dServ') { disp.serv = e.target.value; return render() }
    if (e.target.id === 'impFile') { lerArquivo(e.target.files[0]); return }
    if (e.target.dataset && 'impOn' in e.target.dataset) { const it = impItens[+e.target.dataset.impOn]; if (it) it.on = e.target.checked; return }
    if (e.target.name === 'categoria') { const o = e.target.closest('form').querySelector('[name=categoriaOutro]'); if (o) { const on = e.target.value === 'outro'; o.classList.toggle('hidden', !on); o.required = on; } }
    if (e.target.id === 'mes') { mes = e.target.value || mes; return render() }
    const s = e.target.closest('[data-act=status]'), card = e.target.closest('.lead');
    if (s && card) upd(card.dataset.col, card.dataset.id, { status: s.value });
  });
  $('#main').addEventListener('submit', e => {
    const se = e.target.closest('[data-serv-edit]'), me = e.target.closest('[data-msg-edit]');
    if (se || me) {
      e.preventDefault(); const f = se || me, o = Object.fromEntries(new FormData(f)); for (const k in o) o[k] = String(o[k]).trim();
      Promise.resolve(D.update(se ? 'servicos' : 'mensagens', f.closest('.lead').dataset.id, o)).then(() => f.classList.add('hidden')).catch(falha); return;
    }
    const edit = e.target.closest('[data-portfolio-edit]');
    if (edit) {
      e.preventDefault();
      const card = edit.closest('.lead'), id = card.dataset.id, o = Object.fromEntries(new FormData(edit));
      for (const k in o) o[k] = String(o[k]).trim();
      const link = validUrl(o.link, true); if (o.link && !link) { alert('Use um link público começando com https://'); return; }
      o.link = link; if (o.categoria !== 'outro') o.categoriaOutro = '';
      Promise.resolve(D.update('portfolio', id, o)).then(() => edit.classList.add('hidden')).catch(falha);
      return;
    }
    const media = e.target.closest('[data-portfolio-media]');
    if (media) {
      e.preventDefault();
      const card = media.closest('.lead'), entry = data.portfolio.find(p => p.id === card.dataset.id), o = Object.fromEntries(new FormData(media));
      const url = validUrl(o.mediaUrl); if (!entry || !url) { alert('Cole um link público válido começando com https://'); return; }
      const midias = [...(entry.midias || []), { nome: o.mediaNome.trim(), url, tipo: o.mediaTipo }];
      Promise.resolve(D.update('portfolio', entry.id, { midias })).then(() => media.reset()).catch(falha);
      return;
    }
    const fbm = e.target.closest('[data-fb-media]');
    if (fbm) {
      e.preventDefault();
      const card = fbm.closest('.lead'), entry = data.feedbacks.find(p => p.id === card.dataset.id), o = Object.fromEntries(new FormData(fbm));
      const url = validUrl(o.mediaUrl); if (!entry || !url) { alert('Cole um link público válido começando com https://'); return; }
      Promise.resolve(D.update('feedbacks', entry.id, { midias: [...(entry.midias || []), { nome: o.mediaNome.trim(), url, tipo: o.mediaTipo }] })).then(() => fbm.reset()).catch(falha);
      return;
    }
    const sl = e.target.closest('[data-slots]');
    if (sl) {
      e.preventDefault(); const o = Object.fromEntries(new FormData(sl));
      const horas = [...new Set((o.horas.match(/\d{1,2}(?:[:h]\d{2})?/g) || []).map(t => { const [h, mi = '00'] = t.split(/[:h]/); return +h < 24 && +mi < 60 ? h.padStart(2, '0') + ':' + mi : '' }).filter(Boolean))];
      if (!horas.length) { alert('Digite os horários assim: 09:00, 14:30'); return }
      const novos = [];
      for (let w = 0; w < +o.semanas; w++) {
        const d = new Date(o.data + 'T12:00:00'); d.setDate(d.getDate() + 7 * w); const iso = d.toISOString().slice(0, 10);
        horas.forEach(hora => { if (!data.agenda.some(a => a.data === iso && a.hora === hora && a.resp === o.resp)) novos.push({ tipo: 'livre', slot: true, titulo: 'Horário livre', data: iso, hora, resp: o.resp }) });
      }
      dia = o.data; mesAg = dia.slice(0, 7);
      Promise.all(novos.map(n => D.add('agenda', n))).then(() => { document.activeElement && document.activeElement.blur(); render() }).catch(falha); return;
    }
    const bk = e.target.closest('[data-book]');
    if (bk) {
      e.preventDefault(); const o = Object.fromEntries(new FormData(bk)); for (const k in o) o[k] = String(o[k]).trim();
      if (digits(o.tel).length < 10) { alert('Digite o WhatsApp com DDD.'); return }
      const id = bk.closest('.lead').dataset.id;
      D.book(id, { ...o, tipo: 'reuniao', titulo: 'Reunião com ' + o.cliente, por: eu }).then(() => {
        const l = data.leads.find(i => nrm(i.nome) === nrm(o.cliente)); if (l) upd('leads', l.id, { status: 'agendado' });
        document.activeElement && document.activeElement.blur(); render();
      }).catch(err => alert(err.message === 'ocupado' ? 'Esse horário acabou de ser ocupado. Escolha outro.' : 'Não foi possível agendar. Verifique a conexão e as permissões.'));
      return;
    }
    const pxf = e.target.closest('[data-pix]');
    if (pxf) {
      e.preventDefault(); const o = Object.fromEntries(new FormData(pxf)); for (const k in o) o[k] = String(o[k]).trim();
      if (!DOC.chaveOk(o.tipo, o.chave)) return alert(`Essa chave não parece ser do tipo ${PIXT[o.tipo]}. Confira o número e o tipo: se estiver errado, o QR Code da cobrança não funciona.`);
      Promise.resolve(D.set('pix', pxf.dataset.pix, o)).then(() => alert('Chave Pix salva.')).catch(falha); return;
    }
    const fm = e.target.closest('[data-form]'); if (!fm) return;
    e.preventDefault();
    const col = fm.dataset.form, o = Object.fromEntries(new FormData(fm));
    for (const k in o) o[k] = String(o[k]).trim();
    if (col === 'financeiro') o.valor = Number(o.valor.replace(',', '.')) || 0;
    if (col === 'clientes') o.resp = o.resp || eu;
    if (col === 'vendas') { o.valor = Number(String(o.valor).replace(',', '.')) || 0; o.resp = 'vendas'; o.status = papel === 'vendas' ? 'pendente' : 'confirmada'; }
    if (col === 'leads') { o.status = 'novo'; o.manual = true; o.data = hoje(); o.hora = new Date().toTimeString().slice(0, 5); }
    if (col === 'projetos') {
      o.valor = Number(o.valor) || 0; o.mensalidade = Number(o.mensalidade) || 0; o.status = 'andamento'; o.midias = []; o.publicado = false;
      const cliente = data.clientes.find(c=>c.id===o.clienteId); o.clienteNome = cliente ? cliente.nome : '';
    }
    if (col === 'portfolio') {
      const link = validUrl(o.link, true); if (o.link && !link) { alert('Use um link público começando com https://'); return; }
      o.link = link; if (o.categoria !== 'outro') o.categoriaOutro = ''; o.publicado = false; o.midias = [];
    }
    if (col === 'feedbacks') { o.nota = Number(o.nota) || 5; o.autorizado = o.autorizado === 'on'; o.publicado = false; o.midias = [];
      if (o.midiaUrl) { const u = validUrl(o.midiaUrl); if (!u) { alert('Cole um link público válido começando com https://'); return; } o.midias.push({ nome: 'Mídia', url: u, tipo: o.midiaTipo || 'imagem' }); }
      delete o.midiaUrl; delete o.midiaTipo;
      const cli = data.clientes.find(c => String(c.nome || '').trim().toLowerCase() === o.clienteNome.toLowerCase()); if (cli) o.clienteId = cli.id; }
    Promise.resolve(D.add(col, o)).then(() => { fm.reset(); document.activeElement && document.activeElement.blur(); render() }).catch(falha);
  });

  /* ---------- ações de documentos e configurações ---------- */
  const semPdf = e => { console.error(e); alert('Não foi possível gerar o PDF. Verifique a internet e tente de novo.') };
  const abreForm = d => { dv = d; go('documentos'); const f = $('[data-doc-form]'); if (f) f.scrollIntoView({ block: 'start', behavior: 'smooth' }) };
  $('#main').addEventListener('click', async e => {
    const tp = e.target.closest('[data-doc-tipo]'); if (tp) {
      const { clienteId, cliNome, cliDoc, cliRep, cliTel, cliEmail, cliEnd } = dv && !dv.id ? dv : {};
      return abreForm(novoDoc(tp.dataset.docTipo, cliNome ? { clienteId, cliNome, cliDoc, cliRep, cliTel, cliEmail, cliEnd } : {}));
    }
    const sx = e.target.closest('[data-exemplos] summary'); if (sx) { exAberto = !sx.parentElement.open; return }
    const xb = e.target.closest('[data-exemplo]');
    if (xb) {
      const d = DOC.exemplo(xb.dataset.exemplo), aba = window.open('', '_blank'); /* abre já no clique, para o navegador não bloquear */
      if (aba) { aba.document.title = 'Exemplo'; aba.document.body.textContent = 'Gerando o exemplo…' }
      xb.disabled = true;
      try { if (aba) { const u = URL.createObjectURL(await DOC.arquivo(d)); aba.location.replace(u); setTimeout(() => URL.revokeObjectURL(u), 6e5) } else await DOC.baixar(d) }
      catch (err) { if (aba) aba.close(); semPdf(err) }
      xb.disabled = false; return;
    }
    const fl = e.target.closest('[data-df]'); if (fl) { df = fl.dataset.df; return render() }
    const ca = e.target.closest('[data-act="cli-doc"]');
    if (ca) {
      const card = ca.closest('.lead'), c = data.clientes.find(x => x.id === card.dataset.id); if (!c) return;
      return abreForm(novoDoc('contrato', { ...doCliente(c), mensalidade: vMens(c) || '', diaVenc: c.diaVenc || '10' }));
    }
    const b = e.target.closest('[data-doc]'); if (!b) return;
    if (b.dataset.doc === 'fechar') { dv = null; return render() }
    const d = data.documentos.find(x => x.id === b.closest('.lead').dataset.id); if (!d) return;
    if (b.dataset.doc === 'editar') return abreForm(d.tipo === 'contrato' && d.modelo !== 2 ? { ...novoDoc('contrato'), ...d, modelo: 2 } : { ...d, ...(d.itens ? { itens: d.itens.map(i => ({ ...i })) } : {}) });
    if (b.dataset.doc === 'baixar') { b.disabled = true; await DOC.baixar(d).catch(semPdf); b.disabled = false; return }
    if (b.dataset.doc === 'enviar') {
      const nomeDoc = DOC.TIPOS[d.tipo].nome.toLowerCase(), msg = `Olá, ${d.cliNome}! Aqui é da Orvyn. Segue o documento: ${nomeDoc} ${d.numero}` + (d.tipo === 'cobranca' ? `, no valor de ${brl(DOC.totalDe(d))}${DOC.taxaDe(d) ? ' (já com a taxa da maquininha)' : ''}, com vencimento em ${fmtD(d.vencimento)}.` : '.') + (d.tipo === 'cobranca' && DOC.forma(d) === 'Pix' && d.ctx && d.ctx.pix && d.ctx.pix.chave ? `\n\nPix copia e cola:\n${DOC.pixCopiaECola({ ...d.ctx.pix, valor: d.valor })}\n\n` : ' ') + 'Qualquer dúvida, é só responder aqui.';
      const marca = () => { if (d.status === 'emitido') upd('documentos', d.id, { status: 'enviado' }) };
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare) { /* celular: manda o PDF direto pelo app escolhido */
        try { const f = await DOC.arquivo(d); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: msg }); return marca() } }
        catch (err) { if (err.name === 'AbortError') return; if (err.name !== 'NotAllowedError') return semPdf(err) }
        await DOC.baixar(d).catch(semPdf); alert('O PDF foi baixado. Agora é só anexar na conversa com o cliente.'); return;
      }
      if (digits(d.cliTel).length < 10) return alert('Este documento está sem o WhatsApp do cliente. Baixe o PDF ou edite os dados.');
      if (!confirm('Vou abrir o WhatsApp do cliente e baixar o PDF. Depois é só anexar o arquivo na conversa.')) return;
      window.open(wa(phone(d.cliTel), msg), '_blank'); await DOC.baixar(d).then(marca).catch(semPdf); return;
    }
    if (b.dataset.doc === 'pagar') {
      const tx = DOC.taxaDe(d), total = DOC.totalDe(d);
      if (!confirm(`Confirmar o recebimento de ${brl(total)} (${DOC.forma(d)})? Vou lançar a entrada no financeiro e criar o recibo.`)) return;
      b.disabled = true;
      const { id, criado, pixDe, status, extra, taxa, linkPag, ...base } = d, rec = { ...base, tipo: 'recibo', valor: total, extra: tx ? `Inclui ${brl(tx)} de taxa da maquininha.` : '', pagamento: DOC.forma(d), pagoEm: hoje(), hora: new Date().toTimeString().slice(0, 5), data: hoje(), numero: proxNumero('recibo'), titulo: '', status: 'emitido', cobranca: d.numero };
      rec.titulo = `${rec.numero} ${rec.cliNome}`; rec.ctx = contexto(rec);
      try {
        await D.lote([['update', 'documentos', id, { status: 'paga', pagoEm: hoje() }], ['add', 'documentos', rec], ['add', 'financeiro', { tipo: 'entrada', descricao: `${d.numero} ${d.cliNome}`, valor: Number(d.valor) || 0, data: hoje(), resp: d.assina }]]);
      } catch (err) { b.disabled = false; return falha() }
      DOC.baixar(rec).catch(semPdf);
    }
  });
  const avisoFalta = () => { const a = $('[data-doc-form] .aviso'), l = faltaDoc(dv); if (a) { a.classList.toggle('hidden', !l.length); a.textContent = textoFalta(l) } };
  const guardaCampo = e => { const f = e.target.closest('[data-doc-form]'); if (f && dv && e.target.name) dv[e.target.name] = e.target.value };
  $('#main').addEventListener('input', guardaCampo);
  $('#main').addEventListener('change', e => {
    guardaCampo(e);
    const n = e.target.name, v = e.target.value;
    if (n === 'p_tema') return setTheme(v);
    if (n === 'p_inicio') return setPref({ inicio: v });
    if (n === 'p_lista') { setPref({ lista: v }); return aplicaLista() }
    if (!dv || !e.target.closest('[data-doc-form]')) return;
    if (n === 'clienteId') { const c = data.clientes.find(x => x.id === v); if (c) Object.assign(dv, doCliente(c)); return render() }
    if (n === 'projetoId') {
      const p = data.projetos.find(x => x.id === v); if (!p) return;
      dv.servico = p.nome + (p.descricao ? ': ' + p.descricao : '');
      if ('valor' in dv && p.valor) dv.valor = p.valor; if ('mensalidade' in dv && p.mensalidade) dv.mensalidade = p.mensalidade;
      const c = !dv.cliNome && doPorNome(p.clienteId, p.clienteNome); if (c) Object.assign(dv, doCliente(c));
      return render();
    }
    if (n === 'assina' || n === 'pixDe' || (n === 'pagamento' && dv.tipo === 'cobranca')) return render();
    avisoFalta();
  });
  $('#main').addEventListener('submit', async e => {
    const pega = f => { const o = Object.fromEntries(new FormData(f)); for (const k in o) o[k] = String(o[k]).trim(); return o };
    const solta = () => document.activeElement && document.activeElement.blur();
    const cf = e.target.closest('[data-cfg]');
    if (cf) {
      e.preventDefault(); solta(); const b = cf.querySelector('[type=submit]'), o = pega(cf);
      try { await D.set('config', cf.dataset.cfg, o); const n = $(`[data-cfg="${cf.dataset.cfg}"] [type=submit]`) || b; n.textContent = 'Salvo ✓'; setTimeout(() => { n.textContent = 'Salvar' }, 1800) } catch (err) { console.error(err); falha() }
      return;
    }
    const f = e.target.closest('[data-doc-form]'); if (!f || !dv) return;
    e.preventDefault(); solta();
    const { id, criado, ...base } = dv, d = { ...base, ...pega(f) };
    if (d.tipo === 'proposta') {
      d.itens = d.itens.filter(i => String(i.nome).trim()).map(i => ({ nome: String(i.nome).trim(), desc: String(i.desc || '').trim(), qtd: Number(i.qtd) || 1, valor: Number(i.valor) || 0, mensal: Number(i.mensal) || 0 }));
      const t = DOC.totProp(d); if (!d.itens.length || !(t.unico || t.mensal)) return alert('Adicione pelo menos um serviço com valor.');
      if (t.total < 0) return alert('O desconto é maior que o valor único.');
      d.valor = t.total; d.mensalidade = t.mensal;
    }
    ['valor', 'mensalidade', 'desconto', 'pago', 'devolver', 'receber'].forEach(k => { if (k in d) d[k] = Number(d[k]) || 0 });
    if ((d.tipo === 'cobranca' || d.tipo === 'recibo') && !d.valor) return alert('Digite o valor.');
    d.numero = d.numero || proxNumero(d.tipo); d.titulo = `${d.numero} ${d.cliNome}`; d.hora = new Date().toTimeString().slice(0, 5); d.status = d.status || (d.tipo === 'cobranca' ? 'aberta' : 'emitido'); d.ctx = contexto(d);
    f.querySelector('[type=submit]').disabled = true;
    let salvo = true;
    try { await (id ? D.update('documentos', id, d) : D.add('documentos', d)) } catch (err) { console.error(err); salvo = false }
    if (salvo) {
      dv = null; render();
      if (d.propostaId && !id && data.documentos.some(x => x.id === d.propostaId)) upd('documentos', d.propostaId, { status: 'aprovada' });
      /* completa só o que estava em branco no cadastro do cliente */
      const c = data.clientes.find(x => x.id === d.clienteId), novo = {};
      if (c) [['documento', 'cliDoc'], ['representante', 'cliRep'], ['tel', 'cliTel'], ['email', 'cliEmail'], ['endereco', 'cliEnd']].forEach(([a, b]) => { if (!c[a] && d[b]) novo[a] = d[b] });
      if (Object.keys(novo).length) salvaCliente(c.id, novo).catch(semRegra);
    } else render();
    await DOC.baixar(d).catch(semPdf);
    if (!salvo) alert('O PDF foi gerado, mas o documento não ficou salvo no painel. Verifique a conexão e as regras do Firestore.');
  });

  /* ---------- ações de clientes, mensalidades, tickets e calculadora ---------- */
  const semRegra = e => { console.error(e); alert('Não foi possível salvar. Verifique a conexão e se as novas regras do Firestore foram publicadas.') };
  const abreTela = (v, x) => { if (sujo() && !confirm('Há um cadastro aberto com mudanças não salvas. Descartar?')) return; abreFv(x); go(v); const f = $('[data-fv]'); if (f) f.scrollIntoView({ block: 'start', behavior: 'smooth' }) };
  const editaCliente = c => abreTela('clientes', novoCliente({ clienteDesde: '', ...Object.fromEntries(Object.entries(c).filter(([k, v]) => k !== 'criado' && v !== undefined)), k: 'cliente' }));
  const entregaDe = (c, servico, extra = {}) => abreForm(novoDoc('entrega', { ...(c ? doCliente(c) : {}), servico, ...extra }));
  const geraUma = async (cs, b) => { b.disabled = true; let n = 0; try { for (const c of cs) if (await criaMens(c, mesMens, false)) n++; avisoMens = `${n} cobrança(s) criada(s). Agora é só enviar aos clientes.` } catch (e) { semRegra(e) } b.disabled = false; render() };
  $('#main').addEventListener('click', async e => {
    const tc = e.target.closest('[data-tecla]');
    if (tc) {
      const k = tc.dataset.tecla; if (k === 'C') cc.exp = ''; else if (k === '⌫') cc.exp = cc.exp.slice(0, -1); else if (k === '=') { try { cc.exp = fmtN(conta(cc.exp)) } catch (_) {} } else cc.exp += k;
      $('#cExp').value = cc.exp; $('#rConta').textContent = resConta(); return;
    }
    const b = e.target.closest('[data-g]'); if (!b) return;
    const a = b.dataset.g, card = b.closest('.lead'), col = card && card.dataset.col, x = col && data[col].find(i => i.id === card.dataset.id);
    if (a === 'fecha') { fv = null; return render() }
    if (a === 'hist-sai') { hc = ''; return render() }
    if (a === 'bkp') return baixaCopia();
    if (a === 'bkp-todos') { const on = !bkp.every(i => i.on); bkp.forEach(i => { i.on = on }); return mostraBkp() }
    if (a === 'bkp-volta') return voltaCopia(b);
    if (a === 'resumo') { b.disabled = true; await DOC.baixar(resumoMes(mes)).catch(semPdf); b.disabled = false; return }
    if (a === 'it-novo') { dv.itens.push({ nome: '', desc: '', qtd: 1, valor: '', mensal: '' }); render(); const n = $$('.it-row [data-k=nome]').pop(); return n && n.focus() }
    if (a === 'it-tira') { dv.itens.splice(+b.dataset.i, 1); return render() }
    if (a === 'renova') { const c = data.clientes.find(i => i.id === card.dataset.cli), k = b.dataset.k, d = new Date(c[k] + 'T12:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + 1); const nova = d.toISOString().slice(0, 10); if (confirm(`${VCT[k]} de ${c.nome}: mudar o vencimento para ${fmtD(nova)}?`)) await salvaCliente(c.id, { [k]: nova }).catch(semRegra); return }
    if (a === 'cli-novo') return abreTela('clientes', novoCliente());
    if (a === 'tk-novo') return abreTela('tickets', novoTicket({ clienteId: tkCli }));
    if (a === 'protege') { b.disabled = true; try { for (const c of expostos()) await salvaCliente(c.id, {}) } catch (err) { semRegra(err) } return render() }
    if (a === 'ed') return card.querySelector('[data-ed]').classList.toggle('hidden');
    if (a === 'cli') { const c = x || data.clientes.find(i => i.id === card.dataset.cli); return c && editaCliente(c) }
    if (a === 'gera') return geraUma(data.clientes.filter(c => c.id === card.dataset.cli), b);
    if (a === 'gera-todas') { const l = pendMens().filter(c => !semPix(c)); if (confirm(`Gerar ${l.length} cobrança(s) de ${nomeMes(mesMens)}, no total de ${brl(l.reduce((s, c) => s + vMens(c), 0))}? Nada é enviado ao cliente agora.`)) await geraUma(l, b); return }
    if (a === 'passa') { const p = data.projetos.find(i => i.id === card.dataset.prj), c = p && doPorNome(p.clienteId, p.clienteNome); return c && editaCliente({ ...c, plano: c.plano || p.nome, valorPlano: p.mensalidade }) }
    if (!x) return;
    if (a === 'hist') { hc = x.id; render(); return scrollTo({ top: 0 }) }
    if (a === 'aprova') return abreForm(viraContrato(x));
    if (a === 'assinou') return card.querySelector('[data-assinado]').classList.toggle('hidden');
    if (a === 'lead-prop') { const c = cliDoLead(x); return abreForm(novoDoc('proposta', c ? doCliente(c) : { cliNome: x.nome || '', cliTel: x.tel || '', servico: x.assunto || '' })) }
    if (a === 'lead-cli') {
      if (sujo() && !confirm('Há um cadastro aberto com mudanças não salvas. Descartar?')) return;
      b.disabled = true; fv = null; const id = D.novoId('clientes'), c = { nome: x.nome || '', tel: x.tel || '', descricao: x.assunto || '', resp: x.resp || eu };
      try { await D.lote([['novo', 'clientes', id, c], ['update', 'leads', x.id, { status: 'concluido' }]]) } catch (err) { b.disabled = false; return falha() }
      return papel === 'socio' ? editaCliente({ ...c, id, clienteDesde: hoje() }) : render();
    }
    if (a === 'cli-tk') return abreTela('tickets', novoTicket({ clienteId: x.id }));
    if (a === 'prj-tk') return abreTela('tickets', novoTicket({ projetoId: x.id, clienteId: (doPorNome(x.clienteId, x.clienteNome) || {}).id || '' }));
    if (a === 'tk-ed') return abreTela('tickets', { ...novoTicket(), ...x, k: 'ticket' });
    if (a === 'entrega') {
      if (col === 'projetos') return entregaDe(doPorNome(x.clienteId, x.clienteNome), x.nome + (x.descricao ? ': ' + x.descricao : ''));
      return entregaDe(data.clientes.find(c => c.id === x.clienteId), x.titulo, { entregas: x.descricao || '' });
    }
    if (a === 'lembrar') { if (digits(x.cliTel).length < 10) return alert('Esta cobrança está sem o WhatsApp do cliente. Edite a cobrança e preencha.'); window.open(wa(phone(x.cliTel), msgLembrete(x)), '_blank') }
  });
  const guardaFv = e => {
    const n = e.target.name || '', it = e.target.dataset.it;
    if (it !== undefined && dv && dv.itens[it]) { dv.itens[it][e.target.dataset.k] = e.target.value; $('#itTot').innerHTML = itTotais() }
    if (n === 'desconto' && dv && dv.tipo === 'proposta' && $('#itTot')) { dv.desconto = e.target.value; $('#itTot').innerHTML = itTotais() }
    if (fv && e.target.closest('[data-fv]') && n) fv[n] = e.target.value;
    if (n.startsWith('c_')) { cc[n.slice(2)] = e.target.value; $('#rConta').textContent = resConta(); $('#rCartao').innerHTML = resCartao(); if ($('#rAtraso')) $('#rAtraso').innerHTML = resAtraso() }
  };
  $('#main').addEventListener('input', guardaFv);
  $('#main').addEventListener('change', e => {
    guardaFv(e);
    if (e.target.id === 'itCat') { const s = data.servicos.find(x => x.id === e.target.value); if (s) dv.itens.push({ nome: s.nome || '', desc: s.descricao || '', qtd: 1, ...valorCat(s.valor) }); return render() }
    if (e.target.id === 'bkpFile') return leCopia(e.target.files[0]);
    if (e.target.dataset.bkp !== undefined) { bkp[e.target.dataset.bkp].on = e.target.checked; return }
    if (e.target.id === 'mesMens') { mesMens = e.target.value || mesMens; avisoMens = ''; return render() }
    if (e.target.id === 'tkCli') { tkCli = e.target.value; return render() }
    if (e.target.name === 'tipo' && e.target.closest('[data-fv]')) return render();
    if (e.target.name === 'projetoId' && e.target.closest('[data-fv]') && fv && !fv.clienteId) { const p = data.projetos.find(x => x.id === fv.projetoId), c = p && doPorNome(p.clienteId, p.clienteNome); if (c) { fv.clienteId = c.id; render() } }
  });
  $('#main').addEventListener('keydown', e => { if (e.target.id === 'cExp' && e.key === 'Enter') { try { cc.exp = fmtN(conta(cc.exp)); e.target.value = cc.exp } catch (_) {} } });
  $('#main').addEventListener('submit', async e => {
    const pega = f => { const o = Object.fromEntries(new FormData(f)); for (const k in o) o[k] = String(o[k]).trim(); return o }, solta = () => document.activeElement && document.activeElement.blur();
    const nt = e.target.closest('[data-nota]');
    if (nt) { e.preventDefault(); const t = data.tickets.find(x => x.id === nt.closest('.lead').dataset.id), v = pega(nt).texto; solta(); if (t && v) D.update('tickets', t.id, { notas: [...(t.notas || []), { texto: v, por: eu, data: hoje() }] }).catch(semRegra); return }
    const af = e.target.closest('[data-assinado]');
    if (af) { e.preventDefault(); const o = pega(af); if (!validUrl(o.linkAssinado)) return alert('Cole o link do arquivo assinado, começando com https://'); solta(); return upd('documentos', af.closest('.lead').dataset.id, { linkAssinado: o.linkAssinado, assinadoEm: o.assinadoEm || hoje(), status: 'assinado' }) }
    const cn = e.target.closest('[data-conta]');
    if (cn) {
      e.preventDefault(); const { inicio, ...o } = pega(cn); o.valor = Number(o.valor) || 0; if (!o.valor) return alert('Digite o valor da conta.');
      solta(); try { await D.lote([['novo', 'config', 'conta-' + D.novoId('config'), { ...o, ativa: 'sim', ult: somaMes(inicio || hoje().slice(0, 7), -1) }]]); await autoContas(); render() } catch (err) { semRegra(err) } return;
    }
    const ed = e.target.closest('[data-ed]');
    if (ed) {
      e.preventDefault(); const o = pega(ed); o.valor = Number(o.valor) || 0;
      if (ed.dataset.ed === 'projetos') { o.mensalidade = Number(o.mensalidade) || 0; o.clienteNome = (data.clientes.find(c => c.id === o.clienteId) || {}).nome || '' }
      /* ao voltar a lançar uma conta pausada, os meses parados não são cobrados */
      if (ed.dataset.ed === 'config') { const c = contas().find(x => x.id === ed.closest('.lead').dataset.id), m = somaMes(hoje().slice(0, 7), -1); if (c && c.ativa === 'nao' && o.ativa === 'sim' && (c.ult || '') < m) o.ult = m }
      const cx = ed.dataset.ed; solta(); await upd(cx, ed.closest('.lead').dataset.id, o); if (cx === 'config') autoContas(); return;
    }
    const f = e.target.closest('[data-fv]'); if (!f || !fv) return;
    e.preventDefault(); solta(); const { k, id, criado, ...base } = fv, o = { ...base, ...pega(f) }, bt = f.querySelector('[type=submit]'); bt.disabled = true;
    try {
      if (k === 'ticket') {
        o.clienteNome = (data.clientes.find(c => c.id === o.clienteId) || {}).nome || '';
        if (id) { const { notas, numero, ...r } = o; await D.update('tickets', id, r) } else await D.add('tickets', { ...o, notas: [], numero: Math.max(0, ...data.tickets.map(t => Number(t.numero) || 0)) + 1 });
        fv = null; return render();
      }
      if (o.pasta && !validUrl(o.pasta)) { bt.disabled = false; return alert('O link da pasta precisa começar com https://') }
      o.valorPlano = Number(o.valorPlano) || 0;
      if (o.auto === 'sim' && !o.valorPlano) { bt.disabled = false; return alert('Para criar a cobrança todo mês, preencha o valor da mensalidade.') }
      /* ao ligar o automático: começa neste mês se o vencimento ainda não passou; senão, no próximo */
      const antes = id && data.clientes.find(c => c.id === id), m = hoje().slice(0, 7); delete o.ultMens;
      const ligou = o.auto === 'sim' && (!antes || antes.auto !== 'sim');
      if (ligou) o.ultMens = vencDe(o, m) < hoje() ? m : somaMes(m, -1);
      await salvaCliente(id, o); fv = null; render(); if (ligou) await autoMens();
    } catch (err) { bt.disabled = false; semRegra(err) }
  });

  /* ---------- entrada ---------- */
  const typing = () => document.activeElement && document.activeElement.matches('#main input, #main textarea, #main select');
  D.onAuth(u => {
    if (u) {
      const em = (u.email || '').toLowerCase(), socio = EQUIPE[em];
      papel = socio ? 'socio' : 'vendas'; mine = typeof prefs.mine === 'boolean' ? prefs.mine : papel === 'vendas'; eu = socio || 'vendas'; nome = socio ? PESSOAS[socio] : (VENDAS[em] || 'Vendas');
      $$('.nav-btn').forEach(b => b.classList.toggle('hidden', papel === 'vendas' && !VIEWS_VENDAS.includes(b.dataset.view)));
      $$('.nav-sec[data-socio]').forEach(s => s.classList.toggle('hidden', papel === 'vendas'));
      $('.site-btn').classList.toggle('hidden', false);
      $('#lockScreen').classList.add('hidden'); $('#app').classList.remove('hidden');
      $('#userMail').textContent = nome; $('#lockForm').reset();
      (papel === 'vendas' ? COLS_VENDAS : COLS_TODAS).forEach(c => unsubs.push(D.listen(c, list => { delete semAcesso[c]; recebe(c, list); if (!typing() && !(view === 'config' && c !== 'config')) render() },
        () => { if (['documentos', 'config', 'clientesDados', 'tickets'].includes(c)) { semAcesso[c] = true; if (!typing()) render(); return } $('#main').innerHTML = '<p class="empty">Não foi possível carregar os dados. Confira a conexão e as regras do Firestore.</p>' }, c === 'pix' && papel === 'vendas' ? 'vendas' : undefined)));
      go(prefs.inicio === 'inicio' ? 'inicio' : $(`.nav-btn[data-view="${prefs.view}"]`) ? prefs.view : 'inicio');
    } else {
      unsubs.forEach(f => f()); unsubs = []; data = { leads: [], clientes: [], projetos: [], portfolio: [], financeiro: [], agenda: [], feedbacks: [], servicos: [], mensagens: [], vendas: [], pix: [], documentos: [], config: [], clientesDados: [], tickets: [] };
      dv = null; fv = null; brutoCli = []; chegou.clear(); autoFeito = false; contasFeito = false; avisoMens = avisoContas = hc = bkpMsg = ''; bkp = null; $('#main').innerHTML = ''; $('#app').classList.add('hidden'); $('#lockScreen').classList.remove('hidden'); mostraLogin();
    }
  });
})();
