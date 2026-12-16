// Carrega o conteúdo editável do site (tabela site_conteudo) e entrega para as páginas.
// Sem linha no banco = o site usa o texto padrão definido em campos.ts.
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { CAMPOS, SECOES, chaveDe } from './campos';
import type { Campo } from './tipos';
import { CHAVE_DATAS, CHAVE_TEMA, normalizarConfig, normalizarDatas, type ConfigDatas, type ConfigTema } from '@/lib/temaPersonalizado';
import { aplicarContato } from '@/components/site/constants';

const db = supabase as any;
const CACHE = 'd7-site-conteudo-v1';
export const QK_CONTEUDO = ['site_conteudo'];

type Mapa = Record<string, unknown>;

const lerCache = (): Mapa | null => {
  try {
    const s = localStorage.getItem(CACHE);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
};

export async function buscarConteudo(): Promise<Mapa> {
  const { data, error } = await db.from('site_conteudo').select('chave,valor');
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((r: any) => [r.chave, r.valor]));
}

/** Confere se o valor salvo tem o formato do campo; se não tiver, o padrão é usado. */
export function valorValido(c: Campo, v: unknown): boolean {
  if (v === undefined || v === null) return false;
  switch (c.tipo) {
    case 'texto': case 'paragrafo': case 'link': case 'imagem': case 'documento':
      return typeof v === 'string';
    case 'sim':
      return typeof v === 'boolean';
    case 'lista':
      return Array.isArray(v) && v.every((x) => typeof x === 'string');
    case 'fotos':
      return Array.isArray(v) && v.every((x) => x && typeof x === 'object' && typeof (x as any).url === 'string');
    case 'itens':
      return Array.isArray(v) && v.every((x) => x && typeof x === 'object' && !Array.isArray(x));
  }
}

export const valorDe = (valores: Mapa, chave: string) => {
  const c = CAMPOS[chave];
  if (!c) return undefined;
  const v = valores[chave];
  return valorValido(c, v) ? v : c.padrao;
};

const Ctx = createContext<{ valores: Mapa; pronto: boolean }>({ valores: {}, pronto: true });

export function ConteudoProvider({ children }: { children: React.ReactNode }) {
  const [cache] = useState(lerCache);
  const [esgotou, setEsgotou] = useState(false);
  const q = useQuery({ queryKey: QK_CONTEUDO, queryFn: buscarConteudo, staleTime: 60_000, retry: 1 });

  useEffect(() => {
    const t = setTimeout(() => setEsgotou(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!q.data) return;
    try { localStorage.setItem(CACHE, JSON.stringify(q.data)); } catch { /* sem armazenamento */ }
  }, [q.data]);

  const valores = useMemo(() => q.data ?? cache ?? {}, [q.data, cache]);
  const pronto = !!q.data || !!cache || q.isError || esgotou;

  // Número do WhatsApp, contato e links valem para o site todo.
  aplicarContato({
    contato: blocoDe(valores, 'geral.contato'),
    redes: blocoDe(valores, 'geral.redes'),
  });

  const ctx = useMemo(() => ({ valores, pronto }), [valores, pronto]);
  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}

export function blocoDe(valores: Mapa, secao: string): Record<string, any> {
  const s = SECOES[secao];
  if (!s) throw new Error(`Seção de conteúdo desconhecida: ${secao}`);
  return Object.fromEntries(Object.keys(s.campos).map((k) => [k, valorDe(valores, chaveDe(secao, k))]));
}

/** Tema personalizado salvo pelo admin (null = visual padrão). */
export function useTemaConfig(): ConfigTema | null {
  const { valores } = useContext(Ctx);
  return useMemo(() => normalizarConfig(valores[CHAVE_TEMA]), [valores]);
}

/** Datas comemorativas configuradas pelo admin (null = nunca configurado: valem os padrões). */
export function useTemaDatas(): ConfigDatas | null {
  const { valores } = useContext(Ctx);
  return useMemo(() => normalizarDatas(valores[CHAVE_DATAS]), [valores]);
}

export const useConteudoPronto = () => useContext(Ctx).pronto;

/** Valores de uma seção (ex.: useBloco('inicio.hero').titulo). */
export function useBloco(secao: string): Record<string, any> {
  const { valores } = useContext(Ctx);
  return useMemo(() => blocoDe(valores, secao), [valores, secao]);
}
