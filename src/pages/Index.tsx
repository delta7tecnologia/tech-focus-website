import React from 'react';
import SEOHead from '@/components/SEOHead';
import HeroSection from '@/components/HeroSection';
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
    <SEOHead
      title="Delta7 Tecnologia em Paragominas-PA | Suporte de TI, Backup e Servidores"
      description="Backup em nuvem, servidores VPS, servidores Dell para locação ou compra, suporte de TI mensal, segurança e sistemas. A única Dell Expert Elite de Paragominas. Diagnóstico de TI gratuito."
    />
    <HeroSection />
    <ServicesSection />
    <Differentials />
    <About />
    <ClientsSection />
    <Testimonials />
    <DiagnosticoCta />
    <FAQSection />
    <Contact />
  </PublicPage>
);

export default Index;
