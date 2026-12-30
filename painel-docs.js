/* Documentos da Orvyn: modelos (contrato, termos, cobrança, recibo) e geração do PDF.
   API: TIPOS, montar(doc) → { titulo, blocos }, baixar(doc), arquivo(doc) → File, pixCopiaECola({...}), extenso(valor)
   O doc guarda em "ctx" uma cópia dos dados da agência, dos sócios e do Pix no momento da emissão,
   então baixar de novo mais tarde gera o mesmo documento. */
(() => {
  const LINHA = '______________________________';
  const ou = (v, alt = LINHA) => String(v ?? '').trim() || alt;
  const num = v => Number(String(v ?? '').replace(',', '.')) || 0;
  /* aceita 300, 1.500, 1.500,00 e R$ 1.500 */
  const precoBR = v => { const t = String(v || '').replace(/R\$|\s/g, ''); return num(t.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t) };
  const brl = n => num(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, ' ');
  const dataBR = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : '____/____/______' };
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const dataLonga = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${+m[3]} de ${MESES[+m[2] - 1]} de ${m[1]}` : '____ de ______________ de ______' };
  const linhas = t => String(t || '').split('\n').map(x => x.replace(/^[\s•*\-–]+/, '').trim()).filter(Boolean);
  const semAcento = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* ---------- valor por extenso ---------- */
  const U = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  const ate999 = n => {
    if (n === 100) return 'cem';
    const r = n % 100;
    return [CT[Math.floor(n / 100)], r < 20 ? U[r] : DZ[Math.floor(r / 10)], r >= 20 ? U[r % 10] : ''].filter(Boolean).join(' e ');
  };
  const inteiro = n => {
    const mi = Math.floor(n / 1e6), mil = Math.floor(n / 1000) % 1000, r = n % 1000, p = [];
    if (mi) p.push([ate999(mi) + (mi > 1 ? ' milhões' : ' milhão'), mi]);
    if (mil) p.push([mil === 1 ? 'mil' : ate999(mil) + ' mil', mil]);
    if (r) p.push([ate999(r), r]);
    return p.map(([t, v], i) => (i ? (i === p.length - 1 && (v < 100 || v % 100 === 0) ? ' e ' : ' ') : '') + t).join('');
  };
  const extenso = valor => {
    const c = Math.round(num(valor) * 100), r = Math.floor(c / 100), ct = c % 100, p = [];
    if (r >= 1e9) return '';
    if (r) p.push(inteiro(r) + (r >= 1e6 && r % 1e6 === 0 ? ' de' : '') + (r === 1 ? ' real' : ' reais'));
    if (ct) p.push(inteiro(ct) + (ct === 1 ? ' centavo' : ' centavos'));
    return p.join(' e ') || 'zero real';
  };
  const valorExt = v => `${brl(v)} (${extenso(v)})`;

  /* ---------- Pix copia e cola (BR Code estático, padrão do Banco Central) ---------- */
  const crc16 = s => {
    let c = 0xFFFF;
    for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; }
    return c.toString(16).toUpperCase().padStart(4, '0');
  };
  const chavePix = (tipo, chave) => {
    const t = String(chave || '').trim();
    if (tipo === 'cpf') return t.replace(/\D/g, '');
    if (tipo === 'cnpj') return t.replace(/[^0-9a-z]/gi, '').toUpperCase();
    if (tipo === 'tel') { const d = t.replace(/\D/g, ''); return '+' + (d.length <= 11 ? '55' + d : d) }
    return t.toLowerCase();
  };
  /* confere se a chave combina com o tipo: telefone salvo como CPF, por exemplo, geraria um QR Code que não paga */
  const cpfOk = c => { if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false; const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += c[i] * (n + 1 - i); return s * 10 % 11 % 10 }; return dv(9) === +c[9] && dv(10) === +c[10] };
  const chaveOk = (tipo, chave) => {
    const k = chavePix(tipo, chave);
    return { cpf: () => cpfOk(k), cnpj: () => k.length === 14, tel: () => /^\+55\d{10,11}$/.test(k), email: () => /^\S+@\S+\.\S+$/.test(k), aleatoria: () => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(k) }[tipo]?.() ?? false;
  };
  const pixCopiaECola = ({ tipo, chave, titular, cidade, valor }) => {
    const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
    const limpo = (t, n) => semAcento(t).replace(/[^A-Za-z0-9 .\-]/g, '').trim().slice(0, n).trim();
    const corpo = tlv('00', '01') + tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', chavePix(tipo, chave))) + tlv('52', '0000') + tlv('53', '986') +
      (num(valor) > 0 ? tlv('54', num(valor).toFixed(2)) : '') + tlv('58', 'BR') + tlv('59', limpo(titular, 25) || 'ORVYN') + tlv('60', limpo(cidade, 15) || 'BRASIL') +
      tlv('62', tlv('05', '***')) + '6304';
    return corpo + crc16(corpo);
  };

  /* ---------- tipos e campos do formulário: [nome, rótulo, tipo, padrão, opções] ---------- */
  const FORMAS = { Pix: 'Pix', Dinheiro: 'Dinheiro', Cartão: 'Cartão', Boleto: 'Boleto' }, TODAS = 'Pix, dinheiro, cartão ou boleto';
  const forma = d => d.pagamento || 'Pix';
  /* taxa da maquininha: só no cartão, somada ao valor */
  const taxaDe = d => {
    const t = d.tx, v = num(d.valor), pct = Math.round(v * num(d.taxa)) / 100;
    if (!t) return forma(d) === 'Cartão' ? pct : 0; /* cobrança antiga */
    if (forma(d) === 'Cartão') return t.repCartao === 'sim' && v ? Math.round((pct + num(t.credFix)) * 100) / 100 : 0;
    return forma(d) === 'Boleto' && t.repBoleto === 'sim' && v ? num(t.boleto) : 0;
  };
  /* tabela padrão do Asaas; o painel pode sobrescrever em Configurações */
  const ASAAS = { boleto: 1.99, debPct: 1.89, debFix: 0.35, cred1: 2.99, cred6: 3.49, cred12: 3.99, cred21: 4.29, credFix: 0.49, repCartao: 'sim', repBoleto: 'sim' };
  /* multa e juros de uma cobrança em aberto e vencida, contados até hoje */
  const encargos = (d, hojeISO) => {
    const h = hojeISO || new Date().toLocaleDateString('sv-SE'), a = { ...PADROES, ...((d.ctx || {}).agencia || {}) };
    const dias = d.status === 'aberta' && d.vencimento && d.vencimento < h ? Math.round((new Date(h) - new Date(d.vencimento)) / 864e5) : 0;
    const base = totalDe(d), multa = dias ? Math.round(base * num(a.multa)) / 100 : 0, juros = dias ? Math.round(base * num(a.juros) * dias / 30) / 100 : 0;
    return { dias, multa, juros, total: Math.round((base + multa + juros) * 100) / 100 };
  };
  /* quanto o cliente paga em cada forma, já com as taxas repassadas */
  const tabelaValores = (t, unico, mens) => {
    const com = (v, rep, fixo, pct) => Math.round((rep === 'sim' ? v + fixo + v * pct / 100 : v) * 100) / 100;
    const linha = (nome, rep, fixo, pct, n) => [nome, unico ? brl(com(unico, rep, fixo, pct)) + (n ? ` (${n}x de ${brl(com(unico, rep, fixo, pct) / n)})` : '') : '-', mens && !n ? brl(com(mens, rep, fixo, pct)) : '-'];
    return { cols: [['Forma de pagamento', 66], ['Valor único', 64], ['Por mês', 40]], rows: [
      linha('Pix na chave ou dinheiro', 'nao', 0, 0), linha('Boleto', t.repBoleto, t.boleto, 0), linha('Cartão de débito', t.repCartao, t.debFix, t.debPct), linha('Crédito à vista', t.repCartao, t.credFix, t.cred1),
      ...(unico ? [linha('Crédito em 6x', t.repCartao, t.credFix, t.cred6, 6), linha('Crédito em 12x', t.repCartao, t.credFix, t.cred12, 12), linha('Crédito em 21x (Visa e Mastercard)', t.repCartao, t.credFix, t.cred21, 21)] : [])] };
  };
  const fraseMensal = (d, mens) => {
    const f = d.pagMensal, t = (d.ctx || {}).taxas; if (!f || !mens) return '';
    const v = t ? totalDe({ pagamento: f, valor: mens, taxa: t.cred1, tx: t }) : mens;
    return `A mensalidade será paga por ${f === 'Cartão' ? 'cartão de crédito' : f.toLowerCase()}${v > mens ? `, com a taxa dessa forma: ${brl(v)} em vez de ${brl(mens)} por mês` : ', sem acréscimo'}. A contratação e a mensalidade podem usar formas diferentes.`;
  };
  const pc = n => String(n).replace('.', ',') + '%';
  const clausulaTaxas = (t, parte) => ['Taxas de pagamento', [
    `Os pagamentos por boleto, cartão ou link de pagamento são processados pelo Asaas. No link de pagamento, vale a taxa da forma escolhida. Na data deste documento, as taxas são:`,
    { tab: { cols: [['Forma de pagamento', 60], ['Taxa', 50], ['Quem paga', 60]], rows: [
      ['Pix direto na chave da ORVYN', 'Sem acréscimo', '-'],
      ['Boleto', `${brl(t.boleto)} por boleto pago`, t.repBoleto === 'sim' ? parte : 'ORVYN'],
      ...[['Cartão de débito', t.debFix, t.debPct], ['Crédito à vista', t.credFix, t.cred1], ['Crédito de 2 a 6 parcelas', t.credFix, t.cred6], ['Crédito de 7 a 12 parcelas', t.credFix, t.cred12], ['Crédito de 13 a 21 parcelas (Visa e Mastercard)', t.credFix, t.cred21]].map(([n, f, p]) => [n, `${brl(f)} + ${pc(p)}`, t.repCartao === 'sim' ? parte : 'ORVYN'])] } },
    `Não há taxa para emitir boleto ou cobrança: a taxa só existe quando o pagamento é feito. A diferença de valor conforme a forma de pagamento é informada antes, nos termos da Lei nº 13.455/2017, e há sempre a opção de Pix sem acréscimo.`,
    `Quando a taxa for do ${parte}, ela é somada ao valor de cada pagamento, e a ORVYN informa o total antes da cobrança. O Asaas pode reajustar as taxas; vale a vigente na data do pagamento.`]];
  const totalDe = d => num(d.valor) + taxaDe(d);
  /* desconto para quem paga a mensalidade adiantada: [plano, meses, desconto %] */
  const PLANOS = [['Mensal', 1, 0], ['Trimestral', 3, 2], ['Semestral', 6, 4], ['Anual', 12, 8]];
  /* documento antigo não tem d.planos: continua com a tabela de antes */
  const planosDe = d => d.planos ? d.planos.map(p => [p.n, p.m, p.dc]) : PLANOS;
  const precoPlano = ([, m, dc], mens) => m > 1 ? `${brl(mens * m * (1 - dc / 100))}, de uma vez, no início do período` : `${brl(mens)} por mês`;
  const linhasPlanos = (l, mens, escolhido) => l.map(p => [p[0] === escolhido ? `${p[0]} (ESCOLHIDO)` : p[0], p[1] + (p[1] > 1 ? ' meses' : ' mês'), p[2] ? p[2] + '%' : 'Sem desconto', precoPlano(p, mens)]);
  const SIM = { sim: 'Sim', nao: 'Não' };
  /* proposta: soma dos serviços, com o desconto só na parte única */
  const totProp = d => {
    const s = k => (d.itens || []).reduce((t, i) => t + Math.round(num(i[k]) * (num(i.qtd) || 1) * 100), 0) / 100, unico = s('valor');
    return { unico, desconto: num(d.desconto), total: Math.round((unico - num(d.desconto)) * 100) / 100, mensal: s('mensal') };
  };
  const TIPOS = {
    proposta: { nome: 'Proposta comercial', sigla: 'PRO', ico: 'tags', desc: 'Serviços e valores para o cliente aprovar', campos: [
      ['servico', 'O que vamos fazer *', 'area', ''], ['desconto', 'Desconto no valor único (R$)', 'valor', ''], ['entrada', 'Entrada (%)', 'numero', '@entrada'], ['parcelas', 'Parcelas sem acréscimo', 'numero', '@parcelas'],
      ['pagMensal', 'Forma de pagamento da mensalidade', 'opcao', '', { '': 'A combinar', ...FORMAS }], ['pagamento', 'Forma de pagamento', 'opcao', TODAS, { [TODAS]: 'Qualquer uma delas', ...FORMAS }], ['prazoDias', 'Prazo (dias corridos)', 'numero', '30'], ['revisoes', 'Rodadas de ajustes', 'numero', '@revisoes'], ['validade', 'Proposta válida até *', 'data', '@mais15'],
      ['extra', 'Observações (uma por linha)', 'area', '']] },
    contrato: { nome: 'Contrato de serviço', sigla: 'CTR', ico: 'file-pen', desc: 'Entre vocês dois e o cliente', campos: [
      ['servico', 'O que será feito *', 'area', '', 'Ex.: criação de site institucional com painel administrativo'],
      ['entregas', 'O que será entregue (um por linha; para mostrar o preço, termine com = 300) *', 'area', ''],
      ['valor', 'Valor do projeto (R$) *', 'valor', ''], ['entrada', 'Entrada (%) *', 'numero', '@entrada'],
      ['mensalidade', 'Mensalidade (R$, vazio se não houver)', 'valor', ''], ['diaVenc', 'Dia de vencimento da mensalidade', 'opcao', '10', { 5: 'Dia 5', 10: 'Dia 10', 15: 'Dia 15', 20: 'Dia 20' }],
      ['pagMensal', 'Forma de pagamento da mensalidade', 'opcao', '', { '': 'A combinar', ...FORMAS }], ['pagamento', 'Forma de pagamento', 'opcao', TODAS, { [TODAS]: 'Qualquer uma delas', ...FORMAS }], ['parcelas', 'Parcelas sem acréscimo *', 'numero', '@parcelas'], ['parcJuros', 'Parcelas com acréscimo no cartão (até)', 'numero', ''], ['avulsa', 'Alteração avulsa (R$ por pedido)', 'valor', ''], ['prazoDias', 'Prazo (dias corridos) *', 'numero', '30'], ['homologa', 'Dias úteis para o cliente aprovar *', 'numero', '30'], ['manutDias', 'Dias de pequenas alterações grátis *', 'numero', '30'],
      ['revisoes', 'Rodadas de ajustes *', 'numero', '@revisoes'], ['portfolio', 'Cliente autoriza mostrar no portfólio', 'opcao', 'sim', SIM],
      ['opcionais', 'O que NÃO está incluso (um por linha)', 'area', 'Criação de logotipo e identidade visual\nEdição de fotos e vídeos\nNovas páginas e funções depois da entrega'],
      ['extra', 'Condições específicas deste contrato (uma por linha)', 'area', '']] },
    imagem: { nome: 'Termo de uso de imagem', sigla: 'IMG', ico: 'camera', desc: 'Autoriza foto, vídeo, voz e depoimento', campos: [
      ['servico', 'Material autorizado *', 'area', 'Fotos, vídeos, voz, nome, marca e depoimento relacionados ao projeto'],
      ['finalidade', 'Onde poderá ser usado', 'area', 'Site, portfólio e redes sociais da Orvyn'],
      ['vigencia', 'Validade', 'texto', '5 anos'], ['responsavel', 'Responsável legal, com CPF (só se a pessoa for menor de idade)', 'texto', '']] },
    entrega: { nome: 'Termo de entrega', sigla: 'ENT', ico: 'package', desc: 'Cliente confirma que recebeu', campos: [
      ['servico', 'Projeto entregue *', 'area', ''], ['contratoRef', 'Contrato relacionado (número)', 'texto', ''], ['entregas', 'Itens entregues (um por linha)', 'area', ''],
      ['link', 'Endereço do site ou da pasta', 'texto', ''], ['garantia', 'Garantia de correção (dias)', 'numero', '@garantia'], ['extra', 'Observações ou pendências (uma por linha)', 'area', '']] },
    cancelamento: { nome: 'Termo de cancelamento', sigla: 'CAN', ico: 'ban', desc: 'Encerra o contrato e acerta valores', campos: [
      ['servico', 'Projeto ou contrato cancelado *', 'area', ''], ['contratoRef', 'Contrato relacionado (número)', 'texto', ''], ['motivo', 'Motivo', 'texto', ''], ['pedidoPor', 'Quem pediu', 'opcao', 'cliente', { cliente: 'Cliente', orvyn: 'Orvyn', acordo: 'Os dois, em acordo' }],
      ['pago', 'Já pago pelo cliente (R$)', 'valor', ''], ['devolver', 'A Orvyn devolve (R$)', 'valor', ''], ['receber', 'O cliente ainda paga (R$)', 'valor', ''],
      ['prazoDias', 'Prazo do acerto (dias)', 'numero', '10'], ['entregas', 'O que fica com o cliente (um item por linha)', 'area', '']] },
    privacidade: { nome: 'Termo de privacidade', sigla: 'LGPD', ico: 'lock', desc: 'Como tratamos os dados do cliente', campos: [
      ['servico', 'Projeto *', 'area', ''], ['contratoRef', 'Contrato relacionado (número)', 'texto', ''], ['dados', 'Dados que a Orvyn vai acessar', 'area', 'Nome, telefone, e-mail e mensagens enviadas pelos usuários do site ou sistema'],
      ['prazoDias', 'Prazo para apagar após o fim do serviço (dias)', 'numero', '30']] },
    cobranca: { nome: 'Cobrança', sigla: 'COB', ico: 'banknote', desc: 'Pix, dinheiro, cartão ou boleto', campos: [
      ['servico', 'Referente a *', 'area', ''], ['valor', 'Valor (R$) *', 'valor', ''], ['vencimento', 'Vencimento *', 'data', ''],
      ['pagamento', 'Forma de pagamento', 'opcao', 'Pix', FORMAS], ['taxa', 'Taxa do cartão (%)', 'numero', '@taxa'], ['linkPag', 'Link do cartão, ou link ou linha digitável do boleto', 'texto', ''],
      ['trouxe', 'Venda trazida pela Maria?', 'opcao', '', { '': 'Não', vendas: 'Sim, ela recebe 30%' }], ['extra', 'Observações (uma por linha)', 'area', '']] },
    recibo: { nome: 'Recibo', sigla: 'REC', ico: 'receipt', desc: 'Comprova que o cliente pagou', campos: [
      ['servico', 'Referente a *', 'area', ''], ['valor', 'Valor recebido (R$) *', 'valor', ''], ['pagoEm', 'Data do pagamento *', 'data', '@hoje'],
      ['pagamento', 'Forma de pagamento', 'opcao', 'Pix', FORMAS], ['vencimento', 'Vencimento original', 'data', ''], ['extra', 'Observações (uma por linha)', 'area', '']] }
  };
  /* Usados quando Configurações ainda não foi preenchida */
  const PADROES = { entrada: '50', parcelas: '1', revisoes: '2', garantia: '90', multa: '2', juros: '1', aviso: '30', taxa: '' };

  /* ---------- textos ---------- */
  const partes = (d, papel = 'CLIENTE') => {
    const { agencia: a = {} } = d.ctx || {}, b = [];
    b.push(['ORVYN', [nomeEmpresa(a), a.documento && 'inscrita no CNPJ sob o nº ' + a.documento, a.endereco && 'com endereço em ' + [a.endereco, a.cidade].filter(Boolean).join(', '), a.email || 'agencia.orvyn@gmail.com', a.tel].filter(Boolean).join(', ') + ', representada por quem assina ao final']);
    b.push([papel, `${ou(d.cliNome)}, CPF/CNPJ ${ou(d.cliDoc, '___________________')}, com endereço em ${ou(d.cliEnd)}` + (d.cliRep ? `, representado(a) por ${d.cliRep}` : '')]);
    const ct = [d.cliEmail, d.cliTel].filter(Boolean).join(' · '); if (ct) b.push(['Contato', ct]);
    return ['kv', b];
  };
  /* razão social e nome fantasia juntos; um só quando forem iguais ou faltar um */
  const nomeEmpresa = a => a.razao && a.fantasia && a.razao.toLowerCase() !== a.fantasia.toLowerCase() ? `${a.razao}, nome fantasia ${a.fantasia}` : a.razao || a.fantasia || 'Orvyn';
  const pelaOrvyn = d => { const a = (d.ctx || {}).agencia || {}; return a.documento ? `Pela ORVYN, CNPJ ${a.documento}` : 'ORVYN' };
  const assinaturas = (d, testemunhas, papel = 'CLIENTE') => { const l = [...((d.ctx || {}).socios || []).map(s => [ou(s.nome, 'Orvyn'), pelaOrvyn(d), s.cpf ? 'CPF ' + s.cpf : '']), [ou(d.cliRep || d.cliNome, 'Cliente'), papel]];
    if (testemunhas) { if (l.length % 2) l.push(null); l.push(['Testemunha 1', 'Nome e CPF'], ['Testemunha 2', 'Nome e CPF']) }
    return ['ass', l] };
  const fecho = d => ['p', `${ou(((d.ctx || {}).agencia || {}).cidade, '____________________')}, ${dataLonga(d.data)}.`];

  const MODELOS = {
    proposta(d) {
      const t = totProp(d), ent = Math.min(100, Math.max(0, num(d.entrada))), vEnt = Math.round(t.total * ent) / 100, parc = Math.max(1, Math.floor(num(d.parcelas)) || 1), obs = linhas(d.extra), ct = [d.cliEmail, d.cliTel].filter(Boolean).join(' · ');
      const pag = [];
      if (t.total > 0) pag.push(ent > 0 && ent < 100 ? `O valor único é pago em duas partes: ${brl(vEnt)} de entrada (${ent}%), antes do início, e ${brl(t.total - vEnt)} depois da aprovação final.` : ent >= 100 ? 'O valor único é pago à vista, antes do início.' : 'O valor único é pago depois da aprovação final.');
      if (t.mensal > 0) { const m = 'O valor mensal é cobrado enquanto o serviço contínuo estiver ativo.'; if (pag.length) pag[0] += ' ' + m; else pag.push(m) }
      pag.push(`São aceitos: ${ou(d.pagamento, TODAS)}.` + (parc > 1 ? ` O valor único pode ser dividido em até ${parc} vezes, sem acréscimo da Orvyn.` : '') + ((d.ctx || {}).taxas ? ' No cartão e no boleto, podem ser somadas as taxas do Asaas vigentes.' : ' No cartão, a taxa da maquininha é somada ao valor.'));
      return { titulo: 'Proposta comercial', blocos: [['kv', [['Cliente', ou(d.cliNome)], ...(ct ? [['Contato', ct]] : []), ['Válida até', dataBR(d.validade)]]],
        ['h', 'O que vamos fazer'], ['p', ou(d.servico)],
        ['h', 'Serviços e valores'], ['tab', { cols: [['Serviço', 92], ['Qtd.', 14], ['Valor único', 32], ['Por mês', 32]], rows: (d.itens || []).map(i => { const q = num(i.qtd) || 1; return [i.nome + (i.desc ? ': ' + i.desc : ''), String(q).replace('.', ','), num(i.valor) ? brl(num(i.valor) * q) : '-', num(i.mensal) ? brl(num(i.mensal) * q) : '-'] }) }],
        ...(t.desconto > 0 ? [['p', `Soma dos serviços: ${brl(t.unico)}. Desconto: ${brl(t.desconto)}.`]] : []),
        ['caixa', [...(t.total > 0 || !t.mensal ? [['Valor único', brl(t.total), 1]] : []), ...(t.mensal > 0 ? [['Valor por mês', brl(t.mensal), 1]] : [])]],
        ...(t.mensal > 0 && (d.planos || []).length > 1 ? [['h', 'Planos para o valor mensal'], ['tab', { cols: [['Plano', 30], ['Período', 30], ['Desconto', 26], ['Pagamento', 84]], marca: planosDe(d).findIndex(p => p[0] === d.planoEscolhido), rows: linhasPlanos(planosDe(d), t.mensal, d.planoEscolhido) }]] : []),
        ['h', 'Pagamento'], ...pag.map(p => ['p', p]),
        ...(fraseMensal(d, t.mensal) ? [['p', fraseMensal(d, t.mensal)]] : []),
        ...((d.ctx || {}).taxas && d.status !== 'assinado' ? [['h', 'Valores em cada forma de pagamento'], ['tab', tabelaValores(d.ctx.taxas, t.total, t.mensal)], ['nota', 'Taxas do Asaas na data da proposta. A diferença segue a forma de pagamento escolhida (Lei nº 13.455/2017).'], ['p', (a => `Em caso de atraso: multa de ${a.multa}% e juros de ${a.juros}% ao mês, proporcionais aos dias.`)({ ...PADROES, ...d.ctx.agencia })]] : []),
        ['h', 'Prazo e ajustes'], ['p', `O prazo estimado é de ${ou(d.prazoDias, '30')} dias corridos, contados da entrada e do recebimento dos materiais. Estão incluídas até ${ou(d.revisoes, '2')} rodadas de ajustes por etapa.`],
        ...(obs.length ? [['h', 'Observações'], ['lista', obs]] : []),
        ['h', 'Como aprovar'], ['p', `Responda por WhatsApp ou e-mail até ${dataBR(d.validade)} dizendo que aprova esta proposta. Em seguida, enviamos o contrato, e o trabalho começa depois da assinatura. O que não está descrito aqui é orçado à parte.`]
      ] };
    },
    /* resumo do mês: não é um documento do cliente, por isso não está em TIPOS */
    resumo(d) {
      const r = d.dados, tab = l => ['tab', { cols: [['Data', 26], ['Descrição', 84], ['De quem', 28], ['Valor', 32]], rows: l.map(f => [dataBR(f.data), f.descricao, f.quem, brl(f.valor)]) }];
      return { titulo: `Resumo de ${r.mes}`, blocos: [['caixa', [['Entradas', brl(r.entradas), 1], ['Saídas', brl(r.saidas), 1], ['Saldo do mês', brl(r.entradas - r.saidas), 1], ['Cobranças em aberto no mês', brl(r.aberto), 1]]],
        ...(r.divisao ? [['h', 'Divisão dos lucros'], ['p', `Lucro do mês, depois de gastos e comissão: ${brl(r.divisao.lucro)}. Dividido meio a meio.`], ['tab', { cols: [['Sócio', 56], ['Parte', 38], ['Já repassado', 38], ['Falta', 38]], rows: r.divisao.linhas }]] : [['h', 'Parte de cada sócio'], ['tab', { cols: [['Sócio', 56], ['Entradas', 38], ['Saídas', 38], ['Resultado', 38]], rows: r.partes.map(([n, e, s]) => [n, brl(e), brl(s), brl(e - s)]) }], ['p', 'O que está no nome dos dois é dividido ao meio.']]),
        ['h', 'Comissão da Maria'], ['tab', { cols: [['Vendas confirmadas', 44], ['Total vendido', 42], ['Comissão e bônus', 42], ['Já pago', 42]], rows: [[String(r.com.n), brl(r.com.total), brl(r.com.devido), brl(r.com.pago)]] }],
        ['p', r.com.aPagar > 0 ? `Falta pagar ${brl(r.com.aPagar)}. Esse valor ainda não está nas saídas.` : 'Não há comissão a pagar neste mês.'],
        ['h', 'Entradas'], r.listaE.length ? tab(r.listaE) : ['p', 'Nenhuma entrada neste mês.'], ['h', 'Saídas'], r.listaS.length ? tab(r.listaS) : ['p', 'Nenhuma saída neste mês.'],
        ['nota', 'Resumo interno, feito com os lançamentos do Financeiro. Não substitui a contabilidade.']] };
    },
    /* contrato modelo 2, só para os já emitidos: os novos usam o modelo 3, em FORMAIS */
    contrato(d, a) {
      if (d.modelo !== 2) return MODELOS.contratoAntigo(d, a);
      const valor = num(d.valor), mens = num(d.mensalidade), ent = Math.min(100, Math.max(0, num(d.entrada))), vEnt = Math.round(valor * ent) / 100, itens = linhas(d.entregas), opc = linhas(d.opcionais), extra = linhas(d.extra), prazo = Math.max(1, num(d.prazoDias) || 30), parc = Math.max(1, Math.floor(num(d.parcelas)) || 1);
      const dia = n => { const t = new Date((d.data || '2026-01-01') + 'T12:00:00'); t.setDate(t.getDate() + Math.round(n)); return `${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}/${t.getFullYear()}` };
      const crono = { cols: [['Etapa', 14], ['Descrição', 92], ['Responsável', 34], ['Previsão', 30]], rows: [['Assinatura e pagamento da entrada', 'Ambos'], ['Envio de briefing, textos, imagens e acessos', 'CONTRATANTE'], ['Planejamento e protótipo', 'ORVYN'], ['Desenvolvimento', 'ORVYN'], ['Apresentação da primeira versão', 'Ambos'], ['Ajustes dentro das rodadas incluídas', 'Ambos'], ['Testes finais e aprovação', 'Ambos'], ['Publicação e entrega final', 'ORVYN']].map(([t, r], i) => [String(i + 1), t, r, dia(prazo * i / 7)]) };
      const lista = planosDe(d), esc1 = lista.find(p => p[0] === d.planoEscolhido);
      const planos = mens ? { cols: [['Plano', 30], ['Período', 30], ['Desconto', 26], ['Pagamento', 84]], marca: lista.indexOf(esc1), rows: linhasPlanos(lista, mens, d.planoEscolhido) } : null;
      const c = [
        ['Objeto', [`A ORVYN prestará ao CONTRATANTE o seguinte serviço ("Projeto"): ${ou(d.servico)}`, 'O escopo detalhado está no Anexo I e os valores estão no Anexo II. Os dois fazem parte deste contrato.', 'O que não estiver descrito no contrato ou nos anexos é serviço adicional.']],
        ['Escopo do serviço', ['Fazem parte do Projeto, no que for aplicável ao serviço contratado:', ['Planejamento: levantamento das necessidades, estrutura e identidade visual conforme o briefing aprovado.', 'Criação: layout próprio e desenvolvimento das telas e funções descritas no Anexo I, com funcionamento em celular, tablet e computador.', 'Busca no Google: títulos, descrições e estrutura adequados. A posição nos buscadores depende de terceiros e não é garantida.', 'Entrega: testes, publicação com certificado de segurança (HTTPS) e orientação básica de uso.']]],
        ['Serviços adicionais', ['Pedidos fora do escopo devem ser feitos por escrito. A ORVYN informa o valor e o prazo, e só começa depois da aprovação do CONTRATANTE.', ...(num(d.avulsa) ? [`Cada alteração avulsa custa ${valorExt(d.avulsa)} por solicitação.`] : []), ...(opc.length ? ['Não estão incluídos no valor e dependem de orçamento próprio:', opc] : [])]],
        ['Prazo', [`O prazo estimado é de ${prazo} dias corridos, contados da confirmação da entrada e do recebimento de todos os materiais necessários. O cronograma está no Anexo I.`, 'O prazo é prorrogado, pelo mesmo tempo, quando houver atraso do CONTRATANTE no envio de materiais ou nas aprovações, serviço adicional, falha de serviços de terceiros ou força maior.']],
        ['Valor e pagamento', [
          ...(valor ? [`Pelo Projeto, o CONTRATANTE pagará ${valorExt(valor)}` + (ent > 0 && ent < 100 ? `, sendo ${valorExt(vEnt)} de entrada (${ent}%), antes do início, e ${valorExt(valor - vEnt)} depois da aprovação final, antes da publicação.` : ent >= 100 ? ', à vista, antes do início.' : ', depois da aprovação final e antes da publicação.')] : []),
          ...((d.ctx || {}).pix?.chave ? [`Os pagamentos por Pix são feitos somente para a chave da ORVYN: ${d.ctx.pix.chave}, em nome de ${d.ctx.pix.titular}.`] : []),
          ...((d.ctx || {}).taxas && d.status !== 'assinado' && (valor || mens) ? ['Valores em cada forma de pagamento, conforme as taxas na data deste contrato:', { tab: tabelaValores(d.ctx.taxas, valor, mens) }] : []),
          ...(fraseMensal(d, mens) ? [fraseMensal(d, mens)] : []),
          `São aceitos: ${ou(d.pagamento, TODAS)}.` + (parc > 1 ? ` O valor pode ser dividido em até ${parc} vezes, sem acréscimo da ORVYN.` : '') + (num(d.parcJuros) > 1 ? ` No cartão, é possível parcelar em até ${num(d.parcJuros)} vezes, com o acréscimo das taxas de pagamento.` : ''), 'O trabalho começa depois da confirmação da entrada, salvo acordo por escrito.',
          `No atraso de qualquer parcela, incidem multa de ${ou(a.multa)}% sobre o valor vencido, juros de ${ou(a.juros)}% ao mês, proporcionais aos dias, e correção pelo IPCA.`,
          'Com mais de 15 dias de atraso, a ORVYN pode suspender o serviço ou bloquear o sistema até o pagamento, avisando o CONTRATANTE antes, por escrito.']],
        (d.ctx || {}).taxas ? clausulaTaxas(d.ctx.taxas, 'CONTRATANTE') :
        ['Taxa da maquininha', [`Nos pagamentos com cartão, de crédito ou de débito, a taxa da maquininha é cobrada do CONTRATANTE e somada ao valor de cada pagamento.${num(a.taxa) ? ` Na data deste contrato, a taxa é de ${String(a.taxa).replace('.', ',')}%.` : ''} O percentual pode variar conforme a bandeira, a modalidade e o número de parcelas.`, 'A ORVYN informa a taxa e o valor total antes de passar o cartão. Nos pagamentos por Pix, dinheiro ou boleto, essa taxa não é cobrada.']],
        ['Ajustes', [`Estão incluídas até ${ou(d.revisoes, '2')} rodadas de ajustes por etapa. Uma rodada é o conjunto de ajustes pedidos de uma vez. Rodadas extras são orçadas à parte.`]],
        ['Obrigações do CONTRATANTE', [['Enviar textos, imagens, logotipos, acessos e informações em tempo hábil.', 'Garantir que tem direito de uso sobre os materiais que enviar.', 'Analisar e aprovar as etapas dentro do cronograma e indicar uma pessoa responsável por isso.', 'Pagar nos valores e datas combinados.', 'Não usar o Projeto para fins ilegais.', 'Manter ativos os acessos e serviços que estiverem em seu nome.']]],
        ['Obrigações da ORVYN', [['Executar o serviço com zelo e boa técnica.', 'Informar o andamento e apresentar as etapas para aprovação.', 'Usar práticas de segurança adequadas. Nenhum sistema é totalmente livre de riscos.', 'Testar antes da entrega e orientar o uso.', 'Avisar logo sobre fatos que afetem prazo, custo ou funcionamento.', 'Guardar sigilo sobre as informações do CONTRATANTE.']]],
        ['Aprovação', [`Concluído o desenvolvimento, o CONTRATANTE terá ${ou(d.homologa, '30')} dias úteis para testar e apontar, por escrito, o que estiver diferente do contratado. Ao enviar o Projeto para aprovação, a ORVYN informará esse prazo.`, 'Se não houver resposta no prazo, o Projeto é considerado aprovado para publicação e cobrança do saldo. Isso não retira a garantia.']],
        ['Direitos sobre o trabalho', ['Até o pagamento total, os direitos sobre o que for criado permanecem com a ORVYN. Depois do pagamento total, os direitos patrimoniais sobre o que foi criado especificamente para o Projeto passam ao CONTRATANTE, de forma definitiva, conforme as Leis nº 9.609/1998 e nº 9.610/1998.', 'Bibliotecas, ferramentas de terceiros e códigos de uso geral continuam com seus autores e licenças. A ORVYN pode reutilizar códigos genéricos, sem usar informações ou identidade visual do CONTRATANTE.', 'A ORVYN pode incluir um crédito discreto no rodapé do Projeto, salvo oposição do CONTRATANTE por escrito.',
          d.portfolio === 'nao' ? 'O CONTRATANTE não autoriza a exibição do trabalho no portfólio da ORVYN.' : 'O CONTRATANTE autoriza a ORVYN a mostrar o trabalho em seu portfólio, site e redes sociais, sem expor informações sigilosas. O uso da imagem de pessoas depende de termo próprio.']],
        ['Hospedagem, manutenção e suporte', [`Por ${ou(d.manutDias, '30')} dias após a publicação, pequenas trocas de texto e imagem são feitas sem custo. Novas páginas e funções não estão incluídas.`, 'Domínio, hospedagem paga, licenças e outros serviços de terceiros só estão incluídos se constarem no Anexo I ou no plano mensal.', 'O suporte é prestado por WhatsApp, em horário comercial, com resposta em até 1 dia útil.',
          ...(mens ? [`A manutenção, a hospedagem e o suporte contínuo custam ${valorExt(mens)} por mês, com vencimento todo dia ${ou(d.diaVenc, '10')}. ${esc1 ? `O CONTRATANTE escolheu o PLANO ${esc1[0].toUpperCase()}, em destaque abaixo: ${precoPlano(esc1, mens)}.` : 'O CONTRATANTE pode escolher um destes planos:'}`, { tab: planos }, 'O plano é renovado ao fim de cada período, nas mesmas condições, se nenhuma das partes avisar o contrário com 15 dias de antecedência. O valor pode ser reajustado a cada 12 meses pelo IPCA, com aviso de 30 dias.', 'Se um plano pago adiantado for cancelado antes do fim, a ORVYN devolve os meses não usados. Os meses usados são recalculados pelo valor mensal, sem o desconto.'] : [])]],
        ['Garantia', [`A ORVYN corrige sem custo, por ${ou(a.garantia)} dias após a entrega, os defeitos do que produziu, sem prejuízo dos direitos previstos em lei.`, 'A garantia não cobre mau uso, alterações feitas por terceiros, falhas de serviços externos nem resultados de vendas, visitas ou posição em buscadores.']],
        ['Sigilo', ['As partes manterão em sigilo dados comerciais, financeiros, técnicos, senhas e informações de clientes, durante o contrato e por 2 anos depois do fim. Dados pessoais permanecem protegidos enquanto a lei exigir.', 'Não são sigilosas as informações públicas, as já conhecidas antes e as que a lei mandar divulgar.']],
        ['Proteção de dados', ['As partes cumprirão a Lei nº 13.709/2018 (LGPD).', 'Quando o Projeto coletar dados de usuários, o CONTRATANTE será o controlador e a ORVYN, a operadora. A ORVYN tratará os dados conforme as orientações do CONTRATANTE, com medidas de segurança, e avisará sobre incidentes sem demora.']],
        ['Vigência e cancelamento', ['Este contrato vale da assinatura até a entrega final e continua, se houver plano mensal, enquanto o plano estiver ativo.', 'Se a contratação tiver sido feita a distância e o CONTRATANTE for consumidor, ele pode desistir em até 7 dias da assinatura e receber de volta o que pagou (art. 49 do Código de Defesa do Consumidor).',
          'Fora desse caso, se o CONTRATANTE desistir, pagará o que já foi executado, conforme as etapas concluídas. A entrada é usada nesse acerto: o que sobrar é devolvido e o que faltar é cobrado.', 'Se a ORVYN desistir ou descumprir o contrato, devolverá o valor das etapas não executadas ou entregues fora do combinado.', 'Qualquer parte pode encerrar o contrato se a outra não corrigir um descumprimento em 10 dias após ser avisada por escrito.', ...(mens ? [`O plano mensal pode ser cancelado a qualquer momento, com aviso de ${ou(a.aviso)} dias, sem multa.`] : []), 'No encerramento, a ORVYN entrega em até 15 dias os arquivos e acessos já pagos.']],
        ['Multa por descumprimento', ['A parte que descumprir este contrato e não corrigir a falha no prazo do aviso pagará à outra multa de 10% do valor do Projeto. A multa não se soma aos encargos por atraso de pagamento sobre o mesmo fato e não se aplica à desistência prevista na cláusula anterior.']],
        ['Responsabilidade', ['A ORVYN responde pelos danos que causar por dolo ou culpa na execução do serviço. Quando a lei permitir, a indenização fica limitada ao valor pago pelo CONTRATANTE nos 12 meses anteriores. Esse limite não se aplica a dolo, culpa grave nem aos direitos do consumidor.', 'A ORVYN não responde por falhas de hospedagem, domínio, meios de pagamento, redes sociais e outros serviços de terceiros que não controla.', 'Nenhuma parte responde por atraso causado por caso fortuito ou força maior, desde que avise a outra em até 5 dias úteis.']],
        ['Autonomia e equipe', ['A prestação é autônoma e não cria vínculo de emprego nem sociedade entre as partes.', 'A ORVYN pode contratar terceiros para etapas específicas e continua responsável pelo resultado. Nenhuma parte pode transferir este contrato sem autorização escrita da outra.']],
        ['Comunicação', ['Avisos e aprovações valem quando feitos por escrito, pelo e-mail ou WhatsApp informado neste contrato. Cada parte avisará a outra se mudar seus contatos.']],
        ...(extra.length ? [['Condições específicas', extra]] : []),
        ['Conflitos e foro', ['As partes tentarão resolver qualquer conflito por conversa ou mediação, por até 15 dias, antes de ir à Justiça.', `Fica eleito o foro ${a.foro ? `da comarca de ${a.foro}, respeitado o direito do CONTRATANTE consumidor de usar o foro do seu domicílio.` : 'do domicílio do CONTRATANTE.'}`]],
        ['Disposições gerais', ['Este contrato e seus anexos reúnem tudo o que foi combinado e só podem ser alterados por escrito, com concordância das partes.', 'Se alguma cláusula for inválida, as demais continuam valendo. Aceitar um descumprimento uma vez não muda o contrato.', 'As partes leram e concordam com o contrato. Ele pode ser assinado em papel ou por meio eletrônico, nos termos do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001.']]
      ];
      const corpo = c.flatMap(([t, ps], i) => { let n = 0; return [['h', `Cláusula ${i + 1}ª. ${t}`], ...ps.map(p => Array.isArray(p) ? ['lista', p] : p.tab ? ['tab', p.tab] : ['p', `${i + 1}.${++n}. ${p}`])] });
      return { titulo: 'Contrato de prestação de serviços', blocos: [partes(d, 'CONTRATANTE'), ['p', 'As partes acima identificadas firmam este contrato, regido pelo Código Civil (Lei nº 10.406/2002) e, quando aplicável, pelo Código de Defesa do Consumidor (Lei nº 8.078/1990), nas condições abaixo.'], ...corpo, ['h', 'Responsáveis pela ORVYN'], ['kv', ((d.ctx || {}).socios || []).map(s => ['Nome', `${ou(s.nome)}, CPF ${ou(s.cpf)}${[s.endereco, s.cidade].filter(Boolean).length ? ', ' + [s.endereco, s.cidade].filter(Boolean).join(', ') : ''}`])], fecho(d), assinaturas(d, true, 'CONTRATANTE'),
        ['folha'], ['h', 'Anexo I. Escopo e cronograma'], ['p', `Projeto: ${ou(d.servico)}`], ...(itens.length ? [['p', 'Itens incluídos:'], ['lista', itens.map(i => i.split('=')[0].trim())]] : []), ['p', `Cronograma estimado, em ${prazo} dias corridos a partir de ${dataBR(d.data)}. As datas mudam se a entrada ou os materiais atrasarem.`], ['tab', crono],
        ['h', 'Anexo II. Valores'], ['tab', { cols: [['Item', 96], ['Situação', 38], ['Valor', 36]], rows: [['Projeto, conforme o Anexo I', 'Incluso', valor ? brl(valor) : 'A combinar'], ...itens.map(i => { const [n, v] = i.split('='); const p = precoBR(v); return [n.trim(), 'Incluso', p ? brl(p) : 'No valor do Projeto'] }), ...opc.map(i => [i, 'Não incluso', 'Sob orçamento']), ...(mens ? [[`Plano ${esc1 ? esc1[0].toLowerCase() : 'mensal'} de manutenção, hospedagem e suporte`, 'Contratado', esc1 && esc1[1] > 1 ? `${brl(mens * esc1[1] * (1 - esc1[2] / 100))} a cada ${esc1[1]} meses` : brl(mens) + '/mês']] : [])] }],
        ['p', `Formas de pagamento: ${ou(d.pagamento, TODAS)}.` + ((d.ctx || {}).taxas ? ' No cartão e no boleto, as taxas do Asaas seguem a tabela deste documento.' : ' No cartão, a taxa da maquininha é somada ao valor.')]] };
    },
    contratoAntigo(d, a) {
      const valor = num(d.valor), mens = num(d.mensalidade), ent = Math.min(100, Math.max(0, num(d.entrada))), vEnt = Math.round(valor * ent) / 100, itens = linhas(d.entregas), extra = linhas(d.extra);
      const pag = [];
      if (valor) pag.push(`Pelo projeto, o CLIENTE pagará ${valorExt(valor)}` + (ent > 0 && ent < 100 ? `, sendo ${brl(vEnt)} (${ent}%) de entrada, na assinatura, e ${brl(valor - vEnt)} na entrega, antes da publicação ou do envio dos arquivos finais.` : ent >= 100 ? ', à vista, na assinatura.' : ', na entrega, antes da publicação ou do envio dos arquivos finais.'));
      if (mens) pag.push(`Pela manutenção e pelo suporte, o CLIENTE pagará ${valorExt(mens)} por mês, com vencimento todo dia ${ou(d.diaVenc, '10')}, a partir do mês seguinte à entrega. O valor é reajustado a cada 12 meses pelo IPCA.`);
      pag.push(`O pagamento será feito por ${ou(d.pagamento, 'Pix')}. O trabalho começa depois da confirmação da entrada, quando houver.`);
      pag.push(`Em caso de atraso, incidem multa de ${ou(a.multa)}% sobre a parcela vencida e juros de ${ou(a.juros)}% ao mês, proporcionais aos dias. Com mais de 15 dias de atraso, a ORVYN pode suspender o serviço até a regularização, avisando antes por escrito.`);
      const c = [
        ['Objeto', [`A ORVYN prestará ao CLIENTE o seguinte serviço: ${ou(d.servico)}`, ...(itens.length ? ['Fazem parte da entrega:', itens] : []), 'O que não estiver descrito aqui será orçado à parte e só será feito depois da aprovação do CLIENTE por escrito.']],
        ['Prazo', [`O prazo é de ${ou(d.prazoDias, '____')} dias úteis, contados do pagamento da entrada e do recebimento de todos os materiais necessários (textos, imagens, acessos e informações).`, 'O prazo fica suspenso enquanto a ORVYN aguardar material, resposta ou aprovação do CLIENTE.']],
        ['Valor e pagamento', pag],
        (d.ctx || {}).taxas ? clausulaTaxas(d.ctx.taxas, 'CLIENTE') :
        ['Taxa da maquininha', [`Nos pagamentos com cartão, de crédito ou de débito, a taxa da maquininha é cobrada do CLIENTE e somada ao valor de cada pagamento.${num(a.taxa) ? ` Na data deste contrato, a taxa é de ${String(a.taxa).replace('.', ',')}%.` : ''} O percentual pode variar conforme a bandeira, a modalidade e o número de parcelas.`,
          'A ORVYN informa a taxa e o valor total antes de passar o cartão. Nos pagamentos por Pix, dinheiro ou boleto, essa taxa não é cobrada.']],
        ['Compromissos da ORVYN', ['Executar o serviço com qualidade técnica, informar o andamento, cumprir o prazo combinado e manter sigilo sobre as informações recebidas.']],
        ['Compromissos do CLIENTE', ['Enviar os materiais e acessos necessários, responder às aprovações em prazo razoável e pagar nas datas combinadas. O CLIENTE garante que tem direito de uso sobre os textos, as imagens e as marcas que enviar.']],
        ['Ajustes e aprovação', [`Estão incluídas ${ou(d.revisoes, '2')} rodadas de ajustes dentro do que foi contratado. Mudanças de escopo ou rodadas extras serão orçadas à parte.`]],
        ['Entrega e garantia', [`A entrega é registrada em termo próprio ou por mensagem escrita. A ORVYN corrige sem custo, por ${ou(a.garantia)} dias após a entrega, os defeitos do que produziu. A garantia não cobre alterações feitas por terceiros nem falhas de serviços externos, sem prejuízo dos direitos previstos em lei.`]],
        ['Serviços de terceiros', ['Domínio, hospedagem paga, licenças, bancos de imagem, anúncios e ferramentas de terceiros não estão incluídos no valor, salvo se listados na entrega, e seguem as regras de cada fornecedor.']],
        ['Direitos sobre o trabalho', ['Depois do pagamento integral, o CLIENTE recebe o direito de uso, sem limite de prazo ou território, das peças finais criadas para ele. Ferramentas, bibliotecas e códigos de uso geral continuam pertencendo aos seus autores, com licença de uso dentro do projeto.',
          d.portfolio === 'nao' ? 'O CLIENTE não autoriza a exibição do trabalho no portfólio da ORVYN.' : 'O CLIENTE autoriza a ORVYN a mostrar o trabalho pronto em seu site, portfólio e redes sociais. O uso da imagem de pessoas depende de termo próprio.']],
        ['Privacidade e sigilo', ['As partes tratarão dados pessoais apenas para cumprir este contrato e conforme a Lei nº 13.709/2018 (LGPD). Senhas, acessos e informações comerciais são sigilosos, inclusive depois do fim do contrato.']],
        ['Cancelamento', ['Se a contratação tiver sido feita a distância e o CLIENTE for consumidor, ele pode desistir em até 7 dias da assinatura, com devolução do que pagou (art. 49 do Código de Defesa do Consumidor).',
          'Fora desse caso, qualquer parte pode cancelar por escrito. O CLIENTE paga o que já foi executado até a data, e a ORVYN devolve o que tiver recebido a mais.',
          ...(mens ? [`A mensalidade pode ser cancelada com aviso de ${ou(a.aviso)} dias, sem multa.`] : [])]],
        ...(extra.length ? [['Condições adicionais', extra]] : []),
        ['Disposições gerais', ['Este contrato só pode ser alterado por escrito e não cria vínculo de emprego nem sociedade entre as partes. As partes aceitam a assinatura eletrônica como válida, nos termos do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001.',
          `Para resolver conflitos, fica eleito o foro ${a.foro ? `da comarca de ${a.foro}, respeitado o direito do CLIENTE consumidor de usar o foro do seu domicílio.` : 'do domicílio do CLIENTE.'}`]]
      ];
      return { titulo: 'Contrato de prestação de serviços', blocos: [partes(d), ['p', 'As partes acima combinam o seguinte:'], ...c.flatMap(([t, ps], i) => [['h', `${i + 1}. ${t}`], ...ps.map(p => Array.isArray(p) ? ['lista', p] : ['p', p])]), fecho(d), assinaturas(d, true)] };
    },
    imagem: d => ({ titulo: 'Termo de autorização de uso de imagem', blocos: [partes(d),
      ...(d.responsavel ? [['kv', [['Responsável', d.responsavel]]]] : []),
      ['h', '1. O que está autorizado'], ['p', `O CLIENTE autoriza a ORVYN a usar, sem custo: ${ou(d.servico)}`],
      ['h', '2. Onde e para quê'], ['p', `O uso é permitido em: ${ou(d.finalidade)}`], ['p', 'A ORVYN pode ajustar corte, cor, legenda e duração, sem mudar o sentido do material e sem associá-lo a conteúdo ofensivo, político ou religioso. É proibido vender ou ceder a imagem a terceiros.'],
      ['h', '3. Validade'], ['p', `A autorização vale por ${ou(d.vigencia, '____')}, a contar da assinatura.`],
      ['h', '4. Como cancelar a autorização'], ['p', 'O CLIENTE pode cancelar a qualquer momento, por escrito. A ORVYN retira o material dos seus canais digitais em até 15 dias. Publicações feitas por terceiros e materiais já impressos não são alcançados.'],
      ['h', '5. Dados pessoais'], ['p', 'Imagem, voz e nome são dados pessoais e serão tratados conforme a Lei nº 13.709/2018 (LGPD), apenas para as finalidades deste termo.'],
      ['p', 'Quando a pessoa retratada for menor de idade, este termo só vale com a assinatura do responsável legal.'], fecho(d),
      ['ass', [...assinaturas(d)[1], ...(d.responsavel ? [[d.responsavel, 'RESPONSÁVEL LEGAL']] : [])]]] }),
    entrega(d) {
      const itens = linhas(d.entregas), obs = linhas(d.extra);
      return { titulo: 'Termo de entrega e aceite', blocos: [partes(d), ['h', '1. Entrega'], ['p', `Em ${dataLonga(d.data)}, a ORVYN entregou ao CLIENTE: ${ou(d.servico)}`], ...(itens.length ? [['lista', itens]] : []),
        ...(d.link ? [['p', `Endereço de acesso: ${d.link}`]] : []), ['h', '2. Aceite'], ['p', 'O CLIENTE declara que recebeu e conferiu os itens acima e que eles correspondem ao que foi contratado' + (obs.length ? ', com as observações abaixo:' : '.')], ...(obs.length ? [['lista', obs]] : []),
        ['h', '3. Garantia'], ['p', `Defeitos do que a ORVYN produziu serão corrigidos sem custo por ${ou(d.garantia, '90')} dias a partir desta data. Novas funções, mudanças de conteúdo e alterações feitas por terceiros não fazem parte da garantia. Os direitos previstos em lei continuam valendo.`],
        ['h', '4. Acessos'], ['p', 'Recomendamos que o CLIENTE troque as senhas recebidas. A guarda dos acessos passa a ser responsabilidade dele, salvo quando houver contrato de manutenção.'], fecho(d), assinaturas(d)] };
    },
    cancelamento(d) {
      const quem = { cliente: 'pelo CLIENTE', orvyn: 'pela ORVYN', acordo: 'pelas duas partes, em acordo' }[d.pedidoPor] || 'pelas partes', itens = linhas(d.entregas), pago = num(d.pago), dev = num(d.devolver), rec = num(d.receber), pz = ou(d.prazoDias, '10');
      return { titulo: 'Termo de cancelamento', blocos: [partes(d), ['h', '1. Cancelamento'], ['p', `Fica cancelado, a partir de ${dataLonga(d.data)}, o seguinte serviço: ${ou(d.servico)}`], ['p', `O cancelamento foi pedido ${quem}.` + (d.motivo ? ` Motivo: ${d.motivo}` : '')],
        ['h', '2. Acerto de valores'], ['kv', [['Já pago', brl(pago)], ['Orvyn devolve', brl(dev)], ['Cliente paga', brl(rec)]]],
        ['p', dev || rec ? `Os valores a acertar serão pagos em até ${pz} dias desta data.` : 'Não há valores a devolver nem a pagar.'],
        ['h', '3. Materiais e acessos'], ...(itens.length ? [['p', 'Ficam com o CLIENTE:'], ['lista', itens]] : [['p', 'Não há materiais a entregar.']]), ['p', 'Cada parte devolve ou apaga os acessos e as informações sigilosas da outra.'],
        ['h', '4. Quitação'], ['p', 'Feito o acerto acima, as partes declaram que não há mais valores pendentes sobre este serviço. Os deveres de sigilo e de proteção de dados continuam valendo.'], fecho(d), assinaturas(d)] };
    },
    privacidade: d => ({ titulo: 'Termo de privacidade e proteção de dados', blocos: [partes(d),
      ['h', '1. Para que serve'], ['p', `Este termo define como a ORVYN trata dados pessoais ao prestar o serviço: ${ou(d.servico)}`],
      ['h', '2. Papéis'], ['p', 'O CLIENTE decide para que os dados são usados (controlador). A ORVYN trata os dados em nome dele, apenas para executar o serviço (operadora), conforme a Lei nº 13.709/2018 (LGPD).'],
      ['h', '3. Dados tratados'], ['p', ou(d.dados)],
      ['h', '4. Compromissos da ORVYN'], ['lista', ['Usar os dados somente para o serviço contratado e conforme as orientações do CLIENTE.', 'Não vender nem compartilhar os dados, exceto com fornecedores necessários ao serviço, como hospedagem e banco de dados.', 'Limitar o acesso a quem precisa dele e proteger senhas e chaves.', 'Avisar o CLIENTE sem demora se houver incidente de segurança que envolva os dados.', 'Ajudar o CLIENTE a responder pedidos dos titulares.']],
      ['h', '5. Compromissos do CLIENTE'], ['p', 'Ter base legal para coletar os dados, informar os titulares e enviar à ORVYN apenas o necessário.'],
      ['h', '6. Fim do serviço'], ['p', `Encerrado o serviço, a ORVYN devolve ou apaga os dados em até ${ou(d.prazoDias, '30')} dias, salvo os que a lei obrigar a guardar.`], fecho(d), assinaturas(d)] }),
    cobranca(d, a) {
      const p = (d.ctx || {}).pix || {}, obs = linhas(d.extra);
      const f = forma(d), tx = taxaDe(d), quem = ((d.ctx || {}).socios || []).map(s => s.nome).join(' ou ') || 'Orvyn';
      const como = {
        Pix: () => [['h', 'Pague com Pix'], p.chave ? ['pix', p] : ['p', 'Peça a chave Pix à Orvyn pelo WhatsApp ou pelo e-mail informado no rodapé.']],
        Dinheiro: () => [['h', 'Pague em dinheiro'], ['p', `Entregue o valor a ${quem} e peça o recibo no ato do pagamento.`]],
        Cartão: () => [['h', 'Pague com cartão'], ...(tx ? [['grade', [['Valor do serviço', brl(d.valor)], [d.tx ? `Taxa do cartão (${pc(d.taxa)} + ${brl(d.tx.credFix)})` : `Taxa da maquininha (${pc(d.taxa)})`, brl(tx)]]], ['p', 'O valor total desta cobrança já inclui a taxa do cartão.']]
          : [['p', 'A taxa do cartão é cobrada à parte e somada a este valor. Informamos a taxa e o total antes do pagamento.']]), ...(d.linkPag ? [['grade', [['Link de pagamento', d.linkPag]]]] : [])],
        Boleto: () => [['h', 'Pague com boleto'], ...(d.linkPag ? [['grade', [['Linha digitável ou link do boleto', d.linkPag]]]] : [['p', 'O boleto é enviado junto com este documento.']]), ...(tx ? [['p', `O valor total já inclui a taxa do boleto de ${brl(tx)}.`]] : []), ['p', 'Confira o nome do beneficiário antes de pagar.']]
      }[f] || (() => [['p', `Forma de pagamento: ${f}`]]);
      return { titulo: 'Cobrança', blocos: [['caixa', [['Cliente', ou(d.cliNome) + (d.cliDoc ? '\n' + d.cliDoc : '')], ['Vencimento', dataBR(d.vencimento)], ['Referente a', ou(d.servico)], [tx ? 'Valor total' : 'Valor', brl(totalDe(d)), 1]]],
        ...(e => e.dias ? [['grade', [['Dias em atraso', String(e.dias)], ['Multa', brl(e.multa)], ['Juros', brl(e.juros)], ['Valor atualizado até hoje', brl(e.total)]]]] : [])(encargos(d)),
        ...como(), ['aviso', `Importante: faça o pagamento até o vencimento (${dataBR(d.vencimento)}).${d.usaSistema === 'sim' ? ' Com mais de 15 dias de atraso, o sistema pode ser bloqueado, conforme o contrato, até o pagamento ser confirmado.' : d.usaSistema === 'nao' ? '' : ' Se houver atraso, o serviço pode ser suspenso, conforme o contrato, até o pagamento ser confirmado.'}`], ...(obs.length ? [['h', 'Observações'], ['lista', obs]] : []),
        ['nota', `Se você já pagou, pode desconsiderar este documento. Após o vencimento, incidem multa de ${ou(a.multa)}% e juros de ${ou(a.juros)}% ao mês, quando previstos em contrato. Este documento não é nota fiscal.`]] };
    },
    recibo(d, a) {
      const obs = linhas(d.extra), so = ((d.ctx || {}).socios || []);
      return { titulo: 'Recibo', blocos: [['destaque', ['Valor recebido', brl(d.valor)]], ['p', `Recebemos de ${ou(d.cliNome)}${d.cliDoc ? `, CPF/CNPJ ${d.cliDoc}` : ''}, a quantia de ${valorExt(d.valor)}, referente a: ${ou(d.servico)}`],
        ['grade', [['Data do pagamento', dataBR(d.pagoEm)], ['Forma de pagamento', forma(d)], ...(d.vencimento ? [['Vencimento original', dataBR(d.vencimento)]] : []), ['Recebido por', a.documento ? `${nomeEmpresa(a)}, CNPJ ${a.documento}` : so.map(s => ou(s.nome, 'Orvyn') + (s.cpf ? `, CPF ${s.cpf}` : '')).join(' e ') || 'Orvyn']]], ...(obs.length ? [['lista', obs]] : []),
        ['p', 'Pagamento confirmado. Com este recibo, damos quitação do valor acima. Obrigado pela confiança! Este documento não substitui a nota fiscal.'], fecho(d), ['ass', so.length ? so.map(s => [ou(s.nome, 'Orvyn'), pelaOrvyn(d)]) : [['Orvyn', '']]]] };
    }
  };
  /* ---------- modelos formais (modelo 3): contrato e termos ----------
     Documentos emitidos antes (sem modelo, ou com modelo 2) continuam saindo com o texto da época. */
  const doc2 = v => String(v || '').replace(/\D/g, '').length > 11 ? 'CNPJ' : 'CPF';
  const qualificaSocio = s => `${ou(s.nome)}, inscrito(a) no CPF sob o nº ${ou(s.cpf, '___________________')}` + ([s.endereco, s.cidade].filter(Boolean).length ? `, com endereço em ${[s.endereco, s.cidade].filter(Boolean).join(', ')}` : '');
  const partesFormais = (d, a) => {
    const so = ((d.ctx || {}).socios || []), contato = [a.email || 'agencia.orvyn@gmail.com', a.tel].filter(Boolean).join(' · '), pj = d.cliTipo === 'pj' || (!d.cliTipo && doc2(d.cliDoc) === 'CNPJ');
    const end = `com ${pj ? 'sede' : 'endereço'} em ${ou(d.cliEnd)}`;
    return ['kv', [
      ['CONTRATADA', a.documento
        ? `${nomeEmpresa(a)}, inscrita no CNPJ sob o nº ${a.documento}` + (a.endereco ? `, com sede em ${[a.endereco, a.cidade].filter(Boolean).join(', ')}` : '') + (so.length ? `, neste ato representada por ${so.map(qualificaSocio).join('; e por ')}` : '') + ', doravante denominada ORVYN.'
        : `${so.map(qualificaSocio).join('; e ') || 'Orvyn'}, que atua${so.length > 1 ? 'm' : ''} sob o nome comercial ${a.fantasia || 'Orvyn'}, doravante denominad${so.length > 1 ? 'os, em conjunto,' : 'a'} ORVYN.`],
      ['Contato', contato],
      ['CONTRATANTE', pj
        ? `${ou(d.cliNome)}, pessoa jurídica inscrita no CNPJ sob o nº ${ou(d.cliDoc, '___________________')}, ${end}` + (d.cliRep ? `, neste ato representada por ${d.cliRep}` : '') + ', doravante denominada CONTRATANTE.'
        : `${ou(d.cliNome)}, pessoa física inscrita no CPF sob o nº ${ou(d.cliDoc, '___________________')}, ${end}, doravante denominada CONTRATANTE.`],
      ...([d.cliEmail, d.cliTel].some(Boolean) ? [['Contato', [d.cliEmail, d.cliTel].filter(Boolean).join(' · ')]] : [])]];
  };
  /* [título, [parágrafos]] vira "CLÁUSULA 1ª – ...", com itens 1.1, 1.2 e alíneas a), b) */
  const clausulas = c => c.flatMap(([t, ps], i) => { let n = 0; return [['h', `CLÁUSULA ${i + 1}ª – ${t.toUpperCase()}`], ...ps.map(p => Array.isArray(p) ? ['alineas', p] : p.tab ? ['tab', p.tab] : ['p', `${i + 1}.${++n}. ${p}`])] });
  const foroFormal = a => `Fica eleito o foro ${a.foro ? `da comarca de ${a.foro}` : 'do domicílio da CONTRATANTE'} para dirimir as questões oriundas deste instrumento` + (a.foro ? ', ressalvado o direito da CONTRATANTE, quando consumidora, de optar pelo foro do seu domicílio.' : '.');
  const ELETRONICA = 'As partes reconhecem a validade da assinatura eletrônica deste instrumento, nos termos do art. 10, § 2º, da Medida Provisória nº 2.200-2/2001, com a mesma força da assinatura em papel.';
  const vinculo = d => d.contratoRef ? `, vinculado ao contrato nº ${d.contratoRef}` : '';
  const FORMAIS = {
    contrato(d, a) {
      const valor = num(d.valor), mens = num(d.mensalidade), ent = Math.min(100, Math.max(0, num(d.entrada))), vEnt = Math.round(valor * ent) / 100, itens = linhas(d.entregas), opc = linhas(d.opcionais), extra = linhas(d.extra), prazo = Math.max(1, num(d.prazoDias) || 30), parc = Math.max(1, Math.floor(num(d.parcelas)) || 1), taxas = (d.ctx || {}).taxas;
      const dia = n => { const t = new Date((d.data || '2026-01-01') + 'T12:00:00'); t.setDate(t.getDate() + Math.round(n)); return `${String(t.getDate()).padStart(2, '0')}/${String(t.getMonth() + 1).padStart(2, '0')}/${t.getFullYear()}` };
      const crono = { cols: [['Etapa', 14], ['Descrição', 92], ['Responsável', 34], ['Previsão', 30]], rows: [['Assinatura e pagamento da entrada', 'Ambas'], ['Envio de briefing, textos, imagens e acessos', 'CONTRATANTE'], ['Planejamento e protótipo', 'ORVYN'], ['Desenvolvimento', 'ORVYN'], ['Apresentação da primeira versão', 'Ambas'], ['Ajustes dentro das rodadas incluídas', 'Ambas'], ['Testes finais e homologação', 'Ambas'], ['Publicação e entrega final', 'ORVYN']].map(([t, r], i) => [String(i + 1), t, r, dia(prazo * i / 7)]) };
      const lista = planosDe(d), esc1 = lista.find(p => p[0] === d.planoEscolhido);
      const planos = mens ? { cols: [['Plano', 30], ['Período', 30], ['Desconto', 26], ['Pagamento', 84]], marca: lista.indexOf(esc1), rows: linhasPlanos(lista, mens, d.planoEscolhido) } : null;
      const pagto = !valor ? '' : ent > 0 && ent < 100 ? `${brl(vEnt)} de entrada (${ent}%) e ${brl(valor - vEnt)} após a aprovação final` : ent >= 100 ? 'À vista, antes do início' : 'Integral, após a aprovação final';
      const c = [
        ['Das definições', ['Para os fins deste contrato, considera-se:', [
          'Projeto: o conjunto de serviços e entregas descrito na cláusula 2ª e no Anexo I.', 'Homologação: a etapa em que a CONTRATANTE testa o Projeto e o aprova ou aponta divergências.', 'Rodada de ajustes: o conjunto de alterações solicitado de uma só vez, dentro do escopo contratado.',
          'Serviço adicional: toda demanda não prevista no Anexo I.', 'Serviços de terceiros: domínio, hospedagem, licenças, meios de pagamento, redes sociais e demais recursos fornecidos por outras empresas.']]],
        ['Do objeto', [`O presente contrato tem por objeto a prestação, pela ORVYN à CONTRATANTE, do seguinte serviço ("Projeto"): ${ou(d.servico)}`, 'O escopo e o cronograma constam do Anexo I, e a composição dos valores, do Anexo II. Ambos integram este contrato para todos os efeitos.', 'O que não estiver expressamente previsto neste contrato ou em seus anexos será tratado como serviço adicional.']],
        ['Do escopo', ['Integram o Projeto, no que for aplicável ao serviço contratado:', ['Planejamento: levantamento das necessidades, definição da estrutura e da identidade visual, conforme o briefing aprovado.', 'Criação: elaboração do layout e desenvolvimento das telas, peças e funções descritas no Anexo I, com funcionamento em celular, tablet e computador, quando se tratar de site ou sistema.', 'Otimização para buscadores: títulos, descrições e estrutura adequados. A posição nos resultados depende de terceiros e não é garantida.', 'Entrega: testes, publicação com certificado de segurança (HTTPS), quando houver publicação, e orientação básica de uso.']]],
        ['Dos serviços adicionais', ['Os serviços adicionais serão solicitados por escrito. A ORVYN informará o valor e o prazo, e a execução só terá início após a aprovação expressa da CONTRATANTE.', ...(num(d.avulsa) ? [`Cada alteração avulsa terá o custo de ${valorExt(d.avulsa)} por solicitação.`] : []), ...(opc.length ? ['Não estão incluídos no valor contratado e dependem de orçamento próprio:', opc] : [])]],
        ['Do prazo de execução', [`O prazo estimado para a execução é de ${prazo} dias corridos, contados da confirmação do pagamento da entrada, quando houver, e do recebimento de todos os materiais necessários, conforme o cronograma do Anexo I.`, 'O prazo será prorrogado, por período equivalente, nas hipóteses de:', ['atraso da CONTRATANTE no envio de materiais, acessos, informações ou aprovações;', 'contratação de serviço adicional;', 'falha ou indisponibilidade de serviços de terceiros;', 'caso fortuito ou força maior.']]],
        ['Do preço e das condições de pagamento', [
          ...(valor ? [`Pela execução do Projeto, a CONTRATANTE pagará à ORVYN o valor de ${valorExt(valor)}` + (ent > 0 && ent < 100 ? `, sendo ${valorExt(vEnt)} a título de entrada (${ent}%), antes do início dos trabalhos, e ${valorExt(valor - vEnt)} após a aprovação final e antes da publicação.` : ent >= 100 ? ', à vista, antes do início dos trabalhos.' : ', após a aprovação final e antes da publicação.')] : []),
          `São aceitas as seguintes formas de pagamento: ${ou(d.pagamento, TODAS)}.` + (parc > 1 ? ` O valor poderá ser dividido em até ${parc} vezes, sem acréscimo da ORVYN.` : '') + (num(d.parcJuros) > 1 ? ` No cartão, admite-se o parcelamento em até ${num(d.parcJuros)} vezes, com o acréscimo das taxas de pagamento.` : ''),
          ...((d.ctx || {}).pix?.chave ? [`Os pagamentos por Pix serão feitos exclusivamente para a chave da ORVYN: ${d.ctx.pix.chave}, em nome de ${d.ctx.pix.titular}. Pagamentos feitos a outra chave não serão reconhecidos, salvo confirmação prévia da ORVYN pelos contatos deste contrato.`] : []),
          ...(taxas && d.status !== 'assinado' && (valor || mens) ? ['Os valores em cada forma de pagamento, conforme as taxas vigentes na data deste contrato, são:', { tab: tabelaValores(taxas, valor, mens) }] : []),
          ...(fraseMensal(d, mens) ? [fraseMensal(d, mens)] : []),
          'Os trabalhos terão início após a confirmação do pagamento da entrada, quando houver, salvo ajuste diverso por escrito.']],
        taxas ? clausulaTaxas(taxas, 'CONTRATANTE') :
        ['Da taxa da maquininha', [`Nos pagamentos com cartão, de crédito ou de débito, a taxa da maquininha é cobrada da CONTRATANTE e somada ao valor de cada pagamento.${num(a.taxa) ? ` Na data deste contrato, a taxa é de ${String(a.taxa).replace('.', ',')}%.` : ''}`, 'A ORVYN informará a taxa e o valor total antes da cobrança. Nos pagamentos por Pix, dinheiro ou boleto, essa taxa não é cobrada.']],
        ['Do atraso no pagamento', [`O atraso no pagamento de qualquer parcela sujeitará a CONTRATANTE a multa de ${ou(a.multa)}% sobre o valor vencido, juros de mora de ${ou(a.juros)}% ao mês, proporcionais aos dias de atraso, e correção monetária pelo IPCA.`, 'Persistindo o atraso por mais de 15 dias, a ORVYN poderá suspender os serviços ou bloquear o sistema até a regularização, mediante aviso prévio e por escrito à CONTRATANTE.', 'A suspensão por falta de pagamento não caracteriza descumprimento contratual da ORVYN e prorroga os prazos pelo período correspondente.']],
        ...(mens ? [['Do plano mensal', [`A manutenção, a hospedagem e o suporte contínuo serão remunerados pelo valor de ${valorExt(mens)} por mês, com vencimento todo dia ${ou(d.diaVenc, '10')}. ${esc1 ? `A CONTRATANTE optou pelo PLANO ${esc1[0].toUpperCase()}, em destaque a seguir: ${precoPlano(esc1, mens)}.` : 'A CONTRATANTE poderá optar por um dos seguintes planos:'}`, { tab: planos }, 'O plano será renovado ao fim de cada período, nas mesmas condições, se nenhuma das partes manifestar o contrário com antecedência de 15 dias.', 'O valor poderá ser reajustado a cada 12 meses pela variação do IPCA, mediante aviso com 30 dias de antecedência.', 'Cancelado antes do fim um plano pago antecipadamente, a ORVYN devolverá o valor dos meses não utilizados. Os meses utilizados serão recalculados pelo valor mensal, sem o desconto.']]] : []),
        ['Das rodadas de ajustes', [`Estão incluídas até ${ou(d.revisoes, '2')} rodadas de ajustes por etapa, desde que dentro do escopo contratado.`, 'Rodadas excedentes e mudanças em etapas já aprovadas serão orçadas como serviço adicional.']],
        ['Das obrigações da contratante', ['São obrigações da CONTRATANTE:', ['fornecer textos, imagens, logotipos, acessos e informações em tempo hábil;', 'assegurar que detém os direitos de uso sobre os materiais que enviar, respondendo por eles perante terceiros;', 'analisar e aprovar as etapas dentro do cronograma, indicando uma pessoa responsável;', 'efetuar os pagamentos nos valores e nas datas ajustados;', 'não utilizar o Projeto para fins ilícitos;', 'manter ativos os acessos e os serviços que estiverem em seu nome.']]],
        ['Das obrigações da Orvyn', ['São obrigações da ORVYN:', ['executar os serviços com zelo, diligência e boa técnica;', 'informar o andamento e submeter as etapas à aprovação da CONTRATANTE;', 'adotar práticas de segurança adequadas, ciente a CONTRATANTE de que nenhum sistema é totalmente livre de riscos;', 'testar o Projeto antes da entrega e orientar o seu uso;', 'comunicar prontamente os fatos que afetem prazo, custo ou funcionamento;', 'guardar sigilo sobre as informações da CONTRATANTE.']]],
        ['Da homologação e da entrega', [`Concluído o desenvolvimento, a CONTRATANTE terá o prazo de ${ou(d.homologa, '30')} dias úteis para testar o Projeto e apontar, por escrito, as divergências em relação ao contratado. A ORVYN informará esse prazo ao enviar o Projeto para homologação.`, 'As divergências procedentes serão corrigidas sem custo e não serão computadas como rodada de ajustes.', 'Decorrido o prazo sem manifestação, o Projeto será considerado aprovado para fins de publicação e cobrança do saldo, sem prejuízo da garantia.', 'A entrega poderá ser formalizada por termo próprio ou por mensagem escrita.']],
        ['Da propriedade intelectual', ['Até a quitação integral, os direitos sobre o que for criado permanecerão com a ORVYN. Após a quitação, os direitos patrimoniais sobre o que foi criado especificamente para o Projeto serão transferidos à CONTRATANTE, em caráter definitivo, nos termos das Leis nº 9.609/1998 e nº 9.610/1998.', 'Bibliotecas, ferramentas de terceiros e códigos de uso geral permanecem com seus autores e sujeitos às respectivas licenças. A ORVYN poderá reutilizar códigos genéricos, vedado o uso de informações ou da identidade visual da CONTRATANTE.', 'A ORVYN poderá incluir crédito discreto no rodapé do Projeto, salvo oposição escrita da CONTRATANTE.',
          d.portfolio === 'nao' ? 'A CONTRATANTE não autoriza a exibição do trabalho no portfólio da ORVYN.' : 'A CONTRATANTE autoriza a ORVYN a exibir o trabalho em seu portfólio, site e redes sociais, resguardadas as informações sigilosas. O uso da imagem de pessoas depende de termo próprio.']],
        ['Da manutenção e do suporte', [`Pelo período de ${ou(d.manutDias, '30')} dias após a publicação, pequenas trocas de texto e imagem serão feitas sem custo. Novas páginas e funções não estão incluídas.`, 'Domínio, hospedagem paga, licenças e outros serviços de terceiros só estarão incluídos se constarem do Anexo I ou do plano mensal.', 'O suporte será prestado por WhatsApp, em horário comercial, com resposta em até 1 dia útil.']],
        ['Da garantia', [`A ORVYN corrigirá, sem custo, os defeitos do que produziu, pelo prazo de ${ou(a.garantia)} dias contados da entrega, sem prejuízo dos direitos previstos em lei.`, 'A garantia não abrange:', ['mau uso ou alterações feitas pela CONTRATANTE ou por terceiros;', 'falhas de serviços de terceiros;', 'resultados de vendas, de visitas ou de posição em buscadores.']]],
        ['Da confidencialidade', ['As partes manterão sigilo sobre dados comerciais, financeiros e técnicos, senhas e informações de clientes a que tiverem acesso, durante a vigência deste contrato e por 2 anos após o seu término.', 'Não se consideram sigilosas as informações públicas, as já conhecidas antes da contratação e aquelas cuja divulgação for exigida por lei ou por ordem de autoridade.', 'Os dados pessoais permanecerão protegidos enquanto a legislação exigir.']],
        ['Da proteção de dados pessoais', ['As partes cumprirão a Lei nº 13.709/2018 (Lei Geral de Proteção de Dados Pessoais, LGPD).', 'Quando o Projeto coletar dados de usuários, a CONTRATANTE atuará como controladora e a ORVYN, como operadora, tratando os dados conforme as instruções da CONTRATANTE e apenas para a execução deste contrato.', 'A ORVYN adotará medidas técnicas e administrativas de segurança e comunicará à CONTRATANTE, sem demora injustificada, os incidentes que envolvam esses dados.', 'Os dados da própria CONTRATANTE serão usados para a execução deste contrato, para as cobranças e para o cumprimento de obrigações legais.']],
        ['Da vigência e da rescisão', ['Este contrato vigora da data da assinatura até a entrega final e, havendo plano mensal, enquanto o plano estiver ativo.', 'Se a contratação tiver ocorrido a distância e a CONTRATANTE for consumidora, ela poderá desistir em até 7 dias da assinatura, com a devolução dos valores pagos, nos termos do art. 49 do Código de Defesa do Consumidor.',
          'Fora dessa hipótese, se a CONTRATANTE desistir, pagará o que já tiver sido executado, conforme as etapas concluídas. A entrada será utilizada nesse acerto: o excedente será devolvido e a diferença, cobrada.', 'Se a ORVYN desistir ou descumprir o contrato, devolverá o valor das etapas não executadas ou entregues em desacordo com o contratado.', 'Qualquer das partes poderá rescindir este contrato se a outra não sanar um descumprimento em até 10 dias após ser notificada por escrito.', ...(mens ? [`O plano mensal poderá ser cancelado a qualquer momento, com aviso prévio de ${ou(a.aviso)} dias, sem multa.`] : []), 'No encerramento, a ORVYN entregará, em até 15 dias, os arquivos e acessos já pagos.']],
        ['Da multa por descumprimento', ['A parte que descumprir este contrato e não sanar a falha no prazo da notificação pagará à outra multa de 10% sobre o valor do Projeto.', 'A multa não se acumula com os encargos por atraso de pagamento sobre o mesmo fato e não se aplica à desistência prevista na cláusula anterior.']],
        ['Da responsabilidade', ['A ORVYN responderá pelos danos que causar por dolo ou culpa na execução dos serviços. Quando a lei permitir, a indenização ficará limitada ao valor pago pela CONTRATANTE nos 12 meses anteriores ao fato. Esse limite não se aplica aos casos de dolo ou culpa grave nem aos direitos do consumidor.', 'A ORVYN não responde por falhas de serviços de terceiros que não estejam sob o seu controle.', 'Nenhuma das partes responderá por atraso ou descumprimento decorrente de caso fortuito ou força maior (art. 393 do Código Civil), desde que comunique a outra em até 5 dias úteis.']],
        ['Da autonomia das partes', ['A prestação dos serviços é autônoma e não gera vínculo de emprego, sociedade ou representação entre as partes.', 'A ORVYN poderá contratar terceiros para etapas específicas, permanecendo responsável pelo resultado.', 'Nenhuma das partes poderá ceder este contrato sem autorização escrita da outra.']],
        ['Das comunicações', ['Avisos, solicitações e aprovações serão válidos quando feitos por escrito, pelo e-mail ou WhatsApp indicado neste contrato.', 'Cada parte deverá informar à outra a alteração de seus contatos.']],
        ...(extra.length ? [['Das condições específicas', extra]] : []),
        ['Das disposições gerais', ['Este contrato e seus anexos representam o acordo integral entre as partes e só poderão ser alterados por escrito, com a concordância de ambas.', 'Havendo divergência entre o quadro-resumo e as cláusulas, prevalecerão as cláusulas.', 'A nulidade de uma cláusula não prejudica as demais. A tolerância quanto a um descumprimento não implica renúncia nem alteração do contrato.', ELETRONICA]],
        ['Da solução de conflitos e do foro', ['As partes buscarão resolver os conflitos por negociação ou mediação, pelo prazo de até 15 dias, antes de recorrer ao Poder Judiciário.', foroFormal(a)]]
      ];
      return { titulo: 'Contrato de prestação de serviços', blocos: [['h', 'IDENTIFICAÇÃO DAS PARTES'], partesFormais(d, a),
        ['h', 'QUADRO-RESUMO'], ['tab', { cols: [['Condição', 52], ['O que foi contratado', 118]], rows: [['Serviço', ou(d.servico)], ...(valor ? [['Valor do Projeto', brl(valor)], ['Pagamento do Projeto', pagto]] : []), ...(mens ? [['Plano mensal', `${brl(mens)} por mês, com vencimento todo dia ${ou(d.diaVenc, '10')}${esc1 && esc1[1] > 1 ? `. Plano ${esc1[0].toLowerCase()}: ${precoPlano(esc1, mens)}` : ''}`]] : []), ['Prazo de execução', `${prazo} dias corridos`], ['Ajustes incluídos', `${ou(d.revisoes, '2')} rodadas por etapa`], ['Prazo de homologação', `${ou(d.homologa, '30')} dias úteis`], ['Garantia', `${ou(a.garantia)} dias após a entrega`]] }],
        ['p', 'As partes acima identificadas celebram o presente Contrato de Prestação de Serviços, regido pelo Código Civil (Lei nº 10.406/2002) e, quando aplicável, pelo Código de Defesa do Consumidor (Lei nº 8.078/1990), mediante as cláusulas e condições seguintes.'],
        ...clausulas(c),
        ['p', 'E, por estarem de acordo com todas as cláusulas, as partes assinam este contrato, em conjunto com as testemunhas, para que produza seus efeitos legais.'], fecho(d), assinaturas(d, true, 'CONTRATANTE'),
        ['folha'], ['h', 'ANEXO I – ESCOPO E CRONOGRAMA'], ['p', `Projeto: ${ou(d.servico)}`], ...(itens.length ? [['p', 'Itens incluídos:'], ['alineas', itens.map(i => i.split('=')[0].trim())]] : []), ['p', `Cronograma estimado em ${prazo} dias corridos, a partir de ${dataBR(d.data)}. As datas serão ajustadas se houver atraso no pagamento da entrada ou no envio dos materiais.`], ['tab', crono],
        ['h', 'ANEXO II – COMPOSIÇÃO DOS VALORES'], ['tab', { cols: [['Item', 96], ['Situação', 38], ['Valor', 36]], rows: [['Projeto, conforme o Anexo I', 'Incluso', valor ? brl(valor) : 'A combinar'], ...itens.map(i => { const [n, v] = i.split('='); const p = precoBR(v); return [n.trim(), 'Incluso', p ? brl(p) : 'No valor do Projeto'] }), ...opc.map(i => [i, 'Não incluso', 'Sob orçamento']), ...(mens ? [[`Plano ${esc1 ? esc1[0].toLowerCase() : 'mensal'} de manutenção, hospedagem e suporte`, 'Contratado', esc1 && esc1[1] > 1 ? `${brl(mens * esc1[1] * (1 - esc1[2] / 100))} a cada ${esc1[1]} meses` : brl(mens) + '/mês']] : [])] }],
        ['p', `Formas de pagamento: ${ou(d.pagamento, TODAS)}.` + (taxas ? ' No cartão e no boleto, as taxas do Asaas seguem a tabela deste contrato.' : ' No cartão, a taxa da maquininha é somada ao valor.')]] };
    },
    imagem(d, a) {
      const c = [
        ['Do objeto', [`A CONTRATANTE autoriza a ORVYN, de forma gratuita e não exclusiva, a utilizar: ${ou(d.servico)}`, `A autorização abrange a captação, a reprodução, a edição e a publicação do material, nos termos deste instrumento${vinculo(d)}.`]],
        ['Da finalidade e dos meios', [`O uso é permitido em: ${ou(d.finalidade)}`, 'A ORVYN poderá ajustar corte, cor, legenda, trilha e duração, sem alterar o sentido do material.']],
        ['Das restrições', ['É vedado à ORVYN:', ['associar o material a conteúdo ofensivo, político ou religioso;', 'vender, licenciar ou ceder a imagem a terceiros;', 'utilizar o material de forma que atinja a honra, a boa fama ou a respeitabilidade da pessoa retratada.']]],
        ['Da gratuidade', ['A autorização é concedida a título gratuito, nada sendo devido pela ORVYN, a qualquer título, pelo uso feito nos limites deste termo.']],
        ['Do prazo', [`A autorização vigora por ${ou(d.vigencia, '____')}, contados da assinatura.`, 'Encerrado o prazo, a ORVYN deixará de fazer novas publicações com o material.']],
        ['Da revogação', ['A autorização pode ser revogada a qualquer momento, por escrito e sem custo. A ORVYN retirará o material dos seus canais digitais em até 15 dias.', 'A revogação não alcança publicações feitas por terceiros nem materiais já impressos.']],
        ['Da proteção de dados pessoais', ['Imagem, voz e nome são dados pessoais e serão tratados conforme a Lei nº 13.709/2018 (LGPD), apenas para as finalidades deste termo.', 'A pessoa retratada pode pedir acesso, correção ou eliminação dos seus dados pelos contatos da ORVYN indicados neste termo.']],
        ['Dos menores de idade', ['Quando a pessoa retratada for menor de idade, este termo só terá validade com a assinatura do responsável legal.']],
        ['Das disposições finais', ['Quem assina declara ter poderes para conceder esta autorização e, se houver outras pessoas no material, ter obtido o consentimento delas.', ELETRONICA, foroFormal(a)]]
      ];
      return { titulo: 'Termo de autorização de uso de imagem, voz e nome', blocos: [['h', 'IDENTIFICAÇÃO DAS PARTES'], partesFormais(d, a), ...(d.responsavel ? [['kv', [['Responsável', d.responsavel]]]] : []),
        ['p', 'Pelo presente instrumento, com fundamento no art. 20 do Código Civil e na Lei nº 13.709/2018 (LGPD), a CONTRATANTE concede a autorização abaixo, de forma livre e informada.'], ...clausulas(c),
        ['p', 'Por estarem de acordo, as partes assinam este termo.'], fecho(d), ['ass', [...assinaturas(d, false, 'CONTRATANTE')[1], ...(d.responsavel ? [[d.responsavel, 'RESPONSÁVEL LEGAL']] : [])]]] };
    },
    entrega(d, a) {
      const itens = linhas(d.entregas), obs = linhas(d.extra);
      const c = [
        ['Da entrega', [`Em ${dataLonga(d.data)}, a ORVYN entregou à CONTRATANTE o seguinte projeto${vinculo(d)}: ${ou(d.servico)}`, ...(itens.length ? ['Integram esta entrega:', itens] : []), ...(d.link ? [`Endereço de acesso: ${d.link}`] : [])]],
        ['Do aceite', ['A CONTRATANTE declara que recebeu e conferiu os itens descritos e que eles correspondem ao que foi contratado' + (obs.length ? ', com as seguintes observações ou pendências:' : ', sem ressalvas.'), ...(obs.length ? [obs] : []), 'O aceite não afasta a garantia nem os direitos previstos em lei.']],
        ['Da garantia', [`A ORVYN corrigirá, sem custo, os defeitos do que produziu, pelo prazo de ${ou(d.garantia, '90')} dias contados desta data.`, 'A garantia não abrange:', ['novas funções e mudanças de conteúdo;', 'alterações feitas pela CONTRATANTE ou por terceiros;', 'falhas de serviços de terceiros, como domínio, hospedagem e meios de pagamento.']]],
        ['Dos acessos e da segurança', ['Recomenda-se que a CONTRATANTE troque as senhas recebidas e mantenha cópia dos arquivos entregues.', 'A guarda dos acessos passa a ser responsabilidade da CONTRATANTE, salvo quando houver contrato de manutenção vigente.']],
        ['Do suporte e das novas demandas', ['O suporte após a entrega segue o previsto no contrato entre as partes.', 'Novas páginas, funções ou peças serão tratadas como serviço adicional, mediante orçamento aprovado.']],
        ['Das disposições finais', ['Este termo não altera as demais condições do contrato, inclusive quanto a valores ainda não pagos.', ELETRONICA]]
      ];
      return { titulo: 'Termo de entrega e aceite', blocos: [['h', 'IDENTIFICAÇÃO DAS PARTES'], partesFormais(d, a), ['p', 'Pelo presente instrumento, as partes formalizam a entrega e o aceite do projeto, nas condições seguintes.'], ...clausulas(c), ['p', 'Por estarem de acordo, as partes assinam este termo.'], fecho(d), assinaturas(d, false, 'CONTRATANTE')] };
    },
    cancelamento(d, a) {
      const quem = { cliente: 'pela CONTRATANTE', orvyn: 'pela ORVYN', acordo: 'por ambas as partes, de comum acordo' }[d.pedidoPor] || 'pelas partes', itens = linhas(d.entregas), pago = num(d.pago), dev = num(d.devolver), rec = num(d.receber), pz = ou(d.prazoDias, '10');
      const c = [
        ['Do cancelamento', [`Fica encerrada, a partir de ${dataLonga(d.data)}, a prestação do seguinte serviço${vinculo(d)}: ${ou(d.servico)}`, `O encerramento foi solicitado ${quem}.` + (d.motivo ? ` Motivo informado: ${d.motivo}` : ''), 'A partir dessa data, cessam as obrigações de execução e de pagamento de novos períodos, ressalvado o disposto neste termo.']],
        ['Do acerto de valores', ['As partes reconhecem os seguintes valores:', { tab: { cols: [['Descrição', 120], ['Valor', 50]], rows: [['Já pago pela CONTRATANTE', brl(pago)], ['A devolver pela ORVYN', brl(dev)], ['A pagar pela CONTRATANTE', brl(rec)]] } }, dev || rec ? `Os valores a acertar serão pagos em até ${pz} dias contados desta data.` : 'Não há valores a devolver nem a pagar.']],
        ['Dos materiais e dos acessos', [...(itens.length ? ['Permanecem com a CONTRATANTE:', itens] : ['Não há materiais a entregar.']), 'Cada parte devolverá ou eliminará os acessos e as informações sigilosas da outra.', 'Os direitos sobre o que foi criado seguem o previsto no contrato, conforme as etapas efetivamente pagas.']],
        ['Da confidencialidade e dos dados pessoais', ['Os deveres de sigilo e de proteção de dados pessoais (Lei nº 13.709/2018) permanecem em vigor após o encerramento.']],
        ['Da quitação', [dev || rec ? 'Cumprido integralmente o acerto previsto na cláusula 2ª, as partes darão entre si quitação dos valores relativos a este serviço.' : 'As partes declaram não haver valores pendentes relativos a este serviço e dão entre si a correspondente quitação.', 'A quitação não afasta os direitos que a lei considera irrenunciáveis.']],
        ['Das disposições finais', [ELETRONICA, foroFormal(a)]]
      ];
      return { titulo: 'Termo de cancelamento e acerto', blocos: [['h', 'IDENTIFICAÇÃO DAS PARTES'], partesFormais(d, a), ['p', 'Pelo presente instrumento, as partes formalizam o encerramento da prestação de serviços, nas condições seguintes.'], ...clausulas(c), ['p', 'Por estarem de acordo, as partes assinam este termo.'], fecho(d), assinaturas(d, false, 'CONTRATANTE')] };
    },
    privacidade(d, a) {
      const c = [
        ['Do objeto', [`Este termo disciplina o tratamento de dados pessoais pela ORVYN na prestação do seguinte serviço${vinculo(d)}: ${ou(d.servico)}`]],
        ['Dos papéis das partes', ['A CONTRATANTE, na condição de controladora, decide sobre a finalidade e a forma de uso dos dados.', 'A ORVYN, na condição de operadora, trata os dados em nome da CONTRATANTE, conforme as suas instruções e apenas para executar o serviço (art. 39 da LGPD).']],
        ['Dos dados tratados', [`Serão tratados os seguintes dados: ${ou(d.dados)}`, 'Dados sensíveis ou de crianças e adolescentes só serão tratados com ajuste prévio e por escrito.']],
        ['Das obrigações da Orvyn', ['A ORVYN se compromete a:', ['usar os dados somente para o serviço contratado;', 'não vender os dados nem compartilhá-los, exceto com fornecedores necessários ao serviço, como hospedagem e banco de dados;', 'limitar o acesso a quem dele precise e proteger senhas e chaves;', 'adotar medidas técnicas e administrativas de segurança (art. 46 da LGPD);', 'auxiliar a CONTRATANTE no atendimento aos pedidos dos titulares.']]],
        ['Das obrigações da contratante', ['A CONTRATANTE se compromete a:', ['coletar os dados com base legal adequada;', 'informar os titulares sobre o uso dos seus dados;', 'enviar à ORVYN apenas os dados necessários ao serviço.']]],
        ['Dos incidentes de segurança', ['A ORVYN comunicará à CONTRATANTE, sem demora injustificada, os incidentes que envolvam os dados tratados, com as informações disponíveis sobre a sua natureza, os dados afetados e as medidas adotadas.', 'Cabe à CONTRATANTE, como controladora, avaliar a comunicação à Autoridade Nacional de Proteção de Dados e aos titulares (art. 48 da LGPD), com o apoio da ORVYN.']],
        ['Dos fornecedores e da transferência internacional', ['Os fornecedores de hospedagem e banco de dados podem armazenar dados fora do Brasil. Nesse caso, a ORVYN buscará fornecedores que adotem padrões de proteção compatíveis com a LGPD.']],
        ['Do término do tratamento', [`Encerrado o serviço, a ORVYN devolverá ou eliminará os dados em até ${ou(d.prazoDias, '30')} dias, salvo os que a lei obrigar a conservar.`]],
        ['Das disposições finais', ['Este termo vigora enquanto houver tratamento de dados pela ORVYN em nome da CONTRATANTE.', ELETRONICA, foroFormal(a)]]
      ];
      return { titulo: 'Termo de privacidade e proteção de dados pessoais', blocos: [['h', 'IDENTIFICAÇÃO DAS PARTES'], partesFormais(d, a), ['p', 'Pelo presente instrumento, com fundamento na Lei nº 13.709/2018 (Lei Geral de Proteção de Dados Pessoais, LGPD), as partes ajustam as condições seguintes.'], ...clausulas(c), ['p', 'Por estarem de acordo, as partes assinam este termo.'], fecho(d), assinaturas(d, false, 'CONTRATANTE')] };
    }
  };

  /* ---------- prévia na tela: os mesmos blocos do PDF, em HTML ---------- */
  const html = doc => {
    const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), m = montar(doc);
    const pares = v => `<dl class="pv-pares">${v.map(([k, t, g]) => `<div${g ? ' class="grande"' : ''}><dt>${e(k)}</dt><dd>${e(t)}</dd></div>`).join('')}</dl>`;
    const f = {
      h: v => `<h4>${e(v)}</h4>`, p: v => `<p>${e(v)}</p>`, nota: v => `<p class="pv-nota">${e(v)}</p>`, aviso: v => `<p class="pv-aviso">${e(v)}</p>`,
      lista: v => `<ul>${v.map(i => `<li>${e(i)}</li>`).join('')}</ul>`, alineas: v => `<ol type="a">${v.map(i => `<li>${e(i)}</li>`).join('')}</ol>`,
      kv: v => `<dl class="pv-kv">${v.map(([k, t]) => `<div><dt>${e(k)}</dt><dd>${e(t)}</dd></div>`).join('')}</dl>`, grade: pares, caixa: v => `<div class="pv-caixa">${pares(v)}</div>`, destaque: v => pares([[v[0], v[1], 1]]),
      tab: v => `<div class="pv-tab"><table><thead><tr>${v.cols.map(c => `<th>${e(c[0])}</th>`).join('')}</tr></thead><tbody>${v.rows.map((r, n) => `<tr${n === v.marca ? ' class="on"' : ''}>${r.map(t => `<td>${e(t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      pix: () => '<p>O QR Code do Pix aparece no PDF.</p>', folha: () => '<hr>',
      ass: v => `<div class="pv-ass">${v.filter(Boolean).map(([n, p, c]) => `<div><b>${e(n)}</b><span>${e(p)}</span>${c ? `<span>${e(c)}</span>` : ''}</div>`).join('')}</div>`
    };
    return `<div class="pv"><div class="pv-topo"><img src="logo.svg" alt="Orvyn"><span>${e(doc.numero || '')}<br>${dataBR(doc.data)}</span></div><div class="pv-corpo"><h3>${e(m.titulo)}</h3>${m.blocos.map(([t, v]) => f[t] ? f[t](v) : '').join('')}</div></div>`;
  };

  /* documento ainda não assinado sai com as taxas atuais; o assinado mantém o texto que o cliente assinou */
  const comTaxas = d => d.status === 'assinado' || (d.ctx || {}).taxas ? d : { ...d, ctx: { ...d.ctx, taxas: ASAAS } };
  const montar = doc => { const d = comTaxas(doc); return (d.modelo === 3 && FORMAIS[d.tipo] || MODELOS[d.tipo])(d, { ...PADROES, ...Object.fromEntries(Object.entries((d.ctx || {}).agencia || {}).filter(([, v]) => v !== '' && v != null)) }) };

  /* ---------- exemplos: tudo fictício, nada é salvo e o PDF sai com a marca "EXEMPLO" ---------- */
  const EX_BASE = {
    exemplo: true, assina: 'ambos', cliTipo: 'pj', data: '2026-03-10', cliNome: 'Cafeteria Aurora Ltda. (fictícia)', cliDoc: '00.000.000/0000-00', cliRep: 'Marina Exemplo', cliTel: '(00) 00000-0000', cliEmail: 'contato@exemplo.com', cliEnd: 'Rua das Flores, 123, Centro, Cidade Exemplo/PR',
    ctx: { agencia: { razao: 'Orvyn', cidade: 'Cidade Exemplo/PR', foro: 'Cidade Exemplo/PR', email: 'agencia@exemplo.com' },
      socios: [{ nome: 'Sócio Exemplo Um', cpf: '000.000.000-00', endereco: 'Av. Modelo, 100', cidade: 'Cidade Exemplo/PR' }, { nome: 'Sócio Exemplo Dois', cpf: '000.000.000-00', endereco: 'Rua Modelo, 200', cidade: 'Cidade Exemplo/PR' }],
      pix: { tipo: 'aleatoria', chave: '00000000-0000-0000-0000-000000000000', titular: 'EXEMPLO NAO PAGAR', banco: 'Banco Exemplo', cidade: 'EXEMPLO' } }
  };
  const EX = {
    proposta: { data: '2026-03-02', validade: '2026-03-17', servico: 'Site para a cafeteria aparecer no Google, mostrar o cardápio no celular e receber pedidos pelo WhatsApp.', itens: [{ nome: 'Site institucional', desc: 'páginas de início, história e contato, com painel administrativo', qtd: 1, valor: 1500, mensal: 95 }, { nome: 'Cardápio digital com QR Code', desc: 'fácil de atualizar, com QR Code para as mesas', qtd: 1, valor: 400, mensal: 0 }], desconto: 100, entrada: '50', parcelas: '2', pagamento: TODAS, prazoDias: '30', revisoes: '2', extra: 'As fotos dos produtos serão enviadas pela cafeteria.' },
    contrato: { homologa: '30', manutDias: '30', parcelas: '2', opcionais: 'Criação de logotipo e identidade visual\nEdição de fotos e vídeos\nNovas páginas e funções depois da entrega', servico: 'criação de site institucional com cardápio digital e painel administrativo.', entregas: 'Página inicial, história e contato\nCardápio digital com QR Code para as mesas\nPainel para atualizar produtos e preços\nPublicação do site e orientação de uso', valor: 1800, entrada: '50', mensalidade: 95, diaVenc: '10', pagamento: TODAS, prazoDias: '30', revisoes: '2', portfolio: 'sim', extra: 'A CONTRATANTE enviará as fotos dos produtos em até 5 dias úteis após a assinatura.' },
    imagem: { servico: 'fotos e vídeos da cafeteria, nome, marca e depoimento em vídeo da representante.', finalidade: 'site, portfólio e redes sociais da Orvyn.', vigencia: '5 anos' },
    entrega: { data: '2026-04-08', servico: 'site institucional com cardápio digital e painel administrativo.', entregas: 'Site publicado\nCardápio digital e arquivo do QR Code\nAcesso ao painel administrativo\nGuia rápido de uso', link: 'https://exemplo.com', garantia: '90', extra: 'As fotos de duas bebidas serão trocadas quando a CONTRATANTE enviar as novas.' },
    cancelamento: { data: '2026-03-25', servico: 'site institucional com cardápio digital e painel administrativo.', motivo: 'mudança de planos do cliente.', pedidoPor: 'cliente', pago: 900, devolver: 300, receber: 0, prazoDias: '10', entregas: 'Layout aprovado da página inicial\nTextos revisados' },
    privacidade: { servico: 'manutenção do site e do painel administrativo.', dados: 'Nome, telefone, e-mail e pedidos enviados pelos clientes da cafeteria pelo site.', prazoDias: '30' },
    cobranca: { pagamento: 'Pix', servico: 'entrada de 50% do site institucional com cardápio digital.', valor: 900, vencimento: '2026-03-15', extra: 'Após o pagamento, envie o comprovante pelo WhatsApp.' },
    recibo: { data: '2026-03-14', servico: 'entrada de 50% do site institucional com cardápio digital.', valor: 900, pagoEm: '2026-03-14', vencimento: '2026-03-15', pagamento: 'Pix' }
  };
  const exemplo = tipo => ({ ...EX_BASE, ...EX[tipo], tipo, ...(FORMAIS[tipo] ? { modelo: 3 } : {}), numero: 'EXEMPLO-' + TIPOS[tipo].sigla });

  /* ---------- PDF ---------- */
  const carregados = {};
  const lib = (src, integrity) => carregados[src] || (carregados[src] = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.integrity = integrity; s.crossOrigin = 'anonymous';
    s.onload = ok; s.onerror = () => { delete carregados[src]; no(new Error('biblioteca')) }; document.head.appendChild(s);
  }));
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  const JSPDF = [CDN + 'jspdf/2.5.2/jspdf.umd.min.js', 'sha512-B/+2C2xTio+mD98bsO0SAh007OKBp96sQyJECBAFzA0pwWQhyC/yxgMU6aWjldvtZkALDUeOl+7eiLZL7P7+FA=='];
  const QR = [CDN + 'qrcode-generator/1.4.4/qrcode.min.js', 'sha512-ZDSPMa/JM1D+7kdg2x3BsruQ6T/JpJo3jWDWkCZsP+5yVyp1KfESqLI+7RqB5k24F7p2cV7i2YHh/890y6P6Sw=='];
  let logoPng = null;
  const logo = () => logoPng || (logoPng = new Promise(ok => {
    const i = new Image();
    i.onload = () => { try { const c = document.createElement('canvas'); c.width = 900; c.height = 241; c.getContext('2d').drawImage(i, 0, 0, 900, 241); ok(c.toDataURL('image/png')) } catch (e) { ok(null) } };
    i.onerror = () => ok(null); i.src = 'logo.svg';
  }));
  /* As fontes padrão do PDF não têm emoji nem símbolos fora do alfabeto latino */
  const txt = t => String(t ?? '').replace(/\s*\n\s*/g, ' ').replace(/[^\x20-\x7E\u00A0-\u00FF–—‘’“”•…€™]/g, '');

  const gerar = async d => {
    await lib(...JSPDF);
    if (d.tipo === 'cobranca' && forma(d) === 'Pix') await lib(...QR);
    const img = await logo(), m = montar(d), a = (d.ctx || {}).agencia || {};
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), E = 20, L = 170, FIM = 274;
    let y = 0;
    const cor = c => pdf.setTextColor(...c), INK = [28, 19, 56], MUT = [91, 84, 120], ROXO = [109, 79, 214];
    const fonte = (t, peso = 'normal', c = INK) => { pdf.setFont('helvetica', peso); pdf.setFontSize(t); cor(c) };
    const cabe = h => { if (y + h > FIM) { pdf.addPage(); y = 22 } };
    const texto = (t, x, larg, alt = 5) => { pdf.splitTextToSize(txt(t), larg).forEach(l => { cabe(alt); pdf.text(l, x, y); y += alt }) };

    pdf.setFillColor(...INK); pdf.rect(0, 0, 210, 30, 'F'); pdf.setFillColor(183, 255, 68); pdf.rect(0, 30, 210, 1.4, 'F');
    if (img) pdf.addImage(img, 'PNG', E, 9, 45, 12.05); else { fonte(20, 'bold', [167, 139, 250]); pdf.text('ORVYN', E, 19) }
    fonte(9, 'normal', [217, 211, 238]); pdf.text('Emitido em ' + dataBR(d.data) + (d.hora ? ' - ' + d.hora + 'h' : ''), 190, 19.5, { align: 'right' });
    const curto = d.tipo === 'cobranca' || d.tipo === 'recibo';
    if (curto) fonte(11, 'bold', [183, 255, 68]);
    pdf.text(curto ? (d.tipo === 'recibo' ? 'RECIBO DE PAGAMENTO' : 'COBRANÇA') : txt(d.numero || ''), 190, 14, { align: 'right' });
    y = 45;
    if (curto) { y = 47; fonte(24, 'bold'); pdf.text(m.titulo, E, y); const w = pdf.getTextWidth(m.titulo); if (d.numero) { fonte(11, 'normal', MUT); pdf.text('Nº ' + txt(d.numero), E + w + 5, y) } y += 12 }
    else { fonte(17, 'bold'); texto(m.titulo, E, L, 8); y += 3 }
    /* rótulo pequeno em cima e valor embaixo, em duas colunas; devolve a altura usada */
    const celulas = (v, x0, larg, desenha) => {
      let h = 0;
      for (let i = 0; i < v.length; i += 2) {
        let alt = 0;
        v.slice(i, i + 2).forEach(([k, t, grande], c) => {
          const x = x0 + c * larg / 2, w = v[i + 1] ? larg / 2 - 6 : larg; fonte(grande ? 20 : 11, grande ? 'bold' : 'normal', grande ? ROXO : INK);
          const ls = String(t).split('\n').flatMap(p => pdf.splitTextToSize(txt(p), w)).flatMap(l => pdf.getTextWidth(l) > w + 1 ? l.match(/.{1,34}/g) : [l]);
          if (desenha) { ls.forEach((l, n) => pdf.text(l, x, y + h + (grande ? 8 : 5.5) + n * 5)); fonte(8, 'bold', MUT); pdf.text(txt(k).toUpperCase(), x, y + h) }
          alt = Math.max(alt, (grande ? 9 : 5.5) + (ls.length - 1) * 5);
        });
        h += alt + 9;
      }
      return h - 9;
    };

    const altAss = l => Math.ceil(l.length / 2) * 31 + 4;
    for (const [i, [tipo, v]] of m.blocos.entries()) {
      /* o último parágrafo e a data acompanham as assinaturas, que nunca ficam sozinhas na folha */
      const t3 = m.blocos[i + 3]; if (tipo === 'h' && t3 && t3[0] === 'ass') { fonte(10); cabe(altAss(t3[1]) + 22 + pdf.splitTextToSize(txt(m.blocos[i + 1][1]), L).length * 5) }
      const as = m.blocos[i + 2]; if (as && as[0] === 'ass' && tipo === 'p') { fonte(10); cabe(altAss(as[1]) + 10 + pdf.splitTextToSize(txt(v), L).length * 5) }
      if (tipo === 'h') { cabe(16); y += 3; fonte(11, 'bold', ROXO); texto(v, E, L, 6) }
      else if (tipo === 'p') { fonte(10); texto(v, E, L); y += 2 }
      else if (tipo === 'lista') { fonte(10); v.forEach(i => { cabe(5); pdf.text('•', E + 2, y); texto(i, E + 7, L - 7) }); y += 2 }
      else if (tipo === 'alineas') { fonte(10); v.forEach((i, n) => { cabe(5); pdf.text(String.fromCharCode(97 + n % 26) + ')', E + 2, y); texto(i, E + 8, L - 8) }); y += 2 }
      else if (tipo === 'kv') {
        v.forEach(([k, t]) => { fonte(10); const n = pdf.splitTextToSize(txt(t), L - 32).length; cabe(Math.min(n, 6) * 5); fonte(9, 'bold', MUT); pdf.text(txt(k), E, y); fonte(10); texto(t, E + 32, L - 32); y += 1.5 });
        pdf.setDrawColor(221, 216, 238); pdf.line(E, y - 1, E + L, y - 1); y += 6;
      } else if (tipo === 'folha') { pdf.addPage(); y = 22
      } else if (tipo === 'tab') {
        const linha = (cel, cab, marca) => {
          fonte(9, cab || marca ? 'bold' : 'normal', cab ? MUT : marca ? ROXO : INK); const ls = cel.map((t, c) => pdf.splitTextToSize(txt(t), v.cols[c][1] - 4)), h = Math.max(...ls.map(l => l.length)) * 4.3 + 3.4;
          if (y + h > FIM) { pdf.addPage(); y = 22; if (!cab) { linha(v.cols.map(c => c[0]), true); fonte(9) } }
          if (cab) { pdf.setFillColor(245, 244, 250); pdf.rect(E, y - 4.4, L, h, 'F') }
          if (marca) { pdf.setFillColor(228, 220, 250); pdf.rect(E, y - 4.4, L, h, 'F') }
          let x = E + 2; ls.forEach((l, c) => { l.forEach((s, n) => pdf.text(s, x, y + n * 4.3)); x += v.cols[c][1] });
          y += h; pdf.setDrawColor(221, 216, 238); pdf.line(E, y - 4.4, E + L, y - 4.4);
        };
        cabe(24); y += 3; linha(v.cols.map(c => c[0]), true); v.rows.forEach((r, n) => linha(r, false, n === v.marca)); y += 3;
      } else if (tipo === 'nota') { fonte(9, 'normal', MUT); texto(v, E, L, 4.5); y += 2
      } else if (tipo === 'grade') { const h = celulas(v, E, L); cabe(h + 8); y += 3; celulas(v, E, L, true); y += h + 8
      } else if (tipo === 'caixa') {
        const h = celulas(v, E + 6, L - 12); cabe(h + 16); pdf.setFillColor(245, 244, 250); pdf.setDrawColor(221, 216, 238); pdf.rect(E, y - 3, L, h + 14, 'FD'); y += 5; celulas(v, E + 6, L - 12, true); y += h + 12;
      } else if (tipo === 'destaque') {
        pdf.setFillColor(245, 244, 250); pdf.setDrawColor(221, 216, 238); pdf.rect(E, y - 3, L, 23, 'FD'); fonte(8, 'bold', MUT); pdf.text(v[0].toUpperCase(), E + 6, y + 4); fonte(23, 'bold', ROXO); pdf.text(txt(v[1]), E + 6, y + 14); y += 29;
      } else if (tipo === 'aviso') {
        fonte(10); const ls = pdf.splitTextToSize(txt(v), L - 12), h = ls.length * 5 + 7; cabe(h + 8); y += 2; pdf.setFillColor(251, 238, 217); pdf.setDrawColor(214, 154, 40); pdf.rect(E, y - 3, L, h, 'FD'); ls.forEach((l, n) => pdf.text(l, E + 6, y + 3.5 + n * 5)); y += h + 4;
      } else if (tipo === 'pix') {
        const code = pixCopiaECola({ ...v, valor: num(d.valor) + encargos(d).multa + encargos(d).juros }), q = window.qrcode(0, 'M'); q.addData(code); q.make();
        cabe(82); pdf.setDrawColor(221, 216, 238); pdf.rect(E, y - 2, 50, 50); const y0 = y, n = q.getModuleCount(), s = 46 / n; pdf.setFillColor(0, 0, 0);
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) pdf.rect(E + 2 + c * s, y0 + r * s, s + .02, s + .02, 'F');
        y = y0 + 2; const X = E + 57, W = L - 57, par = (k, t) => { if (!t) return; fonte(8, 'bold', MUT); pdf.text(k, X, y); y += 5; fonte(11); texto(t, X, W); y += 3 };
        fonte(9.5, 'normal', MUT); texto('Abra o app do seu banco, escolha Pix e leia o QR Code. O valor já vem preenchido.', X, W, 4.5); y += 3;
        par('CHAVE PIX', v.chave); par('BANCO', v.banco); par('TITULAR', v.titular || 'Orvyn');
        y = Math.max(y, y0 + 50) + 3; fonte(8, 'bold', MUT); pdf.text('PIX COPIA E COLA', E, y); y += 2.5; pdf.setFillColor(245, 244, 250); pdf.rect(E, y, L, 8, 'FD'); y += 5;
        /* numa linha só: quebrado, o código poderia ser copiado com erro */
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setFontSize(Math.min(8, 7.7 * (L - 8) / pdf.getTextWidth(code))); cor(INK); pdf.text(code, E + 4, y); y += 8; fonte(9, 'normal', MUT); texto('Confira o nome do titular antes de pagar.', E, L, 4.5); y += 1;
      } else if (tipo === 'ass') {
        cabe(altAss(v)); y += 4;
        v.forEach((ass, i) => {
          const x = i % 2 ? 110 : E; if (!(i % 2)) y += 18;
          if (!ass) { y += 9; return }
          const [n, papel, cpf] = ass;
          pdf.setDrawColor(...INK); pdf.line(x, y, x + 80, y); fonte(9.5, 'bold'); pdf.text(pdf.splitTextToSize(txt(n), 80)[0], x, y + 4.5); fonte(8.5, 'normal', MUT); pdf.text(txt(papel), x, y + 8.5); if (cpf) pdf.text(txt(cpf), x, y + 12.5);
          if (i % 2 || i === v.length - 1) y += v.some(z => z && z[2]) ? 13 : 9;
        });
      }
    }
    const pg = pdf.getNumberOfPages(), ct = [nomeEmpresa(a), a.documento && 'CNPJ ' + a.documento, a.email || 'agencia.orvyn@gmail.com', a.tel].filter(Boolean).join('  ·  ');
    for (let i = 1; i <= pg; i++) {
      pdf.setPage(i);
      if (d.exemplo) { pdf.saveGraphicsState(); pdf.setGState(new pdf.GState({ opacity: .16 })); fonte(84, 'bold', ROXO); pdf.text('EXEMPLO', 52, 218, { angle: 50 }); pdf.restoreGraphicsState() }
      fonte(8, 'normal', MUT); pdf.text(txt(ct), E, 287); pdf.text(`${i} de ${pg}`, 190, 287, { align: 'right' }) }
    return pdf;
  };
  const nomeArq = d => semAcento(`${d.numero || TIPOS[d.tipo].sigla} ${d.cliNome || ''}`).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.pdf';
  window.ORVYN_DOCS = {
    TIPOS, PADROES, ASAAS, encargos, TODAS, totProp, forma, taxaDe, totalDe, chaveOk, exemplo, montar, html, FORMAIS: Object.keys(FORMAIS), extenso, pixCopiaECola, brl, nomeArq,
    baixar: async d => (await gerar(d)).save(nomeArq(d)),
    arquivo: async d => new File([(await gerar(d)).output('blob')], nomeArq(d), { type: 'application/pdf' })
  };
})();
