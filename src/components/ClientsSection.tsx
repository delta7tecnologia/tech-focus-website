import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Reveal, Section, SectionHead } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';

interface Client {
  id: string;
  name: string;
  logo_url: string | null;
  website_url: string | null;
}

const iniciais = (nome: string) => {
  const p = nome.split(/[\s.]+/).filter(Boolean);
  return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? p[0]?.[1] ?? '')).toUpperCase();
};

/** Clientes cadastrados no painel (Admin > Clientes). */
const ClientsSection = ({ alt = false }: { alt?: boolean }) => {
  const t = useBloco('inicio.clientes');
  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_public_clients');
      if (error) throw error;
      return data as Client[];
    },
  });

  if (!clients || clients.length === 0) return null;

  return (
    <Section id="clientes" alt={alt}>
      <SectionHead
        eyebrow={t.eyebrow}
        title={rico(t.titulo)}
        sub={rico(t.sub)}
      />
      <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {clients.map((c, i) => {
          const inner = (
            <>
              {c.logo_url ? (
                <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-white p-1.5">
                  <img src={c.logo_url} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                </span>
              ) : (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] border border-d7-line2 bg-d7-card2 text-[15px] font-extrabold text-d7-orange-t">
                  {iniciais(c.name)}
                </span>
              )}
              <b className="text-[15px] font-semibold leading-snug">{c.name}</b>
            </>
          );
          return (
            <li key={c.id} className="h-full list-none">
              <Reveal delay={(i % 8) * 0.03} className="h-full">
                {c.website_url ? (
                  <a
                    href={c.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-full items-center gap-3 rounded-xl border border-d7-line bg-d7-card p-3.5 transition-colors hover:border-d7-orange/45"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="flex h-full items-center gap-3 rounded-xl border border-d7-line bg-d7-card p-3.5">{inner}</div>
                )}
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

export default ClientsSection;
