import React from 'react';
import { MessageCircle } from 'lucide-react';
import SeoBloco from '@/conteudo/SeoBloco';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico } from '@/conteudo/Rico';
import UsefulLinksSection from '@/components/UsefulLinksSection';
import { Btn, PageHero, PublicPage } from '@/components/site/ui';
import { wa } from '@/components/site/constants';

const LinksUteis = () => {
  const h = useBloco('links.hero');
  return (
  <PublicPage>
    <SeoBloco secao="links.seo" />
    <PageHero
      compact
      crumbs={[{ label: 'Links Úteis' }]}
      eyebrow={h.eyebrow}
      title={rico(h.titulo)}
      lead={rico(h.texto)}
      actions={<Btn variant="line" href={wa(h.msg)}><MessageCircle /> {h.botao}</Btn>}
    />
    <UsefulLinksSection />
  </PublicPage>
  );
};

export default LinksUteis;
