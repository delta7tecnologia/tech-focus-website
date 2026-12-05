import React from 'react';
import SEOHead from '@/components/SEOHead';
import { useBloco } from './ConteudoProvider';
import { simples } from './Rico';

/** SEOHead com título e descrição editáveis no painel. */
const SeoBloco = ({ secao, ...rest }: { secao: string } & Omit<React.ComponentProps<typeof SEOHead>, 'title' | 'description'>) => {
  const s = useBloco(secao);
  return <SEOHead title={simples(s.titulo)} description={simples(s.descricao)} {...rest} />;
};
export default SeoBloco;
