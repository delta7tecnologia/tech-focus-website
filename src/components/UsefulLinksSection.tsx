import React from 'react';
import { ExternalLink, Link as LinkIcon, Headset, FileText, Monitor, Cloud } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Reveal, Section } from '@/components/site/ui';
import { LINKS } from '@/components/site/constants';

const iconMap: Record<string, React.ReactNode> = {
  link: <LinkIcon />,
  headset: <Headset />,
  file: <FileText />,
  monitor: <Monitor />,
  cloud: <Cloud />,
};

type UsefulLink = { id: string; title: string; url: string; description?: string | null; icon?: string | null; category?: string | null };

/** Usados só se o painel ainda não tiver links cadastrados. */
const defaultLinks: UsefulLink[] = [
  { id: '1', title: 'Portal de Chamados', url: LINKS.portalChamados, description: 'Abra e acompanhe seus chamados de suporte', icon: 'headset', category: 'Suporte' },
  { id: '2', title: 'Backup em Nuvem', url: LINKS.backup, description: 'Acompanhe os backups da sua empresa', icon: 'cloud', category: 'Sistemas Delta7' },
  { id: '3', title: 'Ponto Eletrônico', url: LINKS.ponto, description: 'Acesso ao sistema de ponto', icon: 'file', category: 'Sistemas Delta7' },
];

/** Links cadastrados no painel (Admin > Links), agrupados por categoria. */
const UsefulLinksSection = () => {
  const { data: links } = useQuery({
    queryKey: ['useful-links'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('useful_links')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });
      if (error) throw error;
      return data as UsefulLink[];
    },
  });

  const lista = links && links.length > 0 ? links : defaultLinks;
  const grupos = lista.reduce<Record<string, UsefulLink[]>>((acc, l) => {
    const c = l.category || 'Geral';
    (acc[c] ||= []).push(l);
    return acc;
  }, {});

  return (
    <Section id="links" alt>
      <div className="grid gap-10">
        {Object.entries(grupos).map(([cat, itens]) => (
          <div key={cat}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.08em] text-d7-orange-t">{cat}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {itens.map((l, i) => (
                <Reveal key={l.id} delay={(i % 3) * 0.04} className="h-full">
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full items-start gap-4 rounded-2xl border border-d7-line bg-d7-card p-5 transition-colors hover:border-d7-orange/45"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-d7-ember text-d7-orange-t transition-colors group-hover:bg-d7-orange group-hover:text-white [&_svg]:h-[22px] [&_svg]:w-[22px]">
                      {iconMap[l.icon || 'link'] || iconMap.link}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-semibold">
                        {l.title}
                        <ExternalLink className="h-4 w-4 text-d7-muted group-hover:text-d7-orange-t" />
                      </span>
                      {l.description && <span className="mt-1 block text-sm text-d7-soft">{l.description}</span>}
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
};

export default UsefulLinksSection;
