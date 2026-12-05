/** Relatório de inventário de licenças em PDF, no padrão novo. */
import { jsPDF } from 'jspdf';
import { formatLicenseTitle, getCategoryLabel, LICENSE_CATALOG, type AssetLicense } from '@/lib/licenseCatalog';
import { cabecalho, COR, logoDelta7, nomeArquivoSeguro, novaPagina, numerarPaginas, PAG, rodape, secao } from '@/lib/pdfDelta7';
import type { Ativo } from './api';
import { mascarar } from './licencas';

export interface ClienteRelatorio {
  empresa: string;
  documento?: string;
  contato?: string;
  endereco?: string;
}

export interface OpcoesRelatorio {
  cliente: ClienteRelatorio;
  ativos: Ativo[];
  licencas: Record<string, AssetLicense[]>;
  categorias: string[] | null; // null = todas
  chavesCompletas: boolean;
  responsavel?: string;
}

const dataBR = (d: string | null) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('pt-BR') : '—');

export async function montarRelatorio(o: OpcoesRelatorio): Promise<jsPDF> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const logo = await logoDelta7().catch(() => null);
  const { W, M, LIMITE } = PAG;
  const agora = new Date();
  const p2 = (n: number) => String(n).padStart(2, '0');
  const numero = `INV-${agora.getFullYear()}${p2(agora.getMonth() + 1)}${p2(agora.getDate())}-${p2(agora.getHours())}${p2(agora.getMinutes())}`;
  const faixa = `Inventário de licenças · ${o.cliente.empresa} · ${numero}`;

  const filtro = o.categorias ? new Set(o.categorias) : null;
  const lic = (id: string) => (o.licencas[id] || []).filter((l) => !filtro || filtro.has(l.category));
  const ativos = filtro ? o.ativos.filter((a) => lic(a.id).length > 0) : o.ativos;

  let y = cabecalho(doc, logo, 'INVENTÁRIO DE LICENÇAS', numero, [
    `Emissão ${agora.toLocaleDateString('pt-BR')} ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
    o.responsavel ? `Por ${o.responsavel}` : '',
  ].filter(Boolean));

  doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text('RELATÓRIO DE PATRIMÔNIO', M, y); y += 7;
  doc.setTextColor(...COR.TEXT); doc.setFontSize(18);
  doc.text(doc.splitTextToSize(o.cliente.empresa, W - 2 * M)[0], M, y); y += 9;

  // Quadro do cliente + números
  const boxW = (W - 2 * M - 6) / 2;
  doc.setFillColor(...COR.BOX);
  doc.roundedRect(M, y, boxW, 30, 2.5, 2.5, 'F'); doc.roundedRect(M + boxW + 6, y, boxW, 30, 2.5, 2.5, 'F');
  doc.setFontSize(8); doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE', M + 5, y + 7); doc.text('RESUMO', M + boxW + 11, y + 7);
  doc.setFontSize(9.5); doc.setTextColor(...COR.TEXT);
  doc.text(doc.splitTextToSize(o.cliente.empresa, boxW - 10)[0], M + 5, y + 13.5);
  doc.setFont('helvetica', 'normal'); doc.setTextColor(...COR.BODY); doc.setFontSize(8.8);
  [o.cliente.documento ? 'CNPJ/CPF ' + o.cliente.documento : null, o.cliente.contato ? 'Contato: ' + o.cliente.contato : null, o.cliente.endereco || null]
    .filter(Boolean)
    .slice(0, 3)
    .forEach((l, i) => doc.text(doc.splitTextToSize(String(l), boxW - 10)[0], M + 5, y + 19 + i * 4.6));

  const totalLic = ativos.reduce((s, a) => s + lic(a.id).length, 0);
  const semLic = ativos.filter((a) => lic(a.id).length === 0).length;
  const num = (x: number, label: string, i: number) => {
    const cx = M + boxW + 11 + i * ((boxW - 10) / 3);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.setTextColor(...COR.TEXT);
    doc.text(String(x), cx, y + 20);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(...COR.MUTED);
    doc.text(label, cx, y + 25);
  };
  num(ativos.length, ativos.length === 1 ? 'máquina' : 'máquinas', 0);
  num(totalLic, totalLic === 1 ? 'licença' : 'licenças', 1);
  num(semLic, 'sem licença', 2);
  y += 40;

  // Contagem por categoria
  const cont = new Map<string, number>();
  ativos.forEach((a) => lic(a.id).forEach((l) => cont.set(l.category, (cont.get(l.category) || 0) + 1)));
  const cats = [...LICENSE_CATALOG.map((c) => c.value), ...[...cont.keys()].filter((k) => !LICENSE_CATALOG.some((c) => c.value === k))]
    .filter((k) => cont.get(k));
  if (cats.length) {
    y = secao(doc, y, 'Licenças por categoria');
    const colW = (W - 2 * M) / 3;
    cats.forEach((k, i) => {
      const cx = M + (i % 3) * colW, cy = y + Math.floor(i / 3) * 9;
      doc.setFillColor(...COR.BOX); doc.roundedRect(cx, cy - 5, colW - 3, 7.5, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6); doc.setTextColor(...COR.BODY);
      doc.text(doc.splitTextToSize(getCategoryLabel(k), colW - 18)[0], cx + 3, cy);
      doc.setFont('helvetica', 'bold'); doc.setTextColor(...COR.TEXT);
      doc.text(String(cont.get(k)), cx + colW - 6, cy, { align: 'right' });
    });
    y += Math.ceil(cats.length / 3) * 9 + 5;
  }

  y = secao(doc, y, 'Máquinas e licenças');

  // Colunas da tabela
  const cProd = M + 4, cCat = 92, cData = 132, cChave = 152;
  const cabTabela = () => {
    doc.setFillColor(...COR.NAVY); doc.roundedRect(M, y - 5, W - 2 * M, 8, 1.5, 1.5, 'F');
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
    doc.text('Produto', cProd, y); doc.text('Categoria', cCat, y); doc.text('Ativação', cData, y); doc.text('Chave', cChave, y);
    y += 7.5;
  };

  ativos.forEach((a, idx) => {
    const ls = lic(a.id);
    const altura = 12 + Math.max(1, ls.length) * 6 + (a.notes ? 8 : 0) + 8;
    if (y + Math.min(altura, 40) > LIMITE) y = novaPagina(doc, faixa) + 4;

    // Linha da máquina
    doc.setFillColor(255, 247, 237); doc.roundedRect(M, y - 5, W - 2 * M, 9, 1.5, 1.5, 'F');
    doc.setFillColor(...COR.ORANGE); doc.rect(M, y - 5, 1.4, 9, 'F');
    doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
    doc.text(String(idx + 1).padStart(2, '0'), M + 4.5, y + 0.6);
    doc.setTextColor(...COR.TEXT); doc.setFontSize(10.5);
    doc.text(doc.splitTextToSize(a.machine_name, 120)[0], M + 12, y + 0.8);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3); doc.setTextColor(...COR.MUTED);
    doc.text(`${ls.length} ${ls.length === 1 ? 'licença' : 'licenças'}`, W - M - 4, y + 0.6, { align: 'right' });
    y += 10;

    if (!ls.length) {
      doc.setFontSize(8.6); doc.setTextColor(...COR.MUTED); doc.setFont('helvetica', 'italic');
      doc.text('Nenhuma licença registrada para esta máquina.', cProd, y); y += 6;
      doc.setFont('helvetica', 'normal');
    } else {
      cabTabela();
      ls.forEach((l, i) => {
        const prod = doc.splitTextToSize(formatLicenseTitle(l), cCat - cProd - 3);
        const cat = doc.splitTextToSize(getCategoryLabel(l.category), cData - cCat - 3);
        const chave = l.license_key ? (o.chavesCompletas ? l.license_key : mascarar(l.license_key)) : '—';
        const chaveL = doc.splitTextToSize(chave, W - M - cChave - 2);
        const notas = l.notes ? doc.splitTextToSize('Obs.: ' + l.notes, W - 2 * M - 8) : [];
        const h = Math.max(prod.length, cat.length, chaveL.length) * 4.2 + notas.length * 3.8 + 2.4;
        if (y + h > LIMITE) { y = novaPagina(doc, faixa) + 4; cabTabela(); }
        if (i % 2 === 1) { doc.setFillColor(...COR.BOX); doc.rect(M, y - 4, W - 2 * M, h, 'F'); }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.8); doc.setTextColor(...COR.TEXT);
        doc.text(prod, cProd, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(...COR.BODY);
        doc.text(cat, cCat, y);
        doc.text(dataBR(l.activation_date), cData, y);
        doc.setFont('courier', 'normal'); doc.setFontSize(8.4); doc.setTextColor(...COR.TEXT);
        doc.text(chaveL, cChave, y);
        doc.setFont('helvetica', 'normal');
        if (notas.length) {
          doc.setFontSize(7.8); doc.setTextColor(...COR.MUTED);
          doc.text(notas, cProd, y + Math.max(prod.length, cat.length, chaveL.length) * 4.2);
        }
        y += h;
      });
    }
    if (a.notes) {
      const n = doc.splitTextToSize('Observações: ' + a.notes, W - 2 * M - 8);
      if (y + n.length * 3.9 > LIMITE) y = novaPagina(doc, faixa) + 4;
      doc.setFontSize(8.2); doc.setTextColor(...COR.BODY);
      doc.text(n, cProd, y + 1); y += n.length * 3.9 + 1;
    }
    y += 6;
  });

  if (!ativos.length) {
    doc.setFontSize(10); doc.setTextColor(...COR.MUTED);
    doc.text('Nenhuma máquina encontrada com os filtros escolhidos.', M, y + 4);
  }

  // Nota final
  if (y + 18 > LIMITE) y = novaPagina(doc, faixa) + 4;
  y += 2;
  doc.setFontSize(8); doc.setTextColor(...COR.MUTED);
  doc.text(
    doc.splitTextToSize(
      o.chavesCompletas
        ? 'Documento com chaves completas. Guarde em local seguro e compartilhe apenas com pessoas autorizadas.'
        : 'As chaves aparecem mascaradas (apenas o final). Os valores completos ficam no painel da Delta7.',
      W - 2 * M,
    ),
    M, y,
  );

  rodape(doc);
  numerarPaginas(doc);
  return doc;
}

export async function baixarRelatorio(o: OpcoesRelatorio) {
  const doc = await montarRelatorio(o);
  const d = new Date().toISOString().slice(0, 10);
  doc.save(`Inventario-${nomeArquivoSeguro(o.cliente.empresa)}-${d}.pdf`);
}
