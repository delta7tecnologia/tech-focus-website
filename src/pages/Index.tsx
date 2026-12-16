import React from 'react';
import SeoBloco from '@/conteudo/SeoBloco';
import HeroSection, { DoresSection } from '@/components/HeroSection';
import OfertasHome from '@/components/site/OfertasHome';
import { FaixaTecnologias, SimuladoresDestaque } from '@/components/site/destaques';
import ServicesSection from '@/components/ServicesSection';
import Differentials from '@/components/Differentials';
import About from '@/components/About';
import ClientsSection from '@/components/ClientsSection';
import Testimonials from '@/components/Testimonials';
import FAQSection from '@/components/FAQSection';
import Contact from '@/components/Contact';
import { DiagnosticoCta, PublicPage } from '@/components/site/ui';

const Index = () => (
  <PublicPage>
    <SeoBloco secao="inicio.seo" />
    <HeroSection />
    <FaixaTecnologias />
    <DoresSection />
    <OfertasHome />
    <ServicesSection />
    <Testimonials />
    <Differentials />
    <SimuladoresDestaque />
    <About />
    <ClientsSection />
    <DiagnosticoCta />
    <FAQSection />
    <Contact />
  </PublicPage>
);

export default Index;
