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
  const RESP = { guilherme: 'Guilherme', dalton: 'Dalton', ambos: 'Os dois' };
  const EQUIPE = { 'oguilhermedsn@orvyn.com': 'guilherme', 'daltonjoseneres7@gmail.com': 'dalton' };
  /* Acesso de vendas: qualquer e-mail que NÃO esteja em EQUIPE entra com acesso restrito (sem projetos, portfólio, feedbacks e financeiro).
     Para mostrar o nome da pessoa no painel, acrescente o e-mail aqui. */
  const VENDAS = { 'acesso.maria17@gmail.com': 'Maria' };
  const VIEWS_VENDAS = ['inicio', 'leads', 'clientes', 'servicos', 'mensagens', 'agenda', 'comissoes', 'pix', 'calculadora', 'config', 'modelos', 'fichas', 'propostas'];
  /* Regra de comissão da vendedora: 30% por venda e bônus ao passar de 10 vendas no mês */
  const COM = { pct: 30, bonusMais: 10, bonus: 100 };
  const PIXT = { cpf: 'CPF', cnpj: 'CNPJ', email: 'E-mail', tel: 'Telefone', aleatoria: 'Chave aleatória' };
  const COLS_TODAS = ['leads', 'clientes', 'projetos', 'portfolio', 'financeiro', 'agenda', 'feedbacks', 'servicos', 'mensagens', 'vendas', 'pix', 'documentos', 'config', 'clientesDados', 'tickets', 'fichas'];
  const COLS_VENDAS = ['leads', 'clientes', 'agenda', 'servicos', 'mensagens', 'vendas', 'pix', 'fichas'];
  const MCAT = { abordagem: 'Primeira abordagem', followup: 'Follow-up', agendamento: 'Agendamento', proposta: 'Proposta', duvida: 'Respostas a dúvidas', posvenda: 'Pós-venda', outro: 'Outra' };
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
    { titulo: 'Primeira abordagem', categoria: 'abordagem', texto: '{saudacao}, {nome}! Tudo bem? Aqui é {atendente}, da Orvyn, agência de design e desenvolvimento.\n\nConheci {negocio} e acredito que {servico} pode ajudar vocês a atrair mais clientes e passar mais confiança para quem ainda não conhece o trabalho.\n\nPosso te explicar em poucas mensagens como funciona?' },
    { titulo: 'Abordagem curta', categoria: 'abordagem', texto: 'Oi, {nome}! Aqui é {atendente}, da Orvyn. Tenho uma ideia de {servico} para {negocio}. Posso te mostrar em 2 minutos, sem compromisso?' },
    { titulo: 'Negócio sem site', categoria: 'abordagem', texto: '{saudacao}, {nome}! Aqui é {atendente}, da Orvyn.\n\nProcurei {negocio} na internet e não encontrei um site. Hoje muita gente pesquisa antes de comprar, e uma página simples, com serviços, localização e botão de WhatsApp, já facilita esse primeiro contato.\n\nPosso te mostrar como ficaria para vocês?' },
    { titulo: 'Negócio com site desatualizado', categoria: 'abordagem', texto: '{saudacao}, {nome}! Aqui é {atendente}, da Orvyn.\n\nVisitei o site de vocês e vi alguns pontos que podem melhorar, principalmente no celular, que é por onde muitos clientes chegam.\n\nSe quiser, te envio essas sugestões por aqui mesmo, sem custo. Pode ser?' },
    { titulo: 'Contato pelo Instagram', categoria: 'abordagem', texto: 'Oi, {nome}! Aqui é {atendente}, da Orvyn. Vi o Instagram de vocês e gostei do trabalho.\n\nA gente cuida de {servico} e pensei em uma forma de deixar o perfil com mais cara de marca e levar mais pessoas para o WhatsApp. Quer que eu te conte a ideia?' },
    { titulo: 'Indicação', categoria: 'abordagem', texto: '{saudacao}, {nome}! Tudo bem? Aqui é {atendente}, da Orvyn. Recebi a sua indicação e soube que {servico} pode ser útil para vocês.\n\nPara eu entender melhor: o que você mais precisa resolver agora?' },
    { titulo: 'Follow-up 1 (sem resposta)', categoria: 'followup', texto: 'Oi, {nome}! Tudo bem? Sei que a rotina é corrida, então vou ser breve: conseguiu ver a minha mensagem sobre {servico}?\n\nSe fizer sentido, te envio um exemplo e uma ideia de valor para você avaliar com calma.' },
    { titulo: 'Follow-up 2 (nova ideia)', categoria: 'followup', texto: '{saudacao}, {nome}! Voltei a pensar em {negocio} e tenho uma sugestão prática para começar com {servico} sem precisar fazer tudo de uma vez.\n\nQuer que eu te explique por aqui ou prefere uma ligação rápida?' },
    { titulo: 'Follow-up final', categoria: 'followup', texto: '{nome}, não quero ser insistente, então esta é a minha última mensagem sobre {servico}. Se voltar a ser prioridade, é só me chamar por aqui que retomamos de onde paramos.\n\nDesejo muito sucesso para {negocio}. Um abraço da Orvyn!' },
    { titulo: 'Reativar contato antigo', categoria: 'followup', texto: '{saudacao}, {nome}! Aqui é {atendente}, da Orvyn. Faz um tempo que conversamos sobre {servico}.\n\nComo estão as coisas por aí? Se o assunto ainda fizer sentido, posso atualizar a ideia e os valores para o momento de vocês.' },
    { titulo: 'Convite para conversa', categoria: 'agendamento', texto: '{nome}, que tal uma conversa de 15 minutos, por chamada de vídeo, com o Guilherme e o Dalton? A gente entende o que você precisa em {servico} e já te diz o melhor caminho, o prazo e uma faixa de valor.\n\nQual dia e horário ficam bons para você?' },
    { titulo: 'Lembrete da conversa', categoria: 'agendamento', texto: '{saudacao}, {nome}! Passando para lembrar da nossa conversa sobre {servico}. Está confirmado para você?\n\nSe tiver exemplos de que gosta, pode me mandar antes. Ajuda bastante!' },
    { titulo: 'Envio de proposta', categoria: 'proposta', texto: '{saudacao}, {nome}! Conforme combinamos, segue a proposta de {servico}.\n\nNela estão o que será feito, o prazo e as formas de pagamento. Se quiser ajustar algo para caber melhor no que você precisa, é só me dizer.\n\nPosso te ligar para passar pelos pontos principais?' },
    { titulo: 'Fechamento', categoria: 'proposta', texto: '{nome}, para começarmos {servico}, são só três passos:\n\n1. Você confirma por aqui que aprova a proposta.\n2. Eu te envio um formulário rápido e o contrato para assinar.\n3. Com a entrada confirmada, o projeto entra na agenda.\n\nPodemos seguir?' },
    { titulo: 'Resposta: está caro', categoria: 'duvida', texto: 'Entendo, {nome}. Obrigado por falar com sinceridade.\n\nO valor de {servico} inclui a criação, os ajustes, a entrega e a garantia. Se o orçamento estiver apertado agora, podemos começar por uma versão menor e crescer depois, ou rever a forma de pagamento.\n\nQual valor ficaria confortável para você começar?' },
    { titulo: 'Resposta: vou pensar', categoria: 'duvida', texto: 'Claro, {nome}, fique à vontade. Só para eu te ajudar melhor: ficou alguma dúvida sobre o valor, o prazo ou o que está incluso em {servico}?\n\nSe preferir, te chamo daqui a alguns dias para saber o que decidiu. Tudo bem?' },
    { titulo: 'Resposta: como funciona?', categoria: 'duvida', texto: 'É simples, {nome}! Primeiro entendemos o que você precisa. Depois enviamos a proposta e o contrato, criamos a primeira versão e ajustamos com você até a aprovação. Você acompanha tudo por aqui, no WhatsApp.\n\nMe conta: o que você imagina para {servico}?' },
    { titulo: 'Pedido de feedback', categoria: 'posvenda', texto: '{saudacao}, {nome}! Aqui é {atendente}, da Orvyn. A sua opinião é muito importante para a gente: como foi a experiência de trabalhar com a Orvyn?\n\nPode responder por aqui mesmo, em poucas palavras, com uma nota de 1 a 5. Obrigado pela confiança!' },
    { titulo: 'Pedido de indicação', categoria: 'posvenda', texto: 'Oi, {nome}! Foi um prazer trabalhar com vocês. Se conhecer alguém que também precise de {servico}, pode passar o meu contato? Vamos atender com o mesmo cuidado.\n\nObrigado!' }
  ];
  /* textos da versão anterior: quem não foi editado no painel pode ser trocado pelo novo */
  const MSG_ANTIGAS = {
    'Primeira abordagem': 'Olá, {nome}! Tudo bem? Aqui é {atendente}, da Orvyn, uma agência de design e desenvolvimento. Acredito que podemos ajudar o seu negócio com {servico}. Posso te contar rapidinho como funciona?',
    'Abordagem curta': 'Oi, {nome}! Sou {atendente}, da Orvyn. Trabalhamos com {servico} para quem quer sair do lugar comum. Posso te mandar alguns exemplos?',
    'Follow-up 1 (sem resposta)': 'Oi, {nome}! Passando para saber se você viu a minha mensagem sobre {servico}. Se fizer sentido, te mando exemplos de projetos nossos. Sem compromisso!',
    'Follow-up final': '{nome}, não quero ser insistente, então vou deixar a porta aberta: se {servico} voltar a ser prioridade, é só me chamar por aqui. Um abraço da Orvyn!',
    'Convite para conversa': '{nome}, que tal um bate-papo rápido de 15 minutos com o Guilherme e o Dalton, por chamada de vídeo, para entender o que você precisa em {servico}? Me diz um dia e horário que fique bom para você.',
    'Envio de proposta': '{nome}, segue a proposta de {servico} que montamos para você. Qualquer dúvida, estou por aqui. Posso te ligar para explicar os detalhes?',
    'Pedido de feedback': 'Olá, {nome}! Aqui é {atendente}, da Orvyn. A sua opinião é muito importante para a gente: como foi trabalhar com a Orvyn? Responda por aqui mesmo, em poucas palavras, e se puder dê uma nota de 1 a 5. Obrigado!',
    'Reativar contato antigo': 'Oi, {nome}! Faz um tempo que conversamos. Passando para saber como estão as coisas e se {servico} ainda faz sentido para você. A Orvyn está com agenda aberta!'
  };
  /* sem o nome, a vírgula antes dele também sai: "Olá, {nome}!" vira "Olá!" */
  const semNome = (t, n) => n ? t : t.replace(/,\s*\{nome\}/g, '').replace(/\{nome\},\s*(.)/g, (m, c) => c.toUpperCase());
  const aplicaVars = (t, v) => { const x = { nome: v.nome || '', servico: v.serv || 'um projeto digital', atendente: v.atendente || '', negocio: v.neg || 'o seu negócio', saudacao: saud() }; return semNome(String(t || ''), x.nome).replace(/\{(\w+)\}/g, (m, k) => x[k] ?? m) };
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
  let papel = 'socio', disp = { nome: '', tel: '', serv: '', neg: '' }, pf = 'todos', q = '', openNew = false, view = 'inicio', filter = 'todos', mine = true, mes = hoje().slice(0, 7), eu = null, nome = '', unsubs = [];
  let data = { leads: [], clientes: [], projetos: [], portfolio: [], financeiro: [], agenda: [], feedbacks: [], servicos: [], mensagens: [], vendas: [], pix: [], documentos: [], config: [], clientesDados: [], tickets: [] };
  setInterval(() => { const clock = $('#panelClock'); if (clock) clock.textContent = new Date().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' }); }, 60000);
  const menu = $('#sidebarMenu'), toggle = $('#navToggle');
  const abreMenu = on => { menu.classList.toggle('open', on); toggle.classList.toggle('open', on); toggle.setAttribute('aria-expanded', on) };
  toggle.onclick = () => abreMenu(!menu.classList.contains('open'));
  /* subabas: só aparecem quando a área está aberta */
  const GRUPOS = { leads: ['mensagens', 'agenda'], portfolio: ['feedbacks'], documentos: ['contratos'], financeiro: ['pagamentos', 'mensalidades', 'comissoes', 'pix'] };
  const botao = v => $(`.nav-btn[data-view="${v}"]`);
  Object.entries(GRUPOS).forEach(([p, fs]) => { let ant = botao(p); ant.classList.add('pai'); fs.forEach(v => { const b = botao(v); b.classList.add('sub'); ant.after(b); ant = b }) });
  const recolhe = v => Object.entries(GRUPOS).forEach(([p, fs]) => {
    const aberto = v === p || fs.includes(v), pai = botao(p), semPai = pai.classList.contains('hidden'); /* vendas não vê o pai: os filhos ficam soltos */
    pai.classList.toggle('aberto', aberto); pai.setAttribute('aria-expanded', aberto);
    fs.forEach(f => { botao(f).classList.toggle('recolhido', !aberto && !semPai); botao(f).classList.toggle('sub', !semPai) });
  });
  let cfgSec = '';
  const go = (v, f) => {
    cfgSec = '';
    if (papel === 'vendas' && !VIEWS_VENDAS.includes(v)) v = 'inicio';
    view = v; hc = ''; pv = null; if (f) filter = f; setPref({ view: v });
    $$('.nav-btn').forEach(b => { const on = b.dataset.view === v; b.classList.toggle('active', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current') });
    const at = $('.nav-btn.active'); if (at && innerWidth > 820) at.scrollIntoView({ block: 'nearest' });
    recolhe(v);
    abreMenu(false);
    render();
  };
  /* 2º clique na área já aberta recolhe as subabas; no celular o menu continua aberto para abrir ou recolher */
  $$('.nav-btn').forEach(b => b.onclick = () => { const v = b.dataset.view, g = GRUPOS[v], aberto = b.classList.contains('aberto'), fechar = g && aberto && view === v, manter = g && menu.classList.contains('open') && (fechar || !aberto); go(v); if (fechar) recolhe(''); if (manter) abreMenu(true) });

  /* ---------- peças ---------- */
  const mineOf = a => mine && eu ? a.filter(x => !x.resp || x.resp === eu || x.resp === 'ambos' || x.por === eu) : a;
  const by = s => data.leads.filter(l => l.status === s);
  const quem = r => PESSOAS[r] || '';
  const head = (t, d, chips) => `<header class="view-header"><div class="view-heading"><div><h1 class="view-title">${t}</h1><p class="view-desc">${d}</p></div><time id="panelClock" class="panel-clock">${new Date().toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })}</time></div></header>` +
    (chips ? `<div class="chips"><button class="chip${mine ? ' on' : ''}" data-mine="1">Só meus</button><button class="chip${mine ? '' : ' on'}" data-mine="0">Todos</button></div>` : '');
  const form = (col, campos, rotulo, semResp) => `<details class="novo"><summary>${ic('plus')} ${rotulo || 'Adicionar novo'}</summary><form class="fgrid" data-form="${col}">${campos}${semResp ? '' : `<select class="input" name="resp" aria-label="Responsável">${opts(RESP, RESP[eu] ? eu : 'ambos')}</select>`}<button class="btn btn-primary" type="submit">Adicionar</button></form></details>`;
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
  const msgFaltam = () => MSG_PADRAO.filter(p => !data.mensagens.some(x => nrm(x.titulo) === nrm(p.titulo)));
  const msgVelhas = () => data.mensagens.filter(x => MSG_ANTIGAS[x.titulo] && String(x.texto).trim() === MSG_ANTIGAS[x.titulo]);
  const servAntigos = () => data.servicos.filter(x => !x.valor && x.resp === 'dalton' && ['sites e landing pages', 'desenvolvimento web'].includes(nrm(x.nome)));
  const servItem = x => semDel(item('servicos', x, 'agendado', x.nome, meta(x.prazo && 'prazo ' + x.prazo, quem(x.resp)),
    `<span class="stamp stamp-val ${x.valor ? 'agendado' : 'novo'}">${x.valor ? esc(x.valor) : 'Valor a definir'}</span>`,
    `${x.descricao ? `<p class="portfolio-copy">${esc(x.descricao)}</p>` : ''}${x.inclui ? `<p class="portfolio-copy"><b>Incluso:</b> ${esc(x.inclui)}</p>` : ''}<button class="btn btn-ghost btn-sm" data-act="copy-serv">Copiar resumo</button>${papel === 'vendas' ? '' : `<button class="btn btn-ghost btn-sm" data-act="edit-serv">Editar</button><form class="portfolio-edit hidden" data-serv-edit><input class="input" name="nome" value="${esc(x.nome)}" placeholder="Nome" required><input class="input" name="valor" value="${esc(x.valor)}" placeholder="Valor (ex.: a partir de R$ 800)"><input class="input" name="prazo" value="${esc(x.prazo)}" placeholder="Prazo médio"><textarea class="input textarea" name="descricao" placeholder="Descrição">${esc(x.descricao)}</textarea><input class="input" name="inclui" value="${esc(x.inclui)}" placeholder="O que está incluso"><button class="btn btn-primary btn-sm" type="submit">Salvar</button><button class="btn btn-ghost btn-sm" data-act="cancel-serv" type="button">Cancelar</button></form>`}`));
  const msgItem = x => item('mensagens', x, 'novo', x.titulo, meta(MCAT[x.categoria] || 'Outra', quem(x.resp)), '',
    `<p class="portfolio-copy msg-prev">${esc(aplicaVars(x.texto, { ...disp, atendente: nome }))}</p><button class="btn btn-primary btn-sm" data-act="msg-wa">Abrir no WhatsApp</button><button class="btn btn-ghost btn-sm" data-act="msg-copy">Copiar</button><button class="btn btn-ghost btn-sm" data-act="edit-msg">Editar</button><form class="portfolio-edit hidden" data-msg-edit><input class="input" name="titulo" value="${esc(x.titulo)}" required><select class="input" name="categoria">${opts(MCAT, x.categoria)}</select><textarea class="input textarea" name="texto" required>${esc(x.texto)}</textarea><button class="btn btn-primary btn-sm" type="submit">Salvar</button><button class="btn btn-ghost btn-sm" data-act="cancel-msg" type="button">Cancelar</button></form>`);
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
    const p = data.pix.find(x => x.id === id) || {}, org = id === 'orvyn', minha = id === eu || (org && papel === 'socio');
    return `<article class="lead st-agendado pix-card"><div class="lead-top"><div><h3>${org ? 'Orvyn (recebe os clientes)' : esc(PESSOAS[id]) + (minha ? ' (você)' : '')}</h3><div class="lead-meta">${p.chave ? meta(PIXT[p.tipo], p.titular, p.banco) : 'Chave ainda não cadastrada'}</div></div>${p.chave ? '<span class="stamp agendado">Cadastrada</span>' : '<span class="stamp novo">Pendente</span>'}</div>` +
      (p.chave ? `<p class="portfolio-copy pix-key">${esc(p.chave)}</p><div class="lead-ctl"><button class="btn btn-ghost btn-sm" data-act="pix-copy" data-chave="${esc(p.chave)}" type="button">Copiar chave</button></div>` : '') +
      (minha ? `<form class="media-form" data-pix="${esc(id)}"><select class="input" name="tipo" aria-label="Tipo de chave">${opts(PIXT, p.tipo || (org ? 'cnpj' : 'cpf'))}</select><input class="input" name="chave" value="${esc(p.chave)}" placeholder="Chave Pix" required><input class="input" name="titular" value="${esc(p.titular)}" placeholder="Nome do titular"><input class="input" name="banco" value="${esc(p.banco)}" placeholder="Banco"><button class="btn btn-primary btn-sm" type="submit">Salvar chave</button></form>` : '') + '</article>';
  };
  /* ---------- divisão dos lucros: meio a meio, depois de gastos e comissão ---------- */
  const DIVIDE_DESDE = '2026-12', SOCIOS = ['dalton', 'guilherme'], cent = n => Math.round(n * 100) / 100;
  const ehComissao = f => f.comissao || /^Comissão Maria/.test(f.descricao || '');
  const divMes = m => {
    const l = data.financeiro.filter(f => (f.data || '').startsWith(m)), c = calcCom(m), r = cfgDe('repasse-' + m);
    const entradas = soma(l, 'entrada'), gastos = soma(l.filter(f => !ehComissao(f)), 'saida'), com = c.comissao + (c.bonusOk ? COM.bonus : 0), lucro = cent(entradas - gastos - com), cada = cent(Math.max(0, lucro) / 2);
    return { m, entradas, gastos, com, lucro, cada, socios: SOCIOS.map(p => ({ p, feito: Number(r[p]) || 0, falta: cent(cada - (Number(r[p]) || 0)) })) };
  };
  const pixLinha = (id, nomeP) => { const p = data.pix.find(x => x.id === id); return p && p.chave ? `Pix (${esc(PIXT[p.tipo] || '')}): <b>${esc(p.chave)}</b> <button class="btn btn-ghost btn-sm" type="button" data-act="pix-copy" data-chave="${esc(p.chave)}">Copiar chave</button>` : `${esc(nomeP)} ainda não cadastrou a chave Pix.`; };
  const agenda = () => { const r = cfgDe('repasse'); return { on: r.ativo === 'sim', dia: Math.min(28, Math.max(1, Number(r.dia) || 10)) } };
  const quando = m => { const a = agenda(); if (!a.on) return ''; const dt = `${somaMes(m, 1)}-${String(a.dia).padStart(2, '0')}`; return m >= hoje().slice(0, 7) ? `O mês ainda está somando. Pagamento em ${fmtD(dt)}.` : dt > hoje() ? `Pagar em ${fmtD(dt)}.` : dt === hoje() ? '<b>Hoje é dia de repasse.</b>' : `<b>Repasse atrasado desde ${fmtD(dt)}.</b>` };
  const aberto = m => agenda().on && m >= hoje().slice(0, 7);
  const linhaMaria = m => { const c = calcCom(m); return c.aPagar > 0 ? `<div class="portfolio-import"><span><b>Maria</b>: comissão a pagar de <b>${brl(c.aPagar)}</b>. ${pixLinha('vendas', 'Maria')}</span>${aberto(m) ? '' : `<button class="btn btn-primary btn-sm" type="button" data-maria="${m}">Marcar como pago</button>`}</div>` : '' };
  const blocoDiv = d => `<h2 class="sec-title">Divisão dos lucros de ${esc(nomeMes(d.m))}</h2><p class="portfolio-copy sec-txt">Recebido ${brl(d.entradas)}, menos gastos ${brl(d.gastos)}, menos comissão da Maria ${brl(d.com)}: ${d.lucro < 0 ? `prejuízo de <b>${brl(-d.lucro)}</b>` : `lucro de <b>${brl(d.lucro)}</b>`}.</p>` +
    `<p class="portfolio-copy sec-txt">${d.socios.some(s => s.falta > 0) ? 'Saldo a dividir: <b>' + brl(d.socios.reduce((t, s) => t + Math.max(0, s.falta), 0)) + '</b>. A divisão ainda não foi feita. ' : ''}${quando(d.m)}</p>` + linhaMaria(d.m) +
    d.socios.map(s => `<div class="portfolio-import"><span><b>${PESSOAS[s.p]}</b>: parte de ${brl(d.cada)}. ${s.falta > 0 ? `Falta repassar <b>${brl(s.falta)}</b>. ${pixLinha(s.p, PESSOAS[s.p])}` : s.falta < 0 ? `Foram repassados ${brl(-s.falta)} a mais, acertem no próximo mês.` : d.cada ? 'Já repassado.' : 'Nada a repassar.'}</span>${s.falta > 0 && !aberto(d.m) ? `<button class="btn btn-primary btn-sm" type="button" data-rep="${s.p}" data-m="${d.m}">Marcar como repassado</button>` : ''}</div>`).join('');
  const avisoDiv = () => { const l = []; for (let m = DIVIDE_DESDE; m <= hoje().slice(0, 7); m = somaMes(m, 1)) { const d = divMes(m); if (d.socios.some(s => s.falta > 0) || calcCom(m).aPagar > 0) l.push(d) } return l.map(blocoDiv).join(''); };
  /* venda da Maria: aproveita a que ela já registrou (parcelas da mesma venda não contam duas vezes); senão, cria */
  const vendaDaCobranca = d => {
    if (d.trouxe !== 'vendas') return [];
    const v = data.vendas.find(x => nrm(x.cliente) === nrm(d.cliNome) && (Number(x.valor) || 0) - (Number(x.coberto) || 0) >= Number(d.valor) - .01);
    if (v) return [['update', 'vendas', v.id, { coberto: cent((Number(v.coberto) || 0) + Number(d.valor)), ...(v.status === 'pendente' ? { status: 'confirmada', confirmadoEm: hoje() } : {}) }]];
    return [['novo', 'vendas', 'cob-' + d.id, { cliente: d.cliNome, servico: d.servico || '', valor: Number(d.valor), coberto: Number(d.valor), data: hoje(), obs: d.numero, resp: 'vendas', status: 'confirmada' }]];
  };
  const mostraDivisao = (d, rec) => {
    const v = Number(d.valor) || 0, com = d.trouxe === 'vendas' ? cent(v * COM.pct / 100) : 0, resto = cent(v - com), a = cent(resto / 2);
    const el = document.createElement('dialog'); el.className = 'painel-form divisao';
    el.innerHTML = `<h2>Pagamento de ${brl(v)} recebido</h2><p>${esc(d.cliNome)}, ${esc(d.numero)}</p>${com ? `<p>Comissão da Maria (${COM.pct}%): <b>${brl(com)}</b></p>` : ''}<p>Dalton: <b>${brl(a)}</b><br>Guilherme: <b>${brl(cent(resto - a))}</b></p><p>Antes de transferir, veja no Financeiro o lucro do mês, que já desconta os gastos.</p><div class="lead-ctl">${rec ? '<button class="btn btn-primary" type="button" data-recibo>Enviar recibo no WhatsApp</button>' : ''}${rec && d.usaSistema === 'sim' && d.vencimento < hoje() ? '<button class="btn btn-ghost" type="button" data-libera>Avisar liberação do sistema</button>' : ''}<button class="btn btn-ghost" type="button" data-ir>Ver divisão do mês</button><button class="btn btn-ghost" type="button" data-fim>Fechar</button></div>`;
    el.onclick = e => { if (e.target.closest('[data-recibo]')) { zap(d, msgRecibo(rec)); if (digits(d.cliTel).length >= 10) upd('documentos', rec.id, { status: 'enviado' }); DOC.baixar(rec).catch(semPdf) } else if (e.target.closest('[data-libera]')) zap(d, msgLiberacao(d)); else if (e.target.closest('[data-ir]')) { mes = hoje().slice(0, 7); el.close(); go('financeiro') } else if (e.target.closest('[data-fim]')) el.close() };
    el.onclose = () => el.remove(); document.body.append(el); el.showModal();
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
  let docAba = 'docs', docCli = '', dv = null, pv = null, df = 'todos'; /* dv = documento aberto no formulário; pv = documento pronto, em prévia; df = filtro da lista */
  const TERMOS = ['contrato', 'imagem', 'entrega', 'cancelamento', 'privacidade']; /* proposta fica em Propostas; cobrança e recibo, em Pagamentos */
  const cfgDe = id => data.config.find(x => x.id === id) || {};
  const DST = { emitido: ['novo', 'Emitido'], enviado: ['contatado', 'Enviado'], assinado: ['agendado', 'Assinado'], aberta: ['novo', 'Em aberto'], paga: ['agendado', 'Paga'], cancelado: ['concluido', 'Cancelado'], aprovada: ['agendado', 'Aprovada'], recusada: ['concluido', 'Recusada'] };
  const ASSINA = { ambos: 'Os dois sócios', dalton: 'Dalton', guilherme: 'Guilherme' };
  const emAberto = () => data.documentos.filter(d => d.tipo === 'cobranca' && d.status === 'aberta').reduce((s, d) => s + (Number(d.valor) || 0), 0);
  const campo = (n, rot, tipo, v, op) => `<label class="campo${tipo === 'area' ? ' largo' : ''}">${rot.replace(' *', '')}${tipo === 'area' ? `<textarea class="input textarea" name="${n}"${/\*$/.test(rot) ? ' required' : ''}>${esc(v)}</textarea>`
    : tipo === 'opcao' ? `<select class="input" name="${n}">${opts(op, v)}</select>`
    : `<input class="input" name="${n}" value="${esc(v)}" type="${{ month: 'month', valor: 'number', numero: 'number', data: 'date', email: 'email', tel: 'tel', url: 'url' }[tipo] || 'text'}"${tipo === 'lista' ? ` list="${op}"` : ''}${tipo === 'valor' ? ' step="0.01" min="0"' : tipo === 'numero' ? ' min="0" step="any"' : ''}${/\*$/.test(rot) ? ' required' : ''}>`}</label>`;
  const doCliente = c => ({ clienteId: c.id, cliTipo: c.tipo || 'pf', cliNome: c.nome || '', cliDoc: c.documento || '', cliRep: c.representante || '', cliTel: c.tel || '', cliEmail: c.email || '', cliEnd: [c.endereco, c.cidade, c.cep && 'CEP ' + c.cep].filter(Boolean).join(', '), usaSistema: c.usaSistema || '' });
  const doContrato = c => novoDoc('contrato', { ...doCliente(c), ...doProjeto(c) });
  const novoDoc = (tipo, base = {}) => {
    const ag = cfgDe('agencia'), d = { tipo, data: hoje(), assina: 'ambos' };
    DOC.TIPOS[tipo].campos.forEach(([n, , , p]) => { d[n] = p === '@hoje' ? hoje() : p === '@mais15' ? diaMais(15) : p === '@eu' ? eu : p[0] === '@' ? (ag[p.slice(1)] || DOC.PADROES[p.slice(1)]) : p });
    if (DOC.FORMAIS.includes(tipo)) d.modelo = 3;
    if (tipo === 'proposta') d.itens = [];
    if (tipo === 'cobranca') { d.tx = taxasCfg(); d.taxa = d.tx.cred1 }
    return { ...d, ...base };
  };
  const proxNumero = tipo => {
    const pre = `${DOC.TIPOS[tipo].sigla}-${hoje().slice(0, 4)}-`;
    return pre + String(Math.max(0, ...data.documentos.filter(d => (d.numero || '').startsWith(pre)).map(d => Number(d.numero.slice(pre.length)) || 0)) + 1).padStart(3, '0');
  };
  /* cópia dos dados de quem emite, para o PDF sair igual no futuro */
  /* empresa.js é a base; o que foi salvo no painel vale por cima */
  const agenciaDados = () => { const { id, criado, ...c } = cfgDe('agencia'), cheio = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v)); return { ...cheio(window.ORVYN_EMPRESA || {}), ...cheio(c) } };
  const contexto = d => {
    const limpa = o => { const { id, criado, ...r } = o; return r }, px = data.pix.find(x => x.id === 'orvyn') || {}, ag = cfgDe('agencia');
    const cli = doPorNome(d.clienteId, d.cliNome) || {}, proprio = Object.fromEntries(['multa', 'juros'].filter(k => cli[k] !== undefined && cli[k] !== '').map(k => [k, cli[k]]));
    return { agencia: { ...agenciaDados(), ...proprio }, socios: (d.assina === 'ambos' ? ['dalton', 'guilherme'] : [d.assina]).map(id => ({ ...limpa(cfgDe(id)), nome: cfgDe(id).nome || PESSOAS[id] })), taxas: taxasCfg(),
      ...(['cobranca', 'contrato'].includes(d.tipo) ? { pix: { tipo: px.tipo || '', chave: px.chave || '', titular: px.titular || ag.razao || 'Orvyn', banco: px.banco || '', cidade: String(ag.cidade || '').split(/[\/,\-]/)[0].trim() } } : {}) };
  };
  const faltaDoc = d => {
    const f = [];
    if (d.tipo === 'contrato') return f; /* no contrato os campos são obrigatórios */
    if (d.tipo === 'cobranca') {
      const px = data.pix.find(x => x.id === 'orvyn') || {}, fp = DOC.forma(d);
      if (fp === 'Pix' && !px.chave) f.push('a chave Pix da Orvyn (tela Pix)');
      else if (fp === 'Pix' && !DOC.chaveOk(px.tipo, px.chave)) f.push(`corrigir a chave Pix da Orvyn, que não combina com o tipo escolhido (tela Pix)`);
      if (fp === 'Cartão' && !Number(d.taxa)) f.push('a taxa do cartão');
      if (fp === 'Boleto' && !d.linkPag) f.push('o link ou a linha digitável do boleto');
    }
    else if (d.tipo !== 'proposta') (d.assina === 'ambos' ? ['dalton', 'guilherme'] : [d.assina]).forEach(id => { if (!cfgDe(id).cpf || !cfgDe(id).nome) f.push(`nome completo e CPF de ${PESSOAS[id]} (Configurações)`) });
    if (['contrato', 'cancelamento'].includes(d.tipo) && (!d.cliDoc || !d.cliEnd)) f.push('CPF/CNPJ e endereço do cliente');
    return f;
  };
  const textoFalta = l => `Falta preencher: ${l.join('; ')}. O documento sai sem essa informação.`;
  const SO_EM = { taxa: ['Cartão'], linkPag: ['Cartão', 'Boleto'] }; /* campos da cobrança que só aparecem em certas formas de pagamento */
  /* dados de quem emite que ainda faltam: preenchidos no próprio contrato e guardados em Configurações */
  const faltaEmissor = () => {
    const l = ['dalton', 'guilherme'].flatMap(id => [['nome', 'Nome completo'], ['cpf', 'CPF'], ['endereco', 'Endereço']].filter(([k]) => !cfgDe(id)[k]).map(([k, r]) => [id, k, `${r} de ${PESSOAS[id]}`])).concat(cfgDe('agencia').cidade ? [] : [['agencia', 'cidade', 'Cidade/UF da assinatura']]);
    return l.length ? '<h3>Dados da Orvyn e dos sócios (só na primeira vez)</h3>' + l.map(([id, k, r]) => campo(`cfg.${id}.${k}`, r + ' *', '', dv[`cfg.${id}.${k}`])).join('') : '';
  };
  const ENTREGAS = ['Site publicado', 'Página inicial', 'Páginas de serviços ou produtos', 'Formulário de contato', 'Botão de WhatsApp', 'Painel administrativo', 'Área de login', 'Layout para celular', 'Certificado de segurança (HTTPS)', 'Identidade visual', 'Artes para redes sociais', 'Vídeos editados', 'Orientação de uso'];
  const NAO_INCLUSO = ['Criação de logotipo e identidade visual', 'Edição de fotos e vídeos', 'Novas páginas e funções depois da entrega', 'Domínio', 'Hospedagem paga', 'Textos e conteúdo do site', 'Gestão de redes sociais', 'Anúncios pagos', 'Licenças e ferramentas de terceiros', 'Aplicativo para celular'];
  const sepDe = n => n === 'servico' ? '; ' : '\n';
  /* listinha de marcar, com "Outros" (um por linha); o campo escondido guarda o texto que vai para o contrato */
  const lista = (n, titulo, itens, v) => {
    const tem = String(v || '').split(sepDe(n)).map(x => x.trim()).filter(Boolean), outros = tem.filter(x => !itens.includes(x));
    return `<fieldset class="largo lista-marcar" data-lista="${n}"><legend>${titulo}</legend><input type="hidden" name="${n}" value="${esc(v)}"><div class="marcas">${itens.map(i => `<label class="check"><input type="checkbox" value="${esc(i)}"${tem.includes(i) ? ' checked' : ''}> ${esc(i)}</label>`).join('')}</div><label class="campo">Outros (um por linha)<textarea class="input textarea" data-outros>${esc(outros.join('\n'))}</textarea></label></fieldset>`;
  };
  const listaDe = (n, v) => n === 'servico' ? lista(n, 'O que será feito *', (data.servicos.length ? data.servicos : SERV_PADRAO).map(x => x.nome), v)
    : n === 'entregas' ? lista(n, 'O que será entregue *', ENTREGAS, v) : lista(n, 'O que NÃO está incluso', NAO_INCLUSO, v);
  const LISTAS = ['servico', 'entregas', 'opcionais'];
  const doProjeto = c => Object.fromEntries(Object.entries({ servico: c.descricao || c.plano, entregas: c.entregas, valor: c.valorProjeto, mensalidade: c.valorPlano, planoEscolhido: c.valorPlano && c.periodo, pagMensal: c.valorPlano && c.formaPag, pagamento: c.formaProj, diaVenc: c.diaVenc, entrada: c.entrada, parcelas: c.parcelas, prazoDias: c.prazoDias }).filter(([, v]) => v));
  const formDoc = () => {
    const T = DOC.TIPOS[dv.tipo], falta = faltaDoc(dv);
    return `<form class="painel-form" data-doc-form><h2>${dv.id ? 'Editar ' + esc(dv.numero) : esc(T.nome)}</h2><p>${T.desc}. O PDF é baixado ao salvar.</p>
      <div class="aviso${falta.length ? '' : ' hidden'}">${esc(textoFalta(falta))}</div>
      <div class="campos"><h3>Cliente</h3>${campo('clienteId', 'Buscar no cadastro', 'opcao', dv.clienteId, { '': 'Digitar os dados', ...Object.fromEntries(data.clientes.map(c => [esc(c.id), esc(c.nome)])) })}
      ${campo('cliTipo', 'Tipo de cliente', 'opcao', dv.cliTipo || 'pf', { pf: 'Pessoa física', pj: 'Empresa' })}${campo('cliNome', dv.cliTipo === 'pj' ? 'Nome da empresa *' : 'Nome completo *', '', dv.cliNome)}${campo('cliDoc', (dv.cliTipo === 'pj' ? 'CNPJ' : 'CPF') + (dv.tipo === 'contrato' ? ' *' : ''), '', dv.cliDoc)}${dv.cliTipo === 'pj' ? campo('cliRep', 'Responsável que assina pela empresa' + (dv.tipo === 'contrato' ? ' *' : ''), '', dv.cliRep) : ''}${campo('cliTel', 'WhatsApp', 'tel', dv.cliTel)}${campo('cliEmail', 'E-mail', 'email', dv.cliEmail)}${campo('cliEnd', 'Endereço completo' + (dv.tipo === 'contrato' ? ' *' : ''), '', dv.cliEnd)}${dv.tipo === 'contrato' ? faltaEmissor() : ''}
      <h3>Documento</h3>${data.projetos.length ? campo('projetoId', 'Puxar de um projeto', 'opcao', dv.projetoId, { '': 'Nenhum', ...Object.fromEntries(data.projetos.map(p => [esc(p.id), esc(p.nome)])) }) : ''}
      ${['proposta', 'contrato'].includes(dv.tipo) ? campo('temMensal', 'Vai ter cobrança todo mês?', 'opcao', temMensalDoc(), { nao: 'Não, só o projeto', sim: 'Sim' }) : ''}${dv.tipo === 'proposta' ? itensForm() : ''}${T.campos.filter(([n]) => dv.tipo !== 'cobranca' || !SO_EM[n] || SO_EM[n].includes(DOC.forma(dv))).map(([n, r, t, , op]) => dv.tipo === 'contrato' && LISTAS.includes(n) ? listaDe(n, dv[n]) : ['mensalidade', 'diaVenc', 'pagMensal'].includes(n) && ['proposta', 'contrato'].includes(dv.tipo) ? `<div class="so-mensal">${campo(n, r, t, dv[n], op)}</div>` : campo(n, r, t, dv[n], op)).join('')}${['proposta', 'contrato'].includes(dv.tipo) ? `<div class="so-mensal">${camposPlanos()}</div>` : ''}
      ${campo('assina', { recibo: 'Quem recebeu', cobranca: 'Serviço de quem', proposta: 'Proposta de quem' }[dv.tipo] || 'Quem assina pela Orvyn', 'opcao', dv.assina, ASSINA)}${campo('data', 'Data do documento *', 'data', dv.data)}</div>
      <div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar e baixar PDF</button><button class="btn btn-ghost" type="button" data-doc="fechar">Cancelar</button></div></form>`;
  };
  /* ---------- documento pronto: preenchido com o cadastro, conferido na prévia e salvo com um clique ---------- */
  const termoPronto = (tipo, c) => {
    if (tipo === 'contrato') return doContrato(c);
    const dele = (a, n) => a.filter(x => x.clienteId ? x.clienteId === c.id : nrm(x[n]) && nrm(x[n]) === nrm(c.nome)), docs = dele(data.documentos, 'cliNome');
    const ctr = docs.find(d => d.tipo === 'contrato' && d.status !== 'cancelado') || {}, prj = dele(data.projetos, 'clienteNome')[0] || {}, soma = f => docs.filter(f).reduce((t, d) => t + (Number(d.valor) || 0), 0);
    const ref = { servico: ctr.servico || c.descricao || prj.nome || '', contratoRef: ctr.numero || '' };
    return novoDoc(tipo, { ...doCliente(c), ...({
      entrega: { ...ref, entregas: String(ctr.entregas || c.entregas || '').split('\n').map(x => x.split('=')[0].trim()).filter(Boolean).join('\n'), link: c.dominio || '' },
      cancelamento: { ...ref, pago: soma(d => d.tipo === 'recibo') || '', receber: soma(d => d.tipo === 'cobranca' && d.status === 'aberta') || '' },
      privacidade: ref }[tipo] || {}) });
  };
  const faltaObrig = d => !d.cliNome || DOC.TIPOS[d.tipo].campos.some(([n, rot]) => /\*$/.test(rot) && !String(d[n] ?? '').trim()) ||
    (d.tipo === 'contrato' && (!d.cliDoc || !d.cliEnd || (d.cliTipo === 'pj' && !d.cliRep) || !cfgDe('agencia').cidade || ['dalton', 'guilherme'].some(id => ['nome', 'cpf', 'endereco'].some(k => !cfgDe(id)[k]))));
  /* mesmos cálculos do formulário: valores em número, planos oferecidos, numeração e cópia dos dados de quem emite */
  const fechaDoc = base => {
    const d = Object.fromEntries(Object.entries(base).filter(([, v]) => v !== undefined));
    if (d.tipo === 'proposta') { const t = DOC.totProp(d); d.valor = t.total; d.mensalidade = t.mensal }
    ['valor', 'mensalidade', 'desconto', 'pago', 'devolver', 'receber'].forEach(k => { if (k in d) d[k] = Number(d[k]) || 0 });
    if (['proposta', 'contrato'].includes(d.tipo)) {
      d.temMensal = d.mensalidade > 0 ? 'sim' : 'nao';
      d.planos = d.mensalidade > 0 ? planosCfg().filter(p => p.on || p.n === d.planoEscolhido).map(({ n, m, dc }) => ({ n, m, dc })) : null;
      if (!d.planos) d.planoEscolhido = d.pagMensal = '';
    }
    if (d.cliTipo !== 'pj') d.cliRep = '';
    d.numero = proxNumero(d.tipo); d.titulo = `${d.numero} ${d.cliNome}`; d.hora = new Date().toTimeString().slice(0, 5); d.status = 'emitido'; d.ctx = contexto(d);
    return d;
  };
  const mostraPronto = d => {
    if (faltaObrig(d)) { abreForm(d); const i = $('[data-doc-form] :is(input,textarea,select):invalid'); return i && i.focus({ preventScroll: true }) }
    dv = null; pv = fechaDoc(d); render(); const b = $('[data-pronto]'); if (b) b.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const blocoPronto = () => { const f = faltaDoc(pv); return `<section class="painel-form" data-pronto><h2>${esc(DOC.TIPOS[pv.tipo].nome)} de ${esc(pv.cliNome)}</h2><p>Preenchido com o cadastro. Confira e salve, ou ajuste o que precisar.</p>${f.length ? `<div class="aviso">${esc(textoFalta(f))}</div>` : ''}${pv.tipo === 'cancelamento' ? '<div class="aviso">Confira o acerto de valores antes de salvar: ele soma os recibos e as cobranças em aberto deste cliente. Para devolver algum valor ou informar o motivo, use Ajustar.</div>' : ''}<div class="lead-ctl"><button class="btn btn-primary" type="button" data-pv="baixar">Salvar e baixar PDF</button><button class="btn btn-ghost" type="button" data-pv="enviar">Salvar e enviar no WhatsApp</button><button class="btn btn-ghost" type="button" data-pv="ajustar">Ajustar</button><button class="btn btn-ghost" type="button" data-pv="fechar">Cancelar</button></div>${DOC.html(pv)}</section>` };
  const celular = () => matchMedia('(pointer:coarse)').matches && !!navigator.canShare;
  /* salva e já baixa ou envia; o WhatsApp abre antes de esperar o banco, para o navegador não bloquear a janela */
  const gravaPronto = async (base, acao) => {
    if (acao === 'enviar' && !celular() && digits(base.cliTel).length < 10) { alert('Preencha o WhatsApp com DDD para enviar.'); return false }
    const d = fechaDoc(base), id = D.novoId('documentos'), salvando = D.lote([['novo', 'documentos', id, d]]).then(() => true, err => { console.error(err); return false });
    const foi = acao === 'enviar' ? await enviaDoc(d) : (await DOC.baixar(d).catch(semPdf), false);
    if (!(await salvando)) { alert('O documento foi gerado, mas não ficou salvo no painel. Verifique a conexão e as regras do Firestore.'); return false }
    if (foi) await marcaEnviado({ ...d, id });
    return true;
  };
  const docItem = d => {
    const venc = d.tipo === 'cobranca' && d.status === 'aberta' && d.vencimento && d.vencimento < hoje(), passou = d.tipo === 'proposta' && ['emitido', 'enviado'].includes(d.status) && d.validade && d.validade < hoje(), prop = d.tipo === 'proposta', [cls, rot] = venc ? ['perdido', 'Vencida'] : passou ? ['perdido', 'Prazo encerrado'] : DST[d.status] || DST.emitido, T = DOC.TIPOS[d.tipo];
    if (!T) return '';
    const fechado = d.status === 'assinado' || d.status === 'aprovada' || d.status === 'paga' || d.tipo === 'recibo';
    return item('documentos', d, cls, d.cliNome || T.nome, meta(T.nome, d.numero, Number(d.valor) && brl(d.tipo === 'cobranca' ? DOC.totalDe(d) : d.valor), prop && Number(d.mensalidade) && brl(d.mensalidade) + '/mês', prop && 'válida até ' + fmtD(d.validade), ['cobranca', 'recibo'].includes(d.tipo) && DOC.forma(d), DOC.encargos(d).dias && d.tipo === 'cobranca' && 'atualizado ' + brl(DOC.encargos(d).total), d.tipo === 'cobranca' ? 'vence ' + fmtD(d.vencimento) : fmtD(d.data)), d.tipo === 'recibo' ? `<span class="stamp ${d.status === 'enviado' ? 'agendado' : 'novo'}">${d.status === 'enviado' ? 'Enviado' : 'Falta enviar'}</span>` : `<span class="stamp ${cls}">${rot}</span>`,
      `<p class="portfolio-copy">${esc(d.servico)}</p><button class="btn btn-primary btn-sm" data-doc="baixar">Baixar PDF</button><button class="btn btn-ghost btn-sm" data-doc="enviar">Enviar ao cliente</button>` +
      (d.tipo === 'cobranca' && d.status === 'aberta' ? '<button class="btn btn-ghost btn-sm" data-doc="pagar">Recebi o pagamento</button><button class="btn btn-ghost btn-sm" data-g="lembrar" type="button">Lembrar no WhatsApp</button>' + (d.usaSistema === 'sim' && venc ? '<button class="btn btn-ghost btn-sm" data-g="bloqueio" type="button">Avisar bloqueio</button>' : '') : '') +
      (d.tipo === 'cobranca' && d.status === 'paga' ? '<button class="btn btn-ghost btn-sm" data-doc="divisao">Ver divisão</button>' : '') +
      (fechado ? '' : '<button class="btn btn-ghost btn-sm" data-doc="editar">Editar</button>') +
      (prop && d.status !== 'recusada' && !data.documentos.some(x => x.propostaId === d.id) ? '<button class="btn btn-ghost btn-sm" data-g="aprova" type="button">Cliente aprovou: criar contrato</button>' : '') + (ASSINAVEIS.includes(d.tipo) && d.status !== 'cancelado' ? assinado(d) : '') +
      (['cobranca', 'recibo'].includes(d.tipo) ? '' : `<select class="input sel" data-act="status" aria-label="Situação">${opts(prop ? { emitido: 'Emitida', enviado: 'Enviada', aprovada: 'Aprovada', recusada: 'Recusada' } : { emitido: 'Emitido', enviado: 'Enviado', assinado: 'Assinado', cancelado: 'Cancelado' }, d.status)}</select>`));
  };
  let pagasAberto = false;
  const telaPagamentos = () => {
    const docs = vis(data.documentos), recibos = docs.filter(d => d.tipo === 'recibo' && (d.pagoEm || d.data || '').startsWith(mes)).sort((a, b) => String(a.cliNome).localeCompare(String(b.cliNome)));
    const abertas = docs.filter(d => d.tipo === 'cobranca' && d.status === 'aberta').sort((a, b) => String(a.vencimento).localeCompare(String(b.vencimento))), atras = abertas.filter(d => d.vencimento < hoje()), aVencer = abertas.filter(d => !(d.vencimento < hoje()));
    const falta = recibos.filter(d => d.status !== 'enviado'), enviados = recibos.filter(d => d.status === 'enviado'), semGerar = comPlano().filter(c => jaCliente(c, mes) && devidoEm(c, mes) && !docMens(c, mes));
    const card = (t, v, c) => `<div class="stat-card"><span class="stat-label">${t}</span><span class="stat-value sm ${c}">${v}</span></div>`;
    const sec = (t, l) => l.length ? `<h2 class="sec-title">${t} (${l.length})</h2>` + l.map(docItem).join('') : '';
    const fechadas = docs.filter(d => d.tipo === 'cobranca' && d.status !== 'aberta' && (d.pagoEm || d.data || '').startsWith(mes));
    return head('Cobranças e recibos', 'Crie cobranças e recibos, veja quem pagou e quais recibos faltam enviar.') + avisoRegras('documentos') +
      (dv && ['cobranca', 'recibo'].includes(dv.tipo) ? formDoc() : `<div class="tk-topo"><button class="btn btn-primary" type="button" data-doc-tipo="cobranca">${ic('plus')} Nova cobrança</button><button class="btn btn-ghost" type="button" data-doc-tipo="recibo">${ic('plus')} Novo recibo</button></div>`) +
      `<div class="fgrid"><input class="input" type="month" id="mes" value="${esc(mes)}" aria-label="Mês"></div><div class="cards-grid finance-cards">${card('Pagaram no mês', recibos.length, 'agendado')}${card('Não pagaram', abertas.length, 'contatado')}${card('Atrasados', atras.length, 'neg')}${card('Recibos a enviar', falta.length, 'novo')}</div>` +
      (semGerar.length ? `<div class="portfolio-import"><span>${semGerar.length} cliente(s) com mensalidade ainda sem cobrança neste mês.</span><button class="btn btn-ghost btn-sm" type="button" data-go="mensalidades">Gerar cobranças</button></div>` : '') +
      sec('Atrasados', atras) + sec('Aguardando pagamento', aVencer) + sec('Pagaram: falta enviar o recibo', falta) +
      (abertas.length || falta.length ? '' : empty('Nada pendente por aqui.')) +
      `<details class="novo" data-pagas${pagasAberto || q ? ' open' : ''}><summary>Cobranças pagas com recibo enviado (${enviados.length})</summary><div class="imp-body">${enviados.length ? enviados.map(docItem).join('') : '<p class="portfolio-copy">Nenhuma neste mês.</p>'}</div></details>` +
      (fechadas.length ? `<details class="novo"><summary>Cobranças encerradas no mês (${fechadas.length})</summary><div class="imp-body">${fechadas.map(docItem).join('')}</div></details>` : '');
  };
  const telaContratos = () => {
    const l = vis(data.documentos).filter(d => d.tipo === 'contrato');
    return head('Contratos', 'Escolha o cliente para gerar o contrato. Depois, baixe ou envie o PDF.') + avisoRegras('documentos') +
      (dv && dv.tipo === 'contrato' ? formDoc() : pv ? blocoPronto() : `<div class="fgrid"><select class="input" id="novoContrato" aria-label="Novo contrato"><option value="">Novo contrato para o cliente…</option>${data.clientes.map(c => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('')}</select></div>`) +
      '<h2 class="sec-title">Contratos emitidos</h2>' + (l.length ? l.map(docItem).join('') : empty('Nenhum contrato ainda. Escolha um cliente acima.'));
  };
  const avisoRegras = c => semAcesso[c] ? '<div class="aviso">O banco de dados ainda não liberou esta área. Publique as novas regras do Firestore para salvar aqui. O PDF pode ser baixado mesmo assim.</div>' : '';
  const telaDocs = () => {
    const abas = `<div class="abas" role="group" aria-label="Partes de Documentos">${[['docs', 'Documentos'], ['ex', 'Exemplos']].map(([k, t]) => `<button class="aba${docAba === k ? ' on' : ''}" type="button" data-docaba="${k}" aria-pressed="${docAba === k}">${t}</button>`).join('')}</div>`;
    const topo = head('Documentos', 'Contratos e termos em PDF, já com os dados da Orvyn e do cliente.') + abas;
    if (docAba === 'ex') return topo + `<p class="portfolio-copy sec-txt">Um PDF completo de cada documento, com dados fictícios. Abre em outra aba e nada é salvo.</p><div class="doc-tipos">${Object.entries(DOC.TIPOS).map(([k, t]) => `<button class="doc-tipo" type="button" data-exemplo="${k}">${ic(t.ico)}<b>${t.nome}</b><small>Ver exemplo preenchido</small></button>`).join('')}</div>`;
    const meus = data.documentos.filter(d => TERMOS.includes(d.tipo)), l = vis(meus).filter(d => df === 'todos' || (df === 'falta' ? faltaAssinar(d) : d.tipo === df)), nf = meus.filter(faltaAssinar).length;
    return topo + avisoRegras('documentos') +
      `<div class="painel-form"><h2>Novo documento</h2><p>Escolha o cliente e depois o documento: ele sai pronto para conferir. Sem cliente, abre em branco.</p><div class="campos"><label class="campo">Cliente<select class="input" id="docCli"><option value="">Sem cliente, vou digitar os dados</option>${data.clientes.map(c => `<option value="${esc(c.id)}"${c.id === docCli ? ' selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label></div>
      <div class="doc-tipos">${TERMOS.map(k => { const t = DOC.TIPOS[k], on = (pv || (dv && !dv.id ? dv : {})).tipo === k; return `<button class="doc-tipo${on ? ' on' : ''}" type="button" data-doc-tipo="${k}">${ic(t.ico)}<b>${t.nome}</b><small>${t.desc}</small></button>` }).join('')}</div></div>` + (dv && TERMOS.includes(dv.tipo) ? formDoc() : pv ? blocoPronto() : '') +
      `<h2 class="sec-title">Emitidos</h2><div class="chips">${['todos', ...TERMOS].map(k => { const n = meus.filter(d => k === 'todos' || d.tipo === k).length; return k === 'todos' || n ? `<button class="chip${k === df ? ' on' : ''}" data-df="${k}">${k === 'todos' ? 'Todos' : DOC.TIPOS[k].nome} (${n})</button>` : '' }).join('')}${nf || df === 'falta' ? `<button class="chip${df === 'falta' ? ' on' : ''}" data-df="falta">Falta assinar (${nf})</button>` : ''}</div>` +
      (l.length ? l.map(docItem).join('') : empty('Nenhum documento aqui ainda. Escolha um modelo acima para criar o primeiro.'));
  };
  const cfgForm = (id, tit, desc, campos) => { const x = cfgDe(id); return `<form class="painel-form" data-cfg="${id}"><h2>${tit}</h2><p>${desc}</p><div class="campos">${campos.map(([n, r, t, p]) => campo(n, r, t, x[n] ?? p ?? '', n === 'ativo' ? { nao: 'Não', sim: 'Sim' } : undefined)).join('')}</div><div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar</button></div></form>` };
  const SOCIO = [['nome', 'Nome completo *'], ['cpf', 'CPF *'], ['endereco', 'Endereço (rua, número e bairro)'], ['cidade', 'Cidade/UF'], ['email', 'E-mail', 'email'], ['tel', 'WhatsApp', 'tel']];
  /* planos da mensalidade: o que se oferece e o desconto de cada um (o Mensal vale sempre) */
  const planosCfg = () => { const x = cfgDe('planos'); return [['Mensal', 1, 0], ['Trimestral', 3, 2], ['Semestral', 6, 4], ['Anual', 12, 8]].map(([n, m, dc]) => ({ n, m, dc: m === 1 ? 0 : Math.min(100, Math.max(0, Number(x['dc' + m] ?? dc) || 0)), on: m === 1 || (x['on' + m] || 'sim') === 'sim' })) };
  const formPlanos = () => `<form class="painel-form" data-cfg="planos"><h2>Planos e descontos</h2><p>Desconto para quem paga a mensalidade adiantada. Vale para as próximas propostas e contratos, e dá para ligar ou desligar em cada um.</p><div class="campos">${planosCfg().filter(p => p.m > 1).map(p => campo('on' + p.m, `Oferecer ${p.n}`, 'opcao', p.on ? 'sim' : 'nao', SN) + campo('dc' + p.m, `Desconto ${p.n} (%)`, 'numero', p.dc)).join('')}</div><div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar</button></div></form>`;
  const camposPlanos = () => `<h3>Planos da mensalidade para este cliente</h3>${planosCfg().filter(p => p.m > 1).map(p => { const salvo = (dv.planos || []).find(i => i.m === p.m); return campo('of' + p.m, `Oferecer ${p.n} (${(salvo || p).dc}% de desconto)`, 'opcao', dv['of' + p.m] || (dv.planos ? (salvo ? 'sim' : 'nao') : p.on ? 'sim' : 'nao'), SN) }).join('')}${campo('planoEscolhido', 'Opção escolhida (fica em destaque no PDF)', 'opcao', dv.planoEscolhido || '', { '': 'Cliente ainda vai escolher', Mensal: 'Mensal', Trimestral: 'Trimestral', Semestral: 'Semestral', Anual: 'Anual' })}`;
  const taxasCfg = () => { const x = cfgDe('taxas'); return Object.fromEntries(Object.entries(DOC.ASAAS).map(([k, v]) => [k, typeof v === 'number' ? Number(x[k] ?? v) || 0 : x[k] || v])) };
  const formTaxas = () => { const t = taxasCfg(); return `<form class="painel-form" data-cfg="taxas"><h2>Taxas do Asaas</h2><p>Tabela padrão do site do Asaas (sem a promoção dos 3 primeiros meses). Confira as da sua conta em Menu do usuário, Taxas. O link de pagamento segue a taxa da forma que o cliente escolher.</p><div class="campos">${[['pix', 'Pix (R$)'], ['boleto', 'Boleto pago (R$)'], ['debPct', 'Débito (%)'], ['debFix', 'Débito: valor fixo (R$)'], ['cred1', 'Crédito à vista (%)'], ['cred6', 'Crédito 2 a 6x (%)'], ['cred12', 'Crédito 7 a 12x (%)'], ['cred21', 'Crédito 13 a 21x (%)'], ['credFix', 'Crédito: valor fixo (R$)']].map(([k, n]) => campo(k, n, 'numero', t[k])).join('')}${campo('repCartao', 'Cobrar taxa do cartão do cliente', 'opcao', t.repCartao, SN)}${campo('repBoleto', 'Cobrar taxa do boleto do cliente', 'opcao', t.repBoleto, SN)}</div><div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar</button></div></form>` };
  const telaConfig = () => {
    const aparelho = () => `<section class="painel-form"><h2>Este aparelho</h2><p>Vale só neste navegador e é salvo na hora.</p><div class="campos">
      ${campo('p_tema', 'Tema', 'opcao', document.documentElement.dataset.theme === 'escuro' ? 'escuro' : 'claro', { claro: 'Claro', escuro: 'Escuro' })}
      ${campo('p_inicio', 'Ao abrir o painel, mostrar', 'opcao', prefs.inicio || 'ultima', { ultima: 'A última tela usada', inicio: 'O início' })}
      ${campo('p_lista', 'Listas', 'opcao', prefs.lista || 'cartoes', { cartoes: 'Em cartões', linhas: 'Uma por linha' })}</div></section>`;
    if (papel === 'vendas') return head('Configurações', 'Como o painel aparece neste aparelho.') + aparelho() + formAniv();
    const outro = eu === 'dalton' ? 'guilherme' : 'dalton';
    const secs = {
      aparelho: ['Este aparelho', 'Tema, tela inicial e listas', aparelho],
      planos: ['Planos e descontos', 'Mensal, trimestral, semestral e anual', formPlanos],
      taxas: ['Taxas de pagamento', 'Asaas: boleto e cartão', formTaxas],
      empresa: ['Empresa e contratos', 'Dados da Orvyn, prazos, multa e juros', () => cfgForm('agencia', 'Orvyn', 'Sem CNPJ, os contratos saem em nome dos sócios. Quando ele sair, preencha razão social, CNPJ e endereço: os novos documentos saem em nome da empresa.', CAMPOS_AG)],
      eu: ['Meus dados', 'Aparecem nos documentos que você assina', () => cfgForm(eu, 'Meus dados', 'Aparecem nos documentos que você assina.', SOCIO)],
      socio: [`Dados de ${PESSOAS[outro]}`, 'Para os contratos assinados pelos dois', () => cfgForm(outro, `Dados de ${PESSOAS[outro]}`, 'Necessários para os contratos assinados pelos dois.', SOCIO)],
      repasse: ['Repasses', 'Dia de pagar os sócios e a Maria', () => cfgForm('repasse', 'Repasse aos sócios e à Maria', 'Ligado: o lucro e a comissão de cada mês são pagos juntos no mês seguinte, no dia escolhido. O Início lembra vocês.', [['ativo', 'Pagar em dia fixo', 'opcao', 'nao'], ['dia', 'Dia do mês (1 a 28)', 'numero', '10']])],
      aniv: ['Aniversários', 'Datas da equipe e cartão de parabéns', formAniv],
    copia: ['Cópia de segurança', 'Baixar tudo o que está no painel', () => `<section class="painel-form"><h2>Cópia de segurança</h2><p>Baixa um arquivo com tudo o que está no painel. Ele tem CPF, endereço e contratos dos clientes: guarde em um lugar só de vocês e não envie por mensagem.</p><div id="bkpArea">${bkpHtml()}</div></section>`]
    };
    const s = secs[cfgSec];
    return head('Configurações', 'O que você salva aqui entra sozinho nos contratos, cobranças e recibos.') + avisoRegras('config') + (s
      ? `<button class="btn btn-ghost btn-sm cfg-volta" type="button" data-cfgsec="">← Voltar</button>` + s[2]()
      : `<div class="cfg-grid">${Object.entries(secs).map(([k, [t, d]]) => `<button class="cfg-card" type="button" data-cfgsec="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`);
  };
  /* ---------- aniversários ---------- */
  const TIME = { dalton: 'Dalton', guilherme: 'Guilherme', vendas: 'Vendas' };
  const MSG_ANIV = { equipe: 'É um orgulho ter você no nosso time. Que o seu novo ciclo venha cheio de saúde, alegria e grandes conquistas!', cliente: 'Obrigado por fazer parte da nossa história. Desejamos muita saúde, sucesso e um novo ciclo cheio de conquistas!' };
  const msgAniv = k => String(cfgDe('aniversarios')['msg_' + k] || '').trim() || MSG_ANIV[k];
  const formAniv = () => { const x = cfgDe('aniversarios'); return `<form class="painel-form" data-aniv><h2>${papel === 'vendas' ? 'Meu aniversário' : 'Aniversários da equipe'}</h2><p>O Início avisa 7 dias antes. O cartão é montado sozinho, com a marca da Orvyn, o nome e a mensagem.${papel === 'vendas' ? '' : ' A data de nascimento dos clientes fica no cadastro de cada um.'}</p><div class="campos">${Object.entries(TIME).filter(([k]) => papel !== 'vendas' || k === 'vendas').map(([k, n]) => `<h3>${n}</h3>${campo(k + '_nome', 'Nome no cartão', '', x[k + '_nome'] || (k === 'vendas' ? 'Maria' : n))}${campo(k + '_nasc', 'Data de nascimento', 'data', x[k + '_nasc'] || '')}${campo(k + '_tel', 'WhatsApp com DDD', 'tel', x[k + '_tel'] || '')}`).join('')}${papel === 'vendas' ? '' : `<h3>Mensagem do cartão</h3>${campo('msg_equipe', 'Para a equipe', 'area', msgAniv('equipe'))}${campo('msg_cliente', 'Para os clientes', 'area', msgAniv('cliente'))}`}</div>${papel === 'vendas' ? '' : '<div class="lead-ctl"><button class="btn btn-ghost btn-sm" type="button" data-ver-cartao="equipe">Ver cartão da equipe</button><button class="btn btn-ghost btn-sm" type="button" data-ver-cartao="cliente">Ver cartão de cliente</button></div>'}<div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar</button></div></form>` };
  const diasAte = nasc => { const h = new Date(hoje() + 'T12:00:00Z'), [, m, d] = nasc.split('-').map(Number), em = a => new Date(Date.UTC(a, m - 1, Math.min(d, new Date(Date.UTC(a, m, 0)).getUTCDate()), 12)); let p = em(h.getUTCFullYear()); if (p < h) p = em(h.getUTCFullYear() + 1); return Math.round((p - h) / 864e5) };
  const aniversariantes = () => { const x = cfgDe('aniversarios'); return [
    ...Object.keys(TIME).map(k => ({ id: 't:' + k, nome: x[k + '_nome'] || TIME[k], nasc: x[k + '_nasc'], tel: x[k + '_tel'], quem: 'Equipe' })),
    ...mineOf(data.clientes).filter(c => c.situacao !== 'inativo').map(c => ({ id: c.id, nome: c.tipo === 'pj' ? c.representante || c.nome : c.nome, nasc: c.nascimento, tel: c.tel, quem: 'Cliente' }))
  ].filter(p => p.nasc).map(p => ({ ...p, dias: diasAte(p.nasc) })) };
  const blocoAniv = () => { const l = aniversariantes().filter(p => p.dias <= 7).sort((a, b) => a.dias - b.dias); return l.length ? '<h2 class="sec-title">Aniversários</h2>' + l.map(p => `<article class="lead st-${p.dias ? 'agendado' : 'contatado'}"><div class="lead-top"><div><h3>${esc(p.nome)}</h3><div class="lead-meta">${p.quem} · ${p.dias ? 'em ' + p.dias + ' dia(s)' : 'é hoje'}</div></div></div>${p.dias ? '' : `<div class="lead-ctl"><button class="btn btn-primary btn-sm" type="button" data-parabens="${esc(p.id)}">Enviar parabéns</button></div>`}<div class="lead-ctl"><button class="btn btn-ghost btn-sm" type="button" data-ver-cartao="${esc(p.id)}">Ver cartão</button></div></article>`).join('') : '' };
  const imagem = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src });
  /* símbolo da Orvyn (mesmo desenho do favicon.svg), num quadro de 6786 por 4056 */
  const MARCA = ['M1482.86 2235.75l-1376.35 0 -106.51 -230.37 668.08 -389.08 -22.68 139.44 -335.84 165.15 1173.31 -320.26 856.47 -229.48 0 1834.21 1470.71 0 636.82 -367.67 963.69 -258.22 0 657.83 -1418.71 819.05 -1655.79 0 -45.84 0c-149.12,0 -283.66,-36.36 -403.71,-109.08 -119.98,-72.74 -217.29,-170.04 -291.83,-291.87 -74.56,-121.83 -111.82,-257.28 -111.82,-406.39l0 -1013.25z', 'M5303.35 1820.6l1376.34 0 106.51 230.37 -668.07 389.08 22.68 -139.44 335.84 -165.15 -1173.31 320.26 -856.47 229.48 0 -1834.21 -1470.72 0 -636.81 367.67 -963.7 258.22 0 -657.83 1418.71 -819.05 1655.79 0 45.84 0c149.12,0 283.67,36.36 403.71,109.08 119.99,72.74 217.29,170.04 291.84,291.87 74.55,121.83 111.82,257.28 111.82,406.39l0 1013.25z'];
  const cartao = async p => {
    await Promise.all(['900 90px Orbitron', '700 40px Orbitron', '400 36px Inter', '600 36px Inter'].map(f => document.fonts.load(f))).catch(() => {});
    const cv = document.createElement('canvas'); cv.width = cv.height = 1080; const g = cv.getContext('2d'), LILAS = '#A78BFA', LIMA = '#B7FF44', CLARO = '#E8E5F0';
    const simbolo = (x, y, larg, alfa) => { g.save(); g.translate(x, y); g.scale(larg / 6786, larg / 6786); g.globalAlpha = alfa; [LILAS, LIMA].forEach((c, i) => { g.fillStyle = c; g.fill(new Path2D(MARCA[i])) }); g.restore() };
    const cabe = (t, peso, tam, fonte, larg) => { do g.font = `${peso} ${tam}px ${fonte}`; while (g.measureText(t).width > larg && (tam -= 2) > 20); return tam };
    const quebra = (t, larg) => t.split(/\s+/).reduce((l, w) => { const n = l.length - 1, j = l[n] ? l[n] + ' ' + w : w; if (g.measureText(j).width > larg && l[n]) l.push(w); else l[n] = j; return l }, ['']);
    const fundo = g.createLinearGradient(0, 0, 1080, 1080); fundo.addColorStop(0, '#2A1B58'); fundo.addColorStop(.5, '#1C1338'); fundo.addColorStop(1, '#0F0A20'); g.fillStyle = fundo; g.fillRect(0, 0, 1080, 1080);
    simbolo(-190, 215, 1460, .055);
    /* confetes: sempre nas mesmas posições, só nas bordas, longe do texto */
    [[92, 120, 0], [190, 62, 2], [60, 260, 1], [150, 330, 3], [70, 455, 2], [990, 130, 1], [900, 66, 3], [1022, 268, 0], [935, 340, 2], [1010, 470, 3], [66, 690, 0], [1016, 676, 1], [80, 850, 3], [1000, 850, 0], [150, 965, 1], [930, 965, 2], [330, 60, 1], [750, 58, 0]].forEach(([x, y, k], i) => {
      g.save(); g.translate(x, y); g.rotate(i * .9); g.fillStyle = g.strokeStyle = [LIMA, LILAS, CLARO][i % 3]; g.lineWidth = 6;
      if (k === 0) g.fillRect(-15, -6, 30, 12); else if (k === 1) { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill() } else if (k === 2) { g.beginPath(); g.moveTo(0, -14); g.lineTo(13, 10); g.lineTo(-13, 10); g.fill() } else { g.beginPath(); g.arc(0, 0, 16, 0, 3.6); g.stroke() }
      g.restore();
    });
    simbolo(420, 118, 240, 1);
    g.textAlign = 'center';
    g.fillStyle = CLARO; g.font = '700 38px Orbitron, sans-serif'; g.fillText('FELIZ', 540, 372);
    g.fillStyle = LIMA; cabe('ANIVERSÁRIO', 900, 104, 'Orbitron, sans-serif', 860); g.fillText('ANIVERSÁRIO', 540, 480);
    g.fillStyle = LILAS; g.fillRect(480, 520, 120, 6);
    g.fillStyle = '#FFFFFF'; cabe(p.nome, 700, 68, 'Orbitron, sans-serif', 840); g.fillText(p.nome, 540, 625);
    const msg = msgAniv(p.quem === 'Equipe' ? 'equipe' : 'cliente'); let tam = 36, ls;
    do { g.font = `400 ${tam}px Inter, sans-serif`; ls = quebra(p.msg || msg, 760) } while (ls.length * tam * 1.45 > 215 && (tam -= 2) > 18);
    g.fillStyle = CLARO; ls.forEach((l, i) => g.fillText(l, 540, 705 + i * tam * 1.45));
    const logo = await imagem('logo-slogan.svg'), lw = 300; g.drawImage(logo, 540 - lw / 2, 930, lw, lw * 58.7192 / 204.575);
    return new Promise(ok => cv.toBlob(ok, 'image/png'));
  };
  /* prévia do cartão, ali mesmo na tela */
  $('#main').addEventListener('click', async e => {
    const b = e.target.closest('[data-ver-cartao]'); if (!b) return;
    const k = b.dataset.verCartao, cx = b.closest('form, .lead'), aberta = cx.querySelector('.cartao-prev'), mesma = aberta && aberta.dataset.k === k; if (aberta) aberta.remove(); if (mesma) return;
    const area = cx.querySelector(`[name="msg_${k}"]`), p = area ? { nome: k === 'equipe' ? 'Nome da pessoa' : 'Nome do cliente', quem: k === 'equipe' ? 'Equipe' : 'Cliente', msg: area.value.trim() } : aniversariantes().find(x => x.id === k); if (!p) return;
    b.disabled = true;
    try { const i = new Image(); i.className = 'cartao-prev'; i.dataset.k = k; i.alt = `Cartão de aniversário para ${p.nome}`; i.src = URL.createObjectURL(await cartao(p)); i.onload = () => URL.revokeObjectURL(i.src); cx.append(i) } catch (err) { console.error(err); alert('Não foi possível gerar o cartão.') }
    b.disabled = false;
  });
  $('#main').addEventListener('click', async e => {
    const b = e.target.closest('[data-parabens]'); if (!b) return;
    const p = aniversariantes().find(x => x.id === b.dataset.parabens); if (!p) return;
    const texto = `Feliz aniversário, ${p.nome.split(' ')[0]}! 🎉\n\n${msgAniv(p.quem === 'Equipe' ? 'equipe' : 'cliente')}\n\nCom carinho, equipe Orvyn 💜`;
    try {
      const file = new File([await cartao(p)], 'parabens.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file], text: texto });
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
      if (digits(p.tel).length >= 10) window.open(wa(phone(p.tel), texto), '_blank');
      alert('O cartão foi baixado. Anexe a imagem na conversa do WhatsApp.');
    } catch (err) { if (err.name !== 'AbortError') { console.error(err); alert('Não foi possível gerar o cartão.') } }
  });
  $('#main').addEventListener('submit', async e => {
    const f = e.target.closest('[data-aniv]'); if (!f) return;
    e.preventDefault(); const bt = f.querySelector('[type=submit]'), o = { ...cfgDe('aniversarios') }; delete o.id; bt.disabled = true;
    try {
      f.querySelectorAll('input, textarea').forEach(el => { o[el.name] = el.value.trim() });
      document.activeElement.blur(); await D.set('config', 'aniversarios', o); bt.textContent = 'Salvo ✓'; bt.disabled = false;
    } catch (err) { console.error(err); bt.disabled = false; alert('Não foi possível salvar. Verifique a conexão e tente de novo.') }
  });

  /* ---------- mensagens prontas e indicações (só sócios) ---------- */
  /* chave: [título, texto padrão, grupo]; o texto salvo no painel vale no lugar do padrão */
  const MODELOS_MSG = {
    dados: ['Pedir dados para contratação', 'Olá, {nome}! Para darmos início à sua contratação, preciso de algumas informações para o contrato.\n\n📝 Preencha seus dados neste formulário:\n{link}\n\nCom essas informações, preparo o contrato para revisão e assinatura. Obrigado! 🤝', 'venda'],
    proposta: ['Enviar proposta', 'Olá, {nome}! Tudo bem? Aqui é da Orvyn.\n\nSegue em anexo a sua proposta de {servico}. Nela estão o que será feito, os valores, o prazo e as formas de pagamento.\n\nQualquer dúvida ou ajuste, é só responder por aqui. Se estiver tudo certo, me avise que já preparo o contrato. 🚀', 'venda'],
    retorno: ['Cobrar retorno da proposta', 'Olá, {nome}! Aqui é da Orvyn. Conseguiu ver a nossa proposta?\n\nSe quiser mudar algo no escopo, no prazo ou na forma de pagamento, me diga e a gente ajusta com você.', 'venda'],
    contrato: ['Contrato para assinatura', 'Olá, {nome}! Que bom ter você com a gente. 🤝\n\nSegue em anexo o contrato para leitura e assinatura. Confira os seus dados, o que será entregue, os valores e os prazos.\n\nDepois de assinar, me envie por aqui. Se ficar alguma dúvida em qualquer cláusula, eu explico.', 'venda'],
    termo: ['Enviar outros documentos', 'Olá, {nome}! Aqui é da Orvyn. Segue o documento: {documento} {numero}. Leia com calma e, estando de acordo, assine e me devolva por aqui. Qualquer dúvida, é só responder.', 'venda'],
    boasvindas: ['Boas-vindas', '{saudacao}, {nome}! Seja bem-vindo(a) à Orvyn. 💜\n\nO seu projeto já está na nossa agenda. Os próximos passos são: receber os materiais, montar a primeira versão e ajustar com você até a aprovação.\n\nPode falar com a gente por aqui sempre que precisar.', 'projeto'],
    materiais: ['Pedir materiais', 'Olá, {nome}! Para o projeto andar no prazo, preciso destes materiais:\n\n• Logotipo e cores da marca\n• Textos ou informações dos serviços\n• Fotos e vídeos\n• Acessos (domínio, redes ou sistema), se houver\n\nPode enviar por aqui ou nesta pasta: {pasta}', 'projeto'],
    andamento: ['Atualização do projeto', '{saudacao}, {nome}! Passando para te atualizar: o seu projeto ({servico}) está em andamento.\n\nAssim que a próxima etapa estiver pronta, te envio para avaliar. Se surgiu alguma ideia ou mudança, me conte agora que fica mais fácil incluir.', 'projeto'],
    aprovacao: ['Pedir aprovação', '{saudacao}, {nome}! A versão para avaliação está pronta. 🎉\n\nVeja com calma, no celular e no computador, e me envie os ajustes juntos, em uma única lista. Se estiver tudo certo, é só responder \"aprovado\".', 'projeto'],
    entregue: ['Projeto entregue', '{nome}, o seu projeto está entregue! 🚀\n\nObrigado pela confiança durante todo o processo. Recomendo trocar as senhas que você recebeu e guardar os arquivos em um lugar seguro.\n\nSe notar qualquer problema, me chame por aqui.', 'projeto'],
    avaliacao: ['Pedir avaliação', '{saudacao}, {nome}! A sua opinião é muito importante para a gente: como foi trabalhar com a Orvyn?\n\nResponda por aqui mesmo, em poucas palavras, com uma nota de 1 a 5. Podemos usar o seu comentário no nosso site?', 'relacao'],
    indicacao: ['Pedir indicação', 'Olá, {nome}! Ficamos felizes em cuidar do seu projeto. Se você conhece alguém que precise de site, sistema, design ou vídeo, pode passar o nosso contato?\n\nVamos atender com o mesmo cuidado. Obrigado! 💜', 'relacao'],
    novidade: ['Oferecer novo serviço', '{saudacao}, {nome}! Aqui é {atendente}, da Orvyn. Estava revendo o seu projeto e pensei em alguns próximos passos que podem trazer mais resultado.\n\nPosso te mandar as ideias por aqui, sem compromisso?', 'relacao'],
    sumido: ['Retomar contato', '{saudacao}, {nome}! Faz um tempo que não nos falamos. Como estão as coisas por aí?\n\nSe precisar atualizar algo no seu projeto ou tirar uma ideia do papel, conte com a gente.', 'relacao']
  };
  const GRUPOS_MSG = { venda: 'Proposta e contrato', projeto: 'Andamento do projeto', relacao: 'Relacionamento', cobranca: 'Cobrança' };
  const VARS_MSG = ['saudacao', 'nome', 'atendente', 'servico', 'valor', 'mensalidade', 'pasta', 'link'], VARS_SO = { proposta: ['nome', 'servico', 'valor', 'mensalidade', 'validade', 'numero'], contrato: ['nome', 'servico', 'valor', 'mensalidade', 'numero'], termo: ['nome', 'documento', 'numero', 'servico'], retorno: ['saudacao', 'nome', 'atendente'] };
  const VARS_PDF = ['nome', 'descricao', 'valor', 'competencia', 'vencimento_data', 'vencimento_relativo', 'pagamento', 'aviso_bloqueio', 'rodape_automatico'];
  const modelosMsg = () => papel === 'vendas' ? MODELOS_MSG : { ...MODELOS_MSG, ...Object.fromEntries(Object.entries(MODELOS_PDF).map(([k, [t, x]]) => [k, [t, x, 'cobranca']])) };
  const chaveMsg = k => k === 'dados' ? 'dados_v2' : k;
  const textoMsg = k => cfgDe('mensagens')[chaveMsg(k)] || modelosMsg()[k][1];
  const trocaVars = (t, v) => { const x = { saudacao: saud(), atendente: nome, ...v }; return semNome(t, x.nome).replace(/\{(\w+)\}/g, (m, k) => x[k] ?? m) };
  const prim = n => String(n || '').trim().split(/\s+/)[0];
  /* o primeiro nome vai depois do #, então não chega ao servidor; a página da ficha usa para cumprimentar */
  const linkFicha = n => new URL('cadastro', location.href).href + (prim(n) ? '#' + encodeURIComponent(prim(n)) : '');
  let msgCli = '', msgNovo = { nome: '', tel: '' }, fMsg = 'venda', fichaNova = { nome: '', tel: '' }; const rasc = {}; /* rasc = textos mudados e ainda não salvos */
  const alvoMsg = () => { const c = data.clientes.find(x => x.id === msgCli); return c ? { nome: c.tipo === 'pj' ? c.representante || c.nome : c.nome, tel: c.tel, c } : { ...msgNovo, c: {} } };
  const varsMsg = () => { const { nome: n, c } = alvoMsg(); return { nome: prim(n), servico: c.descricao || 'um projeto digital', projeto: c.descricao || 'a definir', valor: Number(c.valorProjeto) ? brl(c.valorProjeto) : 'a definir', mensalidade: Number(c.valorPlano) ? brl(c.valorPlano) + '/mês' : 'a definir', pasta: c.pasta || '(envio o link em seguida)', link: linkFicha(n) } };
  const cartaoMsg = (k, t, padrao) => { const txt = rasc[k] ?? textoMsg(k), pdf = !!MODELOS_PDF[k], junto = pdf || ['proposta', 'contrato', 'termo'].includes(k); return `<section class="painel-form" data-modelo="${k}"><h2>${t}</h2>${junto ? '<p>Este texto também acompanha o PDF quando você clica em enviar.</p>' : ''}<div class="msg-ed"><div><textarea class="input textarea" rows="9" aria-label="${t}">${esc(txt)}</textarea><div class="msg-vars"><span>Inserir:</span>${(pdf ? VARS_PDF : VARS_SO[k] || VARS_MSG).map(v => `<button type="button" data-var="${v}">{${v}}</button>`).join('')}</div></div>${pdf ? '' : `<p class="msg-prev" data-previa aria-label="Como o cliente vai ver">${esc(trocaVars(txt, varsMsg()))}</p>`}</div><div class="lead-ctl">${junto ? '' : '<button class="btn btn-primary btn-sm" type="button" data-msg="zap">Enviar no WhatsApp</button><button class="btn btn-ghost btn-sm" type="button" data-msg="copiar">Copiar</button>'}${papel === 'vendas' ? '' : '<button class="btn btn-ghost btn-sm" type="button" data-msg="salvar">Salvar texto</button>'}${txt === padrao ? '' : '<button class="btn btn-ghost btn-sm" type="button" data-msg="padrao">Usar o texto original</button>'}</div></section>` };
  const telaModelos = () => { const l = Object.entries(modelosMsg()); return head('Mensagens prontas', 'Para quem já está negociando ou é cliente. Escolha a pessoa, ajuste o texto e envie.') +
    `<div class="painel-form"><h2>Para quem</h2><div class="campos"><label class="campo">Cliente<select class="input" id="msgCli"><option value="">Ainda não é cliente</option>${mineOf(data.clientes).map(c => `<option value="${esc(c.id)}"${c.id === msgCli ? ' selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>${data.clientes.some(c => c.id === msgCli) ? '' : `<label class="campo">Nome<input class="input" data-msgnovo="nome" value="${esc(msgNovo.nome)}"></label><label class="campo">WhatsApp com DDD<input class="input" type="tel" data-msgnovo="tel" value="${esc(msgNovo.tel)}"></label>`}</div></div>` +
    `<div class="chips">${Object.entries(GRUPOS_MSG).filter(([g]) => l.some(([, m]) => m[2] === g)).map(([g, t]) => `<button class="chip${g === fMsg ? ' on' : ''}" type="button" data-fmsg="${g}">${t}</button>`).join('')}</div>` +
    l.filter(([, m]) => m[2] === fMsg).map(([k, [t, x]]) => cartaoMsg(k, t, x)).join('') };
  const abreZap = (tel, t) => window.open(digits(tel).length >= 10 ? wa(phone(tel), t) : 'https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  const copia = (b, t) => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { const r = b.textContent; b.textContent = 'Copiado ✓'; setTimeout(() => { b.textContent = r }, 1500) }).catch(() => prompt('Copie o texto abaixo:', t));
  $('#main').addEventListener('input', e => {
    const n = e.target.dataset.msgnovo, sec = e.target.closest('[data-modelo]'), fc = e.target.dataset.fichanova;
    if (fc) fichaNova[fc] = e.target.value;
    if (n) msgNovo[n] = e.target.value;
    if (sec && e.target.matches('textarea')) rasc[sec.dataset.modelo] = e.target.value;
    if (n || sec) (sec ? [sec] : $$('[data-modelo]')).forEach(x => { const p = x.querySelector('[data-previa]'); if (p) p.textContent = trocaVars(x.querySelector('textarea').value, varsMsg()) });
  });
  const telaIndic = () => { const x = cfgDe('indicacoes'), pct = Number(x.pct ?? 10) || 0, l = mineOf(data.clientes).filter(c => c.indicadoPor);
    return head('Indicações', 'Vem do campo "Indicado por" no cadastro do cliente.') +
    `<div class="fgrid"><label class="campo">Desconto para quem foi indicado (%)<input class="input" type="number" min="0" max="100" id="pctIndic" value="${pct}"></label></div>` +
    (l.map(c => `<article class="lead st-${c.descIndic ? 'agendado' : 'novo'}"><div class="lead-top"><div><h3>${esc(c.indicadoPor)} indicou ${esc(c.nome)}</h3><div class="lead-meta">${c.descIndic ? 'Desconto já usado' : `Desconto de ${pct}%${Number(c.valorProjeto) ? ': ' + brl(c.valorProjeto * pct / 100) : ''}`}</div></div></div><div class="lead-ctl"><button class="btn btn-ghost btn-sm" type="button" data-indic="${esc(c.id)}">${c.descIndic ? 'Desfazer' : 'Marcar como usado'}</button></div></article>`).join('') || empty('Nenhuma indicação ainda.')) };
  $('#main').addEventListener('change', async e => {
    if (e.target.id === 'msgCli') { msgCli = e.target.value; e.target.blur(); return render() }
    if (e.target.id === 'pctIndic') { e.target.blur(); await D.set('config', 'indicacoes', { pct: Math.min(100, Math.max(0, Number(e.target.value) || 0)) }).catch(semRegra) }
  });
  $('#main').addEventListener('click', async e => {
    const i = e.target.closest('[data-indic]');
    if (i) { const c = data.clientes.find(x => x.id === i.dataset.indic); return c && salvaCliente(c.id, { descIndic: c.descIndic ? '' : 'sim' }).catch(semRegra) }
    const g = e.target.closest('[data-fmsg]'); if (g) { fMsg = g.dataset.fmsg; return render() }
    const va = e.target.closest('[data-var]'); if (va) { const t = va.closest('[data-modelo]').querySelector('textarea'); t.setRangeText(`{${va.dataset.var}}`, t.selectionStart, t.selectionEnd, 'end'); t.focus(); return t.dispatchEvent(new Event('input', { bubbles: true })) }
    const fi = e.target.closest('[data-fichalink]'); if (fi) {
      if (!fichaNova.nome.trim()) { const i = $('[data-fichanova="nome"]'); return i && i.focus() }
      return fi.dataset.fichalink === 'copiar' ? copia(fi, linkFicha(fichaNova.nome)) : abreZap(fichaNova.tel, trocaVars(textoMsg('dados'), { nome: prim(fichaNova.nome), link: linkFicha(fichaNova.nome) }));
    }
    const b = e.target.closest('[data-msg]'); if (!b) return;
    const k = b.closest('[data-modelo]').dataset.modelo, txt = b.closest('[data-modelo]').querySelector('textarea').value;
    if (b.dataset.msg === 'salvar') return D.set('config', 'mensagens', { [chaveMsg(k)]: txt }).then(() => { delete rasc[k]; b.textContent = 'Salvo ✓' }).catch(semRegra);
    if (b.dataset.msg === 'padrao') { rasc[k] = modelosMsg()[k][1]; return render() }
    const final = trocaVars(txt, varsMsg());
    return b.dataset.msg === 'copiar' ? copia(b, final) : abreZap(alvoMsg().tel, final);
  });

  /* ---------- fichas enviadas pelo formulário do site ---------- */
  const telaFichas = () => head('Fichas recebidas', 'Dados enviados pelo formulário. Crie o cliente, confira, salve e depois exclua a ficha.') +
  `<section class="painel-form"><h2>Pedir os dados de um cliente</h2><p>Informe o nome: a página da ficha cumprimenta e agradece a pessoa pelo nome.</p><div class="campos"><label class="campo">Nome<input class="input" data-fichanova="nome" value="${esc(fichaNova.nome)}"></label><label class="campo">WhatsApp com DDD<input class="input" type="tel" data-fichanova="tel" value="${esc(fichaNova.tel)}"></label></div><div class="lead-ctl"><button class="btn btn-primary" type="button" data-fichalink="enviar">Enviar ficha no WhatsApp</button><button class="btn btn-ghost" type="button" data-fichalink="copiar">Copiar link</button></div></section>` +
  ((data.fichas || []).map(x => `<article class="lead st-novo"><div class="lead-top"><div><h3>${esc(x.razao || x.nome)}</h3><div class="lead-meta">${esc([x.nome, x.tel, x.email, x.cidade].filter(Boolean).join(' · '))}</div></div></div><p>${esc([x.razao && 'Empresa: ' + x.razao, x.cnpj && 'CNPJ ' + x.cnpj, x.cpf && 'CPF ' + x.cpf, x.endereco, x.emergNome && 'Emergência: ' + [x.emergNome, x.emergParentesco, x.emergTel].filter(Boolean).join(', ')].filter(Boolean).join(' · '))}</p><div class="lead-ctl${papel === 'vendas' ? ' hidden' : ''}"><button class="btn btn-primary btn-sm" type="button" data-ficha="${esc(x.id)}">Criar cliente</button><button class="btn btn-ghost btn-sm" type="button" data-ficha="${esc(x.id)}" data-excluir>Excluir ficha</button></div></article>`).join('') || empty('Nenhuma ficha recebida.'));
  $('#main').addEventListener('click', e => {
    const b = e.target.closest('[data-ficha]'), x = b && (data.fichas || []).find(i => i.id === b.dataset.ficha); if (!x) return;
    if ('excluir' in b.dataset) return confirm(`Excluir a ficha de ${x.nome}?`) && D.remove('fichas', x.id).catch(semRegra);
    if (sujo() && !confirm('Há um cadastro aberto com mudanças não salvas. Descartar?')) return;
    const pj = !!(x.cnpj || x.razao), base = {};
    ['tel', 'email', 'endereco', 'cidade', 'cep', 'nascimento', 'emergNome', 'emergTel', 'emergParentesco'].forEach(k => base[k] = x[k] || '');
    abreTela('clientes', novoCliente({ ...base, tipo: pj ? 'pj' : 'pf', nome: (pj && x.razao) || x.nome, documento: (pj ? x.cnpj : x.cpf) || '', representante: pj ? x.nome : '', obs: pj ? `Representante: CPF ${x.cpf || '-'}, ${x.cargo || 'cargo não informado'}` : '' }));
  });

  /* ---------- acompanhamento de propostas ---------- */
  const SIT = { emitido: 'Falta enviar', enviado: 'Aguardando retorno', aprovada: 'Aprovada', recusada: 'Recusada' };
  let fProp = 'todas', bProp = '';
  const avulsas = () => cfgDe('propostas').itens || [];
  const salvaAvulsas = itens => D.set('config', 'propostas', { itens }).catch(semRegra);
  const semRetorno = p => p.status === 'enviado' && (Date.parse(hoje()) - Date.parse(p.desde)) / 864e5 >= 3;
  const listaProp = () => [
    ...data.documentos.filter(d => d.tipo === 'proposta').map(d => ({ id: d.id, doc: true, nome: d.cliNome, tel: d.cliTel, obs: [d.numero, Number(d.valor) && brl(d.valor)].filter(Boolean).join(' · '), status: SIT[d.status] ? d.status : 'emitido', desde: d.enviadaEm || d.data })),
    ...avulsas().map(a => ({ ...a, desde: a.enviadaEm || a.data }))];
  const FILTROS = { todas: ['Todas', () => true], emitido: ['Falta enviar', p => p.status === 'emitido'], enviado: ['Aguardando retorno', p => p.status === 'enviado'], sem: ['Sem retorno (3 dias ou mais)', semRetorno], aprovada: ['Aprovadas', p => p.status === 'aprovada'], recusada: ['Recusadas', p => p.status === 'recusada'] };
  let vProp = ''; /* proposta aberta na lista */
  const cardsProp = () => listaProp().filter(FILTROS[fProp][1]).filter(p => String(p.nome).toLowerCase().includes(bProp.toLowerCase())).map(p => {
    const d = p.doc && data.documentos.find(x => x.id === p.id), fechado = ['aprovada', 'recusada'].includes(p.status), aberta = d && vProp === p.id;
    return `<article class="lead st-${semRetorno(p) ? 'perdido' : p.status === 'aprovada' ? 'agendado' : 'novo'}"${d ? ` data-col="documentos" data-id="${esc(p.id)}"` : ''}><div class="lead-top"><div><h3>${esc(p.nome)}</h3><div class="lead-meta">${esc([p.obs, SIT[p.status], p.status === 'enviado' && 'enviada em ' + fmtD(p.desde)].filter(Boolean).join(' · '))}</div></div></div><div class="lead-ctl"><select class="input sel" data-prop="${esc(p.id)}" aria-label="Situação">${opts(SIT, p.status)}</select>` +
      (d ? `<button class="btn btn-ghost btn-sm" type="button" data-prop-ver="${esc(p.id)}" aria-expanded="${!!aberta}">${aberta ? 'Fechar' : 'Ver proposta'}</button><button class="btn btn-ghost btn-sm" type="button" data-doc="baixar">Baixar PDF</button>${fechado ? '' : `<button class="btn btn-primary btn-sm" type="button" data-doc="enviar">${p.status === 'enviado' ? 'Enviar de novo' : 'Enviar no WhatsApp'}</button>`}` : '') +
      (p.status === 'enviado' && digits(p.tel || '').length >= 10 ? `<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${esc(wa(phone(p.tel), trocaVars(textoMsg('retorno'), { nome: prim(p.nome) })))}">Cobrar retorno</a>` : '') +
      (d ? (fechado ? '' : '<button class="btn btn-ghost btn-sm" type="button" data-doc="editar">Editar</button>') + (d.status !== 'recusada' && !data.documentos.some(x => x.propostaId === d.id) ? '<button class="btn btn-ghost btn-sm" type="button" data-g="aprova">Cliente aprovou: criar contrato</button>' : '') + '<button class="btn btn-danger btn-sm" type="button" data-act="del">Excluir</button>' : `<button class="btn btn-ghost btn-sm" type="button" data-prop-del="${esc(p.id)}">Excluir</button>`) +
      `</div>${aberta ? DOC.html(d) : ''}</article>` }).join('') || empty('Nenhuma proposta aqui.');
  /* proposta rápida: nome, WhatsApp e serviço bastam; o resto usa os padrões de Configurações */
  const npVazia = () => ({ nome: '', tel: '', detalhe: '', itens: [] });
  let np = npVazia();
  const catalogo = () => data.servicos.length ? data.servicos : SERV_PADRAO;
  const propRapida = () => {
    const c = np.nome.trim() && cliDoLead(np), itens = np.itens.filter(i => String(i.nome).trim()).map(i => ({ nome: String(i.nome).trim(), desc: i.desc || '', qtd: 1, valor: Number(i.valor) || 0, mensal: Number(i.mensal) || 0 })), nomes = itens.map(i => i.nome);
    return novoDoc('proposta', { ...(c ? doCliente(c) : { cliTipo: 'pf' }), cliNome: np.nome.trim(), cliTel: np.tel.trim(), itens, extra: np.detalhe.trim(),
      servico: itens.length === 1 ? `${nomes[0]}${itens[0].desc ? ': ' + itens[0].desc : ''}` : nomes.length ? `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}, conforme os itens e valores abaixo.` : '' });
  };
  const npPronta = () => { const d = propRapida(), t = DOC.totProp(d); return d.cliNome && d.itens.length && (t.unico || t.mensal) ? d : null };
  const npPrevia = () => { const d = npPronta(); return d ? '<h3>A proposta fica assim</h3>' + DOC.html(fechaDoc(d)) : '<p class="empty">Informe o nome e escolha o serviço para ver a proposta pronta aqui.</p>' };
  const formProp = () => { const so = papel === 'vendas'; return `<form class="painel-form" data-prop-novo><h2>Nova proposta</h2><p>${so ? 'Anote quem precisa receber uma proposta.' : 'Não precisa ser cliente: com o nome e o serviço, a proposta já fica pronta.'}</p><div class="campos"><label class="campo">Nome de quem vai receber<input class="input" name="nome" data-np value="${esc(np.nome)}" required></label><label class="campo">WhatsApp com DDD<input class="input" type="tel" name="tel" data-np value="${esc(np.tel)}"></label><label class="campo">Serviço<select class="input" id="npServ"><option value="">${np.itens.length ? 'Adicionar outro serviço' : 'Escolha o serviço'}</option>${catalogo().map((x, i) => `<option value="${i}">${esc(x.nome)}${x.valor ? ' · ' + esc(x.valor) : ''}</option>`).join('')}<option value="outro">Outro serviço</option></select></label>
    ${np.itens.map((x, i) => `<div class="np-item"><label class="campo">Serviço<input class="input" data-npi="${i}" data-k="nome" value="${esc(x.nome)}"></label>${so ? '' : `<label class="campo">Valor único (R$)<input class="input" type="number" min="0" step="0.01" data-npi="${i}" data-k="valor" value="${esc(x.valor || '')}"></label><label class="campo">Por mês (R$)<input class="input" type="number" min="0" step="0.01" data-npi="${i}" data-k="mensal" value="${esc(x.mensal || '')}"></label>`}<button class="btn btn-danger btn-sm" type="button" data-np-tira="${i}" aria-label="Tirar ${esc(x.nome || 'serviço')}">Tirar</button></div>`).join('')}
    <label class="campo largo">Observação (opcional)<input class="input" name="detalhe" data-np value="${esc(np.detalhe)}"></label></div><div class="lead-ctl">${so ? '<button class="btn btn-primary" type="submit" data-acao="anotar">Adicionar à lista</button>' : '<button class="btn btn-primary" type="submit" data-acao="baixar">Salvar e baixar PDF</button><button class="btn btn-ghost" type="submit" data-acao="enviar">Salvar e enviar no WhatsApp</button><button class="btn btn-ghost" type="button" data-np-ajusta>Ajustar prazo, desconto e pagamento</button><button class="btn btn-ghost" type="submit" data-acao="anotar">Só anotar na lista</button>'}</div>${so ? '' : `<div id="npPrevia">${npPrevia()}</div>`}</form>` };
  const telaPropostas = () => head('Propostas', 'Monte a proposta, envie e acompanhe quem ainda não respondeu.') + avisoRegras('documentos') +
    (dv && dv.tipo === 'proposta' ? formDoc() : formProp()) +
    `<div class="chips">${Object.entries(FILTROS).map(([k, [t, f]]) => `<button class="chip${k === fProp ? ' on' : ''}" type="button" data-fprop="${k}">${t} (${listaProp().filter(f).length})</button>`).join('')}</div><div class="fgrid"><input class="input" type="search" id="bProp" placeholder="Buscar por nome" aria-label="Buscar por nome" value="${esc(bProp)}"></div><div id="listaProp" class="list">${cardsProp()}</div>`;
  $('#main').addEventListener('input', e => {
    const t = e.target, i = t.dataset.npi;
    if ('np' in t.dataset) np[t.name] = t.value; else if (i !== undefined && np.itens[i]) np.itens[i][t.dataset.k] = t.value; else return;
    const v = $('#npPrevia'); if (v) v.innerHTML = npPrevia();
  });
  $('#main').addEventListener('change', e => {
    if (e.target.id !== 'npServ' || !e.target.value) return;
    const s = catalogo()[e.target.value]; np.itens.push(s ? { nome: s.nome || '', desc: s.descricao || '', ...valorCat(s.valor) } : { nome: '', desc: '', valor: '', mensal: '' });
    e.target.blur(); render(); if (!s) { const n = $$('[data-npi][data-k=nome]').pop(); if (n) n.focus() }
  });
  $('#main').addEventListener('click', e => {
    const t = e.target.closest('[data-np-tira]'); if (t) { np.itens.splice(+t.dataset.npTira, 1); return render() }
    const v = e.target.closest('[data-prop-ver]'); if (v) { vProp = vProp === v.dataset.propVer ? '' : v.dataset.propVer; return render() }
    if (e.target.closest('[data-np-ajusta]')) { const d = propRapida(); np = npVazia(); abreForm(d) }
  });
  $('#main').addEventListener('input', e => { if (e.target.id === 'bProp') { bProp = e.target.value; $('#listaProp').innerHTML = cardsProp() } });
  $('#main').addEventListener('click', async e => {
    const f = e.target.closest('[data-fprop]'); if (f) { fProp = f.dataset.fprop; return render() }
    const x = e.target.closest('[data-prop-del]'); if (x && confirm('Excluir esta anotação?')) { await salvaAvulsas(avulsas().filter(a => a.id !== x.dataset.propDel)); render() }
  });
  $('#main').addEventListener('change', async e => {
    const id = e.target.dataset.prop; if (!id) return;
    const status = e.target.value, extra = status === 'enviado' ? { enviadaEm: hoje() } : {}; e.target.blur();
    if (data.documentos.some(d => d.id === id)) await upd('documentos', id, { status, ...extra });
    else await salvaAvulsas(avulsas().map(a => a.id === id ? { ...a, status, ...extra } : a));
    render();
  });
  $('#main').addEventListener('submit', async e => {
    const f = e.target.closest('[data-prop-novo]'); if (!f) return;
    e.preventDefault(); const acao = (e.submitter && e.submitter.dataset.acao) || (papel === 'vendas' ? 'anotar' : 'baixar'); document.activeElement.blur();
    if (acao === 'anotar') {
      await salvaAvulsas([...avulsas(), { nome: np.nome.trim(), tel: np.tel.trim(), obs: [np.itens.map(i => i.nome).filter(Boolean).join(', '), np.detalhe.trim()].filter(Boolean).join(' · '), id: 'a' + Date.now(), status: 'emitido', data: hoje() }]);
      np = npVazia(); return render();
    }
    const d = npPronta(); if (!d) return alert('Escolha o serviço e confira se ele tem valor.');
    f.querySelectorAll('button').forEach(b => { b.disabled = true });
    if (await gravaPronto(d, acao)) { np = npVazia(); fProp = 'todas' }
    render();
  });

  const CAMPOS_AG = [['razao', 'Razão social', '', (window.ORVYN_EMPRESA || {}).razao], ['fantasia', 'Nome fantasia', '', (window.ORVYN_EMPRESA || {}).fantasia || 'Orvyn'], ['documento', 'CNPJ', '', (window.ORVYN_EMPRESA || {}).documento], ['endereco', 'Endereço', '', (window.ORVYN_EMPRESA || {}).endereco], ['cidade', 'Cidade/UF que aparece na assinatura'], ['email', 'E-mail', 'email', 'agencia.orvyn@gmail.com'], ['tel', 'WhatsApp', 'tel'], ['foro', 'Foro dos contratos (cidade/UF)'],
        ['entrada', 'Entrada padrão (%)', 'numero', DOC.PADROES.entrada], ['parcelas', 'Parcelas sem acréscimo (padrão)', 'numero', '1'], ['prazos', 'Prazos de entrega em dias (separados por vírgula)', '', '15, 20, 30, 45, 60'], ['revisoes', 'Rodadas de ajustes', 'numero', DOC.PADROES.revisoes], ['garantia', 'Garantia (dias)', 'numero', DOC.PADROES.garantia], ['multa', 'Multa por atraso (%)', 'numero', DOC.PADROES.multa], ['juros', 'Juros ao mês (%)', 'numero', DOC.PADROES.juros], ['aviso', 'Aviso para cancelar mensalidade (dias)', 'numero', DOC.PADROES.aviso]];

  /* ---------- clientes completos, mensalidades, tickets e calculadora ---------- */
  /* Só estes campos ficam em /clientes, que a equipe de vendas lê. O resto vai para /clientesDados, só dos sócios. */
  const CLI_ABERTO = ['nome', 'tel', 'descricao', 'resp'];
  const CLI_PRIV = ['descIndic', 'emergParentesco', 'renovacao', 'temMensal', 'periodo', 'descPlano', 'inicioPlano', 'formaProj', 'multa', 'juros', 'pausada', 'domAnos', 'domInicio', 'documento', 'representante', 'email', 'endereco', 'cidade', 'nascimento', 'tipo', 'clienteDesde', 'situacao', 'carteira', 'pasta', 'emergNome', 'emergTel', 'indicadoPor', 'obs', 'usaSistema', 'plano', 'valorPlano', 'diaVenc', 'formaPag', 'cobranca', 'pixDe', 'auto', 'entregas', 'cep', 'valorProjeto', 'entrada', 'parcelas', 'prazoDias', 'dominio', 'domVenc', 'hospVenc', 'fimContrato'];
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
  /* valor, prazo, domínio e renovação conforme os serviços marcados */
  const servicosDe = txt => { const tem = String(txt || '').split(sepDe('servico')).map(x => x.trim()); return (data.servicos.length ? data.servicos : SERV_PADRAO).filter(s => tem.includes(s.nome)) };
  const precoDe = v => { const t = (String(v || '').match(/\d[\d.,]*/) || [''])[0]; return Number(t.includes(',') || /\.\d{3}(\.|$)/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t) || 0 };
  const ehRenovavel = s => /mensal|manuten|suporte|hospedagem|\/\s*m[eê]s/i.test(`${s.nome} ${s.valor}`);
  const pedeDominio = s => /\bsites?\b|landing|sistemas? web|e-?commerce|card[aá]pio digital|link na bio|games|jogos/i.test(s.nome);
  const totalServ = txt => servicosDe(txt).filter(s => !ehRenovavel(s)).reduce((t, s) => t + precoDe(s.valor), 0);
  const avisoServ = txt => { const l = servicosDe(txt), n = fn => l.filter(fn).map(s => s.nome).join(', ') || 'nenhum'; return l.length ? `Precisa de domínio: ${n(pedeDominio)}. Passa por renovação: ${n(ehRenovavel)}.` : '' };
  /* só mostra os vencimentos que fazem sentido; serviço escrito em "Outros" não dá para classificar, então mostra o domínio */
  const vencVisivel = v => { const l = servicosDe(v.descricao), outro = String(v.descricao || '').split(sepDe('servico')).filter(x => x.trim()).length > l.length;
    const dom = outro || l.some(pedeDominio) || !!(v.dominio || v.domVenc || v.domInicio), hosp = dom || l.some(s => /hospedagem|manuten/i.test(s.nome)) || !!v.hospVenc, fim = l.some(ehRenovavel) || Number(v.renovacao) > 0 || !!v.fimContrato;
    return { dom, hosp, fim, tudo: dom || hosp || fim } };
  const listaPrazos = () => String(cfgDe('agencia').prazos || '15, 20, 30, 45, 60').match(/\d+/g) || [];
  const maisMeses = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'), dia = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + Number(n)); d.setUTCDate(Math.min(dia, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d.toISOString().slice(0, 10) };
  const formCliente = () => {
    const ag = { ...DOC.PADROES, parcelas: '1', ...cfgDe('agencia') }, f = { ...fv };
    ['entrada', 'parcelas', 'multa', 'juros'].forEach(k => { if (f[k] === undefined || f[k] === '') f[k] = ag[k] });
    if (!Number(f.valorProjeto)) f.valorProjeto = totalServ(f.descricao) || '';
    const c = (n, r, t, op) => campo(n, r, t, f[n], op), prazos = listaPrazos();
    const prazoSel = f.prazoSel ?? (!f.prazoDias ? '' : prazos.includes(String(f.prazoDias)) ? String(f.prazoDias) : 'outro');
    const temValor = f.temMensal === 'sim' || Number(f.valorPlano) > 0, renov = f.renovacao ?? (temValor ? '' : 'nao');
    const opRenov = { ...(!f.renovacao && temValor ? { '': 'Com mensalidade, renovação a definir' } : {}), nao: 'Sem renovação (sem mensalidade)', 3: 'A cada 3 meses', 6: 'A cada 6 meses', 9: 'A cada 9 meses', 12: 'A cada 12 meses' };
    const ve = vencVisivel({ ...f, renovacao: renov }), oc = k => `class="venc" data-venc="${k}"${ve[k] ? '' : ' hidden'}`;
    return `<form class="painel-form" data-fv><h2>${f.id ? 'Editar cliente' : 'Novo cliente'}</h2><p>Só o nome é obrigatório. A equipe de vendas vê apenas nome, WhatsApp, responsável e o que estamos desenvolvendo.</p><div class="campos">
      <h3>Dados</h3>${c('nome', 'Nome ou empresa *')}${c('tipo', 'Tipo', 'opcao', { pf: 'Pessoa física', pj: 'Empresa' })}${c('documento', f.tipo === 'pj' ? 'CNPJ' : 'CPF')}${f.tipo === 'pj' ? c('representante', 'Quem assina pela empresa') + c('nascimento', 'Aniversário de quem assina', 'data') : c('nascimento', 'Data de nascimento', 'data')}
      ${c('tel', 'WhatsApp com DDD', 'tel')}${c('email', 'E-mail', 'email')}${c('endereco', 'Endereço (rua, número e bairro)')}${c('cidade', 'Cidade/UF')}${c('cep', 'CEP')}
      <h3>Projeto (pagamento da contratação, vai para o contrato)</h3>${listaDe('servico', f.descricao).replace('data-lista="servico"', 'data-lista="servico"').replace('name="servico"', 'name="descricao"')}${listaDe('entregas', f.entregas)}${c('valorProjeto', 'Valor total do projeto (R$)', 'valor')}${c('entrada', 'Entrada (%)', 'numero')}${c('parcelas', 'Parcelas sem acréscimo', 'numero')}${campo('prazoSel', 'Prazo de entrega', 'opcao', prazoSel, { '': 'Selecione', ...Object.fromEntries(prazos.map(d => [d, d + ' dias'])), outro: 'Outro' })}<div class="so-outro">${c('prazoDias', 'Outro prazo (dias corridos)', 'numero')}</div>${c('formaProj', 'Forma de pagamento do projeto', 'opcao', { '': 'A combinar', ...FP })}
      <h3>Contato de emergência</h3>${c('emergNome', 'Nome')}${c('emergTel', 'Telefone', 'tel')}${c('emergParentesco', 'O que essa pessoa é do cliente (mãe, cônjuge, sócio...)')}
      <h3>Relacionamento</h3>${c('carteira', 'Carteira', 'opcao', { orvyn: 'Orvyn', dalton: 'Dalton', guilherme: 'Guilherme' })}${campo('resp', 'Responsável', 'opcao', RESP[f.resp] ? f.resp : 'ambos', RESP)}${c('clienteDesde', 'Cliente desde', 'data')}${c('situacao', 'Situação', 'opcao', { ativo: 'Ativo', inativo: 'Inativo' })}
      ${c('indicadoPor', 'Indicado por', 'lista', 'dlInd')}${c('pasta', 'Pasta de documentos (link)', 'url')}
      <h3>Mensalidade</h3>${campo('renovacao', 'Renovação do contrato', 'opcao', renov, opRenov)}<div class="so-mensal">${c('plano', 'O que é cobrado (ex.: hospedagem e suporte)', 'lista', 'dlPlano')}${c('valorPlano', 'Valor por mês (R$)', 'valor')}${c('periodo', 'De quanto em quanto tempo paga', 'opcao', opPeriodo())}<div class="so-periodo">${c('inicioPlano', 'Primeiro mês cobrado', 'month')}</div>${c('diaVenc', 'Dia do vencimento', 'opcao', { 5: 'Dia 5', 10: 'Dia 10', 15: 'Dia 15', 20: 'Dia 20' })}${c('formaPag', 'Forma de pagamento da mensalidade', 'opcao', FP)}${c('auto', 'Criar a cobrança sozinho', 'opcao', SN)}${c('usaSistema', 'Usa sistema (pode ser bloqueado)', 'opcao', SN)}</div>
      <h3>Atraso de pagamento</h3>${c('multa', 'Multa (%)', 'numero')}${c('juros', 'Juros ao mês (%)', 'numero')}
      <div ${oc('tudo')}><h3>Vencimentos (o Início avisa 30 dias antes)</h3><p class="largo" data-aviso-serv>${esc(avisoServ(f.descricao))}</p></div><div ${oc('dom')}>${c('dominio', 'Domínio (ex.: cliente.com.br)')}${c('domAnos', 'Domínio contratado por', 'opcao', ANOS_DOM)}${c('domInicio', 'Contratado ou renovado em', 'data')}${c('domVenc', 'Domínio vence em', 'data')}</div><div ${oc('hosp')}>${c('hospVenc', 'Hospedagem vence em', 'data')}</div><div ${oc('fim')}>${c('fimContrato', 'Contrato termina em', 'data')}</div>
      ${c('obs', 'Observações', 'area')}</div>
      <datalist id="dlInd">${data.clientes.filter(x => x.id !== f.id).map(x => `<option value="${esc(x.nome)}">`).join('')}</datalist><datalist id="dlPlano">${data.servicos.map(x => `<option value="${esc(x.nome)}">`).join('')}</datalist>
      <div class="lead-ctl"><button class="btn btn-primary" type="submit">Salvar cliente</button><button class="btn btn-ghost" type="submit" data-contrato>Salvar e gerar contrato</button><button class="btn btn-ghost" type="button" data-g="fecha">Cancelar</button></div></form>`;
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
  const FP = { Pix: 'Pix', Dinheiro: 'Dinheiro', Cartão: 'Cartão', Boleto: 'Boleto' }, MESES = { Mensal: 1, Trimestral: 3, Semestral: 6, Anual: 12 };
  const descDe = nome => (planosCfg().find(p => p.n === nome) || {}).dc || 0;
  const opPeriodo = () => Object.fromEntries(Object.keys(MESES).map(n => [n, descDe(n) ? `${n} (${descDe(n)}% de desconto)` : n]));
  const nMeses = c => MESES[c.periodo] || 1;
  /* valor de cada cobrança: mensalidade x meses do plano, menos o desconto combinado */
  const valorCob = c => Math.round(vMens(c) * nMeses(c) * (100 - (nMeses(c) > 1 ? Number(c.descPlano ?? descDe(c.periodo)) || 0 : 0))) / 100;
  /* em plano de vários meses só há cobrança no primeiro mês de cada período */
  const devidoEm = (c, m) => { const n = nMeses(c); if (n === 1 || !c.inicioPlano) return true; const [a, b] = c.inicioPlano.split('-').map(Number), [y, k] = m.split('-').map(Number), dif = (y - a) * 12 + k - b; return dif >= 0 && dif % n === 0 };
  const comPlano = () => data.clientes.filter(c => c.situacao !== 'inativo' && c.pausada !== 'sim' && vMens(c) > 0);
  const nomeMes = m => new Date(m + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const somaMes = (m, n) => { const [y, k] = m.split('-').map(Number), d = new Date(y, k - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` };
  const docMens = (c, m) => data.documentos.find(d => d.id === `men-${c.id}-${m}`);
  const vencDe = (c, m) => { const [y, k] = m.split('-').map(Number); return `${m}-${String(Math.min(Math.max(1, Math.floor(Number(c.diaVenc)) || 10), new Date(y, k, 0).getDate())).padStart(2, '0')}` };
  const jaCliente = (c, m) => !c.clienteDesde || c.clienteDesde.slice(0, 7) <= m;
  const cobrancaMes = (c, m) => {
    const d = novoDoc('cobranca', { ...doCliente(c), servico: `${nMeses(c) > 1 ? `Plano ${c.periodo.toLowerCase()} a partir de ${nomeMes(m)}` : `Mensalidade de ${nomeMes(m)}`}${c.plano ? ': ' + c.plano : ''}`, valor: valorCob(c), vencimento: vencDe(c, m), pagamento: c.formaPag || 'Pix', assina: 'ambos', mensal: m });
    d.numero = `COB-${m.slice(2).replace('-', '')}-${c.id.slice(-5).toUpperCase()}`; d.titulo = `${d.numero} ${d.cliNome}`; d.status = 'aberta'; d.hora = new Date().toTimeString().slice(0, 5); d.ctx = contexto(d);
    return d;
  };
  /* sem a chave Pix a cobrança sairia sem como pagar; as outras faltas (taxa, link do boleto) podem ser completadas depois */
  const semPix = c => (c.formaPag || 'Pix') === 'Pix' ? faltaDoc(cobrancaMes(c, mesMens))[0] : '';
  const criaMens = (c, m, auto) => D.criarMensal(`men-${c.id}-${m}`, cobrancaMes(c, m), c.id, m, auto);
  const autoMens = async () => {
    const atual = hoje().slice(0, 7); let n = 0, erro = 0;
    for (const c of comPlano().filter(x => x.auto === 'sim' && x.ultMens && !semPix(x))) {
      for (let m = somaMes(c.ultMens, 1), i = 0; m <= atual && i < 12; m = somaMes(m, 1), i++) { if (!jaCliente(c, m) || !devidoEm(c, m)) continue; try { if (await criaMens(c, m, true)) n++ } catch (e) { console.error(e); erro++; break } }
    }
    if (n || erro) { avisoMens = [n && `${n} cobrança(s) de mensalidade criada(s) automaticamente. Falta enviar aos clientes.`, erro && 'Algumas mensalidades não puderam ser criadas. Tente pela tela Mensalidades.'].filter(Boolean).join(' '); if (!typing()) render() }
  };
  const projSoltos = () => data.projetos.filter(p => p.status !== 'concluido' && Number(p.mensalidade) > 0 && !vMens(doPorNome(p.clienteId, p.clienteNome) || {}));
  const totalMensal = () => mineOf(comPlano()).reduce((s, c) => s + vMens(c), 0) + mineOf(projSoltos()).filter(p => p.status === 'andamento').reduce((s, p) => s + Number(p.mensalidade), 0);
  const pendMens = () => comPlano().filter(c => jaCliente(c, mesMens) && devidoEm(c, mesMens) && !docMens(c, mesMens));
  const ANOS_DOM = { '': 'Não informado', ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i + 1), `${i + 1} ano${i ? 's' : ''}`])) };
  const maisAnos = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + Number(n)); return d.toISOString().slice(0, 10) };
  const ultAoLigar = c => { const m = hoje().slice(0, 7); return vencDe(c, m) < hoje() ? m : somaMes(m, -1) };
  const formsMens = () => {
    const ativos = data.clientes.filter(c => c.situacao !== 'inativo'), cli = `<label class="campo">Cliente<select class="input" name="clienteId" required><option value="">Escolha</option>${ativos.map(c => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('')}</select></label>`;
    const bloco = (tipo, titulo, campos) => `<details class="novo"><summary>${ic('plus')} ${titulo}</summary><form class="campos conta-form" data-mens="${tipo}">${cli}${campos}<button class="btn btn-primary" type="submit">Salvar</button></form></details>`;
    return '<div class="acoes-mens">' + bloco('avulsa', 'Cobrança avulsa', campo('servico', 'Descrição *', '', '') + campo('valor', 'Valor (R$) *', 'valor', '') + campo('vencimento', 'Vencimento *', 'data', hoje())) +
      bloco('fixa', 'Nova mensalidade', campo('plano', 'Plano *', '', '') + campo('valorPlano', 'Valor por mês (R$) *', 'valor', '') + campo('periodo', 'Plano de pagamento', 'opcao', 'Mensal', opPeriodo()) + campo('formaPag', 'Forma de pagamento', 'opcao', 'Pix', FP) + campo('diaVenc', 'Dia do vencimento', 'opcao', '10', { 5: 'Dia 5', 10: 'Dia 10', 15: 'Dia 15', 20: 'Dia 20' }) + campo('auto', 'Criar a cobrança todo mês', 'opcao', 'sim', SN)) + '</div>';
  };
  const planos = () => {
    const l = data.clientes.filter(c => c.situacao !== 'inativo' && vMens(c) > 0);
    return l.length ? '<h2 class="sec-title">Clientes com mensalidade</h2>' + l.map(c => { const p = c.pausada === 'sim'; return `<article class="lead st-${p ? 'concluido' : 'agendado'}" data-cli="${esc(c.id)}"><div class="lead-top"><div><h3>${esc(c.nome)}</h3><div class="lead-meta">${meta(c.plano, brl(vMens(c)) + '/mês', nMeses(c) > 1 && `${c.periodo}: ${brl(valorCob(c))} por cobrança`, c.formaPag || 'Pix', 'dia ' + (c.diaVenc || 10))}</div></div><span class="stamp ${p ? 'concluido' : 'agendado'}">${p ? 'Pausada' : 'Ativa'}</span></div><div class="lead-ctl"><button class="btn btn-ghost btn-sm" type="button" data-g="pausa">${p ? 'Reativar' : 'Pausar'}</button><button class="btn btn-ghost btn-sm" type="button" data-g="cli">Editar plano</button></div></article>` }).join('') : '';
  };
  const telaMens = () => {
    const pend = pendMens(), feitas = data.documentos.filter(d => d.mensal === mesMens && d.tipo === 'cobranca'), s = f => feitas.filter(f).reduce((t, d) => t + (Number(d.valor) || 0), 0), prontos = pend.filter(c => !semPix(c)), soltos = projSoltos();
    const card = (t, v, cl) => `<div class="stat-card"><span class="stat-label">${t}</span><span class="stat-value sm ${cl}">${v}</span></div>`;
    return head('Mensalidades', 'Uma cobrança por cliente em cada mês, sem repetir. Quem está no automático é lançado quando um dos sócios abre o painel.') + avisoRegras('documentos') + avisoCli() + (avisoMens ? `<div class="aviso">${esc(avisoMens)}</div>` : '') +
      `<div class="fgrid"><input class="input" type="month" id="mesMens" value="${esc(mesMens)}" aria-label="Mês"></div>` + formsMens() + `<div class="cards-grid finance-cards">${card('Previsto', brl(s(() => true) + pend.reduce((t, c) => t + valorCob(c), 0)), '')}${card('Recebido', brl(s(d => d.status === 'paga')), 'agendado')}${card('Em aberto', brl(s(d => d.status === 'aberta')), 'contatado')}${card('Ainda não gerado', brl(pend.reduce((t, c) => t + valorCob(c), 0)), 'novo')}</div>` +
      (pend.length ? `<div class="sec-linha"><h2 class="sec-title">Falta gerar (${pend.length})</h2>${prontos.length ? `<button class="btn btn-primary btn-sm" type="button" data-g="gera-todas">Gerar ${prontos.length} cobrança${prontos.length > 1 ? 's' : ''}</button>` : ''}</div>` +
        pend.map(c => `<article class="lead st-novo" data-cli="${esc(c.id)}"><div class="lead-top"><div><h3>${esc(c.nome)}</h3><div class="lead-meta">${meta(c.plano, nMeses(c) > 1 && c.periodo, brl(valorCob(c)), 'vence ' + fmtD(vencDe(c, mesMens)), c.formaPag || 'Pix', c.auto === 'sim' && 'automático')}</div></div></div>${semPix(c) ? `<p class="portfolio-copy">Falta: ${esc(semPix(c))}</p>` : ''}<div class="lead-ctl"><button class="btn btn-primary btn-sm" type="button" data-g="gera"${semPix(c) ? ' disabled' : ''}>Gerar cobrança</button><button class="btn btn-ghost btn-sm" type="button" data-g="cli">Editar plano</button></div></article>`).join('') : '') +
      `<h2 class="sec-title">Geradas em ${esc(nomeMes(mesMens))}</h2>` + (feitas.length ? feitas.map(docItem).join('') : empty(comPlano().length ? 'Nenhuma mensalidade gerada neste mês.' : 'Nenhum cliente com plano. Abra Clientes e preencha o valor da mensalidade.')) +
      planos() + (soltos.length ? '<h2 class="sec-title">Projetos com mensalidade fora do cadastro do cliente</h2>' + soltos.map(p => { const c = doPorNome(p.clienteId, p.clienteNome); return `<article class="lead st-novo" data-prj="${esc(p.id)}"><div class="lead-top"><div><h3>${esc(p.nome)}</h3><div class="lead-meta">${meta(p.clienteNome || 'sem cliente', brl(p.mensalidade) + '/mês')}</div></div></div><div class="lead-ctl">${c ? '<button class="btn btn-ghost btn-sm" type="button" data-g="passa">Passar para o cadastro do cliente</button>' : '<span class="portfolio-copy">Edite o projeto e escolha o cliente.</span>'}</div></article>` }).join('') : '');
  };
  /* quem está devendo e quem vence nos próximos 5 dias */
  const aCobrar = () => data.documentos.filter(d => d.tipo === 'cobranca' && d.status === 'aberta' && d.vencimento && d.vencimento <= diaMais(5)).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  const rodape = () => `\n\n_Mensagem automática da Orvyn._\n_Emitida em: ${new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}_`;
  const curto = d => String(d.cliNome || 'Cliente').trim().split(' ')[0];
  const atualizado = d => { const e = DOC.encargos(d); return e.dias ? `\n\nValor atualizado hoje, com ${e.dias} dia(s) de atraso: *${brl(e.total)}* (multa ${brl(e.multa)} e juros ${brl(e.juros)}).` : '' };
  /* textos que acompanham o PDF: os sócios podem mudar em Mensagens prontas */
  const MODELOS_PDF = {
    pdf_cobranca: ['PDF da cobrança', '{nome}, segue em anexo a cobrança ({descricao}) com vencimento em *{vencimento_data}*.\n\n{pagamento}{aviso_bloqueio}\n\n{rodape_automatico}'],
    pdf_mensalidade: ['PDF da mensalidade', '{nome}, segue em anexo a mensalidade com vencimento em *{vencimento_data}*.\n\n{pagamento}{aviso_bloqueio}\n\n{rodape_automatico}']
  };
  const msgCobranca = d => {
    const px = (d.ctx || {}).pix || {}, e = DOC.encargos(d), k = d.mensal ? 'pdf_mensalidade' : 'pdf_cobranca', h = hoje();
    const v = { nome: curto(d), quem_fala: 'Orvyn', descricao: d.servico || '', plano: d.servico || '', competencia: d.mensal ? nomeMes(d.mensal) : '', valor: brl(DOC.totalDe(d)), divisao: '',
      vencimento_data: fmtD(d.vencimento), vencimento_relativo: d.vencimento === h ? 'vence hoje' : d.vencimento < h ? 'está vencida' : 'ainda vai vencer',
      pagamento: 'Os dados para pagamento estão no arquivo.' + atualizado(d) + (DOC.forma(d) === 'Pix' && px.chave ? `\n\nPix copia e cola:\n${DOC.pixCopiaECola({ ...px, valor: Number(d.valor) + e.multa + e.juros })}` : d.linkPag ? `\n\nPara pagar: ${d.linkPag}` : ''),
      aviso_bloqueio: d.mensal && d.usaSistema === 'sim' ? '\n\n⚠️ Sem o pagamento identificado até o vencimento, o sistema é *bloqueado* e só é liberado após a identificação.' : '',
      rodape_automatico: `_Mensagem enviada pelo Netbug, agente virtual de IA da Orvyn._\n_Emitida em: ${new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}_` };
    return String(cfgDe('mensagens')[k] || MODELOS_PDF[k][1]).replace(/\{(\w+)\}/g, (m, n) => v[n] ?? m);
  };
  const msgRecibo = d => `${curto(d)}, pagamento de ${brl(DOC.totalDe(d))} (${d.servico || 'cobrança'}) identificado. Segue o recibo em anexo.` + rodape();
  const msgBloqueio = d => `${curto(d)}, o sistema foi *bloqueado* por falta de identificação do pagamento (${d.servico}, venceu em ${fmtD(d.vencimento)}, ${brl(DOC.totalDe(d))}).\n\nAssim que o pagamento for identificado, a liberação é feita em até 48h. Se já pagou, envie o comprovante por aqui.` + atualizado(d) + rodape();
  const msgLiberacao = d => `${curto(d)}, pagamento identificado. O sistema foi *liberado*.` + rodape();
  const zap = (d, t) => { if (digits(d.cliTel).length < 10) return alert('Falta o WhatsApp do cliente nesta cobrança.'); window.open(wa(phone(d.cliTel), t), '_blank') };
  const msgLembrete = d => {
    const h = hoje(), quando = d.vencimento < h ? `venceu em ${fmtD(d.vencimento)}` : d.vencimento === h ? 'vence hoje' : `vence em ${fmtD(d.vencimento)}`, px = (d.ctx || {}).pix || {};
    return `Olá, ${d.cliNome}! Aqui é da Orvyn. Passando para lembrar da cobrança de ${brl(DOC.totalDe(d))}, referente a ${d.servico}, que ${quando}.` + (d.usaSistema === 'sim' && d.vencimento < h ? ' Com mais de 15 dias de atraso, o sistema pode ser bloqueado, conforme o contrato, até o pagamento ser confirmado.' : '') + atualizado(d) +
      (DOC.forma(d) === 'Pix' && px.chave ? `\n\nPix copia e cola:\n${DOC.pixCopiaECola({ ...px, valor: Number(d.valor) + DOC.encargos(d).multa + DOC.encargos(d).juros })}` : d.linkPag ? `\n\nPara pagar: ${d.linkPag}` : '') + '\n\nSe você já pagou, pode desconsiderar esta mensagem.';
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
  const temMensalDoc = () => dv.temMensal || (Number(dv.mensalidade) > 0 || (dv.itens || []).some(i => Number(i.mensal) > 0) ? 'sim' : 'nao');
  const itensForm = () => `<h3>Serviços da proposta</h3><div class="largo itens"><div class="lead-ctl"><select class="input sel" id="itCat" aria-label="Adicionar do catálogo"><option value="">Adicionar do catálogo…</option>${data.servicos.map(s => `<option value="${esc(s.id)}">${esc(s.nome)}${s.valor ? ' · ' + esc(s.valor) : ''}</option>`).join('')}</select><button class="btn btn-ghost btn-sm" type="button" data-g="it-novo">Adicionar outro serviço</button></div>
    ${dv.itens.map((x, i) => `<div class="it-row">${[['nome', 'Serviço', 'text'], ['desc', 'Descrição', 'text'], ['qtd', 'Qtd.', 'number'], ['valor', 'Valor único (R$)', 'number'], ['mensal', 'Por mês (R$)', 'number']].map(([k, r, t]) => `<label class="campo${k === 'mensal' ? ' so-mensal-item' : ''}">${r}<input class="input" type="${t}"${t === 'number' ? ` min="0" step="${k === 'qtd' ? 'any' : '0.01'}"` : ''} data-it="${i}" data-k="${k}" value="${esc(x[k])}"></label>`).join('')}<button class="btn btn-danger btn-sm" type="button" data-g="it-tira" data-i="${i}" aria-label="Tirar ${esc(x.nome || 'serviço')}">Tirar</button></div>`).join('') || '<p class="portfolio-copy">Escolha um serviço do catálogo para começar. Os valores podem ser mudados só nesta proposta.</p>'}
    <p class="portfolio-copy" id="itTot">${itTotais()}</p></div>`;
  const viraContrato = d => {
    const c = doPorNome(d.clienteId, d.cliNome), g = k => d[k] || '';
    return novoDoc('contrato', { ...(c ? doCliente(c) : {}), clienteId: c ? c.id : '', cliNome: g('cliNome'), ...Object.fromEntries(['cliDoc', 'cliRep', 'cliTel', 'cliEmail', 'cliEnd'].filter(k => d[k]).map(k => [k, d[k]])),
      propostaId: d.id, assina: d.assina, ...(d.planos ? { planos: d.planos, planoEscolhido: g('planoEscolhido') } : {}), servico: g('servico'), valor: d.valor || '', mensalidade: d.mensalidade || '', entrada: g('entrada'), parcelas: g('parcelas') || '1', pagamento: g('pagamento') || DOC.TODAS, prazoDias: g('prazoDias') || '30', revisoes: g('revisoes') || '2', extra: g('extra'), ...(c && c.diaVenc ? { diaVenc: c.diaVenc } : {}),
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
    return `<article class="lead st-${ja ? 'perdido' : longe ? 'agendado' : 'contatado'}" data-cli="${esc(c.id)}"><div class="lead-top"><div><h3>${esc(c.nome)}</h3><div class="lead-meta">${meta(oq, (ja ? 'venceu em ' : 'vence em ') + fmtD(dt), quem(c.resp))}</div></div><span class="stamp ${ja ? 'perdido' : longe ? 'agendado' : 'contatado'}">${ja ? 'Vencido' : longe ? 'Em dia' : 'A vencer'}</span></div><div class="lead-ctl"><button class="btn btn-primary btn-sm" type="button" data-g="renova" data-k="${k}">Renovado por ${k === 'domVenc' && c.domAnos > 1 ? c.domAnos + ' anos' : '1 ano'}</button>${digits(c.tel).length >= 10 ? `<a class="btn btn-ghost btn-sm" href="${wa(phone(c.tel), txt)}" target="_blank" rel="noopener">Avisar no WhatsApp</a>` : ''}<button class="btn btn-ghost btn-sm" type="button" data-g="cli">Mudar a data</button></div></article>` };

  /* ---------- histórico do cliente ---------- */
  const telaHist = c => {
    const dele = (a, n) => a.filter(x => x.clienteId ? x.clienteId === c.id : nrm(x[n]) && nrm(x[n]) === nrm(c.nome)), docs = dele(data.documentos, 'cliNome'), t = f => docs.filter(f), val = l => l.reduce((s, d) => s + (Number(d.valor) || 0), 0);
    const card = (r, v, cl = '') => `<div class="stat-card"><span class="stat-label">${r}</span><span class="stat-value sm ${cl}">${v}</span></div>`, tks = dele(data.tickets, 'clienteNome'), vs = vencimentos([c], '9999');
    const sec = (tit, l, f) => l.length ? `<h2 class="sec-title">${tit} (${l.length})</h2>` + l.map(f).join('') : '', linha = (r, v) => v ? `<div><dt>${r}</dt><dd>${esc(v)}</dd></div>` : '';
    const partes = sec('Vencimentos', vs, vencItem) + sec('Cobranças em aberto', t(d => d.tipo === 'cobranca' && d.status === 'aberta'), docItem) + sec('Tickets em andamento', tks.filter(x => x.status !== 'entregue'), tkItem) + sec('Projetos', dele(data.projetos, 'clienteNome'), proj) +
      sec('Propostas, contratos e termos', t(d => !['cobranca', 'recibo'].includes(d.tipo)), docItem) + sec('Recibos', t(d => d.tipo === 'recibo'), docItem) + sec('Cobranças encerradas', t(d => d.tipo === 'cobranca' && d.status !== 'aberta'), docItem) + sec('Tickets entregues', tks.filter(x => x.status === 'entregue'), tkItem) + sec('Feedbacks', fbDe(c), fbItem);
    return head('Histórico do cliente', 'Tudo o que já foi feito, combinado e pago.') + '<div class="tk-topo"><button class="btn btn-ghost btn-sm" type="button" data-g="hist-sai">Voltar aos clientes</button></div>' + cliItem(c) +
      `<div class="cards-grid finance-cards">${card('Já pago (recibos)', brl(val(t(d => d.tipo === 'recibo'))), 'agendado')}${card('Em aberto', brl(val(t(d => d.tipo === 'cobranca' && d.status === 'aberta'))), 'contatado')}${card('Mensalidade', vMens(c) ? brl(vMens(c)) : '—')}${card('Cliente desde', c.clienteDesde ? fmtD(c.clienteDesde) : '—')}</div>` +
      `<dl class="ficha">${linha('CPF ou CNPJ', c.documento)}${linha('E-mail', c.email)}${linha('Endereço', [c.endereco, c.cidade].filter(Boolean).join(', '))}${linha('Contato de emergência', [c.emergNome, c.emergParentesco, c.emergTel].filter(Boolean).join(', '))}${linha('Indicado por', c.indicadoPor)}${linha('Observações', c.obs)}</dl>` + (partes || empty('Ainda não há projetos, documentos ou tickets deste cliente.'));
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
    const dv2 = m >= DIVIDE_DESDE ? divMes(m) : null;
    return { tipo: 'resumo', numero: 'Resumo ' + m, data: hoje(), ctx: { agencia: contexto({ assina: 'ambos' }).agencia }, dados: { mes: nomeMes(m), entradas: E, saidas: S, partes, divisao: dv2 && { lucro: dv2.lucro, linhas: dv2.socios.map(x => [PESSOAS[x.p], brl(dv2.cada), brl(x.feito), brl(Math.max(0, x.falta))]) }, listaE: l.filter(f => f.tipo === 'entrada').map(linha), listaS: l.filter(f => f.tipo === 'saida').map(linha),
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
  const telaCalc = () => { if (!cc.taxa) cc.taxa = taxasCfg().cred1; const c = (n, r, t) => campo('c_' + n, r, t, cc[n]);
    return head('Calculadora', 'Contas do dia a dia, taxa do cartão e atraso.') + `<div class="calc-grid"><section class="painel-form calc"><label class="campo">Conta<input class="input" id="cExp" name="c_exp" inputmode="decimal" autocomplete="off" value="${esc(cc.exp)}" placeholder="Ex.: 1.800 / 2 + 10%"></label><output id="rConta" class="calc-res">${resConta()}</output>
      <div class="teclas">${['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '%', '='].map(k => `<button type="button" data-tecla="${k}"${k === 'C' ? ' aria-label="Limpar"' : ''}${'÷×−+='.includes(k) ? ' class="op"' : ''}>${k}</button>`).join('')}<button type="button" data-tecla="⌫" class="larga">Apagar último</button></div></section>
      <div><section class="painel-form"><h2>Cartão</h2><div class="campos">${c('valor', 'Valor do serviço (R$)')}${c('taxa', 'Taxa do cartão (%)')}${c('parc', 'Parcelas')}</div><p class="calc-txt" id="rCartao">${resCartao()}</p></section>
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
      const ids = papel === 'vendas' ? ['vendas'] : ['orvyn', 'dalton', 'guilherme', 'vendas'];
      m.innerHTML = head('Chaves Pix', papel === 'vendas' ? 'Cadastre a chave Pix onde a Orvyn vai pagar as suas comissões.' : 'Os clientes pagam só na chave da Orvyn. As chaves dos sócios são para o repasse dos lucros, e a da Maria, para a comissão.') +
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
      m.innerHTML = head('Abordagens', 'Mensagens para vender. Preencha os dados abaixo, depois copie ou abra direto no WhatsApp.') +
        `<div class="disparo"><b>Disparo rápido</b><div class="fgrid"><input class="input" id="dNome" placeholder="Nome do cliente" value="${esc(disp.nome)}"><input class="input" id="dTel" type="tel" placeholder="WhatsApp com DDD" value="${esc(disp.tel)}"><input class="input" id="dNeg" placeholder="Nome do negócio (opcional)" value="${esc(disp.neg)}"><select class="input" id="dServ" aria-label="Serviço"><option value="">Serviço (opcional)</option>${data.servicos.map(x => `<option${x.nome === disp.serv ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></div><p class="portfolio-copy">As palavras {saudacao}, {nome}, {negocio}, {servico} e {atendente} são trocadas automaticamente.</p></div>` +
        `<div class="chips">${cats.map(k => `<button class="chip${k === mf ? ' on' : ''}" data-mf="${k}">${k === 'todos' ? 'Todas' : MCAT[k]}</button>`).join('')}</div>` +
        (papel !== 'vendas' && (msgFaltam().length || msgVelhas().length) ? `<div class="portfolio-import"><span>${data.mensagens.length ? `Há ${msgFaltam().length} modelo(s) novo(s)${msgVelhas().length ? ` e ${msgVelhas().length} com texto melhorado` : ''}. O que vocês editaram não muda.` : `Carregue ${MSG_PADRAO.length} modelos prontos (abordagem, follow-up, respostas a dúvidas e mais) e edite como quiser.`}</span><button class="btn btn-ghost btn-sm" data-act="seed-msg">${data.mensagens.length ? 'Atualizar modelos' : 'Carregar modelos'}</button></div>` : '') +
        form('mensagens', '<input class="input" name="titulo" placeholder="Título da mensagem" required><select class="input" name="categoria" aria-label="Categoria">' + opts(MCAT, 'abordagem') + '</select><textarea class="input textarea" name="texto" placeholder="Texto. Use {saudacao}, {nome}, {negocio}, {servico} e {atendente}" required></textarea>', 'Adicionar mensagem') +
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
      m.innerHTML = head('Financeiro', 'Entradas e saídas do mês.', 1) +
        `<div class="fgrid"><input class="input" type="month" id="mes" value="${esc(mes)}" aria-label="Mês"></div>` +
        `<div class="cards-grid finance-cards">${card('Entradas', e, 'agendado')}${card('Saídas', s, 'neg')}${card('Saldo', e - s, e - s >= 0 ? 'agendado' : 'neg')}</div>` +
        '<div class="tk-topo"><button class="btn btn-ghost btn-sm" type="button" data-g="resumo">Baixar o resumo do mês em PDF</button><button class="btn btn-ghost btn-sm" type="button" data-go="pagamentos">Cobranças e recibos</button></div>' + (mes >= DIVIDE_DESDE ? blocoDiv(divMes(mes)) : '') + '<h2 class="sec-title">Novo lançamento</h2>' +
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
    } else if (view === 'pagamentos') { m.innerHTML = telaPagamentos();
    } else if (view === 'contratos') { m.innerHTML = telaContratos();
    } else if (view === 'documentos') { m.innerHTML = telaDocs();
    } else if (view === 'fichas') { m.innerHTML = telaFichas();
    } else if (view === 'propostas') { m.innerHTML = telaPropostas();
    } else if (view === 'modelos') { m.innerHTML = telaModelos();
    } else if (view === 'indicacoes') { m.innerHTML = telaIndic();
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
        `<div class="quick">${[['leads', 'Lead'], ['clientes', 'Cliente'], ['agenda', 'Compromisso']].map(([v, t]) => `<button class="qbtn" data-go="${v}" data-new="1">${ic('plus')} ${t}</button>`).join('')}<button class="qbtn" data-go="mensagens">${ic('message-circle')} Abordagens</button><button class="qbtn" data-go="servicos">${ic('tags')} Serviços e valores</button></div>` +
        `<div class="cards-grid">${tile('leads', 'novo', 'Leads novos', novos, 'novo')}${tile('leads', 'contatado', 'Contatados', by('contatado').length, 'contatado')}${tile('leads', 'agendado', 'Agendados', by('agendado').length, 'agendado')}${tile('clientes', '', 'Clientes', mineOf(data.clientes).length, '')}${tile('comissoes', '', 'Minha comissão no mês', brl(calcCom(hoje().slice(0, 7)).comissao + (calcCom(hoje().slice(0, 7)).bonusOk ? COM.bonus : 0)), 'sm')}</div>` +
        ((data.fichas || []).length ? `<div class="portfolio-import"><span>${data.fichas.length} ficha(s) de cliente recebida(s).</span><button class="btn btn-ghost btn-sm" data-go="fichas">Ver fichas</button></div>` : '') + blocoAniv() +
        (novos ? '<h2 class="sec-title">Leads para responder</h2>' + by('novo').slice(0, 4).map(lead).join('') : '') +
        '<h2 class="sec-title">Próximos compromissos</h2>' + (fut.length ? fut.slice(0, 3).map(ag).join('') : empty('Nada marcado.'));
    } else {
      const em7 = diaMais(7), atenc = mineOf(data.projetos).filter(p => p.status !== 'concluido' && p.prazo && p.prazo <= em7).sort((a, b) => a.prazo.localeCompare(b.prazo)),
        fbs = mineOf(data.feedbacks), med = fbs.length ? fbs.reduce((s, f) => s + (Number(f.nota) || 0), 0) / fbs.length : 0,
        mrr = totalMensal(), cob = aCobrar(), vct = vencimentos(mineOf(data.clientes).filter(c => c.situacao !== 'inativo'), diaMais(30)), ass = data.documentos.filter(d => d.tipo === 'contrato' && faltaAssinar(d)), bd = chegou.has('config') && !semAcesso.config ? bkpDias() : 0, tks = mineOf(data.tickets).filter(t => t.status !== 'entregue'), sm = hoje().slice(0, 7), fm = mineOf(data.financeiro).filter(f => (f.data || '').startsWith(sm)), fut = agFut();
      m.innerHTML = head(`${saud()}, ${esc(nome)}`, novos ? `Você tem ${novos} lead${novos > 1 ? 's novos esperando' : ' novo esperando'} resposta.` : cob.length || atenc.length || vct.length || tks.some(t => t.prazo && t.prazo < hoje()) ? 'Há prazos ou cobranças para olhar hoje.' : 'Tudo em dia por aqui.', 1) +
        `<div class="quick">${[['clientes', 'Cliente'], ['tickets', 'Ticket'], ['projetos', 'Projeto'], ['financeiro', 'Lançamento'], ['agenda', 'Compromisso'], ['feedbacks', 'Feedback']].map(([v, t]) => `<button class="qbtn" data-go="${v}" data-new="1">${ic('plus')} ${t}</button>`).join('')}</div>` +
        avisoDiv() +
        (avisoMens ? `<div class="portfolio-import"><span>${esc(avisoMens)}</span><button class="btn btn-ghost btn-sm" data-go="mensalidades">Ver mensalidades</button></div>` : '') +
        (avisoContas ? `<div class="portfolio-import"><span>${esc(avisoContas)}</span><button class="btn btn-ghost btn-sm" data-go="financeiro">Ver financeiro</button></div>` : '') +
        (bd === null || bd > 30 ? `<div class="portfolio-import"><span>${bd === null ? 'Vocês ainda não têm cópia de segurança do painel.' : `A última cópia de segurança foi há ${bd} dias.`}</span><button class="btn btn-ghost btn-sm" data-go="config">Fazer cópia</button></div>` : '') +
        `<div class="cards-grid">${tile('leads', 'novo', 'Leads novos', novos, 'novo')}${tile('tickets', '', 'Tickets em andamento', tks.length, 'contatado')}${tile('agenda', '', 'Compromissos', fut.length, 'agendado')}${tile('projetos', '', 'Projetos ativos', mineOf(data.projetos).filter(p => p.status === 'andamento').length, 'contatado')}${tile('financeiro', '', 'Saldo do mês', brl(soma(fm, 'entrada') - soma(fm, 'saida')), 'sm')}${tile('mensalidades', '', 'Mensalidades ativas', brl(mrr), 'sm')}${tile('comissoes', '', 'Comissão a pagar', brl(calcCom(hoje().slice(0, 7)).aPagar), 'sm')}${tile('pagamentos', '', 'Cobranças em aberto', brl(emAberto()), 'sm')}${tile('feedbacks', '', 'Nota média', fbs.length ? med.toFixed(1).replace('.', ',') : '—', 'agendado')}</div>` +
        ((data.fichas || []).length ? `<div class="portfolio-import"><span>${data.fichas.length} ficha(s) de cliente recebida(s).</span><button class="btn btn-ghost btn-sm" data-go="fichas">Ver fichas</button></div>` : '') + blocoAniv() +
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
    const rp = e.target.closest('[data-rep]');
    if (rp) {
      const d = divMes(rp.dataset.m), s = d.socios.find(x => x.p === rp.dataset.rep);
      if (s.falta > 0 && confirm(`Você já transferiu ${brl(s.falta)} para ${PESSOAS[s.p]}?`)) D.set('config', 'repasse-' + d.m, { [s.p]: d.cada, [s.p + 'Em']: hoje() }).catch(falha);
      return;
    }
    const pxc = e.target.closest('[data-act="pix-copy"]');
    if (pxc) { const t = pxc.dataset.chave || ''; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { pxc.textContent = 'Copiado ✓' }).catch(() => prompt('Copie a chave:', t)); return; }
    const pm = e.target.closest('[data-maria]');
    if (pm || e.target.closest('[data-act="v-pay"]')) {
      const ref = pm ? pm.dataset.maria : mes, c = calcCom(ref); if (!c.abertas.length) return;
      if (!confirm(`Marcar ${c.abertas.length} venda(s) como pagas e lançar uma saída de ${brl(c.aPagar)} no financeiro?`)) return;
      Promise.all([...c.abertas.map((v, i) => D.update('vendas', v.id, { status: 'paga', pagoEm: hoje(), ...(i === 0 && c.bonusDevido ? { bonusPago: true } : {}) })),
        D.add('financeiro', { tipo: 'saida', descricao: `Comissão Maria (${ref.slice(5)}/${ref.slice(0, 4)})`, valor: c.aPagar, data: hoje(), resp: 'ambos', comissao: true })]).catch(falha);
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
    if (e.target.closest('[data-act="seed-msg"]')) { Promise.all([...msgFaltam().map(x => D.add('mensagens', { ...x, resp: eu })), ...msgVelhas().map(x => D.update('mensagens', x.id, { texto: MSG_PADRAO.find(p => p.titulo === x.titulo).texto }))]).catch(falha); return; }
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
      const txt = aplicaVars(x.texto, { ...disp, atendente: nome });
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
    const k = { dNome: 'nome', dTel: 'tel', dNeg: 'neg' }[e.target.id]; if (!k) return;
    disp[k] = e.target.value; $$('.msg-prev').forEach((p, i) => { const c = p.closest('.lead'); const x = data.mensagens.find(i2 => i2.id === c.dataset.id); if (x) p.textContent = aplicaVars(x.texto, { ...disp, atendente: nome }); });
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
  const abreForm = d => {
    dv = d; go(d.tipo === 'proposta' ? 'propostas' : ['cobranca', 'recibo'].includes(d.tipo) ? 'pagamentos' : view === 'contratos' && d.tipo === 'contrato' ? 'contratos' : 'documentos'); docAba = 'docs';
    const f = $('[data-doc-form]'); if (f) f.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  /* mensagem que acompanha cada documento; os textos são editados em Mensagens prontas */
  const msgDoc = d => d.tipo === 'cobranca' ? msgCobranca(d) : d.tipo === 'recibo' ? msgRecibo(d) : trocaVars(textoMsg({ proposta: 'proposta', contrato: 'contrato' }[d.tipo] || 'termo'), { nome: curto(d), servico: servicoDe(d), valor: Number(d.valor) ? brl(d.valor) : 'a definir', mensalidade: Number(d.mensalidade) ? brl(d.mensalidade) + '/mês' : 'não há', validade: fmtD(d.validade), documento: DOC.TIPOS[d.tipo].nome.toLowerCase(), numero: d.numero || '' });
  const servicoDe = d => (d.itens || []).map(i => i.nome).filter(Boolean).join(' e ') || d.servico || '';
  const marcaEnviado = d => d.status === 'emitido' ? upd('documentos', d.id, { status: 'enviado', ...(d.tipo === 'proposta' ? { enviadaEm: hoje() } : {}) }) : undefined;
  /* devolve true quando o documento foi mandado ao cliente */
  const enviaDoc = async d => {
    const msg = msgDoc(d);
    if (celular()) { /* manda o PDF direto pelo app escolhido */
      try { const f = await DOC.arquivo(d); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: msg }); return true } }
      catch (err) { if (err.name === 'AbortError') return false; if (err.name !== 'NotAllowedError') { semPdf(err); return false } }
      await DOC.baixar(d).catch(semPdf); alert('O PDF foi baixado. Agora é só anexar na conversa com o cliente.'); return false;
    }
    if (digits(d.cliTel).length < 10) { alert('Este documento está sem o WhatsApp do cliente. Baixe o PDF ou edite os dados.'); return false }
    if (!confirm('Vou abrir o WhatsApp do cliente e baixar o PDF. Depois é só anexar o arquivo na conversa.')) return false;
    window.open(wa(phone(d.cliTel), msg), '_blank');
    return DOC.baixar(d).then(() => true, err => { semPdf(err); return false });
  };
  $('#main').addEventListener('click', async e => {
    const ab = e.target.closest('[data-docaba]'); if (ab) { docAba = ab.dataset.docaba; return render() }
    const pb = e.target.closest('[data-pv]'); if (pb && pv) {
      const acao = pb.dataset.pv, d = pv;
      if (acao === 'fechar') { pv = null; return render() }
      if (acao === 'ajustar') { const { numero, titulo, hora, status, ctx, ...base } = d; return abreForm(base) }
      $$('[data-pv]').forEach(x => { x.disabled = true });
      if (await gravaPronto(d, acao) && pv === d) pv = null;
      return render();
    }
    const tp = e.target.closest('[data-doc-tipo]'); if (tp) {
      const cli = view === 'documentos' && data.clientes.find(x => x.id === docCli); if (cli) return mostraPronto(termoPronto(tp.dataset.docTipo, cli));
      const { clienteId, cliTipo, cliNome, cliDoc, cliRep, cliTel, cliEmail, cliEnd } = dv && !dv.id ? dv : {};
      return abreForm(novoDoc(tp.dataset.docTipo, cliNome ? { clienteId, cliTipo, cliNome, cliDoc, cliRep, cliTel, cliEmail, cliEnd } : {}));
    }
    const xb = e.target.closest('[data-exemplo]');
    if (xb) {
      const ex = DOC.exemplo(xb.dataset.exemplo), d = { ...ex, ctx: { ...ex.ctx, taxas: taxasCfg() } }, aba = window.open('', '_blank'); /* abre já no clique, para o navegador não bloquear */
      if (aba) { aba.document.title = 'Exemplo'; aba.document.body.textContent = 'Gerando o exemplo…' }
      xb.disabled = true;
      try { if (aba) { const u = URL.createObjectURL(await DOC.arquivo(d)); aba.location.replace(u); setTimeout(() => URL.revokeObjectURL(u), 6e5) } else await DOC.baixar(d) }
      catch (err) { if (aba) aba.close(); semPdf(err) }
      xb.disabled = false; return;
    }
    const pg = e.target.closest('[data-pagas] > summary'); if (pg) { pagasAberto = !pg.parentElement.open; return }
    const fl = e.target.closest('[data-df]'); if (fl) { df = fl.dataset.df; return render() }
    const ca = e.target.closest('[data-act="cli-doc"]');
    if (ca) {
      const card = ca.closest('.lead'), c = data.clientes.find(x => x.id === card.dataset.id); if (!c) return;
      docCli = c.id; docAba = 'docs'; dv = null; return go('documentos');
    }
    const b = e.target.closest('[data-doc]'); if (!b) return;
    if (b.dataset.doc === 'fechar') { dv = null; return render() }
    const d = data.documentos.find(x => x.id === b.closest('.lead').dataset.id); if (!d) return;
    if (b.dataset.doc === 'editar') return abreForm(DOC.FORMAIS.includes(d.tipo) && d.modelo !== 3 ? { ...novoDoc(d.tipo), ...d, modelo: 3 } : { ...d, ...(d.itens ? { itens: d.itens.map(i => ({ ...i })) } : {}) });
    if (b.dataset.doc === 'divisao') return mostraDivisao(d);
    if (b.dataset.doc === 'baixar') { b.disabled = true; await DOC.baixar(d).catch(semPdf); b.disabled = false; return }
    if (b.dataset.doc === 'enviar') { if (await enviaDoc(d)) await marcaEnviado(d); return }
    if (b.dataset.doc === 'pagar') {
      const tx = DOC.taxaDe(d), e = DOC.encargos(d), cobra = e.dias > 0 && confirm(`${e.dias} dia(s) de atraso. Incluir multa e juros de ${brl(e.multa + e.juros)}? (Cancelar = não cobrar)`), extras = cobra ? Math.round((e.multa + e.juros) * 100) / 100 : 0, total = DOC.totalDe(d) + extras;
      if (!confirm(`Confirmar o recebimento de ${brl(total)} (${DOC.forma(d)})? Vou lançar a entrada no financeiro e criar o recibo.`)) return;
      b.disabled = true;
      const recId = D.novoId('documentos'), { id, criado, pixDe, status, extra, taxa, linkPag, ...base } = d, rec = { ...base, tipo: 'recibo', valor: total, extra: [tx && `Inclui ${brl(tx)} de taxa de pagamento.`, extras && `Inclui ${brl(extras)} de multa e juros por atraso.`].filter(Boolean).join('\n'), pagamento: DOC.forma(d), pagoEm: hoje(), hora: new Date().toTimeString().slice(0, 5), data: hoje(), numero: proxNumero('recibo'), titulo: '', status: 'emitido', cobranca: d.numero };
      rec.titulo = `${rec.numero} ${rec.cliNome}`; rec.ctx = contexto(rec);
      try {
        await D.lote([['update', 'documentos', id, { status: 'paga', pagoEm: hoje() }], ['novo', 'documentos', recId, rec], ['add', 'financeiro', { tipo: 'entrada', descricao: `${d.numero} ${d.cliNome}`, valor: (Number(d.valor) || 0) + extras, data: hoje(), resp: 'ambos' }], ...vendaDaCobranca(d)]);
      } catch (err) { b.disabled = false; return falha() }
      mostraDivisao(d, { ...rec, id: recId });
      DOC.baixar(rec).catch(semPdf);
    }
  });
  const avisoFalta = () => { const a = $('[data-doc-form] .aviso'), l = faltaDoc(dv); if (a) { a.classList.toggle('hidden', !l.length); a.textContent = textoFalta(l) } };
  const guardaCampo = e => { const f = e.target.closest('[data-doc-form]'); if (f && dv && e.target.name) dv[e.target.name] = e.target.value };
  $('#main').addEventListener('input', guardaCampo);
  $('#main').addEventListener('change', e => {
    guardaCampo(e);
    const n = e.target.name, v = e.target.value;
    if (e.target.id === 'novoContrato') { const c = data.clientes.find(x => x.id === v); return c && mostraPronto(doContrato(c)) }
    if (e.target.id === 'docCli') { docCli = v; pv = null; if (dv && !dv.id) dv = null; e.target.blur(); return render() }
    if (n === 'p_tema') return setTheme(v);
    if (n === 'p_inicio') return setPref({ inicio: v });
    if (n === 'p_lista') { setPref({ lista: v }); return aplicaLista() }
    if (!dv || !e.target.closest('[data-doc-form]')) return;
    if (n === 'clienteId') { const c = data.clientes.find(x => x.id === v); if (c) { Object.assign(dv, doCliente(c), dv.tipo === 'contrato' ? doProjeto(c) : {}, dv.tipo === 'cobranca' && vMens(c) ? { valor: valorCob(c), pagamento: c.formaPag || 'Pix', servico: `${nMeses(c) > 1 ? `Plano ${c.periodo.toLowerCase()}` : 'Mensalidade'}${c.plano ? ': ' + c.plano : ''}` } : {}); if (dv.tipo === 'cobranca') dv.trouxe = data.vendas.some(x => nrm(x.cliente) === nrm(c.nome)) ? 'vendas' : '' } return render() }
    if (n === 'projetoId') {
      const p = data.projetos.find(x => x.id === v); if (!p) return;
      dv.servico = p.nome + (p.descricao ? ': ' + p.descricao : '');
      if ('valor' in dv && p.valor) dv.valor = p.valor; if ('mensalidade' in dv && p.mensalidade) dv.mensalidade = p.mensalidade;
      const c = !dv.cliNome && doPorNome(p.clienteId, p.clienteNome); if (c) Object.assign(dv, doCliente(c));
      return render();
    }
    if (n === 'cliTipo' || n === 'assina' || n === 'pixDe' || (n === 'pagamento' && dv.tipo === 'cobranca')) return render();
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
    if (d.temMensal === 'nao') { d.mensalidade = ''; d.pagMensal = ''; d.planoEscolhido = ''; (d.itens || []).forEach(i => { i.mensal = 0 }) }
    if (d.tipo === 'proposta') {
      d.itens = d.itens.filter(i => String(i.nome).trim()).map(i => ({ nome: String(i.nome).trim(), desc: String(i.desc || '').trim(), qtd: Number(i.qtd) || 1, valor: Number(i.valor) || 0, mensal: Number(i.mensal) || 0 }));
      const t = DOC.totProp(d); if (!d.itens.length || !(t.unico || t.mensal)) return alert('Adicione pelo menos um serviço com valor.');
      if (t.total < 0) return alert('O desconto é maior que o valor único.');
      d.valor = t.total; d.mensalidade = t.mensal;
    }
    if (d.tipo === 'proposta' || d.tipo === 'contrato') {
      d.planos = planosCfg().map(p => ({ p, salvo: (base.planos || []).find(i => i.m === p.m) })).filter(({ p, salvo }) => p.m === 1 || (d['of' + p.m] || (salvo || p.on ? 'sim' : 'nao')) === 'sim').map(({ p, salvo }) => ({ n: p.n, m: p.m, dc: salvo ? salvo.dc : p.dc }));
      if (d.planoEscolhido && !d.planos.some(p => p.n === d.planoEscolhido)) return alert(`O plano ${d.planoEscolhido} não está sendo oferecido. Ative-o ou escolha outro.`);
    }
    if (d.temMensal === 'nao') d.planos = null;
    const emissor = {};
    Object.keys(d).filter(k => k.startsWith('cfg.')).forEach(k => { const [, cid, c] = k.split('.'); if (d[k]) (emissor[cid] = emissor[cid] || {})[c] = String(d[k]).trim(); delete d[k] });
    try { for (const [cid, o] of Object.entries(emissor)) await D.set('config', cid, o) } catch (err) { return semRegra(err) }
    ['valor', 'mensalidade', 'desconto', 'pago', 'devolver', 'receber'].forEach(k => { if (k in d) d[k] = Number(d[k]) || 0 });
    if ((d.tipo === 'cobranca' || d.tipo === 'recibo') && !d.valor) return alert('Digite o valor.');
    if (d.cliTipo !== 'pj') d.cliRep = '';
    if (d.tipo === 'contrato' && !(d.servico && d.entregas)) return alert('Marque ou escreva o que será feito e o que será entregue.');
    d.numero = d.numero || proxNumero(d.tipo); d.titulo = `${d.numero} ${d.cliNome}`; d.hora = new Date().toTimeString().slice(0, 5); d.status = d.status || (d.tipo === 'cobranca' ? 'aberta' : 'emitido'); d.ctx = contexto(d);
    f.querySelector('[type=submit]').disabled = true;
    let salvo = true;
    try { await (id ? D.update('documentos', id, d) : D.add('documentos', d)) } catch (err) { console.error(err); salvo = false }
    if (salvo) {
      const cl = d.tipo === 'contrato' && doPorNome(d.clienteId, d.cliNome);
      if (cl && confirm(`Levar os valores e as formas de pagamento deste contrato para o cadastro de ${cl.nome}?`)) {
        const periodo = d.planoEscolhido || cl.periodo || 'Mensal', plano = (d.planos || []).find(p => p.n === periodo);
        await salvaCliente(cl.id, { valorProjeto: d.valor, ...(FP[d.pagamento] ? { formaProj: d.pagamento } : {}), ...(d.mensalidade ? { temMensal: 'sim', renovacao: cl.renovacao === 'nao' ? '' : cl.renovacao || '', valorPlano: d.mensalidade, plano: cl.plano || 'Plano mensal', periodo, descPlano: plano ? plano.dc : descDe(periodo), inicioPlano: periodo === cl.periodo && cl.inicioPlano ? cl.inicioPlano : hoje().slice(0, 7), diaVenc: d.diaVenc, ...(d.pagMensal ? { formaPag: d.pagMensal } : {}) } : {}) }).catch(semRegra);
      }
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
    if (a === 'renova') { const c = data.clientes.find(i => i.id === card.dataset.cli), k = b.dataset.k, nova = k === 'fimContrato' && Number(c.renovacao) ? maisMeses(c[k], c.renovacao) : maisAnos(c[k], k === 'domVenc' ? c.domAnos || 1 : 1); if (confirm(`${VCT[k]} de ${c.nome}: mudar o vencimento para ${fmtD(nova)}?`)) await salvaCliente(c.id, { [k]: nova, ...(k === 'domVenc' ? { domInicio: c[k] } : {}) }).catch(semRegra); return }
    if (a === 'cli-novo') return abreTela('clientes', novoCliente());
    if (a === 'tk-novo') return abreTela('tickets', novoTicket({ clienteId: tkCli }));
    if (a === 'protege') { b.disabled = true; try { for (const c of expostos()) await salvaCliente(c.id, {}) } catch (err) { semRegra(err) } return render() }
    if (a === 'ed') return card.querySelector('[data-ed]').classList.toggle('hidden');
    if (a === 'cli') { const c = x || data.clientes.find(i => i.id === card.dataset.cli); return c && editaCliente(c) }
    if (a === 'pausa') {
      const c = data.clientes.find(i => i.id === card.dataset.cli), volta = c.pausada === 'sim';
      if (confirm(volta ? `Reativar a mensalidade de ${c.nome}? Os meses pausados não serão cobrados.` : `Pausar a mensalidade de ${c.nome}? Nenhuma cobrança nova será criada. As já geradas continuam.`)) {
        await salvaCliente(c.id, volta ? { pausada: '', ...(c.auto === 'sim' ? { ultMens: ultAoLigar(c) } : {}) } : { pausada: 'sim' }).catch(semRegra); if (volta) await autoMens(); render();
      } return;
    }
    if (a === 'gera') return geraUma(data.clientes.filter(c => c.id === card.dataset.cli), b);
    if (a === 'gera-todas') { const l = pendMens().filter(c => !semPix(c)); if (confirm(`Gerar ${l.length} cobrança(s) de ${nomeMes(mesMens)}, no total de ${brl(l.reduce((s, c) => s + valorCob(c), 0))}? Nada é enviado ao cliente agora.`)) await geraUma(l, b); return }
    if (a === 'passa') { const p = data.projetos.find(i => i.id === card.dataset.prj), c = p && doPorNome(p.clienteId, p.clienteNome); return c && editaCliente({ ...c, renovacao: c.renovacao === 'nao' ? '' : c.renovacao || '', temMensal: 'sim', plano: c.plano || p.nome, valorPlano: p.mensalidade }) }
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
    if (a === 'bloqueio') return zap(x, msgBloqueio(x));
    if (a === 'lembrar') { if (digits(x.cliTel).length < 10) return alert('Esta cobrança está sem o WhatsApp do cliente. Edite a cobrança e preencha.'); window.open(wa(phone(x.cliTel), msgLembrete(x)), '_blank') }
  });
  const juntaLista = e => {
    const f = e.target.closest('[data-lista]'); if (!f) return;
    const v = [...[...f.querySelectorAll('[type=checkbox]:checked')].map(x => x.value), ...f.querySelector('[data-outros]').value.split('\n').map(x => x.trim()).filter(Boolean)].join(sepDe(f.dataset.lista));
    const h = f.querySelector('[type=hidden]'); h.value = v;
    if (f.closest('[data-doc-form]') && dv) dv[h.name] = v; else if (f.closest('[data-fv]') && fv) fv[h.name] = v;
  };
  $('#main').addEventListener('input', juntaLista);
  $('#main').addEventListener('change', juntaLista);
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
    const fm = e.target.closest('[data-mens]');
    if (fm) {
      e.preventDefault(); const o = Object.fromEntries(new FormData(fm)), c = data.clientes.find(i => i.id === o.clienteId), valor = Number(o.valor || o.valorPlano) || 0, bt = fm.querySelector('[type=submit]');
      if (!c || valor <= 0) return alert('Escolha o cliente e informe um valor maior que zero.');
      bt.disabled = true;
      try {
        if (fm.dataset.mens === 'avulsa') {
          const d = novoDoc('cobranca', { ...doCliente(c), servico: o.servico, valor, vencimento: o.vencimento, pagamento: c.formaPag || 'Pix', assina: 'ambos' }), id = D.novoId('documentos');
          d.mensal = o.vencimento.slice(0, 7); d.numero = `AVU-${d.mensal.slice(2).replace('-', '')}-${id.slice(-5).toUpperCase()}`; d.titulo = `${d.numero} ${d.cliNome}`; d.status = 'aberta'; d.hora = new Date().toTimeString().slice(0, 5); d.ctx = contexto(d);
          if (d.pagamento === 'Pix' && faltaDoc(d)[0]) { bt.disabled = false; return alert('Falta: ' + faltaDoc(d)[0]) }
          await D.lote([['novo', 'documentos', id, d]]); mesMens = d.mensal; avisoMens = 'Cobrança avulsa criada. Agora é só enviar ao cliente.';
        } else {
          if (vMens(c) && !confirm(`${c.nome} já tem mensalidade de ${brl(vMens(c))}. Substituir?`)) { bt.disabled = false; return }
          const n = { temMensal: 'sim', plano: o.plano, valorPlano: valor, periodo: o.periodo, descPlano: descDe(o.periodo), inicioPlano: hoje().slice(0, 7), formaPag: o.formaPag, diaVenc: o.diaVenc, auto: o.auto, pausada: '' };
          await salvaCliente(c.id, { ...n, ...(c.renovacao === 'nao' ? { renovacao: '' } : {}), ...(o.auto === 'sim' ? { ultMens: ultAoLigar({ ...c, ...n }) } : {}) }); avisoMens = 'Mensalidade salva.'; if (o.auto === 'sim') await autoMens();
        }
        solta(); render();
      } catch (err) { bt.disabled = false; semRegra(err) } return;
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
      if (o.tipo === 'pf' && Number(o.multa) > 2) { bt.disabled = false; return alert('Para pessoa física, a multa por atraso é de no máximo 2%.') }
      o.valorPlano = Number(o.valorPlano) || 0;
      delete o.prazoSel; o.temMensal = o.renovacao === 'nao' ? 'nao' : 'sim';
      if (o.temMensal === 'sim' && !o.valorPlano) { bt.disabled = false; return alert('Preencha o valor por mês ou marque que não há cobrança mensal.') }
      if (o.temMensal === 'nao') Object.assign(o, { valorPlano: 0, plano: '', periodo: 'Mensal', inicioPlano: '', auto: 'nao', usaSistema: 'nao' });
      const ant = data.clientes.find(c => c.id === id) || {};
      if (o.periodo && (o.periodo !== ant.periodo || o.descPlano === undefined)) o.descPlano = descDe(o.periodo);
      if (nMeses(o) > 1 && !o.inicioPlano) o.inicioPlano = hoje().slice(0, 7);
      if (o.auto === 'sim' && !o.valorPlano) { bt.disabled = false; return alert('Para criar a cobrança todo mês, preencha o valor da mensalidade.') }
      /* ao ligar o automático: começa neste mês se o vencimento ainda não passou; senão, no próximo */
      const antes = id && data.clientes.find(c => c.id === id), m = hoje().slice(0, 7); delete o.ultMens;
      const ligou = o.auto === 'sim' && (!antes || antes.auto !== 'sim');
      if (ligou) o.ultMens = vencDe(o, m) < hoje() ? m : somaMes(m, -1);
      const cid = await salvaCliente(id, o); fv = null; render(); if (ligou) await autoMens();
      if (e.submitter && 'contrato' in e.submitter.dataset) abreForm(doContrato({ ...o, id: cid }));
    } catch (err) { bt.disabled = false; semRegra(err) }
  });

  /* serviços, prazo e renovação preenchem os campos relacionados */
  $('#main').addEventListener('change', e => {
    const f = e.target.closest('form'); if (!f) return;
    const el = f.elements, poe = (n, v) => { if (el[n]) { el[n].value = v; el[n].dispatchEvent(new Event('input', { bubbles: true })) } };
    if (f.dataset.form === 'projetos') {
      const c = e.target.name === 'clienteId' && data.clientes.find(x => x.id === e.target.value);
      if (c) { poe('valor', Number(c.valorProjeto) || totalServ(c.descricao) || ''); poe('mensalidade', Number(c.valorPlano) || ''); if (!el.descricao.value) poe('descricao', c.descricao || '') }
      return;
    }
    if (!f.matches('[data-fv]') || !fv) return;
    if (e.target.name === 'prazoSel') poe('prazoDias', e.target.value === 'outro' ? '' : e.target.value);
    if (e.target.name === 'renovacao' && Number(e.target.value)) {
      const base = el.clienteDesde.value || hoje(); let i = 1;
      while (maisMeses(base, i * e.target.value) < hoje()) i++;
      poe('fimContrato', maisMeses(base, i * e.target.value));
    }
    if (e.target.type === 'checkbox' && e.target.closest('[data-lista="servico"]')) {
      const txt = el.descricao.value, t = totalServ(txt), dias = Math.max(0, ...servicosDe(txt).map(s => parseInt(String(s.prazo).match(/\d+/)) || 0));
      poe('valorProjeto', t || '');
      if (dias && !el.prazoDias.value) { const sel = listaPrazos().includes(String(dias)) ? String(dias) : 'outro'; poe('prazoSel', sel); poe('prazoDias', dias) }
      f.querySelector('[data-aviso-serv]').textContent = avisoServ(txt);
    }
  });

  /* mostra ou esconde os vencimentos quando os serviços ou a renovação mudam */
  $('#main').addEventListener('change', e => {
    const f = e.target.closest('[data-fv]'); if (!f || !f.elements.descricao || !(e.target.name === 'renovacao' || e.target.closest('[data-lista="servico"]'))) return;
    const ve = vencVisivel(Object.fromEntries(new FormData(f)));
    f.querySelectorAll('[data-venc]').forEach(d => d.hidden = !ve[d.dataset.venc]);
  });

  /* data + anos contratados preenchem o vencimento do domínio */
  $('#main').addEventListener('change', e => {
    const f = e.target.closest('[data-fv]'); if (!f || !['domInicio', 'domAnos'].includes(e.target.name)) return;
    const i = f.elements.domInicio.value, n = f.elements.domAnos.value, v = f.elements.domVenc;
    if (i && n) { v.value = maisAnos(i, n); v.dispatchEvent(new Event('input', { bubbles: true })) }
  });

  $('#main').addEventListener('click', e => { const b = e.target.closest('[data-cfgsec]'); if (b) { cfgSec = b.dataset.cfgsec; render(); scrollTo({ top: 0 }) } });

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
      /* vendas não lê a coleção config inteira, só estes três documentos */
      if (papel === 'vendas') ['mensagens', 'propostas', 'aniversarios'].forEach(id => unsubs.push(D.listen('config', list => { data.config = [...data.config.filter(x => x.id !== id), ...list]; if (!typing()) render() }, () => {}, id)));
      (papel === 'vendas' ? COLS_VENDAS : COLS_TODAS).forEach(c => unsubs.push(D.listen(c, list => { delete semAcesso[c]; recebe(c, list); if (!typing() && !(view === 'config' && c !== 'config')) render() },
        () => { if (['documentos', 'config', 'clientesDados', 'tickets', 'fichas'].includes(c)) { semAcesso[c] = true; if (!typing()) render(); return } $('#main').innerHTML = '<p class="empty">Não foi possível carregar os dados. Confira a conexão e as regras do Firestore.</p>' }, c === 'pix' && papel === 'vendas' ? 'vendas' : undefined)));
      go(prefs.inicio === 'inicio' ? 'inicio' : $(`.nav-btn[data-view="${prefs.view}"]`) ? prefs.view : 'inicio');
    } else {
      unsubs.forEach(f => f()); unsubs = []; data = { leads: [], clientes: [], projetos: [], portfolio: [], financeiro: [], agenda: [], feedbacks: [], servicos: [], mensagens: [], vendas: [], pix: [], documentos: [], config: [], clientesDados: [], tickets: [] };
      dv = pv = null; fv = null; docCli = msgCli = vProp = ''; np = npVazia(); msgNovo = { nome: '', tel: '' }; fichaNova = { nome: '', tel: '' }; Object.keys(rasc).forEach(k => delete rasc[k]); brutoCli = []; chegou.clear(); autoFeito = false; contasFeito = false; avisoMens = avisoContas = hc = bkpMsg = ''; bkp = null; $('#main').innerHTML = ''; $('#app').classList.add('hidden'); $('#lockScreen').classList.remove('hidden'); mostraLogin();
    }
  });
})();
