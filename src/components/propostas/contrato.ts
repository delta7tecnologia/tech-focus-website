/**
 * Contrato de prestação de serviços gerado a partir de uma proposta (modelo novo).
 * O texto completo (partes, cláusulas, valores) é gravado como "foto" em
 * proposta.config.contrato na primeira geração, para que mudanças futuras no
 * modelo não alterem contratos já emitidos.
 */
import { jsPDF } from 'jspdf';
import logoUrl from '@/assets/site/logo-delta7-dell.png';
import { brl, totalPrimeiroMes, TIPOS, type Calculo, type Cliente, type Tipo } from './modelo';

export const CONTRATADA = {
  razao: 'Delta7 Tecnologia',
  endereco: 'Rua Benedito Rocha, 406, Promissão 1, Paragominas-PA, 68628-180',
  email: 'contato@delta7tecnologia.com.br',
  telefone: '(91) 98237-0332',
  foro: 'Paragominas-PA',
};

/** Dados que não existem na proposta e são pedidos ao gerar o contrato. */
export interface DadosContratoExtra {
  cnpjContratada: string;
  endereco: string;
  representante: string;
  cpfRepresentante: string;
  prazoMeses: number;
  diaVencimento: number;
  inicio: string; // AAAA-MM-DD
}

export interface Clausula { titulo: string; texto: string[] }

/** Um serviço (proposta) dentro do contrato. Contratos podem unir vários. */
export interface ServicoContrato {
  tipo: Tipo;
  proposta: string;
  itens: Calculo['itens'];
  desconto: number;
  descontoLabel: string;
  mensal: number;
  setup: number;
}

export interface ContratoSnapshot {
  versao: 1 | 2;
  numero: string;
  emissao: string;
  tipo: Tipo;
  contratada: typeof CONTRATADA & { cnpj: string };
  contratante: Cliente & { endereco: string; representante: string; cpfRepresentante: string };
  itens: Calculo['itens'];
  desconto: number;
  descontoLabel: string;
  mensal: number;
  setup: number;
  prazoMeses: number;
  diaVencimento: number;
  inicio: string;
  clausulas: Clausula[];
  /** Versão 2: serviços unificados no mesmo contrato (o 1º é a proposta principal). */
  servicos?: ServicoContrato[];
}

export interface PropostaParaContrato { numero: string; tipo: Tipo; cliente: Cliente; calculo: Calculo }

/** Serviços do contrato, também para contratos antigos (versão 1, um serviço só). */
export const servicosDoContrato = (s: ContratoSnapshot): ServicoContrato[] =>
  s.servicos?.length
    ? s.servicos
    : [{ tipo: s.tipo, proposta: s.numero.replace(/^CT-/, ''), itens: s.itens, desconto: s.desconto, descontoLabel: s.descontoLabel, mensal: s.mensal, setup: s.setup }];

const OBJETO: Record<Tipo, string> = {
  backup: 'prestação de serviço de backup em nuvem gerenciado, com cópias automáticas, criptografadas e monitoradas dos dados indicados pela CONTRATANTE',
  suporte: 'prestação de serviços de suporte técnico de TI gerenciado (remoto e presencial), manutenção preventiva e corretiva dos equipamentos indicados pela CONTRATANTE',
  vm: 'disponibilização de servidores virtuais (VMs) hospedados na infraestrutura em nuvem da CONTRATADA, com administração, monitoramento e backup conforme o plano',
  servidor: 'locação de servidores Dell PowerEdge novos, com instalação, garantia do fabricante durante a vigência e monitoramento pela CONTRATADA',
};

const ESPECIFICAS: Record<Tipo, string[]> = {
  backup: [
    'A CONTRATADA mantém as cópias de segurança pelo período de retenção do plano e realiza testes periódicos de restauração.',
    'A CONTRATANTE é responsável por manter os equipamentos ligados e conectados à internet para que as rotinas sejam executadas, e por informar quais dados devem ser protegidos.',
  ],
  suporte: [
    'Os atendimentos seguem os níveis de serviço do plano contratado. Chamados são abertos pelos canais oficiais da CONTRATADA.',
    'Peças, licenças de software e equipamentos não estão incluídos na mensalidade, salvo se descritos no item contratado, e serão orçados à parte.',
  ],
  vm: [
    'Os recursos (processador, memória e disco) correspondem ao plano contratado e podem ser ampliados mediante aditivo.',
    'A CONTRATANTE é responsável pelo conteúdo armazenado e pelo licenciamento de softwares de terceiros que instalar, salvo quando fornecidos pela CONTRATADA.',
  ],
  servidor: [
    'Os equipamentos permanecem de propriedade da CONTRATADA. A CONTRATANTE é fiel depositária, devendo zelar pela sua guarda, uso adequado e ambiente compatível (energia estável e refrigeração).',
    'Ao final do contrato, ou em caso de rescisão, os equipamentos serão devolvidos à CONTRATADA em perfeito estado, ressalvado o desgaste natural de uso. Os dados da CONTRATANTE serão apagados após cópia acordada entre as partes.',
  ],
};

export function montarClausulas(tipos: Tipo[], x: { mensal: number; setup: number; prazoMeses: number; diaVencimento: number; inicio: string }): Clausula[] {
  const inicio = new Date(x.inicio + 'T12:00:00').toLocaleDateString('pt-BR');
  const varios = tipos.length > 1;
  const objeto = varios
    ? `prestação dos seguintes serviços: ${tipos.map((t, i) => `(${String.fromCharCode(97 + i)}) ${OBJETO[t]}`).join('; ')}`
    : OBJETO[tipos[0]];
  const especificas = (parte: 0 | 1) =>
    tipos.flatMap((t) => (parte === 0 ? ESPECIFICAS[t].slice(0, 1) : ESPECIFICAS[t].slice(1)).map((tx) => (varios ? `${TIPOS[t].nome}: ${tx}` : tx)));
  return [
    { titulo: 'CLÁUSULA 1ª · DO OBJETO', texto: [
      `O presente contrato tem por objeto a ${objeto}, conforme os itens descritos no quadro "Itens contratados" deste instrumento.`,
    ] },
    { titulo: 'CLÁUSULA 2ª · DO PREÇO E DO PAGAMENTO', texto: [
      `Pelos serviços, a CONTRATANTE pagará à CONTRATADA o valor mensal${varios ? ' total' : ''} de ${brl(x.mensal)}${varios ? ', correspondente à soma dos serviços descritos no quadro "Itens contratados"' : ''}, com vencimento todo dia ${x.diaVencimento} de cada mês.`,
      x.setup > 0
        ? `A implantação será cobrada uma única vez, no valor de ${brl(x.setup)}, junto com a primeira mensalidade.`
        : 'Não há cobrança de implantação.',
      'Os valores serão reajustados anualmente pela variação do IPCA/IBGE, ou índice que o substitua.',
      'O atraso no pagamento superior a 15 dias permite a suspensão dos serviços mediante aviso prévio, até a regularização.',
    ] },
    { titulo: 'CLÁUSULA 3ª · DA VIGÊNCIA', texto: [
      `Este contrato vigora por ${x.prazoMeses} meses a partir de ${inicio}, renovando-se automaticamente por iguais períodos, salvo manifestação contrária de qualquer das partes com 30 dias de antecedência.`,
    ] },
    { titulo: 'CLÁUSULA 4ª · DAS OBRIGAÇÕES DA CONTRATADA', texto: [
      'Executar os serviços com qualidade técnica, por profissionais qualificados, dentro dos níveis de serviço do plano.',
      'Manter sigilo sobre todas as informações e dados da CONTRATANTE a que tiver acesso.',
      ...especificas(0),
    ] },
    { titulo: 'CLÁUSULA 5ª · DAS OBRIGAÇÕES DA CONTRATANTE', texto: [
      'Efetuar os pagamentos nas datas acordadas.',
      'Fornecer acesso, informações e condições necessárias para a execução dos serviços.',
      ...especificas(1),
    ] },
    { titulo: 'CLÁUSULA 6ª · DA PROTEÇÃO DE DADOS', texto: [
      'As partes tratarão os dados pessoais envolvidos neste contrato conforme a Lei nº 13.709/2018 (LGPD), apenas para as finalidades aqui previstas, adotando medidas de segurança adequadas.',
    ] },
    { titulo: 'CLÁUSULA 7ª · DA RESCISÃO', texto: [
      'Qualquer das partes pode rescindir este contrato, a qualquer tempo e sem multa, mediante aviso prévio por escrito de 30 dias, quitados os valores devidos até a data do encerramento.',
      ...(varios ? ['A rescisão pode ser total ou apenas de um dos serviços contratados; neste caso, o contrato segue vigente para os demais, com o valor mensal ajustado.'] : []),
      'O descumprimento de cláusula contratual, não sanado em 10 dias após notificação, autoriza a rescisão imediata pela parte prejudicada.',
    ] },
    { titulo: 'CLÁUSULA 8ª · DO FORO', texto: [
      `Fica eleito o foro da comarca de ${CONTRATADA.foro} para dirimir quaisquer questões oriundas deste contrato.`,
    ] },
  ];
}

export function criarSnapshot(principal: PropostaParaContrato, extra: DadosContratoExtra, adicionais: PropostaParaContrato[] = []): ContratoSnapshot {
  const todas = [principal, ...adicionais];
  const servicos: ServicoContrato[] = todas.map((p) => ({
    tipo: p.tipo, proposta: p.numero, itens: p.calculo.itens, desconto: p.calculo.desconto,
    descontoLabel: p.calculo.descontoLabel, mensal: p.calculo.mensal, setup: p.calculo.setup,
  }));
  const soma = (k: 'mensal' | 'setup' | 'desconto') => Math.round(servicos.reduce((a, x) => a + Number(x[k] || 0), 0) * 100) / 100;
  const mensal = soma('mensal'), setup = soma('setup');
  const tipos = servicos.map((x) => x.tipo).filter((t, i, a) => a.indexOf(t) === i);
  return {
    versao: 2,
    numero: `CT-${principal.numero}`,
    emissao: new Date().toISOString(),
    tipo: principal.tipo,
    contratada: { ...CONTRATADA, cnpj: extra.cnpjContratada.trim() },
    contratante: {
      ...principal.cliente,
      endereco: extra.endereco.trim(),
      representante: extra.representante.trim(),
      cpfRepresentante: extra.cpfRepresentante.trim(),
    },
    itens: servicos.flatMap((x) => x.itens),
    desconto: soma('desconto'),
    descontoLabel: servicos.length > 1 ? 'Descontos' : principal.calculo.descontoLabel,
    mensal,
    setup,
    prazoMeses: extra.prazoMeses,
    diaVencimento: extra.diaVencimento,
    inicio: extra.inicio,
    clausulas: montarClausulas(tipos, { mensal, setup, ...extra }),
    servicos,
  };
}

// ---------------------------------------------------------------------
// PDF
// ---------------------------------------------------------------------
const NAVY: [number, number, number] = [11, 18, 32];
const ORANGE: [number, number, number] = [249, 115, 22];
const TEXT: [number, number, number] = [15, 23, 42];
const MUTED: [number, number, number] = [100, 116, 139];
const SOFT: [number, number, number] = [203, 213, 225];

let logoCache: string | null = null;
async function logoDataUrl() {
  if (logoCache) return logoCache;
  const blob = await (await fetch(logoUrl)).blob();
  logoCache = await new Promise<string>((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = erro;
    r.readAsDataURL(blob);
  });
  return logoCache;
}

export async function montarContratoPdf(s: ContratoSnapshot): Promise<jsPDF> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const LOGO = await logoDataUrl().catch(() => null);
  const W = 210, H = 297, M = 18, L = W - 2 * M;
  const limite = H - 22;
  const servicos = servicosDoContrato(s);
  const tipos = servicos.map((x) => x.tipo).filter((tp, i, a) => a.indexOf(tp) === i);
  const varios = servicos.length > 1;

  const rodape = () => {
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(...SOFT); doc.line(M, H - 14, W - M, H - 14);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(...MUTED);
      doc.text(`Contrato Nº ${s.numero} · ${CONTRATADA.razao} · ${CONTRATADA.email}`, M, H - 9);
      doc.text(`Página ${i} de ${n}`, W - M, H - 9, { align: 'right' });
    }
  };
  let y = 0;
  const novaPagina = () => { doc.addPage(); y = 20; };
  const garantir = (h: number) => { if (y + h > limite) novaPagina(); };
  const paragrafo = (txt: string, opts: { negrito?: boolean; tam?: number; recuo?: number; cor?: [number, number, number] } = {}) => {
    doc.setFont('helvetica', opts.negrito ? 'bold' : 'normal');
    doc.setFontSize(opts.tam ?? 9.5);
    doc.setTextColor(...(opts.cor ?? TEXT));
    const lh = (opts.tam ?? 9.5) * 0.48;
    const linhas: string[] = doc.splitTextToSize(txt, L - (opts.recuo ?? 0));
    linhas.forEach((l) => { garantir(lh); doc.text(l, M + (opts.recuo ?? 0), y); y += lh; });
  };

  // Cabeçalho
  doc.setFillColor(...NAVY); doc.rect(0, 0, W, 38, 'F');
  doc.setFillColor(...ORANGE); doc.rect(0, 38, W, 1.2, 'F');
  if (LOGO) doc.addImage(LOGO, 'PNG', M, 8, 58, 22);
  doc.setTextColor(...ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text('CONTRATO DE PRESTAÇÃO DE SERVIÇOS', W - M, 15, { align: 'right' });
  doc.setTextColor(255); doc.setFontSize(12); doc.text(`Nº ${s.numero}`, W - M, 22, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...SOFT);
  doc.text(`Emitido em ${new Date(s.emissao).toLocaleDateString('pt-BR')}`, W - M, 28, { align: 'right' });

  y = 52;
  paragrafo(tipos.map((tp) => TIPOS[tp].pdf).join(' + '), { negrito: true, tam: 9, cor: ORANGE }); y += 1;
  paragrafo(tipos.length > 1 ? 'Contrato de Serviços de TI' : `Contrato de ${TIPOS[tipos[0]].nome}`, { negrito: true, tam: 16 }); y += 4;

  // Partes
  const cd = s.contratada, ct = s.contratante;
  paragrafo('DAS PARTES', { negrito: true, tam: 8.5, cor: ORANGE }); y += 1;
  paragrafo(
    `CONTRATADA: ${cd.razao}${cd.cnpj ? `, inscrita no CNPJ sob o nº ${cd.cnpj}` : ''}, com sede na ${cd.endereco}, e-mail ${cd.email}, telefone ${cd.telefone}.`,
  );
  y += 2;
  paragrafo(
    `CONTRATANTE: ${ct.empresa || ct.nome}${ct.cnpj ? `, inscrita no CNPJ sob o nº ${ct.cnpj}` : ''}` +
      `${ct.endereco ? `, com sede em ${ct.endereco}` : ct.cidade ? `, em ${ct.cidade}` : ''}` +
      `${ct.representante ? `, neste ato representada por ${ct.representante}${ct.cpfRepresentante ? `, CPF ${ct.cpfRepresentante}` : ''}` : ''}` +
      `${ct.email ? `, e-mail ${ct.email}` : ''}${ct.whatsapp ? `, telefone ${ct.whatsapp}` : ''}.`,
  );
  y += 2;
  paragrafo('As partes acima identificadas têm entre si justo e contratado o presente instrumento, que se regerá pelas cláusulas a seguir.');
  y += 5;

  // Itens contratados
  garantir(20);
  paragrafo('ITENS CONTRATADOS', { negrito: true, tam: 8.5, cor: ORANGE }); y += 2;
  const cQ = 132, cT = W - M - 3;
  const cab = () => {
    doc.setFillColor(...NAVY); doc.roundedRect(M, y - 5, L, 8, 1.5, 1.5, 'F');
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.8);
    doc.text('Descrição', M + 3, y); doc.text('Qtd', cQ, y, { align: 'center' }); doc.text('Total/mês', cT, y, { align: 'right' });
    y += 8;
  };
  cab();
  type Linha = { desc: string; qtd: string; total: string; grupo?: boolean };
  const linhas: Linha[] = servicos.flatMap((sv) => {
    const ls: Linha[] = sv.itens.map((i) => ({ desc: i.desc, qtd: String(i.qtd ?? ''), total: (i as { incl?: boolean }).incl ? 'incluso' : brl(i.total) }));
    if (sv.desconto) ls.push({ desc: sv.descontoLabel || 'Desconto', qtd: '', total: '- ' + brl(sv.desconto) });
    return varios ? [{ desc: `${TIPOS[sv.tipo].nome} · proposta ${sv.proposta}`, qtd: '', total: brl(sv.mensal) + '/mês', grupo: true }, ...ls] : ls;
  });
  linhas.forEach((i) => {
    doc.setFont('helvetica', i.grupo ? 'bold' : 'normal'); doc.setFontSize(9); doc.setTextColor(...(i.grupo ? ORANGE : TEXT));
    const ls: string[] = doc.splitTextToSize(i.desc, 100);
    const h = ls.length * 4.4 + 3;
    if (y + h > limite) { novaPagina(); y += 5; cab(); doc.setFont('helvetica', i.grupo ? 'bold' : 'normal'); doc.setFontSize(9); doc.setTextColor(...(i.grupo ? ORANGE : TEXT)); }
    doc.text(ls, M + 3, y); doc.text(i.qtd, cQ, y, { align: 'center' }); doc.text(i.total, cT, y, { align: 'right' });
    doc.setDrawColor(226, 232, 240); doc.line(M, y + h - 4, W - M, y + h - 4);
    y += h;
  });
  garantir(24);
  y += 3;
  doc.setFontSize(9.3); doc.setTextColor(...MUTED); doc.setFont('helvetica', 'normal');
  doc.text('Implantação (uma única vez)', 110, y); doc.setTextColor(...TEXT); doc.text(brl(s.setup), cT, y, { align: 'right' });
  y += 4;
  doc.setFillColor(...ORANGE); doc.roundedRect(106, y, W - M - 106, 11, 2, 2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5);
  doc.text('Total mensal', 110, y + 7.2); doc.text(brl(s.mensal), cT, y + 7.2, { align: 'right' });
  y += 16;
  if (s.setup > 0) {
    doc.setFontSize(9); doc.setTextColor(...TEXT);
    doc.text('Total no 1º mês', 110, y); doc.text(brl(totalPrimeiroMes(s)), cT, y, { align: 'right' });
    y += 8;
  }
  y += 2;

  // Cláusulas
  s.clausulas.forEach((c) => {
    garantir(14);
    paragrafo(c.titulo, { negrito: true, tam: 9.5 }); y += 1;
    c.texto.forEach((tx, i) => {
      paragrafo(c.texto.length > 1 ? `${i + 1}. ${tx}` : tx, { recuo: c.texto.length > 1 ? 2 : 0 });
      y += 1.2;
    });
    y += 3;
  });

  // Assinaturas
  if (y + 82 > limite) novaPagina();
  y += 4;
  paragrafo('E, por estarem de acordo, as partes assinam o presente contrato em duas vias de igual teor, ou eletronicamente.');
  y += 6;
  paragrafo(`${CONTRATADA.foro}, ____ de ______________ de ________.`);
  y += 22;
  const colW = (L - 14) / 2;
  const assinatura = (x: number, titulo: string, nome: string, sub: string) => {
    doc.setDrawColor(...TEXT); doc.line(x, y, x + colW, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...TEXT);
    doc.text(titulo, x + colW / 2, y + 5, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...MUTED);
    doc.text(doc.splitTextToSize(nome, colW)[0], x + colW / 2, y + 9.5, { align: 'center' });
    if (sub) doc.text(doc.splitTextToSize(sub, colW)[0], x + colW / 2, y + 13.5, { align: 'center' });
  };
  assinatura(M, 'CONTRATADA', cd.razao, cd.cnpj ? `CNPJ ${cd.cnpj}` : '');
  assinatura(M + colW + 14, 'CONTRATANTE', ct.empresa || ct.nome, ct.representante ? `${ct.representante}${ct.cpfRepresentante ? ' · CPF ' + ct.cpfRepresentante : ''}` : (ct.cnpj ? `CNPJ ${ct.cnpj}` : ''));
  y += 30;
  doc.line(M, y, M + colW, y); doc.line(M + colW + 14, y, W - M, y);
  doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text('Testemunha 1 · Nome / CPF', M + colW / 2, y + 5, { align: 'center' });
  doc.text('Testemunha 2 · Nome / CPF', M + colW * 1.5 + 14, y + 5, { align: 'center' });

  rodape();
  return doc;
}

export const nomeArquivoContrato = (s: ContratoSnapshot) =>
  `Contrato ${servicosDoContrato(s).map((x) => TIPOS[x.tipo].curto).filter((x, i, a) => a.indexOf(x) === i).join(' + ')} ${s.numero} ${s.contratante.empresa || s.contratante.nome}`
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim() + '.pdf';

export async function baixarContrato(s: ContratoSnapshot) {
  const doc = await montarContratoPdf(s);
  doc.save(nomeArquivoContrato(s));
}
