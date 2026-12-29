/* Documentos da Orvyn: modelos (contrato, termos, cobrança, recibo) e geração do PDF.
   API: TIPOS, montar(doc) → { titulo, blocos }, baixar(doc), arquivo(doc) → File, pixCopiaECola({...}), extenso(valor)
   O doc guarda em "ctx" uma cópia dos dados da agência, dos sócios e do Pix no momento da emissão,
   então baixar de novo mais tarde gera o mesmo documento. */
(() => {
  const LINHA = '______________________________';
  const ou = (v, alt = LINHA) => String(v ?? '').trim() || alt;
  const num = v => Number(String(v ?? '').replace(',', '.')) || 0;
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
  const pixCopiaECola = ({ tipo, chave, titular, cidade, valor }) => {
    const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
    const limpo = (t, n) => semAcento(t).replace(/[^A-Za-z0-9 .\-]/g, '').trim().slice(0, n).trim();
    const corpo = tlv('00', '01') + tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', chavePix(tipo, chave))) + tlv('52', '0000') + tlv('53', '986') +
      (num(valor) > 0 ? tlv('54', num(valor).toFixed(2)) : '') + tlv('58', 'BR') + tlv('59', limpo(titular, 25) || 'ORVYN') + tlv('60', limpo(cidade, 15) || 'BRASIL') +
      tlv('62', tlv('05', '***')) + '6304';
    return corpo + crc16(corpo);
  };

  /* ---------- tipos e campos do formulário: [nome, rótulo, tipo, padrão, opções] ---------- */
  const SIM = { sim: 'Sim', nao: 'Não' };
  const TIPOS = {
    contrato: { nome: 'Contrato de serviço', sigla: 'CTR', ico: 'file-pen', desc: 'Entre vocês dois e o cliente', campos: [
      ['servico', 'O que será feito *', 'area', '', 'Ex.: criação de site institucional com painel administrativo'],
      ['entregas', 'O que será entregue (um item por linha)', 'area', ''],
      ['valor', 'Valor do projeto (R$) *', 'valor', ''], ['entrada', 'Entrada (%)', 'numero', '@entrada'],
      ['mensalidade', 'Mensalidade (R$)', 'valor', ''], ['diaVenc', 'Dia de vencimento da mensalidade', 'numero', '10'],
      ['pagamento', 'Forma de pagamento', 'texto', 'Pix'], ['prazoDias', 'Prazo (dias úteis)', 'numero', '15'],
      ['revisoes', 'Rodadas de ajustes', 'numero', '@revisoes'], ['portfolio', 'Cliente autoriza mostrar no portfólio', 'opcao', 'sim', SIM],
      ['extra', 'Cláusulas adicionais (uma por linha)', 'area', '']] },
    imagem: { nome: 'Termo de uso de imagem', sigla: 'IMG', ico: 'camera', desc: 'Autoriza foto, vídeo, voz e depoimento', campos: [
      ['servico', 'Material autorizado *', 'area', 'Fotos, vídeos, voz, nome, marca e depoimento relacionados ao projeto'],
      ['finalidade', 'Onde poderá ser usado', 'area', 'Site, portfólio e redes sociais da Orvyn'],
      ['vigencia', 'Validade', 'texto', '5 anos'], ['responsavel', 'Responsável legal, com CPF (só se a pessoa for menor de idade)', 'texto', '']] },
    entrega: { nome: 'Termo de entrega', sigla: 'ENT', ico: 'package', desc: 'Cliente confirma que recebeu', campos: [
      ['servico', 'Projeto entregue *', 'area', ''], ['entregas', 'Itens entregues (um por linha)', 'area', ''],
      ['link', 'Endereço do site ou da pasta', 'texto', ''], ['garantia', 'Garantia de correção (dias)', 'numero', '@garantia'], ['extra', 'Observações ou pendências (uma por linha)', 'area', '']] },
    cancelamento: { nome: 'Termo de cancelamento', sigla: 'CAN', ico: 'ban', desc: 'Encerra o contrato e acerta valores', campos: [
      ['servico', 'Projeto ou contrato cancelado *', 'area', ''], ['motivo', 'Motivo', 'texto', ''], ['pedidoPor', 'Quem pediu', 'opcao', 'cliente', { cliente: 'Cliente', orvyn: 'Orvyn', acordo: 'Os dois, em acordo' }],
      ['pago', 'Já pago pelo cliente (R$)', 'valor', ''], ['devolver', 'A Orvyn devolve (R$)', 'valor', ''], ['receber', 'O cliente ainda paga (R$)', 'valor', ''],
      ['prazoDias', 'Prazo do acerto (dias)', 'numero', '10'], ['entregas', 'O que fica com o cliente (um item por linha)', 'area', '']] },
    privacidade: { nome: 'Termo de privacidade', sigla: 'LGPD', ico: 'lock', desc: 'Como tratamos os dados do cliente', campos: [
      ['servico', 'Projeto *', 'area', ''], ['dados', 'Dados que a Orvyn vai acessar', 'area', 'Nome, telefone, e-mail e mensagens enviadas pelos usuários do site ou sistema'],
      ['prazoDias', 'Prazo para apagar após o fim do serviço (dias)', 'numero', '30']] },
    cobranca: { nome: 'Cobrança', sigla: 'COB', ico: 'banknote', desc: 'Com Pix copia e cola e QR Code', campos: [
      ['servico', 'Referente a *', 'area', ''], ['valor', 'Valor (R$) *', 'valor', ''], ['vencimento', 'Vencimento *', 'data', ''],
      ['pixDe', 'Pix de quem vai receber', 'opcao', '@eu', { dalton: 'Dalton', guilherme: 'Guilherme' }], ['extra', 'Observações (uma por linha)', 'area', '']] },
    recibo: { nome: 'Recibo', sigla: 'REC', ico: 'receipt', desc: 'Comprova que o cliente pagou', campos: [
      ['servico', 'Referente a *', 'area', ''], ['valor', 'Valor recebido (R$) *', 'valor', ''], ['pagoEm', 'Data do pagamento *', 'data', '@hoje'],
      ['pagamento', 'Forma de pagamento', 'texto', 'Pix'], ['extra', 'Observações (uma por linha)', 'area', '']] }
  };
  /* Usados quando Configurações ainda não foi preenchida */
  const PADROES = { entrada: '50', revisoes: '2', garantia: '90', multa: '2', juros: '1', aviso: '30' };

  /* ---------- textos ---------- */
  const partes = d => {
    const { agencia: a = {}, socios = [] } = d.ctx || {}, b = [];
    if (a.documento) b.push(['ORVYN', [a.razao || 'Orvyn', 'CNPJ ' + a.documento, a.endereco, a.cidade].filter(Boolean).join(', ')]);
    socios.forEach((s, i) => b.push([a.documento ? 'Representante' : i ? '' : 'ORVYN', `${ou(s.nome)}, CPF ${ou(s.cpf, '___________________')}, residente em ${[s.endereco, s.cidade].filter(Boolean).join(', ') || LINHA}`]));
    b.push(['CLIENTE', `${ou(d.cliNome)}, CPF/CNPJ ${ou(d.cliDoc, '___________________')}, com endereço em ${ou(d.cliEnd)}` + (d.cliRep ? `, representado(a) por ${d.cliRep}` : '')]);
    const ct = [d.cliEmail, d.cliTel].filter(Boolean).join(' · '); if (ct) b.push(['Contato', ct]);
    return ['kv', b];
  };
  const assinaturas = (d, testemunhas) => { const l = [...((d.ctx || {}).socios || []).map(s => [ou(s.nome, 'Orvyn'), 'ORVYN']), [ou(d.cliRep || d.cliNome, 'Cliente'), 'CLIENTE']];
    if (testemunhas) { if (l.length % 2) l.push(null); l.push(['Testemunha 1', 'Nome e CPF'], ['Testemunha 2', 'Nome e CPF']) }
    return ['ass', l] };
  const fecho = d => ['p', `${ou(((d.ctx || {}).agencia || {}).cidade, '____________________')}, ${dataLonga(d.data)}.`];

  const MODELOS = {
    contrato(d, a) {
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
      return { titulo: 'Cobrança', blocos: [['valor', [brl(d.valor), 'Vencimento em ' + dataBR(d.vencimento)]], ['kv', [['Cliente', ou(d.cliNome)], ...(d.cliDoc ? [['CPF/CNPJ', d.cliDoc]] : []), ['Referente a', ou(d.servico)], ['Emissão', dataBR(d.data)]]],
        ['h', 'Como pagar'], ...(p.chave ? [['pix', p]] : [['p', 'Peça a chave Pix à Orvyn pelo WhatsApp ou pelo e-mail informado no rodapé.']]), ...(obs.length ? [['h', 'Observações'], ['lista', obs]] : []),
        ['p', `Após o vencimento, incidem multa de ${ou(a.multa)}% e juros de ${ou(a.juros)}% ao mês, quando previstos em contrato. Este documento não é boleto bancário nem nota fiscal.`]] };
    },
    recibo(d) {
      const obs = linhas(d.extra), so = ((d.ctx || {}).socios || []);
      return { titulo: 'Recibo', blocos: [['valor', [brl(d.valor), 'Pago em ' + dataBR(d.pagoEm)]], ['p', `Recebemos de ${ou(d.cliNome)}${d.cliDoc ? `, CPF/CNPJ ${d.cliDoc}` : ''}, a quantia de ${valorExt(d.valor)}, referente a: ${ou(d.servico)}`],
        ['kv', [['Forma', ou(d.pagamento, 'Pix')], ['Recebido por', so.map(s => ou(s.nome, 'Orvyn') + (s.cpf ? `, CPF ${s.cpf}` : '')).join(' e ') || 'Orvyn']]], ...(obs.length ? [['lista', obs]] : []),
        ['p', 'Com este recibo, damos quitação do valor acima. Este documento não substitui a nota fiscal.'], fecho(d), ['ass', so.length ? so.map(s => [ou(s.nome, 'Orvyn'), 'ORVYN']) : [['Orvyn', '']]]] };
    }
  };
  const montar = d => MODELOS[d.tipo](d, { ...PADROES, ...Object.fromEntries(Object.entries((d.ctx || {}).agencia || {}).filter(([, v]) => v !== '' && v != null)) });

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
  const txt = t => String(t ?? '').replace(/[^\x20-\x7E\u00A0-\u00FF–—‘’“”•…€™]/g, '');

  const gerar = async d => {
    await lib(...JSPDF);
    if (d.tipo === 'cobranca') await lib(...QR);
    const img = await logo(), m = montar(d), a = (d.ctx || {}).agencia || {};
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), E = 20, L = 170, FIM = 274;
    let y = 0;
    const cor = c => pdf.setTextColor(...c), INK = [28, 19, 56], MUT = [91, 84, 120], ROXO = [109, 79, 214];
    const fonte = (t, peso = 'normal', c = INK) => { pdf.setFont('helvetica', peso); pdf.setFontSize(t); cor(c) };
    const cabe = h => { if (y + h > FIM) { pdf.addPage(); y = 22 } };
    const texto = (t, x, larg, alt = 5) => { pdf.splitTextToSize(txt(t), larg).forEach(l => { cabe(alt); pdf.text(l, x, y); y += alt }) };

    pdf.setFillColor(...INK); pdf.rect(0, 0, 210, 30, 'F'); pdf.setFillColor(183, 255, 68); pdf.rect(0, 30, 210, 1.4, 'F');
    if (img) pdf.addImage(img, 'PNG', E, 9, 45, 12.05); else { fonte(20, 'bold', [167, 139, 250]); pdf.text('ORVYN', E, 19) }
    fonte(9, 'normal', [217, 211, 238]); pdf.text(txt(d.numero || ''), 190, 14, { align: 'right' }); pdf.text('Emitido em ' + dataBR(d.data), 190, 19.5, { align: 'right' });
    y = 45; fonte(17, 'bold'); texto(m.titulo, E, L, 8); y += 3;

    const altAss = l => Math.ceil(l.length / 2) * 27 + 4;
    for (const [i, [tipo, v]] of m.blocos.entries()) {
      /* o último parágrafo e a data acompanham as assinaturas, que nunca ficam sozinhas na folha */
      const as = m.blocos[i + 2]; if (as && as[0] === 'ass' && tipo === 'p') { fonte(10); cabe(altAss(as[1]) + 10 + pdf.splitTextToSize(txt(v), L).length * 5) }
      if (tipo === 'h') { cabe(16); y += 3; fonte(11, 'bold', ROXO); texto(v, E, L, 6) }
      else if (tipo === 'p') { fonte(10); texto(v, E, L); y += 2 }
      else if (tipo === 'lista') { fonte(10); v.forEach(i => { cabe(5); pdf.text('•', E + 2, y); texto(i, E + 7, L - 7) }); y += 2 }
      else if (tipo === 'kv') {
        v.forEach(([k, t]) => { fonte(10); const n = pdf.splitTextToSize(txt(t), L - 32).length; cabe(Math.min(n, 6) * 5); fonte(9, 'bold', MUT); pdf.text(txt(k), E, y); fonte(10); texto(t, E + 32, L - 32); y += 1.5 });
        pdf.setDrawColor(221, 216, 238); pdf.line(E, y - 1, E + L, y - 1); y += 6;
      } else if (tipo === 'valor') {
        pdf.setFillColor(236, 230, 254); pdf.rect(E, y - 3, L, 24, 'F'); fonte(22, 'bold'); pdf.text(txt(v[0]), E + 7, y + 11.5); fonte(11, 'normal', MUT); pdf.text(txt(v[1]), E + L - 7, y + 11, { align: 'right' }); y += 31;
      } else if (tipo === 'pix') {
        const code = pixCopiaECola({ ...v, valor: d.valor }), q = window.qrcode(0, 'M'); q.addData(code); q.make();
        cabe(76); const y0 = y, n = q.getModuleCount(), s = 46 / n; pdf.setFillColor(0, 0, 0);
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) pdf.rect(E + 2 + c * s, y0 + r * s, s + .02, s + .02, 'F');
        y = y0 + 4; const X = E + 58, W = L - 58, par = (k, t) => { fonte(9, 'bold', MUT); pdf.text(k, X, y); y += 5; fonte(10); texto(t, X, W); y += 2 };
        par('Recebedor', [v.titular, v.banco].filter(Boolean).join(', ') || 'Orvyn'); par('Chave Pix', v.chave);
        y = Math.max(y, y0 + 50) + 3; fonte(9, 'bold', MUT); pdf.text('Pix copia e cola', E, y); y += 4.5;
        /* numa linha só: quebrado, o código poderia ser copiado com erro */
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setFontSize(Math.min(8, 8 * L / pdf.getTextWidth(code))); cor(INK); pdf.text(code, E, y); y += 7; fonte(9, 'normal', MUT); texto('Aponte a câmera do app do banco para o QR Code ou cole o código. Confira o nome do recebedor antes de pagar.', E, L, 4.5); y += 3;
      } else if (tipo === 'ass') {
        cabe(altAss(v)); y += 4;
        v.forEach((ass, i) => {
          const x = i % 2 ? 110 : E; if (!(i % 2)) y += 18;
          if (!ass) { y += 9; return }
          const [n, papel] = ass;
          pdf.setDrawColor(...INK); pdf.line(x, y, x + 80, y); fonte(9.5, 'bold'); pdf.text(pdf.splitTextToSize(txt(n), 80)[0], x, y + 4.5); fonte(8.5, 'normal', MUT); pdf.text(txt(papel), x, y + 8.5);
          if (i % 2 || i === v.length - 1) y += 9;
        });
      }
    }
    const pg = pdf.getNumberOfPages(), ct = [a.razao || 'Orvyn', a.documento && 'CNPJ ' + a.documento, a.email || 'agencia.orvyn@gmail.com', a.tel].filter(Boolean).join('  ·  ');
    for (let i = 1; i <= pg; i++) { pdf.setPage(i); fonte(8, 'normal', MUT); pdf.text(txt(ct), E, 287); pdf.text(`${i} de ${pg}`, 190, 287, { align: 'right' }) }
    return pdf;
  };
  const nomeArq = d => semAcento(`${d.numero || TIPOS[d.tipo].sigla} ${d.cliNome || ''}`).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.pdf';
  window.ORVYN_DOCS = {
    TIPOS, PADROES, montar, extenso, pixCopiaECola, brl, nomeArq,
    baixar: async d => (await gerar(d)).save(nomeArq(d)),
    arquivo: async d => new File([(await gerar(d)).output('blob')], nomeArq(d), { type: 'application/pdf' })
  };
})();
