import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import StructuredData from "@/components/StructuredData";

import Index from "./pages/Index";
import Solucoes from "./pages/Solucoes";
import Portfolio from "./pages/Portfolio";
import Depoimentos from "./pages/Depoimentos";
import PoliticaPrivacidade from "./pages/PoliticaPrivacidade";
import TermosUso from "./pages/TermosUso";
import VideoInstitucional from "./pages/VideoInstitucional";
import LinksUteis from "./pages/LinksUteis";
import PontoEletronico from "./pages/PontoEletronico";
import BackupNuvem from "./pages/BackupNuvem";
import LocacaoServidores from "./pages/LocacaoServidores";
import AreaTecnica from "./pages/AreaTecnica";
import FAQ from "./pages/FAQ";
import NotFound from "./pages/NotFound";
import ResetPassword from "./pages/ResetPassword";
import SignReport from "./pages/SignReport";
import ValidateReport from "./pages/ValidateReport";
import SignProposal from "./pages/SignProposal";
import PropostaVm from "./pages/PropostaVm";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminSetup from "./pages/admin/AdminSetup";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminTestimonials from "./pages/admin/AdminTestimonials";
import AdminConteudo from "./pages/admin/AdminConteudo";
import AdminClients from "./pages/admin/AdminClients";
import AdminLinks from "./pages/admin/AdminLinks";
import AdminTechnicians from "./pages/admin/AdminTechnicians";
import AdminPermissoes from "./pages/admin/AdminPermissoes";
import AdminFaq from "./pages/admin/AdminFaq";
import PatrimoniosModulo from "./components/patrimonios/PatrimoniosModulo";
import Orcamento from "./pages/Orcamento";
import AdminFiles from "./pages/admin/AdminFiles";
import AdminReports from "./pages/admin/AdminReports";
import PropostasModulo from "./components/propostas/PropostasModulo";
import AdminServerCatalog from "./pages/admin/AdminServerCatalog";
import AdminSeo from "./pages/admin/AdminSeo";
import ValidateProposal from "./pages/ValidateProposal";
import SignItSupportProposal from "./pages/SignItSupportProposal";
import ValidateItSupportProposal from "./pages/ValidateItSupportProposal";
import RestrictedTheme from "./components/restrito/RestrictedTheme";
import TemaPersonalizado from "./components/site/TemaPersonalizado";
import AvisoCookies from "./components/site/AvisoCookies";
import Rastreamento from "./components/site/Rastreamento";
import Oferta from "./pages/oferta/Oferta";
import AdminTemas from "./pages/admin/AdminTemas";
import { ConteudoProvider } from "./conteudo/ConteudoProvider";
import RouteScroll from "./components/RouteScroll";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <ConteudoProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteScroll />
          <RestrictedTheme />
          <TemaPersonalizado />
          <Rastreamento />
          <AvisoCookies />
          <StructuredData />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/solucoes" element={<Solucoes />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/depoimentos" element={<Depoimentos />} />
            <Route path="/ferramentas" element={<Navigate to="/links-uteis" replace />} />
            <Route path="/politica-privacidade" element={<PoliticaPrivacidade />} />
            <Route path="/termos-uso" element={<TermosUso />} />
            <Route path="/video-institucional" element={<VideoInstitucional />} />
            <Route path="/links-uteis" element={<LinksUteis />} />
            <Route path="/ponto-eletronico" element={<PontoEletronico />} />
            <Route path="/backup-nuvem" element={<BackupNuvem />} />
            <Route path="/locacao-servidores" element={<LocacaoServidores />} />
            <Route path="/area-tecnica" element={<AreaTecnica />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/assinar/:token" element={<SignReport />} />
            <Route path="/assinar-proposta/:token" element={<SignProposal />} />
            <Route path="/assinar-suporte/:token" element={<SignItSupportProposal />} />
            <Route path="/validar-suporte/:hash" element={<ValidateItSupportProposal />} />
            <Route path="/validar-laudo/:hash" element={<ValidateReport />} />
            <Route path="/validar-proposta/:hash" element={<ValidateProposal />} />
            <Route path="/propostas/vm" element={<PropostaVm />} />
            <Route path="/oferta" element={<Navigate to="/oferta/diagnostico-gratis" replace />} />
            <Route path="/oferta/:slug" element={<Oferta />} />
            <Route path="/orcamento" element={<Navigate to="/orcamento/backup" replace />} />
            <Route path="/orcamento/:tipo" element={<Orcamento />} />
            <Route path="/propostas/locacao/catalogo" element={<Navigate to="/admin/catalogo-servidores" replace />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/setup" element={<AdminSetup />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="avaliacoes" element={<AdminTestimonials />} />
              <Route path="servicos" element={<Navigate to="/admin/conteudo?p=servicos" replace />} />
              <Route path="conteudo" element={<AdminConteudo />} />
              <Route path="clientes" element={<AdminClients />} />
              <Route path="links" element={<AdminLinks />} />
              <Route path="tecnicos" element={<AdminTechnicians />} />
              <Route path="permissoes" element={<AdminPermissoes />} />
              <Route path="temas" element={<AdminTemas />} />
              <Route path="faq" element={<AdminFaq />} />
              <Route path="patrimonios" element={<PatrimoniosModulo />} />
              <Route path="arquivos" element={<AdminFiles />} />
              <Route path="laudos" element={<AdminReports />} />
              <Route path="propostas" element={<PropostasModulo key="backup" tipo="backup" />} />
              <Route path="propostas-suporte" element={<PropostasModulo key="suporte" tipo="suporte" />} />
              <Route path="propostas-vm" element={<PropostasModulo key="vm" tipo="vm" />} />
              <Route path="propostas-servidores" element={<PropostasModulo key="servidor" tipo="servidor" />} />
              <Route path="catalogo-servidores" element={<AdminServerCatalog />} />
              <Route path="seo" element={<AdminSeo />} />
              <Route path="configuracoes" element={<AdminSettings />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </ConteudoProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
