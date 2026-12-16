import React, { useCallback, useEffect, useState } from 'react';
import logoDark from '@/assets/site/logo-delta7-dell.png';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Star,
  Package,
  Settings,
  Link as LinkIcon,
  HelpCircle,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Building2,
  Users,
  Monitor,
  FileSignature,

  HardDriveUpload,
  LifeBuoy,
  Server,
  Database,
  TrendingUp,
  PencilLine,
  ShieldCheck,
  Palette,
  Megaphone,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AvisoPedidos, ContadorPedidos, usePedidosNovos } from '@/components/propostas/AvisoPedidos';
import type { Tipo } from '@/components/propostas/modelo';
import { BotaoTema } from '@/components/site/tema';

const ROTA_DO_TIPO: Record<Tipo, string> = {
  backup: '/admin/propostas',
  suporte: '/admin/propostas-suporte',
  vm: '/admin/propostas-vm',
  servidor: '/admin/propostas-servidores',
};
const TIPO_DA_ROTA = Object.fromEntries(Object.entries(ROTA_DO_TIPO).map(([t, r]) => [r, t])) as Record<string, Tipo>;

type MenuItem = { name: string; icon: any; path: string };
type MenuSection = { label: string; items: MenuItem[] };

const sections: MenuSection[] = [
  {
    label: 'Geral',
    items: [
      { name: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    ],
  },
  {
    label: 'Site',
    items: [
      { name: 'Conteúdo do site', icon: PencilLine, path: '/admin/conteudo' },
      { name: 'Páginas de venda', icon: Megaphone, path: '/admin/conteudo?p=ofertas' },
      { name: 'Avaliações', icon: Star, path: '/admin/avaliacoes' },
      { name: 'FAQ', icon: HelpCircle, path: '/admin/faq' },
      { name: 'Clientes', icon: Building2, path: '/admin/clientes' },
      { name: 'Links Úteis', icon: LinkIcon, path: '/admin/links' },
    ],
  },
  {
    label: 'Operação',
    items: [
      { name: 'Técnicos', icon: Users, path: '/admin/tecnicos' },
      { name: 'Permissões', icon: ShieldCheck, path: '/admin/permissoes' },
      { name: 'Temas', icon: Palette, path: '/admin/temas' },
      { name: 'Patrimônios', icon: Monitor, path: '/admin/patrimonios' },
      { name: 'Arquivos Técnicos', icon: Package, path: '/admin/arquivos' },
      { name: 'Laudos', icon: FileSignature, path: '/admin/laudos' },
    ],
  },
  {
    label: 'Comercial',
    items: [
      { name: 'Propostas Backup', icon: HardDriveUpload, path: '/admin/propostas' },
      { name: 'Propostas Suporte TI', icon: LifeBuoy, path: '/admin/propostas-suporte' },
      { name: 'Propostas VMs', icon: Server, path: '/admin/propostas-vm' },
      { name: 'Locação de Servidores', icon: Database, path: '/admin/propostas-servidores' },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { name: 'SEO / Search Console', icon: TrendingUp, path: '/admin/seo' },
      { name: 'Configurações', icon: Settings, path: '/admin/configuracoes' },
    ],
  },
];

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false); // desktop collapse
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/admin/login');
        return;
      }
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id)
        .eq('role', 'admin')
        .single();
      if (!roles) {
        await supabase.auth.signOut();
        navigate('/admin/login');
        return;
      }
      setUser(session.user);
      setLoading(false);
    };
    checkAuth();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate('/admin/login');
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const abrirPedidos = useCallback((t: Tipo) => {
    navigate(ROTA_DO_TIPO[t]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({ title: 'Logout realizado', description: 'Você foi desconectado com sucesso.' });
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const paginaAtual =
    sections.flatMap((s) => s.items).find((i) => i.path === location.pathname)?.name ?? 'Dashboard';

  const sidebarWidth = collapsed ? 'lg:w-16' : 'lg:w-64';
  const mainOffset = collapsed ? 'lg:ml-16' : 'lg:ml-64';

  return (
    <div className="min-h-screen bg-background text-foreground flex w-full">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-sidebar border-r border-sidebar-border z-40 flex flex-col
          transition-transform duration-300 ease-in-out
          w-72 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 ${sidebarWidth} lg:transition-[width]
        `}
      >
        {/* Logo */}
        <div className="h-16 px-4 border-b border-sidebar-border flex items-center justify-between flex-shrink-0">
          {(!collapsed || mobileOpen) && <Link to="/admin" aria-label="Dashboard"><img src={logoDark} alt="Delta7" className="h-9 w-auto" /></Link>}
          <button
            onClick={() => {
              if (window.innerWidth < 1024) setMobileOpen(false);
              else setCollapsed(!collapsed);
            }}
            className="p-2 hover:bg-sidebar-accent rounded-lg text-muted-foreground"
            aria-label="Recolher menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : collapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5 hidden lg:block" />}
            {!mobileOpen && !collapsed && <span className="lg:hidden"><X className="w-5 h-5" /></span>}
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-4">
          {sections.map((section) => (
            <div key={section.label}>
              {(!collapsed || mobileOpen) && (
                <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t/80">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const [caminho, consulta] = item.path.split('?');
                  const emVendas = new URLSearchParams(location.search).get('p') === 'ofertas';
                  const active = consulta
                    ? location.pathname === caminho && emVendas
                    : location.pathname === caminho && !(caminho === '/admin/conteudo' && emVendas);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      title={collapsed && !mobileOpen ? item.name : undefined}
                      className={`relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                        active
                          ? 'bg-primary/15 text-white ring-1 ring-inset ring-primary/35 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-primary [&_svg]:text-d7-orange-t'
                          : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-white'
                      }`}
                    >
                      <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
                      {(!collapsed || mobileOpen) && <span className="font-medium truncate">{item.name}</span>}
                      <ContadorMenu path={item.path} encolhido={collapsed && !mobileOpen} />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-sidebar-border space-y-1 flex-shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2 text-sm text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-white rounded-lg transition-colors"
            title={collapsed && !mobileOpen ? 'Ver Site' : undefined}
          >
            <ExternalLink className="w-[18px] h-[18px]" />
            {(!collapsed || mobileOpen) && <span>Ver Site</span>}
          </a>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            title={collapsed && !mobileOpen ? 'Sair' : undefined}
          >
            <LogOut className="w-[18px] h-[18px]" />
            {(!collapsed || mobileOpen) && <span>Sair</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${mainOffset}`}>
        {/* Header */}
        <header className="bg-background/85 backdrop-blur border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 hover:bg-muted rounded-lg text-muted-foreground"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t leading-none mb-1">Painel Administrativo</p>
              <h1 className="text-base sm:text-lg font-bold text-foreground truncate leading-tight">{paginaAtual}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <BotaoTema />
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground max-w-[260px]">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold uppercase text-white">{user?.email?.[0] ?? 'A'}</span>
              <span className="truncate">{user?.email}</span>
            </span>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] space-y-5">
          <PedidosAdmin onAbrir={abrirPedidos} />
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;


/** Banner de pedidos novos — fica no topo de todas as telas do admin. */
function PedidosAdmin({ onAbrir }: { onAbrir: (t: Tipo) => void }) {
  return <AvisoPedidos onAbrir={onAbrir} />;
}

/** Contador de pedidos novos ao lado do item do menu de propostas. */
function ContadorMenu({ path, encolhido }: { path: string; encolhido: boolean }) {
  const { porTipo } = usePedidosNovos();
  const tipo = TIPO_DA_ROTA[path];
  if (!tipo) return null;
  return <ContadorPedidos n={porTipo[tipo]} className={encolhido ? 'absolute -right-1 -top-1' : 'ml-auto'} />;
}
