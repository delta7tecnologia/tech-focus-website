/**
 * Base dos PDFs no padrão novo da Delta7 (o mesmo das propostas):
 * cabeçalho escuro com o "A" laranja e a logo, rodapé com os contatos.
 */
import { jsPDF } from 'jspdf';
import logoUrl from '@/assets/site/logo-delta7-dell.png';

export const COR = {
  NAVY: [11, 18, 32] as [number, number, number],
  ORANGE: [249, 115, 22] as [number, number, number],
  TEXT: [15, 23, 42] as [number, number, number],
  MUTED: [100, 116, 139] as [number, number, number],
  SOFT: [203, 213, 225] as [number, number, number],
  GREEN: [5, 150, 105] as [number, number, number],
  RED: [220, 38, 38] as [number, number, number],
  AMBER: [217, 119, 6] as [number, number, number],
  BOX: [246, 247, 250] as [number, number, number],
  LINE: [226, 232, 240] as [number, number, number],
  BODY: [51, 65, 85] as [number, number, number],
};

export const CONTATO = {
  telefone: '(91) 98237-0332',
  email: 'contato@delta7tecnologia.com.br',
};

export const PAG = { W: 210, H: 297, M: 16, LIMITE: 297 - 32 };

const cache: Record<string, string> = {};
export async function paraDataUrl(url: string): Promise<string> {
  if (cache[url]) return cache[url];
  const blob = await (await fetch(url)).blob();
  cache[url] = await new Promise<string>((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = erro;
    r.readAsDataURL(blob);
  });
  return cache[url];
}
export const logoDelta7 = () => paraDataUrl(logoUrl);

export function rodape(doc: jsPDF) {
  const { W, H, M } = PAG;
  doc.setFillColor(...COR.NAVY); doc.rect(0, H - 24, W, 24, 'F');
  doc.setFillColor(...COR.ORANGE); doc.rect(0, H - 24, W, 1.2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
  doc.text(`WhatsApp ${CONTATO.telefone}`, M, H - 14);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3); doc.setTextColor(...COR.SOFT);
  doc.text(`${CONTATO.email} · www.delta7tecnologia.com.br · @delta7tecnologia`, M, H - 9);
  doc.text('Rua Benedito Rocha, 406, Promissão 1, Paragominas-PA, 68628-180', M, H - 5);
  doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text('Dell Expert Network', W - M, H - 14, { align: 'right' });
  doc.setTextColor(...COR.SOFT); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3);
  doc.text('+10 anos · SLA 3h · 24/7', W - M, H - 9, { align: 'right' });
}

/** Cabeçalho grande da primeira página. Devolve o y onde o conteúdo começa. */
export function cabecalho(doc: jsPDF, logo: string | null, rotulo: string, numero: string, linhas: string[]) {
  const { W, M } = PAG;
  doc.setFillColor(...COR.NAVY); doc.rect(0, 0, W, 42, 'F');
  doc.setFillColor(...COR.ORANGE); doc.triangle(W - 34, 42, W - 17, 14, W, 42, 'F');
  doc.setFillColor(...COR.NAVY); doc.triangle(W - 26, 42, W - 17, 27, W - 8, 42, 'F');
  if (logo) doc.addImage(logo, 'PNG', M, 9, 63, 24);
  doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text(rotulo, W - 44, 15, { align: 'right' });
  doc.setTextColor(255); doc.setFontSize(12); doc.text(numero, W - 44, 21.5, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...COR.SOFT);
  linhas.slice(0, 2).forEach((l, i) => doc.text(l, W - 44, 27 + i * 4.5, { align: 'right' }));
  return 56;
}

/** Fecha a página atual com o rodapé e abre outra com a faixa fina. Devolve o y inicial. */
export function novaPagina(doc: jsPDF, faixa: string) {
  const { W, M } = PAG;
  rodape(doc);
  doc.addPage();
  doc.setFillColor(...COR.NAVY); doc.rect(0, 0, W, 12, 'F');
  doc.setTextColor(...COR.SOFT); doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
  doc.text(faixa, M, 7.8);
  return 24;
}

/** Numera as páginas ("Página 1 de 3") no canto da faixa do rodapé. */
export function numerarPaginas(doc: jsPDF) {
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...COR.SOFT);
    doc.text(`Página ${p} de ${total}`, PAG.W - PAG.M, PAG.H - 5, { align: 'right' });
  }
}

/** Título de seção: rótulo laranja pequeno + linha. */
export function secao(doc: jsPDF, y: number, titulo: string) {
  const { W, M } = PAG;
  doc.setTextColor(...COR.ORANGE); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  doc.text(titulo.toUpperCase(), M, y);
  doc.setDrawColor(...COR.LINE); doc.setLineWidth(0.3);
  doc.line(M + doc.getTextWidth(titulo.toUpperCase()) + 3, y - 1.2, W - M, y - 1.2);
  return y + 6;
}

export const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
export const nomeArquivoSeguro = (s: string) =>
  semAcento(s).replace(/[^\w\s.-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\s/g, '-');
