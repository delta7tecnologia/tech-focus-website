import CnpjInput from '@/components/CnpjInput';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, Loader2, MessageCircle, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { usePermissoes } from '@/lib/permissoes';
import { Textarea } from '@/components/ui/textarea';
import {
  backupInicial, brl, comSetupManual, totalPrimeiroMes, calcBackup, calcServidor, calcSuporte, calcVm, CLIENTE_VAZIO, pedidoParaEstado, servidorInicial, STATUS,
  suporteInicial, TIPOS, vmInicial, type Calculo, type Cliente, type Comum, type PedidoSite, type Status, type Tipo,
} from './modelo';
import { mudarStatusPedido, salvarProposta, useCatalogo, useCfg, useEu, useInvalidarPropostas, type PropostaRow } from './api';
import { baixarPdf } from './pdf';
import { ConfBackup, ConfServidor, ConfSuporte, ConfVm } from './configuradores';
import { Bloco, Segmentado } from './ui';

interface Props {
  tipo: Tipo;
  proposta?: PropostaRow | null;
  pedido?: PedidoSite | null;
  onVoltar: () => void;
}

const CAMPOS: { k: keyof Cliente; l: string; ph: string; req?: boolean; tipo?: string; col?: boolean }[] = [
  { k: 'empresa', l: 'Empresa *', ph: 'Razão social ou nome fantasia', req: true, col: true },
  { k: 'cnpj', l: 'CNPJ ou CPF', ph: '00.000.000/0000-00' },
  { k: 'cidade', l: 'Cidade', ph: 'Paragominas-PA' },
  { k: 'nome', l: 'Contato', ph: 'Nome de quem vai receber' },
  { k: 'whatsapp', l: 'WhatsApp', ph: '(91) 90000-0000', tipo: 'tel' },
  { k: 'email', l: 'E-mail', ph: 'contato@empresa.com.br', tipo: 'email', col: true },
];

/** Número de WhatsApp com DDI do Brasil, só dígitos. */
const foneWa = (v: string) => {
  const d = (v || '').replace(/\D/g, '');
  if (!d) return '';
  return d.length <= 11 ? '55' + d : d;
};

export default function EditorProposta({ tipo, proposta, pedido, onVoltar }: Props) {
  const { toast } = useToast();
  const invalidar = useInvalidarPropostas();
  const { data: eu } = useEu();
  const { data: cfg } = useCfg(tipo);
  const { data: cfgBackup } = useCfg('backup');
  const { data: cfgVm } = useCfg('vm');
  const { data: cat } = useCatalogo(tipo === 'servidor');

  const [id, setId] = useState<string | undefined>(proposta?.id);
  const [numero, setNumero] = useState<string>(proposta?.numero ?? '');
  const [status, setStatus] = useState<Status>(proposta?.status ?? 'rascunho');
  const [cliente, setCliente] = useState<Cliente>(() =>
    proposta?.cliente
      ? { ...CLIENTE_VAZIO, ...proposta.cliente }
      : pedido
        ? { nome: pedido.nome, empresa: pedido.empresa, cnpj: pedido.cnpj ?? '', email: pedido.email, whatsapp: pedido.whatsapp, cidade: pedido.cidade ?? '' }
        : CLIENTE_VAZIO,
  );
  const [comum, setComum] = useState<Comum>({
    descontoPct: Number(proposta?.config?.comum?.descontoPct) || 0,
    setupManual: proposta?.config?.comum?.setupManual ?? null,
  });
  const { pode } = usePermissoes();
  const podeValores = pode('propostas.valores');
  const [validade, setValidade] = useState<number>(proposta?.validade_dias ?? 15);
  const [obs, setObs] = useState<string>(proposta?.observacoes ?? (pedido?.obs ? `Pedido do site: ${pedido.obs}` : ''));
  const [estado, setEstado] = useState<any>(proposta?.config?.estado ?? null);
  const [salvando, setSalvando] = useState<'' | 'salvar' | 'pdf'>('');

  // Estado inicial quando a configuração de preços chega
  useEffect(() => {
    if (estado || !cfg) return;
    if (pedido?.config?.estado) {
      setEstado(pedido.config.estado);
      if (!proposta) setValidade((cfg as any).validade_dias ?? 15);
      return;
    }
    if (pedido && (tipo === 'backup' || tipo === 'vm')) {
      if (!cfgBackup || !cfgVm) return; // espera as duas configurações
      setEstado(pedidoParaEstado(pedido, tipo, cfgBackup, cfgVm));
      return;
    }
    setEstado(
      tipo === 'backup' ? backupInicial(cfg as any)
        : tipo === 'vm' ? vmInicial(cfg as any)
          : tipo === 'suporte' ? suporteInicial(cfg as any)
            : servidorInicial(),
    );
    if (!proposta) setValidade((cfg as any).validade_dias ?? 15);
  }, [cfg, cfgBackup, cfgVm, estado, pedido, proposta, tipo]);

  const calculoPadrao: Calculo | null = useMemo(() => {
    if (!cfg || !estado) return null;
    if (tipo === 'backup') return calcBackup(cfg as any, estado, comum);
    if (tipo === 'vm') return calcVm(cfg as any, estado, comum);
    if (tipo === 'suporte') return calcSuporte(cfg as any, estado, comum);
    if (!cat) return null;
    return calcServidor(cfg as any, cat, estado, comum);
  }, [cfg, estado, comum, tipo, cat]);
  const calculo: Calculo | null = useMemo(() => (calculoPadrao ? comSetupManual(calculoPadrao, comum) : null), [calculoPadrao, comum]);

  const set = (fn: (s: any) => any) => setEstado((s: any) => fn(s));

  const salvar = async (modo: 'salvar' | 'pdf') => {
    if (!calculo) return null;
    if (!cliente.empresa.trim() && !cliente.nome.trim()) {
      toast({ title: 'Falta o cliente', description: 'Preencha ao menos o nome da empresa.', variant: 'destructive' });
      document.getElementById('cli-empresa')?.focus();
      return null;
    }
    if (tipo === 'servidor' && !calculo.itens.length) {
      toast({ title: 'Nenhum servidor', description: 'Adicione ao menos um modelo de servidor.', variant: 'destructive' });
      return null;
    }
    setSalvando(modo);
    try {
      const row = await salvarProposta({
        id,
        tipo,
        status,
        cliente,
        config: { estado, comum, calculo },
        itens: calculo.itens,
        mensal: calculo.mensal,
        setup: calculo.setup,
        desconto: calculo.desconto,
        validade_dias: validade,
        observacoes: obs.trim() || null,
        pedido_origem: proposta?.pedido_origem ?? pedido?.numero ?? null,
        created_by_nome: proposta?.created_by_nome ?? eu?.nome ?? null,
      });
      if (!id && pedido) mudarStatusPedido(pedido, 'proposta enviada').catch(() => undefined);
      setId(row.id);
      setNumero(row.numero);
      invalidar(tipo);
      if (modo === 'salvar') toast({ title: 'Proposta salva', description: `Nº ${row.numero}` });
      return row;
    } catch (e: any) {
      toast({ title: 'Não foi possível salvar', description: e?.message ?? String(e), variant: 'destructive' });
      return null;
    } finally {
      setSalvando('');
    }
  };

  const pdf = async () => {
    const row = await salvar('pdf');
    if (!row || !calculo) return;
    setSalvando('pdf');
    try {
      await baixarPdf({
        tipo, numero: row.numero, cliente, calculo, validadeDias: validade, observacoes: obs,
        emissao: new Date(row.created_at), vendedor: row.created_by_nome || eu?.nome,
      });
    } catch (e: any) {
      toast({ title: 'Erro ao gerar o PDF', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setSalvando('');
    }
  };

  const whats = calculo
    ? `${/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ? 'https://wa.me/' + foneWa(cliente.whatsapp) + '?' : 'https://web.whatsapp.com/send?phone=' + foneWa(cliente.whatsapp) + '&'}text=${encodeURIComponent(
        `Olá${cliente.nome ? ', ' + cliente.nome.split(' ')[0] : ''}! Segue a proposta${numero ? ' ' + numero : ''} da Delta7 Tecnologia.\n\n` +
          `${calculo.whats}.\nTotal: ${brl(calculo.mensal)}/mês + implantação de ${brl(calculo.setup)}.\n\nVou te enviar o PDF com todos os detalhes.`,
      )}`
    : '#';

  const t = TIPOS[tipo];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={onVoltar} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:border-primary/60 hover:text-foreground" aria-label="Voltar para a lista">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">{t.nome}</p>
            <h2 className="truncate text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {numero ? `Proposta ${numero}` : 'Nova proposta'}
            </h2>
            {pedido && !proposta && <p className="text-sm text-muted-foreground">A partir do pedido {pedido.numero}, feito no site.</p>}
          </div>
        </div>
        <Segmentado opcoes={(Object.keys(STATUS) as Status[]).map((s) => ({ v: s, l: STATUS[s] }))} valor={status} onChange={(v) => setStatus(v as Status)} />
      </div>

      {!calculo || !estado ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-d7-orange" /></div>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="grid min-w-0 gap-5">
            {tipo === 'backup' && <ConfBackup cfg={cfg as any} s={estado} set={set} />}
            {tipo === 'vm' && <ConfVm cfg={cfg as any} s={estado} set={set} />}
            {tipo === 'suporte' && <ConfSuporte cfg={cfg as any} s={estado} set={set} />}
            {tipo === 'servidor' && cat && <ConfServidor cfg={cfg as any} cat={cat} s={estado} set={set} />}

            <Bloco n={3} titulo="Dados do cliente" sub="Aparecem no quadro Cliente do PDF.">
              <div className="grid gap-4 sm:grid-cols-2">
                {CAMPOS.map((c) => (
                  <label key={c.k} className={c.col ? 'sm:col-span-2' : ''}>
                    <span className="mb-1.5 block text-sm font-semibold text-foreground">{c.l}</span>
                    {c.k === 'cnpj' ? <CnpjInput id="cli-cnpj" value={cliente.cnpj} placeholder={c.ph}
                      onChange={(e) => setCliente((x) => ({ ...x, cnpj: e.target.value }))}
                      onEmpresa={(dados) => setCliente((x) => ({ ...x, empresa: dados.empresa, cidade: dados.cidade || x.cidade, email: dados.email || x.email, whatsapp: dados.telefone || x.whatsapp }))} /> : <Input
                      id={`cli-${c.k}`}
                      type={c.tipo || 'text'}
                      value={cliente[c.k]}
                      placeholder={c.ph}
                      onChange={(e) => setCliente((x) => ({ ...x, [c.k]: e.target.value }))}
                    />}
                  </label>
                ))}
              </div>
            </Bloco>

            <Bloco n={4} titulo="Condições" sub="Desconto comercial, validade e observações do PDF.">
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-foreground">Desconto comercial (%)</span>
                  <Input type="number" min={0} max={50} step={0.5} disabled={!podeValores} value={comum.descontoPct} onChange={(e) => setComum((c) => ({ ...c, descontoPct: Math.min(50, Math.max(0, Number(e.target.value) || 0)) }))} />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-foreground">Implantação (R$)</span>
                  <Input
                    type="number"
                    min={0}
                    step={10}
                    disabled={!podeValores}
                    placeholder={calculoPadrao ? `Padrão: ${calculoPadrao.setup}` : 'Padrão'}
                    value={comum.setupManual ?? ''}
                    onChange={(e) => setComum((c) => ({ ...c, setupManual: e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0) }))}
                  />
                  <span className="mt-1 block text-xs text-muted-foreground">{podeValores ? 'Deixe vazio para usar o valor padrão. Use 0 para isentar.' : 'Seu cargo não pode alterar valores.'}</span>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold text-foreground">Validade (dias)</span>
                  <Input type="number" min={1} max={180} value={validade} onChange={(e) => setValidade(Math.min(180, Math.max(1, Number(e.target.value) || 15)))} />
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold text-foreground">Observações</span>
                  <Textarea rows={4} value={obs} maxLength={4000} onChange={(e) => setObs(e.target.value)} placeholder="O que será protegido, prazos combinados, condições especiais..." />
                </label>
              </div>
            </Bloco>
          </div>

          <aside className="xl:sticky xl:top-24">
            <div className="overflow-hidden rounded-2xl border border-primary/40 bg-card">
              <div className="border-b border-border bg-gradient-to-br from-d7-ember to-card px-5 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">Resumo da proposta</p>
                <p className="font-bold text-foreground">{calculo.resumo[0] || t.nome}</p>
              </div>
              <div className="px-5 py-4">
                {calculo.itens.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">Monte a proposta ao lado.</p>}
                <ul className="space-y-2 text-sm">
                  {calculo.itens.map((i, k) => (
                    <li key={k} className="flex justify-between gap-3">
                      <span className="text-d7-soft">{i.desc}{i.qtd > 1 && !i.incl ? ` × ${i.qtd}` : ''}</span>
                      <span className="shrink-0 font-semibold text-foreground">{i.incl ? 'incluso' : brl(i.total)}</span>
                    </li>
                  ))}
                  {calculo.desconto > 0 && (
                    <li className="flex justify-between gap-3 text-emerald-300">
                      <span>{calculo.descontoLabel}</span>
                      <span className="shrink-0 font-semibold">− {brl(calculo.desconto)}</span>
                    </li>
                  )}
                </ul>
                <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
                  <div className="flex justify-between text-muted-foreground"><span>Implantação (uma vez)</span><b className="text-foreground">{brl(calculo.setup)}</b></div>
                  {calculo.setup > 0 && <div className="flex justify-between font-semibold text-foreground"><span>Total no 1º mês</span><b>{brl(totalPrimeiroMes(calculo))}</b></div>}
                  {calculo.totalExtra && (
                    <div className="flex justify-between text-muted-foreground"><span>{calculo.totalExtra.label}</span><b className="text-foreground">{brl(calculo.totalExtra.valor)}</b></div>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-primary px-4 py-3 text-white">
                  <span className="font-semibold">Total mensal</span>
                  <b className="text-2xl font-extrabold">{brl(calculo.mensal)}</b>
                </div>
                <div className="mt-4 grid gap-2">
                  <button type="button" onClick={pdf} disabled={!!salvando} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-white transition-colors hover:bg-d7-orange-d disabled:opacity-60">
                    {salvando === 'pdf' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Salvar e baixar PDF
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => salvar('salvar')} disabled={!!salvando} className="inline-flex items-center justify-center gap-2 rounded-lg border border-input px-3 py-2.5 text-sm font-semibold text-foreground hover:border-primary/60 disabled:opacity-60">
                      {salvando === 'salvar' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Salvar
                    </button>
                    <a href={whats} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg bg-d7-wa px-3 py-2.5 text-sm font-semibold text-white hover:bg-green-700">
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  O WhatsApp abre a conversa com o resumo{cliente.whatsapp ? ` para ${cliente.whatsapp}` : ''}. Anexe o PDF baixado.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
