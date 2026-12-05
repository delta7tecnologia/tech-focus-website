import React from 'react';
import { MessageCircle } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import UsefulLinksSection from '@/components/UsefulLinksSection';
import { Btn, PageHero, PublicPage } from '@/components/site/ui';
import { wa } from '@/components/site/constants';

const LinksUteis = () => (
  <PublicPage>
    <SEOHead
      title="Links Úteis e Ferramentas de Suporte | Delta7 Tecnologia"
      description="Acesse rapidamente os sistemas e as ferramentas de suporte da Delta7 Tecnologia: portal de chamados, acesso remoto e mais."
    />
    <PageHero
      compact
      crumbs={[{ label: 'Links Úteis' }]}
      eyebrow="Acesso rápido"
      title={<>Links <em>úteis</em></>}
      lead="Sistemas da Delta7 e as ferramentas que nossa equipe pode pedir durante um atendimento."
      actions={<Btn variant="line" href={wa('Olá! Preciso de ajuda para acessar uma ferramenta de suporte.')}><MessageCircle /> Precisa de ajuda?</Btn>}
    />
    <UsefulLinksSection />
  </PublicPage>
);

export default LinksUteis;
