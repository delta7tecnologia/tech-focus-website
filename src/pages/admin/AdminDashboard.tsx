import React from 'react';
import { Link } from 'react-router-dom';
import {
  Star, Settings, Link as LinkIcon, HelpCircle, Building2, FileSignature, Monitor, Users,
  HardDriveUpload, LifeBuoy, Server, Database, ArrowRight, ExternalLink, Plus,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { QK_CONTEUDO, buscarConteudo, valorDe } from '@/conteudo/ConteudoProvider';

type Tabela =
  | 'technical_reports' | 'assets' | 'profiles' | 'commercial_proposals' | 'it_support_proposals'
  | 'vm_proposals' | 'server_proposals' | 'testimonials' | 'services' | 'clients' | 'useful_links' | 'faqs';

/** Conta os registros de uma tabela (com filtro opcional de técnicos pendentes). */
const useContagem = (tabela: Tabela, pendentes = false) =>
  useQuery({
    queryKey: ['admin-count', tabela, pendentes],
    queryFn: async () => {
      let q = supabase.from(tabela).select('*', { count: 'exact', head: true });
      if (pendentes) q = (q as any).eq('is_approved', false);
      const { count } = await q;
      return count || 0;
    },
  }).data;

/** Soma propostas novas (tabela propostas, por tipo) com as do modelo antigo. */
const usePropostas = (tipo: 'backup' | 'suporte' | 'vm' | 'servidor', legado: Tabela) =>
  useQuery({
    queryKey: ['admin-count-propostas', tipo],
    queryFn: async () => {
      const [novo, antigo] = await Promise.all([
        (supabase as any).from('propostas').select('*', { count: 'exact', head: true }).eq('tipo', tipo),
        supabase.from(legado).select('*', { count: 'exact', head: true }),
      ]);
      return (novo.count || 0) + (antigo.count || 0);
    },
  }).data;

type Indicador = { nome: string; valor?: number; icon: React.ElementType; path: string; destaque?: boolean };

const Grupo = ({ titulo, itens }: { titulo: string; itens: Indicador[] }) => (
  <section>
    <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">{titulo}</h3>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {itens.map((s) => (
        <Link
          key={s.nome}
          to={s.path}
          className={`group rounded-xl border bg-card p-4 transition-colors hover:border-primary/60 ${
            s.destaque ? 'border-primary/50 bg-primary/10' : 'border-border'
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-d7-ember text-d7-orange-t">
              <s.icon className="h-[18px] w-[18px]" />
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
          <p className="text-2xl font-extrabold leading-none text-foreground sm:text-3xl">{s.valor ?? '–'}</p>
          <p className="mt-1.5 text-sm text-muted-foreground">{s.nome}</p>
        </Link>
      ))}
    </div>
  </section>
);

const AdminDashboard = () => {
  const laudos = useContagem('technical_reports');
  const patrimonios = useContagem('assets');
  const pendentes = useContagem('profiles', true);
  const pBackup = usePropostas('backup', 'commercial_proposals');
  const pSuporte = usePropostas('suporte', 'it_support_proposals');
  const pVm = usePropostas('vm', 'vm_proposals');
  const pServ = usePropostas('servidor', 'server_proposals');
  const avaliacoes = useContagem('testimonials');
  const conteudo = useQuery({ queryKey: QK_CONTEUDO, queryFn: buscarConteudo });
  const servicos = conteudo.data ? (valorDe(conteudo.data, 'servicos.catalogo.lista') as { ativo?: boolean }[]).filter((x) => x.ativo !== false).length : undefined;
  const clientes = useContagem('clients');
  const links = useContagem('useful_links');
  const faqs = useContagem('faqs');

  const atalhos = [
    { nome: 'Novo laudo', desc: 'Laudo técnico com fotos, PDF e assinatura', icon: FileSignature, path: '/admin/laudos' },
    { nome: 'Nova proposta de backup', desc: 'Proposta de backup em nuvem em PDF', icon: HardDriveUpload, path: '/admin/propostas' },
    { nome: 'Aprovar técnicos', desc: 'Liberar acesso à Área Técnica', icon: Users, path: '/admin/tecnicos' },
  ];

  return (
    <div className="space-y-9">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-d7-card to-d7-bg2 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">Delta7 Tecnologia</p>
        <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Bem-vindo ao painel</h2>
        <p className="max-w-xl text-muted-foreground">
          Acompanhe a operação, as propostas comerciais e o conteúdo exibido no site.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/40 px-3.5 py-2 text-sm font-semibold text-foreground hover:border-primary/60">
            <ExternalLink className="h-4 w-4" /> Ver o site
          </a>
          <a href="/area-tecnica" className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/40 px-3.5 py-2 text-sm font-semibold text-foreground hover:border-primary/60">
            <Users className="h-4 w-4" /> Área Técnica
          </a>
        </div>
      </div>

      <Grupo
        titulo="Operação"
        itens={[
          { nome: 'Laudos', valor: laudos, icon: FileSignature, path: '/admin/laudos' },
          { nome: 'Patrimônios', valor: patrimonios, icon: Monitor, path: '/admin/patrimonios' },
          { nome: 'Técnicos aguardando aprovação', valor: pendentes, icon: Users, path: '/admin/tecnicos', destaque: !!pendentes },
        ]}
      />

      <Grupo
        titulo="Comercial"
        itens={[
          { nome: 'Propostas de backup', valor: pBackup, icon: HardDriveUpload, path: '/admin/propostas' },
          { nome: 'Propostas de suporte TI', valor: pSuporte, icon: LifeBuoy, path: '/admin/propostas-suporte' },
          { nome: 'Propostas de VMs', valor: pVm, icon: Server, path: '/admin/propostas-vm' },
          { nome: 'Locação de servidores', valor: pServ, icon: Database, path: '/admin/propostas-servidores' },
        ]}
      />

      <Grupo
        titulo="Conteúdo do site"
        itens={[
          { nome: 'Avaliações', valor: avaliacoes, icon: Star, path: '/admin/avaliacoes' },
          { nome: 'Serviços', valor: servicos, icon: Settings, path: '/admin/conteudo?p=servicos' },
          { nome: 'Clientes', valor: clientes, icon: Building2, path: '/admin/clientes' },
          { nome: 'Links úteis', valor: links, icon: LinkIcon, path: '/admin/links' },
          { nome: 'Perguntas do FAQ', valor: faqs, icon: HelpCircle, path: '/admin/faq' },
        ]}
      />

      <section>
        <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">Ações rápidas</h3>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {atalhos.map((a) => (
            <Link
              key={a.nome}
              to={a.path}
              className="group flex items-start gap-3.5 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/60"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary text-white">
                <Plus className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <b className="block font-semibold text-foreground">{a.nome}</b>
                <span className="text-sm text-muted-foreground">{a.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
