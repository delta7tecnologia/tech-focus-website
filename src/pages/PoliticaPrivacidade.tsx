import React from 'react';
import SEOHead from '@/components/SEOHead';
import { Container, PageHero, PublicPage } from '@/components/site/ui';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { Documento, simples } from '@/conteudo/Rico';

// Sempre exibido, mesmo que o texto acima tenha sido editado no painel.
const COOKIES = `## Cookies e ferramentas de medição
Com o seu consentimento, usamos o **Pixel da Meta** (Facebook e Instagram) e, quando configurado, o **Google Analytics** para entender como o site é usado e medir o resultado dos nossos anúncios. Essas ferramentas podem coletar dados de navegação, como páginas visitadas, tipo de dispositivo e endereço IP, por meio de cookies.
- Sem o seu aceite, essas ferramentas **não são carregadas**.
- Os dados que você digita nos formulários (nome, empresa) não são enviados a essas ferramentas: eles vão apenas na mensagem do WhatsApp para a Delta7.
- Você pode mudar a escolha a qualquer momento no link **Cookies** no rodapé do site, ou apagar os cookies no seu navegador.
- Esses dados são tratados também pelas respectivas empresas, conforme as políticas delas.`;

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
          <Documento texto={COOKIES} className="d7-legal mx-auto mt-8 max-w-3xl" />
        </Container>
      </section>
    </PublicPage>
  );
};

export default PoliticaPrivacidade;
