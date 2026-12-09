/**
 * PDF das propostas no modelo novo (o mesmo das páginas públicas de Backup e VPS):
 * cabeçalho escuro com o "A" laranja, quadros Cliente/Plano, tabela de itens,
 * total mensal em destaque, condições e rodapé com os contatos da Delta7.
 */
import { jsPDF } from 'jspdf';
import logoUrl from '@/assets/site/logo-delta7-dell.png';
import { brl, totalPrimeiroMes, TIPOS, type Calculo, type Cliente, type Tipo } from './modelo';

const CONTATO = {
  telefone: '(91) 98237-0332',
  email: 'contato@delta7tecnologia.com.br',
};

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

export interface DadosPdf {
  tipo: Tipo;
  numero: string;
  cliente: Cliente;
  calculo: Calculo;
  validadeDias: number;
  emissao?: Date;
  observacoes?: string;
  vendedor?: string;
}

const NAVY: [number, number, number] = [11, 18, 32];
const ORANGE: [number, number, number] = [249, 115, 22];
const TEXT: [number, number, number] = [15, 23, 42];
const MUTED: [number, number, number] = [100, 116, 139];
const SOFT: [number, number, number] = [203, 213, 225];
const GREEN: [number, number, number] = [5, 150, 105];

export async function montarPdf(d: DadosPdf): Promise<jsPDF> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const LOGO = await logoDataUrl().catch(() => null);
  const W = 210, H = 297, M = 16;
  const r = d.calculo;
  const hoje = d.emissao ?? new Date();
  const val = new Date(hoje.getTime() + d.validadeDias * 864e5);
  const dt = (x: Date) => x.toLocaleDateString('pt-BR');
  const t = TIPOS[d.tipo];

  const rodape = () => {
    doc.setFillColor(...NAVY); doc.rect(0, H - 24, W, 24, 'F');
    doc.setFillColor(...ORANGE); doc.rect(0, H - 24, W, 1.2, 'F');
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
    doc.text(`WhatsApp ${CONTATO.telefone}`, M, H - 14);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3); doc.setTextColor(...SOFT);
    doc.text(`${CONTATO.email} · www.delta7tecnologia.com.br · @delta7tecnologia`, M, H - 9);
    doc.text('Rua Benedito Rocha, 406, Promissão 1, Paragominas-PA, 68628-180', M, H - 5);
    doc.setTextColor(...ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text('Dell Expert Network', W - M, H - 14, { align: 'right' });
    doc.setTextColor(...SOFT); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3);
    doc.text('+10 anos · SLA 3h · 24/7', W - M, H - 9, { align: 'right' });
  };
  const novaPagina = () => {
    rodape(); doc.addPage();
    doc.setFillColor(...NAVY); doc.rect(0, 0, W, 12, 'F');
    doc.setTextColor(...SOFT); doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
    doc.text(`${t.nome} · Proposta Nº ${d.numero}`, M, 7.8);
    return 24;
  };
  const limite = H - 32;

  // Cabeçalho
  doc.setFillColor(...NAVY); doc.rect(0, 0, W, 42, 'F');
  doc.setFillColor(...ORANGE); doc.triangle(W - 34, 42, W - 17, 14, W, 42, 'F');
  doc.setFillColor(...NAVY); doc.triangle(W - 26, 42, W - 17, 27, W - 8, 42, 'F');
  if (LOGO) doc.addImage(LOGO, 'PNG', M, 9, 63, 24);
  doc.setTextColor(...ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text('PROPOSTA COMERCIAL', W - 44, 15, { align: 'right' });
  doc.setTextColor(255); doc.setFontSize(12); doc.text(`Nº ${d.numero}`, W - 44, 21.5, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...SOFT);
  doc.text(`Emissão ${dt(hoje)}`, W - 44, 27, { align: 'right' });
  doc.text(`Válida até ${dt(val)}`, W - 44, 31.5, { align: 'right' });

  let y = 56;
  doc.setTextColor(...ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text(t.pdf, M, y); y += 7;
  doc.setTextColor(...TEXT); doc.setFontSize(18);
  doc.text(t.titulo, M, y); y += 10;

  // Quadros Cliente e Plano
  const boxW = (W - 2 * M - 6) / 2;
  doc.setFillColor(246, 247, 250);
  doc.roundedRect(M, y, boxW, 30, 2.5, 2.5, 'F'); doc.roundedRect(M + boxW + 6, y, boxW, 30, 2.5, 2.5, 'F');
  doc.setFontSize(8); doc.setTextColor(...ORANGE); doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE', M + 5, y + 7); doc.text('PLANO', M + boxW + 11, y + 7);
  const c = d.cliente;
  doc.setFontSize(9.5); doc.setTextColor(...TEXT);
  doc.text(doc.splitTextToSize(c.empresa || c.nome || 'Cliente', boxW - 10)[0], M + 5, y + 13.5);
  doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105); doc.setFontSize(8.8);
  [
    c.cnpj ? 'CNPJ ' + c.cnpj : null,
    [c.nome, c.cidade].filter(Boolean).join(' · ') || null,
    [c.email, c.whatsapp].filter(Boolean).join(' · ') || null,
  ]
    .filter(Boolean)
    .slice(0, 3)
    .forEach((l, i) => doc.text(doc.splitTextToSize(String(l), boxW - 10)[0], M + 5, y + 19 + i * 4.6));
  doc.setFont('helvetica', 'bold'); doc.setTextColor(...TEXT); doc.setFontSize(9.5);
  doc.text(doc.splitTextToSize(r.resumo[0] || '', boxW - 10)[0], M + boxW + 11, y + 13.5);
  doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105); doc.setFontSize(8.8);
  r.resumo.slice(1, 4).forEach((l, i) => doc.text(doc.splitTextToSize(l, boxW - 10)[0], M + boxW + 11, y + 19 + i * 4.6));
  y += 40;

  // Tabela de itens
  const cQ = 128, cU = 160, cT = W - M - 4;
  const cabecalhoTabela = () => {
    doc.setFillColor(...NAVY); doc.roundedRect(M, y - 5.5, W - 2 * M, 9, 1.5, 1.5, 'F');
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text('Descrição', M + 4, y); doc.text('Qtd', cQ, y, { align: 'center' });
    doc.text('Unitário', cU, y, { align: 'right' }); doc.text('Total/mês', cT, y, { align: 'right' });
    y += 9;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.3);
  };
  cabecalhoTabela();
  const linhas = r.itens
    .map((i) => ({ ...i, disc: false }))
    .concat(r.desconto ? [{ desc: r.descontoLabel || 'Desconto', qtd: '' as any, unit: null as any, total: -r.desconto, disc: true }] : []);
  linhas.forEach((i) => {
    const ls = doc.splitTextToSize(i.desc, 100);
    const h = ls.length * 4.6 + 3.2;
    if (y + h > limite) { y = novaPagina() + 6; cabecalhoTabela(); }
    doc.setTextColor(...(i.disc ? GREEN : TEXT));
    doc.text(ls, M + 4, y);
    doc.text(String(i.qtd), cQ, y, { align: 'center' });
    doc.text(i.incl ? '—' : i.unit == null ? '' : brl(i.unit), cU, y, { align: 'right' });
    doc.text(i.incl ? 'incluso' : i.disc ? '- ' + brl(-i.total) : brl(i.total), cT, y, { align: 'right' });
    doc.setDrawColor(226, 232, 240); doc.line(M, y + h - 4.2, W - M, y + h - 4.2);
    y += h;
  });

  // Totais
  if (y + 34 > limite) y = novaPagina();
  y += 4;
  doc.setFontSize(9.5); doc.setTextColor(...MUTED);
  doc.text('Implantação (cobrada uma única vez)', 104, y);
  doc.setTextColor(...TEXT); doc.text(brl(r.setup), cT, y, { align: 'right' });
  if (r.totalExtra) {
    y += 5.5; doc.setTextColor(...MUTED); doc.text(r.totalExtra.label, 104, y);
    doc.setTextColor(...TEXT); doc.text(brl(r.totalExtra.valor), cT, y, { align: 'right' });
  }
  y += 6;
  doc.setFillColor(...ORANGE); doc.roundedRect(100, y, W - M - 100, 14, 2.5, 2.5, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text('Total mensal', 105, y + 9); doc.setFontSize(15); doc.text(brl(r.mensal), cT, y + 9.3, { align: 'right' });
  y += 22;
  if (r.setup > 0) {
    y -= 6;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...TEXT);
    doc.text('Total no 1º mês (mensal + implantação)', 104, y);
    doc.text(brl(totalPrimeiroMes(r)), cT, y, { align: 'right' });
    doc.setFont('helvetica', 'normal'); y += 12;
  }

  // Observações
  if (d.observacoes?.trim()) {
    const ol = doc.splitTextToSize(d.observacoes.trim(), W - 2 * M);
    if (y + 10 + ol.length * 4.8 > limite) y = novaPagina();
    doc.setFont('helvetica', 'bold'); doc.setTextColor(...ORANGE); doc.setFontSize(8); doc.text('OBSERVAÇÕES', M, y); y += 5;
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...TEXT); doc.setFontSize(9.3);
    ol.forEach((linha: string) => {
      if (y > limite) y = novaPagina();
      doc.text(linha, M, y); y += 4.8;
    });
    y += 6;
  }

  // Condições
  if (y + 14 > limite) y = novaPagina();
  doc.setFont('helvetica', 'bold'); doc.setTextColor(...ORANGE); doc.setFontSize(8);
  doc.text('INCLUSO E CONDIÇÕES', M, y); y += 5.5;
  doc.setFont('helvetica', 'normal'); doc.setTextColor(...TEXT); doc.setFontSize(9);
  [...r.condicoes, `Proposta válida por ${d.validadeDias} dias. Valores em reais. Não constitui contrato.`].forEach((txt) => {
    const tl = doc.splitTextToSize(txt, W - 2 * M - 6);
    if (y + tl.length * 4.6 > limite) { y = novaPagina(); doc.setFont('helvetica', 'normal'); doc.setTextColor(...TEXT); doc.setFontSize(9); }
    doc.setFillColor(52, 211, 153); doc.circle(M + 1.3, y - 1.2, 1.1, 'F');
    doc.text(tl, M + 5, y); y += tl.length * 4.6 + 1;
  });

  if (d.vendedor) {
    y += 4;
    if (y > limite) y = novaPagina();
    doc.setTextColor(...MUTED); doc.setFontSize(8.5);
    doc.text(`Proposta preparada por ${d.vendedor}, Delta7 Tecnologia.`, M, y);
  }
  rodape();
  return doc;
}

export const nomeArquivo = (d: DadosPdf) =>
  `Proposta ${TIPOS[d.tipo].curto} ${d.numero} ${d.cliente.empresa || d.cliente.nome}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim() + '.pdf';

export async function baixarPdf(d: DadosPdf) {
  const doc = await montarPdf(d);
  doc.save(nomeArquivo(d));
}
