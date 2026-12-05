import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import logo from '@/assets/site/logo-delta7-dell.png';
import PropostasModulo from '@/components/propostas/PropostasModulo';

/** Atalho direto para as propostas de VMs (Área Técnica e Admin usam o mesmo módulo). */
const PropostaVm: React.FC = () => (
  <div className="min-h-screen bg-background font-inter text-foreground">
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-4 sm:px-6">
        <img src={logo} alt="Delta7" className="h-9 w-auto" />
        <Link to="/area-tecnica" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Área Técnica
        </Link>
      </div>
    </header>
    <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6">
      <PropostasModulo tipo="vm" />
    </main>
  </div>
);

export default PropostaVm;
