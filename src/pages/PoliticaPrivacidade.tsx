import React from 'react';
import SEOHead from '@/components/SEOHead';
import { Container, PageHero, PublicPage } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { Documento, simples } from '@/conteudo/Rico';

const PoliticaPrivacidade = () => {
  const c = useBloco('legal.privacidade');
  return (
    <PublicPage>
      <SEOHead title={`${simples(c.titulo)} | Delta7 Tecnologia`} description={c.seo_descricao} />
      <PageHero
        compact
        crumbs={[{ label: simples(c.titulo) }]}
        title={simples(c.titulo)}
        lead={<>Última atualização: {new Date().toLocaleDateString('pt-BR')}</>}
      />
      <section className="border-t border-d7-line bg-d7-bg2 py-12 sm:py-16">
        <Container>
          <Documento texto={c.texto} className="d7-legal mx-auto max-w-3xl" />
        </Container>
      </section>
    </PublicPage>
  );
};

export default PoliticaPrivacidade;
