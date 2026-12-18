import React from 'react';
import SeoBloco from '@/conteudo/SeoBloco';
import HeroSection, { DoresSection } from '@/components/HeroSection';
import OfertasHome from '@/components/site/OfertasHome';
import { CarrosChefe, PlanosSuporte } from '@/components/site/sections';
import { FraseAcende, NumerosGrandes, PassosRolagem } from '@/components/home/BlocosHome';
import About from '@/components/About';
import ClientsSection from '@/components/ClientsSection';
import Testimonials from '@/components/Testimonials';
import FAQSection from '@/components/FAQSection';
import Contact from '@/components/Contact';
import { DiagnosticoCta, PublicPage } from '@/components/site/ui';

/** Página inicial focada no suporte de TI mensal; os outros serviços ficam em cartões curtos no fim. */
const Index = () => (
  <PublicPage>
    <SeoBloco secao="inicio.seo" />
    <HeroSection />
    <NumerosGrandes />
    <DoresSection />
    <FraseAcende />
    <PassosRolagem />
    <Testimonials />
    <PlanosSuporte titulo="Escolha o plano pelo número de *equipamentos*" />
    <CarrosChefe />
    <About />
    <ClientsSection />
    <OfertasHome />
    <DiagnosticoCta />
    <FAQSection />
    <Contact />
  </PublicPage>
);

export default Index;
