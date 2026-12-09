import CnpjInput from '@/components/CnpjInput';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowDown, CheckCircle2, Loader2, MessageCircle, Send, ShieldCheck } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Container, PageHero, PublicPage } from '@/components/site/ui';
import { CONTATO, wa } from '@/components/site/constants';
import { useBloco } from '@/conteudo/ConteudoProvider';
import { rico, simples } from '@/conteudo/Rico';
import { cn } from '@/lib/utils';
import { useTemaSite } from '@/components/site/tema';
import {
  backupInicial, brl, totalPrimeiroMes, calcBackup, calcServidor, calcSuporte, calcVm, servidorInicial, suporteInicial, vmInicial,
  type Calculo, type Tipo,
} from '@/components/propostas/modelo';
import { enviarPedido, useCatalogoPublico, useCfg } from '@/components/propostas/api';
import { ConfBackup, ConfServidor, ConfSuporte, ConfVm } from '@/components/propostas/configuradores';

type Rota = 'backup' | 'vps' | 'servidores' | 'suporte';

const PAGINAS: Record<Rota, {
  tipo: Tipo; nome: string; titulo: React.ReactNode; lead: React.ReactNode; seo: string; desc: string; pagina?: { label: string; href: string };
}> = {
  backup: {
    tipo: 'backup', nome: 'Backup em Nuvem',
    titulo: <>Simule seu <em>Backup em Nuvem</em></>,
    lead: 'Escolha um plano ou monte o seu. O valor aparece na hora, e a equipe Delta7 confirma tudo com você antes de fechar.',
    seo: 'Simular Backup em Nuvem | Delta7 Tecnologia',
    desc: 'Monte seu plano de backup em nuvem e veja o valor mensal na hora. Backup automático, criptografado e monitorado pela Delta7.',
    pagina: { label: 'Backup em Nuvem', href: '/backup-nuvem' },
  },
  vps: {
    tipo: 'vm', nome: 'Servidores VPS',
    titulo: <>Simule seu <em>servidor VPS</em></>,
    lead: 'Defina processador, memória, disco e sistema. O valor aparece na hora e a Delta7 faz a migração para você.',
    seo: 'Simular Servidor VPS | Delta7 Tecnologia',
    desc: 'Monte seu servidor VPS (CPU, memória, SSD, Windows ou Linux) e veja o valor mensal na hora.',
  },
  servidores: {
    tipo: 'servidor', nome: 'Locação de Servidores Dell',
    titulo: <>Simule a <em>locação</em> do seu servidor Dell</>,
    lead: 'Escolha o modelo, os upgrades e o prazo. Servidor novo, com garantia Dell no contrato, por uma mensalidade.',
    seo: 'Simular Locação de Servidores Dell | Delta7 Tecnologia',
    desc: 'Monte a locação de servidores Dell PowerEdge com instalação, garantia e monitoramento, e veja a mensalidade na hora.',
    pagina: { label: 'Locação de Servidores', href: '/locacao-servidores' },
  },
  suporte: {
    tipo: 'suporte', nome: 'Suporte de TI Mensal',
    titulo: <>Simule o <em>suporte de TI</em> da sua empresa</>,
    lead: 'Informe quantos computadores e servidores sua empresa tem e escolha o plano. O valor aparece na hora.',
    seo: 'Simular Suporte de TI Mensal | Delta7 Tecnologia',
    desc: 'Simule o contrato de suporte de TI mensal da Delta7 para sua empresa e veja o valor na hora.',
  },
};

export const ROTAS_ORCAMENTO = Object.keys(PAGINAS) as Rota[];

const campo =
  'h-11 w-full rounded-[10px] border border-d7-line bg-d7-bg px-3.5 text-[15px] text-d7-fg placeholder:text-d7-soft/60 focus:border-d7-orange focus:outline-none focus:ring-2 focus:ring-d7-orange/40';

const soDigitos = (v: string) => (v || '').replace(/\D/g, '');
const emailOk = (v: string) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

interface Dados { nome: string; empresa: string; whatsapp: string; email: string; cnpj: string; cidade: string; obs: string; site: string }
const VAZIO: Dados = { nome: '', empresa: '', whatsapp: '', email: '', cnpj: '', cidade: '', obs: '', site: '' };

export default function Orcamento() {
  const { tipo: rota } = useParams();
  if (!rota || !(rota in PAGINAS)) return <Navigate to="/orcamento/backup" replace />;
  return <Simulador key={rota} rota={rota as Rota} />;
}

/** Textos editáveis em Admin > Conteúdo do site > Simuladores de orçamento. */
function useNomes(): Record<Rota, string> {
  const b = useBloco('orcamento.backup').nome;
  const v = useBloco('orcamento.vps').nome;
  const s = useBloco('orcamento.servidores').nome;
  const u = useBloco('orcamento.suporte').nome;
  return { backup: b, vps: v, servidores: s, suporte: u };
}

function Simulador({ rota }: { rota: Rota }) {
  const t = useBloco(`orcamento.${rota}`);
  const g = useBloco('orcamento.geral');
  const nomes = useNomes();
  const pg = { ...PAGINAS[rota], nome: t.nome, titulo: rico(t.titulo), lead: rico(t.texto), seo: simples(t.seo_titulo), desc: simples(t.seo_descricao) };
  const tipo = pg.tipo;
  const { data: cfg, isLoading } = useCfg(tipo);
  const { data: cat, isLoading: carregandoCat, error: erroCat } = useCatalogoPublico(tipo === 'servidor');
  const [estado, setEstado] = useState<any>(null);
  const [dados, setDados] = useState<Dados>(VAZIO);
  const [erros, setErros] = useState<Partial<Record<keyof Dados, string>>>({});
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState('');
  const [enviado, setEnviado] = useState<string | null>(null);

  useEffect(() => {
    if (estado || !cfg) return;
    setEstado(
      tipo === 'backup' ? backupInicial(cfg as any)
        : tipo === 'vm' ? vmInicial(cfg as any)
          : tipo === 'suporte' ? suporteInicial(cfg as any)
            : servidorInicial(),
    );
  }, [cfg, estado, tipo]);

  const calculo: Calculo | null = useMemo(() => {
    if (!cfg || !estado) return null;
    const comum = { descontoPct: 0 };
    if (tipo === 'backup') return calcBackup(cfg as any, estado, comum);
    if (tipo === 'vm') return calcVm(cfg as any, estado, comum);
    if (tipo === 'suporte') return calcSuporte(cfg as any, estado, comum);
    if (!cat) return null;
    return calcServidor(cfg as any, cat, estado, comum);
  }, [cfg, estado, tipo, cat]);

  const set = (fn: (s: any) => any) => setEstado((s: any) => fn(s));
  const vazio = tipo === 'servidor' && !!calculo && calculo.itens.length === 0;

  const mudar = (k: keyof Dados) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    setDados((d) => ({ ...d, [k]: v }));
    if (erros[k]) setErros((x) => ({ ...x, [k]: undefined }));
  };

  const msgWhats = (numero?: string) => {
    if (!calculo) return wa(`Olá! Quero um orçamento de ${pg.nome}.`);
    const linhas = [
      `Olá! Fiz uma simulação de ${pg.nome} no site${numero ? ` (pedido ${numero})` : ''}.`,
      calculo.whats,
      `Valor mensal: ${brl(calculo.mensal)}` + (calculo.setup ? ` + ${brl(calculo.setup)} de implantação (total no 1º mês: ${brl(totalPrimeiroMes(calculo))})` : ''),
      dados.empresa ? `Empresa: ${dados.empresa.trim()}` : '',
    ].filter(Boolean);
    return wa(linhas.join('\n'));
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setFalha('');
    if (!calculo) return;
    const er: typeof erros = {};
    if (dados.nome.trim().length < 2) er.nome = 'Informe seu nome.';
    if (dados.empresa.trim().length < 2) er.empresa = 'Informe o nome da empresa.';
    if (soDigitos(dados.whatsapp).length < 10) er.whatsapp = 'Informe o WhatsApp com DDD.';
    if (!emailOk(dados.email)) er.email = 'Confira o e-mail.';
    setErros(er);
    if (Object.keys(er).length) {
      document.getElementById(`o-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    if (vazio) {
      setFalha('Adicione ao menos um servidor na simulação antes de enviar.');
      return;
    }
    // Campo escondido preenchido = robô. Finge que deu certo.
    if (dados.site) {
      setEnviado('recebido');
      return;
    }
    setEnviando(true);
    try {
      const numero = await enviarPedido({
        tipo,
        nome: dados.nome, empresa: dados.empresa, email: dados.email, whatsapp: dados.whatsapp,
        cnpj: dados.cnpj, cidade: dados.cidade, obs: dados.obs,
        config: { estado, origem: `/orcamento/${rota}` },
        resumo: {
          plano: calculo.plano, linhas: calculo.resumo, itens: calculo.itens,
          desconto: calculo.desconto, descontoLabel: calculo.descontoLabel, totalExtra: calculo.totalExtra,
        },
        mensal: calculo.mensal,
        setup: calculo.setup,
      });
      setEnviado(numero);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('pedido', err);
      setFalha('Não conseguimos registrar o pedido agora. Envie pelo WhatsApp: a simulação vai junto na mensagem.');
    } finally {
      setEnviando(false);
    }
  };

  const escuro = useTemaSite().tema === 'dark';
  const crumbs = [
    { label: 'Soluções', href: '/solucoes' },
    ...(pg.pagina ? [{ label: pg.pagina.label, href: pg.pagina.href }] : []),
    { label: 'Simulação' },
  ];

  if (enviado) {
    return (
      <PublicPage>
        <SEOHead title={pg.seo} description={pg.desc} />
        <PageHero compact crumbs={crumbs} title={<>Pedido <em>recebido</em></>} />
        <Container className="pb-20">
          <div className="mx-auto max-w-xl rounded-2xl border border-d7-line bg-d7-card p-6 text-center sm:p-8" role="status">
            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-d7-check" />
            {enviado !== 'recebido' && <p className="mb-1 text-sm text-d7-soft">Número do pedido</p>}
            {enviado !== 'recebido' && <p className="mb-4 text-2xl font-extrabold tracking-wide text-d7-orange-t">{enviado}</p>}
            <p className="mb-6 text-[15px] text-d7-soft">
              {rico(g.ok_texto)}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a href={msgWhats(enviado !== 'recebido' ? enviado : undefined)} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-d7-wa px-5 py-3 font-semibold text-white hover:bg-green-700">
                <MessageCircle className="h-[18px] w-[18px]" /> Falar no WhatsApp
              </a>
              <Link to="/solucoes" className="inline-flex items-center justify-center rounded-[10px] border border-d7-line2 px-5 py-3 font-semibold text-d7-fg hover:bg-d7-bg">
                Ver outras soluções
              </Link>
            </div>
          </div>
        </Container>
      </PublicPage>
    );
  }

  return (
    <PublicPage>
      <SEOHead title={pg.seo} description={pg.desc} />
      <PageHero compact crumbs={crumbs} eyebrow={g.selo} title={pg.titulo} lead={pg.lead}>
        <nav aria-label="Outras simulações" className="mt-2 flex flex-wrap gap-2">
          {ROTAS_ORCAMENTO.map((r) => (
            <Link
              key={r}
              to={`/orcamento/${r}`}
              aria-current={r === rota ? 'page' : undefined}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors',
                r === rota ? 'border-d7-orange bg-d7-orange text-white' : 'border-d7-line2 text-d7-soft hover:text-d7-fg',
              )}
            >
              {nomes[r]}
            </Link>
          ))}
        </nav>
      </PageHero>

      <section aria-label={`Simulador de ${pg.nome}`} data-navigation-start
        data-navigation-ready={!isLoading && !!estado && (tipo !== 'servidor' || !carregandoCat)} className="scroll-mt-24">
      <Container className="pb-28 lg:pb-20">
        {isLoading || !estado || (tipo === 'servidor' && carregandoCat) ? (
          <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-d7-orange" /></div>
        ) : tipo === 'servidor' && erroCat ? (
          <div className="rounded-2xl border border-d7-line bg-d7-card p-6 text-center">
            <p className="mb-4 text-d7-soft">Não foi possível carregar os modelos de servidor agora.</p>
            <a href={wa('Olá! Quero simular a locação de um servidor Dell.')} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[10px] bg-d7-wa px-5 py-3 font-semibold text-white"><MessageCircle className="h-[18px] w-[18px]" /> Montar pelo WhatsApp</a>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-5">
              {/* O configurador usa as cores do painel; o wrapper "dark" deixa tudo no tema escuro do site. */}
              <div className={cn(escuro && 'dark', 'space-y-5 text-foreground')}>
                {tipo === 'backup' && <ConfBackup cfg={cfg as any} s={estado} set={set} />}
                {tipo === 'vm' && <ConfVm cfg={cfg as any} s={estado} set={set} />}
                {tipo === 'suporte' && <ConfSuporte cfg={cfg as any} s={estado} set={set} />}
                {tipo === 'servidor' && cat && <ConfServidor cfg={cfg as any} cat={cat} s={estado} set={set} />}
              </div>

              <div className="lg:hidden">{calculo && <Resumo c={calculo} />}</div>

              <form id="dados" onSubmit={enviar} noValidate className="scroll-mt-24 rounded-2xl border border-d7-line bg-d7-card p-5 sm:p-6">
                <h2 className="text-lg font-bold">{g.form_titulo}</h2>
                <p className="mb-5 text-sm text-d7-soft">{g.form_texto}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Entrada id="cnpj" rotulo="CNPJ (preenche os dados da empresa)" className="sm:col-span-2">
                    <div className={cn(escuro && 'dark', 'text-foreground')}><CnpjInput onEmpresa={(c) => setDados((d) => ({ ...d, empresa: c.empresa, cidade: c.cidade || d.cidade, email: c.email || d.email, whatsapp: c.telefone || d.whatsapp }))} id="o-cnpj" className={campo} value={dados.cnpj} onChange={mudar('cnpj')} inputMode="numeric" placeholder="00.000.000/0000-00" maxLength={30} /></div>
                  </Entrada>
                  <Entrada id="nome" rotulo="Seu nome *" erro={erros.nome}>
                    <input id="o-nome" className={campo} value={dados.nome} onChange={mudar('nome')} autoComplete="name" maxLength={120} aria-invalid={!!erros.nome} />
                  </Entrada>
                  <Entrada id="empresa" rotulo="Empresa *" erro={erros.empresa}>
                    <input id="o-empresa" className={campo} value={dados.empresa} onChange={mudar('empresa')} autoComplete="organization" maxLength={160} aria-invalid={!!erros.empresa} />
                  </Entrada>
                  <Entrada id="whatsapp" rotulo="WhatsApp *" erro={erros.whatsapp}>
                    <input id="o-whatsapp" className={campo} value={dados.whatsapp} onChange={mudar('whatsapp')} type="tel" inputMode="tel" autoComplete="tel" placeholder="(91) 90000-0000" maxLength={30} aria-invalid={!!erros.whatsapp} />
                  </Entrada>
                  <Entrada id="email" rotulo="E-mail" erro={erros.email}>
                    <input id="o-email" className={campo} value={dados.email} onChange={mudar('email')} type="email" autoComplete="email" maxLength={160} aria-invalid={!!erros.email} />
                  </Entrada>
                  <Entrada id="cidade" rotulo="Cidade">
                    <input id="o-cidade" className={campo} value={dados.cidade} onChange={mudar('cidade')} autoComplete="address-level2" placeholder="Paragominas-PA" maxLength={120} />
                  </Entrada>
                  <Entrada id="obs" rotulo="Observações" className="sm:col-span-2">
                    <textarea id="o-obs" className={cn(campo, 'h-24 py-2.5')} value={dados.obs} onChange={mudar('obs')} maxLength={2000} placeholder="Conte algo que ajude: sistema que usa, prazo, dúvidas…" />
                  </Entrada>
                  {/* armadilha para robôs: invisível para pessoas */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="o-site">Site</label>
                    <input id="o-site" tabIndex={-1} autoComplete="off" value={dados.site} onChange={mudar('site')} />
                  </div>
                </div>
                {falha && (
                  <p role="alert" className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-100">{falha}</p>
                )}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button type="submit" disabled={enviando || !calculo}
                    className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-d7-orange px-5 py-3 font-semibold text-white transition-colors hover:bg-d7-orange-d disabled:opacity-60">
                    {enviando ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <Send className="h-[18px] w-[18px]" />} Enviar pedido
                  </button>
                  <a href={msgWhats()} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-d7-line2 px-5 py-3 font-semibold text-d7-fg hover:bg-d7-bg">
                    <MessageCircle className="h-[18px] w-[18px]" /> Prefiro o WhatsApp
                  </a>
                </div>
                <p className="mt-4 flex items-start gap-2 text-xs text-d7-soft">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  Usamos seus dados só para responder a este pedido. Veja a <Link to="/politica-privacidade" className="underline">política de privacidade</Link>.
                </p>
              </form>
            </div>

            <aside className="sticky top-24 hidden lg:block" aria-label="Resumo da simulação">
              {calculo && <Resumo c={calculo} acao />}
              <p className="mt-3 text-center text-xs text-d7-soft">Dúvidas? {CONTATO.whatsapp}</p>
            </aside>
          </div>
        )}
      </Container>

      </section>
      {/* Barra fixa no celular com o total */}
      {calculo && !isLoading && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-d7-line bg-d7-bg/95 py-3 pl-4 pr-[84px] backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="block text-xs text-d7-soft">Valor mensal</span>
              <b className="text-xl text-d7-fg">{brl(calculo.mensal)}</b>
              {calculo.setup > 0 && <span className="block text-xs text-d7-soft">+ {brl(calculo.setup)} de implantação</span>}
            </div>
            <a href="#dados" className="inline-flex shrink-0 items-center gap-2 rounded-[10px] bg-d7-orange px-4 py-2.5 text-sm font-semibold text-white">
              Receber proposta <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </PublicPage>
  );
}

function Entrada({ id, rotulo, erro, children, className }: { id: string; rotulo: string; erro?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={`o-${id}`} className="mb-1.5 block text-sm font-semibold">{rotulo}</label>
      {children}
      {erro && <p className="mt-1 text-xs font-semibold text-red-300">{erro}</p>}
    </div>
  );
}

function Resumo({ c, acao }: { c: Calculo; acao?: boolean }) {
  const g = useBloco('orcamento.geral');
  return (
    <div className="rounded-2xl border border-d7-line bg-d7-card p-5">
      <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.08em] text-d7-orange-t">{g.resumo}</h2>
      <p className="mb-4 font-bold">{c.plano}</p>
      {c.itens.length === 0 ? (
        <p className="text-sm text-d7-soft">Escolha os itens ao lado para ver o valor.</p>
      ) : (
        <ul className="mb-4 space-y-2 text-sm">
          {c.itens.map((i, n) => (
            <li key={n} className="flex justify-between gap-3">
              <span className="text-d7-soft">{i.qtd > 1 ? `${i.qtd}× ` : ''}{i.desc}</span>
              <span className="shrink-0 font-semibold">{i.incl ? 'incluso' : brl(i.total)}</span>
            </li>
          ))}
        </ul>
      )}
      {c.desconto > 0 && (
        <p className="mb-2 flex justify-between gap-3 text-sm text-d7-check">
          <span>{c.descontoLabel}</span><span className="shrink-0">−{brl(c.desconto)}</span>
        </p>
      )}
      <div className="border-t border-d7-line pt-3">
        <p className="flex items-end justify-between gap-3">
          <span className="text-sm text-d7-soft">Valor mensal</span>
          <b className="text-2xl text-d7-fg" aria-live="polite">{brl(c.mensal)}</b>
        </p>
        {c.setup > 0 && (
          <>
            <p className="mt-1 flex justify-between gap-3 text-sm text-d7-soft"><span>Implantação (uma vez)</span><span>{brl(c.setup)}</span></p>
            <p className="mt-2 flex justify-between gap-3 border-t border-d7-line pt-2 text-sm font-semibold text-d7-fg"><span>Total no 1º mês</span><span>{brl(totalPrimeiroMes(c))}</span></p>
          </>
        )}
        {c.totalExtra && (
          <p className="mt-1 flex justify-between gap-3 text-sm text-d7-soft"><span>{c.totalExtra.label}</span><span>{brl(c.totalExtra.valor)}</span></p>
        )}
      </div>
      {acao && (
        <a href="#dados" className="mt-5 flex items-center justify-center gap-2 rounded-[10px] bg-d7-orange px-5 py-3 font-semibold text-white hover:bg-d7-orange-d">
          Receber proposta <ArrowDown className="h-4 w-4" />
        </a>
      )}
      <p className="mt-3 text-xs text-d7-soft">{g.aviso}</p>
    </div>
  );
}
