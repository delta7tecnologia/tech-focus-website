// Formatação simples dos textos editáveis:
//   *laranja*   **negrito**   [texto](https://link)   quebra de linha
// E o "documento" (páginas legais): "## Título", "- item" e parágrafos.
import React from 'react';
import { Link } from 'react-router-dom';
import { IMAGENS_PADRAO } from './imagensPadrao';

/** Só aceita endereços seguros (sem javascript: e afins). */
export function linkSeguro(url?: string | null): string | null {
  const u = String(url ?? '').trim();
  if (!u) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return u;
  if (/^[/#](?!\/)/.test(u)) return u; // /pagina ou #ancora (não //host)
  return null;
}

export function imagemSegura(url?: string | null): string | null {
  const u = String(url ?? '').trim();
  if (u.startsWith('padrao:')) return IMAGENS_PADRAO[u.slice(7)] ?? null;
  if (/^https:\/\//i.test(u) || /^\/(?!\/)/.test(u) || /^data:image\/(png|jpe?g|webp|gif|svg\+xml);/i.test(u)) return u;
  return null;
}

export const ehInterno = (url: string) => url.startsWith('/') && !url.startsWith('//');

const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/g;

function linha(txt: string, chave: string): React.ReactNode[] {
  return txt.split(TOKEN).filter(Boolean).map((p, i) => {
    const k = `${chave}-${i}`;
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <b key={k} className="font-bold text-white">{p.slice(2, -2)}</b>;
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={k}>{p.slice(1, -1)}</em>;
    const m = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) {
      const href = linkSeguro(m[2]);
      if (!href) return m[1];
      if (ehInterno(href)) return <Link key={k} to={href} className="font-semibold text-d7-orange-t hover:underline">{m[1]}</Link>;
      const ext = /^https?:/i.test(href);
      return (
        <a key={k} href={href} className="font-semibold text-d7-orange-t hover:underline" {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {m[1]}
        </a>
      );
    }
    return p;
  });
}

/** Texto com *laranja*, **negrito**, [links](url) e quebras de linha. */
export function rico(txt?: string | null): React.ReactNode {
  const linhas = String(txt ?? '').split('\n');
  return linhas.map((l, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br />}
      {linha(l, String(i))}
    </React.Fragment>
  ));
}

export const Rico = ({ t }: { t?: string | null }) => <>{rico(t)}</>;

/** Texto sem formatação (para atributos, títulos de aba etc.). */
export const simples = (txt?: string | null) =>
  String(txt ?? '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

/** Texto com {chaves} trocadas: troca('Olá {n}', { n: 3 }). */
export const troca = (txt: string, vars: Record<string, string | number>) =>
  String(txt ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** Documento: "## " vira título, "- " vira item de lista, linhas em branco separam parágrafos. */
export function Documento({ texto, className }: { texto: string; className?: string }) {
  const blocos: React.ReactNode[] = [];
  let par: string[] = [];
  let lista: string[] = [];
  const fechar = () => {
    if (par.length) blocos.push(<p key={blocos.length}>{rico(par.join('\n'))}</p>);
    if (lista.length) blocos.push(<ul key={blocos.length}>{lista.map((x, i) => <li key={i}>{rico(x)}</li>)}</ul>);
    par = []; lista = [];
  };
  for (const raw of String(texto ?? '').split('\n')) {
    const l = raw.trimEnd();
    if (/^#{1,3}\s+/.test(l)) { fechar(); blocos.push(<h2 key={blocos.length}>{rico(l.replace(/^#{1,3}\s+/, ''))}</h2>); }
    else if (/^[-•]\s+/.test(l)) { if (par.length) { const p = par; par = []; blocos.push(<p key={blocos.length}>{rico(p.join('\n'))}</p>); } lista.push(l.replace(/^[-•]\s+/, '')); }
    else if (!l.trim()) fechar();
    else { if (lista.length) fechar(); par.push(l); }
  }
  fechar();
  return <article className={className}>{blocos}</article>;
}

/** Props para <Btn>: página do site vira {to}, o resto vira {href}. */
export const destino = (url?: string | null): { to?: string; href?: string } => {
  const u = linkSeguro(url) ?? '#';
  return ehInterno(u) && !u.includes('#') ? { to: u } : { href: u };
};
