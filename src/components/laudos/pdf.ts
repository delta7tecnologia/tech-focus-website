/**
 * PDF dos laudos no padrão novo (jsPDF nativo, sem html2canvas).
 * Mesmo cabeçalho e rodapé das propostas, QR de validação apontando para /validar-laudo/:hash.
 */
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { cabecalho, COR, logoDelta7, nomeArquivoSeguro, novaPagina, numerarPaginas, PAG, rodape } from '@/lib/pdfDelta7';
import { narrateEstadoGeral, narrateLacre, narrateStatusFinal } from '@/utils/reportNarrative';
import {
  narrateAntivirus, narrateCriticidade, narrateHardware, narrateOffice, narrateParecer, narrateSO,
} from '@/utils/reportNarrativeAdvanced';
import { ESTADO_LINHAS, SOFTWARE_LINHAS, resultado, rotuloEquipamento, type Laudo, type Revisao } from './modelo';

export interface FotoPdf {
  dataUrl?: string;
  caption?: string;
  external?: boolean;
  url?: string;
  provider?: string;
}

export interface DadosLaudoPdf {
  laudo: Laudo;
  numero: string;
  emissao: string; // ISO
  hash: string;
  rascunho: boolean;
  versao?: number;
  revisoes?: Revisao[];
  fotos: FotoPdf[];
  urlValidacao?: string;
}

type RGB = [number, number, number];
const CORES: Record<string, RGB> = { verde: COR.GREEN, ambar: COR.AMBER, vermelho: COR.RED, cinza: COR.MUTED };
const corSituacao = (v: string): RGB | null => {
  if (['Bom', 'Ótimo', 'Original', 'Licenciado', 'Ativo', 'OK', 'Atualizados', 'Adequada', 'Funcional'].includes(v)) return COR.GREEN;
  if (['Regular', 'Com ressalvas', 'Instável', 'Pendentes', 'Expirado', 'Média'].includes(v)) return COR.AMBER;
  if (['Ruim', 'Péssimo', 'Pirata', 'Sem', 'Com falha', 'Vulnerável', 'Comprometida', 'Sem acesso à rede', 'Alta'].includes(v)) return COR.RED;
  return null;
};
const dataHora = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const dataBR = (d: string) => (d ? (/^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T00:00:00') : new Date(d)).toLocaleDateString('pt-BR') : '');

export async function montarLaudoPdf(d: DadosLaudoPdf): Promise<jsPDF> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const logo = await logoDelta7().catch(() => null);
  const { W, M, LIMITE } = PAG;
  const L = d.laudo;
  const eq = L.tipo === 'equipamento';
  const faixa = `Laudo técnico Nº ${d.numero} · ${L.companyName}`;
  const larg = W - 2 * M;
  let y = 0;

  const garantir = (h: number) => { if (y + h > LIMITE) y = novaPagina(doc, faixa) + 2; };
  const titulo = (n: number, t: string) => {
    garantir(16);
    y += 3;
    doc.setFillColor(...COR.ORANGE); doc.roundedRect(M, y - 4.6, 6.5, 6.5, 1.2, 1.2, 'F');
    doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text(String(n), M + 3.25, y + 0.2, { align: 'center' });
    doc.setTextColor(...COR.TEXT); doc.setFontSize(12);
    doc.text(t, M + 9.5, y + 0.4);
    doc.setDrawColor(...COR.LINE); doc.setLineWidth(0.3);
    doc.line(M + 11 + doc.getTextWidth(t), y - 1.2, W - M, y - 1.2);
    y += 7.5;
  };
  const paragrafo = (texto: string, opt: { cor?: RGB; tam?: number; negrito?: boolean; x?: number; w?: number } = {}) => {
    if (!texto?.trim()) return;
    const x = opt.x ?? M, w = opt.w ?? larg, tam = opt.tam ?? 9.6;
    doc.setFont('helvetica', opt.negrito ? 'bold' : 'normal'); doc.setFontSize(tam); doc.setTextColor(...(opt.cor ?? COR.BODY));
    const linhas: string[] = doc.splitTextToSize(texto.trim(), w);
    const lh = tam * 0.43;
    for (const ln of linhas) { garantir(lh + 1); doc.text(ln, x, y); y += lh; }
    y += 1.6;
  };
  const campo = (rotulo: string, valor: string) => {
    if (!valor?.trim()) return;
    garantir(10);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...COR.MUTED);
    doc.text(rotulo.toUpperCase(), M, y); y += 4.2;
    paragrafo(valor, { cor: COR.TEXT });
    y += 0.6;
  };
  type Col = { t: string; w: number; align?: 'left' | 'center' | 'right' };
  const tabela = (cols: Col[], linhas: { c: string[]; cor?: (RGB | null)[]; negrito?: boolean[] }[]) => {
    if (!linhas.length) return;
    const xs: number[] = []; let acc = M;
    cols.forEach((c) => { xs.push(acc); acc += c.w * larg; });
    const cab = () => {
      garantir(16);
      doc.setFillColor(...COR.NAVY); doc.roundedRect(M, y - 4.8, larg, 7.6, 1.3, 1.3, 'F');
      doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.3);
      cols.forEach((c, i) => {
        const x = c.align === 'center' ? xs[i] + (c.w * larg) / 2 : xs[i] + 2.5;
        doc.text(c.t, x, y, { align: c.align === 'center' ? 'center' : 'left' });
      });
      y += 6.6;
    };
    cab();
    linhas.forEach((ln, idx) => {
      doc.setFontSize(8.6);
      const partes = ln.c.map((t, i) => doc.splitTextToSize(t || '—', cols[i].w * larg - 5) as string[]);
      const h = Math.max(...partes.map((p) => p.length)) * 3.8 + 2.6;
      if (y + h > LIMITE) { y = novaPagina(doc, faixa) + 2; cab(); }
      if (idx % 2 === 1) { doc.setFillColor(...COR.BOX); doc.rect(M, y - 3.9, larg, h, 'F'); }
      partes.forEach((p, i) => {
        const cor = ln.cor?.[i];
        doc.setFont('helvetica', ln.negrito?.[i] || cor ? 'bold' : 'normal');
        doc.setTextColor(...(cor ?? (ln.negrito?.[i] ? COR.TEXT : COR.BODY)));
        const c = cols[i];
        const x = c.align === 'center' ? xs[i] + (c.w * larg) / 2 : xs[i] + 2.5;
        doc.text(p, x, y, { align: c.align === 'center' ? 'center' : 'left' });
      });
      y += h;
    });
    y += 3;
  };

  // ===== Cabeçalho =====
  y = cabecalho(doc, logo, d.rascunho ? 'LAUDO TÉCNICO · RASCUNHO' : 'LAUDO TÉCNICO', `Nº ${d.numero}`, [
    `${d.rascunho ? 'Gerado' : 'Emitido'} em ${dataHora(d.emissao)}`,
    d.versao && d.versao > 1 ? `Versão ${d.versao}` : '',
  ].filter(Boolean));

  doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text(eq ? 'LAUDO DE EQUIPAMENTO' : 'LAUDO DE ATENDIMENTO', M, y); y += 7;
  doc.setTextColor(...COR.TEXT); doc.setFontSize(17);
  const tituloEquip = rotuloEquipamento(L) || 'Equipamento';
  doc.text(doc.splitTextToSize(tituloEquip, larg - 52)[0], M, y);
  const res = resultado(L.tipo, eq ? L.parecer : L.statusFinal);
  if (res.label !== '—') {
    doc.setFontSize(8.5);
    const tw = doc.getTextWidth(res.label.toUpperCase()) + 8;
    doc.setFillColor(...CORES[res.cor]); doc.roundedRect(W - M - tw, y - 5.2, tw, 7, 3.5, 3.5, 'F');
    doc.setTextColor(255); doc.text(res.label.toUpperCase(), W - M - tw / 2, y - 0.5, { align: 'center' });
  }
  y += 8;

  // Quadros Cliente / Equipamento
  const boxW = (larg - 6) / 2;
  const cli = {
    principal: L.companyName || '—',
    linhas: (eq
      ? [L.setor && `Setor: ${L.setor}`, L.unidade && `Unidade: ${L.unidade}`, L.usuario && `Usuário: ${L.usuario}`, L.contato && `Contato: ${L.contato}`]
      : []
    ).concat([`Técnico responsável: ${L.technicianName || '—'}`]).filter(Boolean) as string[],
  };
  const equ = {
    principal: (eq ? `${L.marca} ${L.modelo}`.trim() : L.equipment) || '—',
    linhas: (eq
      ? [L.tipoEquip && `Tipo: ${L.tipoEquip}`, L.patrimonio && `Patrimônio / série: ${L.patrimonio}`, L.dataAquisicao && `Aquisição: ${dataBR(L.dataAquisicao)}`, L.garantia && `Em garantia: ${L.garantia}`]
      : [L.acessorios && `Acessórios: ${L.acessorios}`]
    ).filter(Boolean) as string[],
  };
  const nl = Math.max(cli.linhas.length, equ.linhas.length, 1);
  const boxH = 16 + nl * 4.6;
  doc.setFillColor(...COR.BOX);
  doc.roundedRect(M, y, boxW, boxH, 2.5, 2.5, 'F'); doc.roundedRect(M + boxW + 6, y, boxW, boxH, 2.5, 2.5, 'F');
  [cli, equ].forEach((b, k) => {
    const x = M + k * (boxW + 6) + 5;
    doc.setFontSize(8); doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold');
    doc.text(k ? 'EQUIPAMENTO' : 'CLIENTE', x, y + 7);
    doc.setFontSize(9.8); doc.setTextColor(...COR.TEXT);
    doc.text(doc.splitTextToSize(b.principal, boxW - 10)[0], x, y + 13);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6); doc.setTextColor(...COR.BODY);
    b.linhas.forEach((t, i) => doc.text(doc.splitTextToSize(t, boxW - 10)[0], x, y + 18.5 + i * 4.6));
  });
  y += boxH + 8;

  let n = 1;
  if (!eq) {
    // ===== Atendimento =====
    titulo(n++, 'Triagem');
    paragrafo([narrateEstadoGeral(L.estadoAtend), narrateLacre(L.lacre)].filter(Boolean).join(' '));
    campo('Acessórios recebidos', L.acessorios);
    titulo(n++, 'Diagnóstico');
    campo('Testes realizados', L.testes);
    campo('Causa raiz identificada', L.causaRaiz);
    campo('Peças substituídas ou necessárias', L.pecas);
    if (!L.testes && !L.causaRaiz && !L.pecas) paragrafo('Sem registros de diagnóstico.', { cor: COR.MUTED });
    titulo(n++, 'Conclusão');
    paragrafo(narrateStatusFinal(L.statusFinal), { cor: COR.TEXT });
    campo('Recomendações', L.recomendacoesTexto);
  } else {
    // ===== Equipamento =====
    const fins = [...L.finalidades, L.finalidadeOutro].filter((x) => x && x.trim());
    if (fins.length) { titulo(n++, 'Finalidade de uso'); paragrafo(fins.join(' · '), { cor: COR.TEXT }); }

    const hw = L.hardware.filter((h) => h.descricao || h.situacao || h.obs);
    titulo(n++, 'Hardware');
    if (hw.length) {
      tabela(
        [{ t: 'Componente', w: 0.26 }, { t: 'Descrição', w: 0.34 }, { t: 'Situação', w: 0.14, align: 'center' }, { t: 'Observação', w: 0.26 }],
        hw.map((h) => ({ c: [h.componente, h.descricao, h.situacao || '—', h.obs], cor: [null, null, corSituacao(h.situacao), null], negrito: [true] })),
      );
      const alertas = hw.filter((h) => h.situacao && h.situacao !== 'Bom').map((h) => narrateHardware(h.componente, h.situacao)).filter(Boolean);
      alertas.forEach((a) => paragrafo('• ' + a, { tam: 9 }));
    } else paragrafo('Hardware não avaliado.', { cor: COR.MUTED });

    const sw = SOFTWARE_LINHAS.map((r) => ({ ...r, v: L.software[r.key] })).filter((r) => r.v.descricao || r.v.situacao || r.v.obs);
    titulo(n++, 'Software');
    if (sw.length) {
      tabela(
        [{ t: 'Item', w: 0.26 }, { t: 'Descrição / versão', w: 0.34 }, { t: 'Situação', w: 0.14, align: 'center' }, { t: 'Observação', w: 0.26 }],
        sw.map((r) => ({ c: [r.label, r.v.descricao, r.v.situacao || '—', r.v.obs], cor: [null, null, corSituacao(r.v.situacao), null], negrito: [true] })),
      );
      [narrateSO(L.software.so.situacao), narrateOffice(L.software.office.situacao), narrateAntivirus(L.software.antivirus.situacao)]
        .filter(Boolean).forEach((a) => paragrafo('• ' + a, { tam: 9 }));
    } else paragrafo('Software não avaliado.', { cor: COR.MUTED });

    if (ESTADO_LINHAS.some((e) => L.estado[e.key])) {
      titulo(n++, 'Estado geral');
      garantir(18);
      const bw = (larg - 9) / 4;
      ESTADO_LINHAS.forEach((e, i) => {
        const x = M + i * (bw + 3);
        const v = L.estado[e.key] || '—';
        doc.setFillColor(...COR.BOX); doc.roundedRect(x, y - 4, bw, 14, 2, 2, 'F');
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(...COR.MUTED);
        doc.text(e.label.toUpperCase(), x + 3, y + 0.5);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...(corSituacao(v) ?? COR.TEXT));
        doc.text(doc.splitTextToSize(v, bw - 6)[0], x + 3, y + 6.5);
      });
      y += 15;
    }

    const probs = L.problemas.filter((p) => p.area || p.descricao || p.acao);
    if (probs.length) {
      titulo(n++, 'Problemas encontrados');
      tabela(
        [{ t: 'Área', w: 0.18 }, { t: 'Descrição', w: 0.37 }, { t: 'Criticidade', w: 0.15, align: 'center' }, { t: 'Ação recomendada', w: 0.3 }],
        probs.map((p) => ({ c: [p.area, p.descricao, p.criticidade || '—', p.acao], cor: [null, null, corSituacao(p.criticidade), null], negrito: [true] })),
      );
      probs.filter((p) => p.criticidade === 'Alta').forEach((p) => paragrafo(`• ${p.area || 'Problema'}: ${narrateCriticidade('Alta')}.`, { tam: 9 }));
    }

    titulo(n++, 'Parecer técnico');
    garantir(22);
    const pr = resultado('equipamento', L.parecer);
    const narr = narrateParecer(L.parecer) || 'Parecer não definido.';
    doc.setFontSize(9.6);
    const pl: string[] = doc.splitTextToSize(narr, larg - 12);
    const ph = pl.length * 4.2 + 12;
    doc.setFillColor(...COR.BOX); doc.roundedRect(M, y - 4, larg, ph, 2.5, 2.5, 'F');
    doc.setFillColor(...CORES[pr.cor]); doc.rect(M, y - 4, 1.6, ph, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...CORES[pr.cor]);
    doc.text(pr.label.toUpperCase(), M + 6, y + 1.5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.6); doc.setTextColor(...COR.TEXT);
    doc.text(pl, M + 6, y + 7);
    y += ph + 2;
    campo('Justificativa', L.parecerTexto);

    const recs = L.recomendacoes.filter((r) => r.texto.trim());
    if (recs.length) {
      titulo(n++, 'Recomendações');
      tabela(
        [{ t: '#', w: 0.06, align: 'center' }, { t: 'Recomendação', w: 0.56 }, { t: 'Responsável', w: 0.2 }, { t: 'Prazo', w: 0.18 }],
        recs.map((r, i) => ({ c: [String(i + 1), r.texto, r.responsavel, r.prazo], negrito: [true] })),
      );
    }
    if (L.observacoesFinais.trim()) { titulo(n++, 'Observações finais'); paragrafo(L.observacoesFinais); }
  }

  // ===== Evidências =====
  const internas = d.fotos.filter((f) => !f.external && f.dataUrl);
  const externas = d.fotos.filter((f) => f.external && f.url);
  if (internas.length || externas.length) {
    const cw = (larg - 6) / 2, ch = 62;
    garantir(internas.length ? ch + 26 : 22); // título não fica sozinho no fim da página
    titulo(n++, 'Evidências');
    for (let i = 0; i < internas.length; i += 2) {
      garantir(ch + 12);
      [internas[i], internas[i + 1]].forEach((f, j) => {
        if (!f) return;
        const x = M + j * (cw + 6);
        doc.setFillColor(...COR.BOX); doc.roundedRect(x, y - 3, cw, ch + 9, 2, 2, 'F');
        try {
          const p = doc.getImageProperties(f.dataUrl!);
          const esc = Math.min((cw - 6) / p.width, (ch - 4) / p.height);
          const iw = p.width * esc, ih = p.height * esc;
          doc.addImage(f.dataUrl!, p.fileType || 'JPEG', x + (cw - iw) / 2, y + (ch - 4 - ih) / 2 - 1, iw, ih, undefined, 'FAST');
        } catch {
          doc.setFontSize(8); doc.setTextColor(...COR.MUTED); doc.text('Imagem indisponível', x + cw / 2, y + ch / 2, { align: 'center' });
        }
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...COR.BODY);
        doc.text(doc.splitTextToSize(`Foto ${i + j + 1}${f.caption ? ' · ' + f.caption : ''}`, cw - 6)[0], x + 3, y + ch + 3);
      });
      y += ch + 12;
    }
    if (externas.length) {
      garantir(10);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...COR.MUTED);
      doc.text('EVIDÊNCIAS EM LINK', M, y); y += 4.6;
      externas.forEach((f, i) => {
        garantir(6);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6); doc.setTextColor(...COR.BODY);
        const rot = `${i + 1}. ${f.caption || 'Evidência'} (${f.provider || 'link'}): `;
        doc.text(rot, M, y);
        doc.setTextColor(37, 99, 235);
        const url = doc.splitTextToSize(f.url!, larg - doc.getTextWidth(rot) - 2)[0];
        doc.textWithLink(url, M + doc.getTextWidth(rot), y, { url: f.url! });
        y += 4.8;
      });
      y += 2;
    }
  }

  // ===== Assinaturas =====
  titulo(n++, 'Assinaturas');
  const assin = [
    { img: L.assinaturaTecnico, nome: L.technicianName, papel: 'Técnico responsável' },
    ...(eq || L.assinaturaGestor ? [{ img: L.assinaturaGestor, nome: L.gestorNome, papel: L.gestorCargo || 'Gestor / supervisor' }] : []),
    { img: L.assinaturaUsuario, nome: L.usuarioNome || (eq ? L.usuario : ''), papel: eq ? (L.usuarioMatricula ? `Usuário · ${L.usuarioMatricula}` : 'Usuário do equipamento') : 'Cliente' },
  ];
  garantir(36);
  const aw = (larg - (assin.length - 1) * 5) / assin.length;
  assin.forEach((a, i) => {
    const x = M + i * (aw + 5);
    if (a.img && a.img.startsWith('data:image')) {
      try { doc.addImage(a.img, 'PNG', x + 4, y - 2, aw - 8, 18, undefined, 'FAST'); } catch { /* assinatura ilegível */ }
    }
    doc.setDrawColor(...COR.SOFT); doc.setLineWidth(0.4); doc.line(x, y + 18, x + aw, y + 18);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.8); doc.setTextColor(...COR.TEXT);
    doc.text(doc.splitTextToSize(a.nome || '______________________', aw)[0], x + aw / 2, y + 22.5, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(...COR.MUTED);
    doc.text(doc.splitTextToSize(a.papel, aw)[0], x + aw / 2, y + 26.5, { align: 'center' });
    if (!a.img) { doc.setFontSize(7.4); doc.text('pendente', x + aw / 2, y + 12, { align: 'center' }); }
  });
  y += 34;

  // ===== Autenticidade =====
  const url = d.urlValidacao || `${typeof window !== 'undefined' ? window.location.origin : 'https://delta7tecnologia.com.br'}/validar-laudo/${d.hash}`;
  garantir(40);
  doc.setFillColor(...COR.NAVY); doc.roundedRect(M, y, larg, 36, 2.5, 2.5, 'F');
  if (!d.rascunho) {
    const qr = await QRCode.toDataURL(url, { margin: 1, width: 300, color: { dark: '#0b1220', light: '#ffffff' } });
    doc.setFillColor(255, 255, 255); doc.roundedRect(W - M - 33, y + 3, 30, 30, 1.5, 1.5, 'F');
    doc.addImage(qr, 'PNG', W - M - 32, y + 4, 28, 28);
  }
  doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
  doc.text(d.rascunho ? 'RASCUNHO · SEM VALIDADE' : 'AUTENTICIDADE', M + 6, y + 8);
  doc.setTextColor(255); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.4);
  const tw = larg - (d.rascunho ? 12 : 46);
  if (d.rascunho) {
    doc.text(doc.splitTextToSize('Este documento ainda não foi emitido. O código de validação e o QR aparecem depois da emissão.', tw), M + 6, y + 14);
  } else {
    doc.text(doc.splitTextToSize('Confira este laudo apontando a câmera para o QR ou acessando:', tw), M + 6, y + 14);
    doc.setTextColor(...COR.SOFT); doc.textWithLink(doc.splitTextToSize(url, tw)[0], M + 6, y + 18.5, { url });
    doc.setFont('courier', 'normal'); doc.setFontSize(7.2); doc.setTextColor(...COR.SOFT);
    doc.text(doc.splitTextToSize(`SHA-256 ${d.hash}`, tw), M + 6, y + 24);
    const rv = (d.revisoes || []).at(-1);
    if (rv) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6);
      doc.text(`Revisado em ${dataHora(rv.em)}${rv.por ? ' por ' + rv.por : ''}`, M + 6, y + 32);
    }
  }
  y += 40;

  rodape(doc);
  numerarPaginas(doc);
  return doc;
}

export const nomeArquivoLaudo = (numero: string, empresa: string) =>
  `Laudo-${numero}-${nomeArquivoSeguro(empresa || 'cliente')}.pdf`;
