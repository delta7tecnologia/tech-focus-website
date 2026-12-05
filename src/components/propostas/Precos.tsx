import React, { useEffect, useState } from 'react';
import { Loader2, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { CFG_PADRAO, type Tipo } from './modelo';
import { salvarCfg, useCfg } from './api';
import { Bloco } from './ui';

const ROTULOS: Record<Tipo, Record<string, string>> = {
  backup: {
    servidor_extra: 'Servidor ou VM adicional (R$/mês)', pc: 'Computador ou notebook (R$/mês)', retencao_pct: 'Retenção estendida (% do espaço)',
    teste_restauracao: 'Teste de restauração (R$/mês)', copia_pct: 'Cópia em segundo local (% do espaço)', relatorio: 'Relatório mensal (R$/mês)',
    setup: 'Implantação (R$, uma vez)', desconto_anual_pct: 'Desconto no plano anual (%)',
  },
  vm: {
    vcpu: 'Por vCPU (R$/mês)', ram_gb: 'Por GB de RAM (R$/mês)', ssd_gb: 'Por GB de SSD (R$/mês)', hdd_gb: 'Por GB de HDD (R$/mês)',
    windows_2vcpu: 'Windows Server, por pacote de 2 vCPU (R$/mês)', backup_100gb: 'Backup, por 100 GB (R$/mês)',
    gerenciamento: 'Gerenciamento 24/7 (R$/mês)', setup: 'Implantação por servidor (R$)',
  },
  suporte: {
    equip_extra: 'Equipamento acima do maior plano (R$/mês)', srv_windows: 'Servidor Windows (R$/mês)', srv_linux: 'Servidor Linux (R$/mês)',
    virtualizacao: 'Gestão de virtualização (R$/mês)', firewall: 'Gestão de firewall e rede (R$/mês)', ad: 'Gestão de usuários e domínio (R$/mês)',
    monitoramento: 'Monitoramento avançado (R$/mês)', visita: 'Visita programada (R$)', hora_tecnica: 'Hora técnica (R$)',
    setup: 'Inventário e implantação (R$, uma vez)', desconto_anual_pct: 'Desconto no contrato anual (%)',
  },
  servidor: {
    setup_servidor: 'Implantação por servidor (R$)', hospedagem: 'Hospedagem no datacenter Delta7, por servidor (R$/mês)',
    gerenciamento: 'Monitoramento e gerenciamento, por servidor (R$/mês)',
  },
};

type Coluna = { k: string; l: string; tipo: 'texto' | 'numero' | 'bool' };
const PLANOS: Partial<Record<Tipo, Coluna[]>> = {
  backup: [{ k: 'nome', l: 'Nome', tipo: 'texto' }, { k: 'gb', l: 'Espaço (GB)', tipo: 'numero' }, { k: 'destaque', l: 'Destaque', tipo: 'bool' }],
  vm: [
    { k: 'nome', l: 'Nome', tipo: 'texto' }, { k: 'vcpu', l: 'vCPU', tipo: 'numero' }, { k: 'ram', l: 'RAM (GB)', tipo: 'numero' },
    { k: 'ssd', l: 'SSD (GB)', tipo: 'numero' }, { k: 'preco', l: 'Preço', tipo: 'numero' }, { k: 'de', l: 'Preço "de"', tipo: 'numero' },
    { k: 'destaque', l: 'Destaque', tipo: 'bool' },
  ],
  suporte: [{ k: 'nome', l: 'Nome', tipo: 'texto' }, { k: 'ate', l: 'Até (equip.)', tipo: 'numero' }, { k: 'preco', l: 'Preço/mês', tipo: 'numero' }, { k: 'destaque', l: 'Destaque', tipo: 'bool' }],
};

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || Math.random().toString(36).slice(2, 7);

function Tabela({ colunas, linhas, onChange, novo }: { colunas: Coluna[]; linhas: any[]; onChange: (l: any[]) => void; novo: () => any }) {
  const mudar = (i: number, k: string, v: any) => onChange(linhas.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
            {colunas.map((c) => <th key={c.k} className="px-2 pb-2 font-semibold">{c.l}</th>)}
            <th className="w-10" />
          </tr>
        </thead>
        <tbody>
          {linhas.map((l, i) => (
            <tr key={i} className="border-t border-border">
              {colunas.map((c) => (
                <td key={c.k} className="px-2 py-2">
                  {c.tipo === 'bool' ? (
                    <input type="checkbox" checked={!!l[c.k]} onChange={(e) => mudar(i, c.k, e.target.checked)} className="h-4 w-4 accent-[hsl(var(--primary))]" aria-label={c.l} />
                  ) : (
                    <Input
                      type={c.tipo === 'numero' ? 'number' : 'text'}
                      step="any"
                      value={l[c.k] ?? ''}
                      aria-label={c.l}
                      onChange={(e) => mudar(i, c.k, c.tipo === 'numero' ? Number(e.target.value) : e.target.value)}
                      className="h-9"
                    />
                  )}
                </td>
              ))}
              <td className="px-1">
                <button type="button" onClick={() => onChange(linhas.filter((_, j) => j !== i))} className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:text-red-400" aria-label="Remover linha">
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={() => onChange([...linhas, novo()])} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-d7-orange-t hover:underline">
        <Plus className="h-4 w-4" /> Adicionar linha
      </button>
    </div>
  );
}

export default function Precos({ tipo }: { tipo: Tipo }) {
  const { data } = useCfg(tipo);
  const [cfg, setCfg] = useState<any>(null);
  const [salvando, setSalvando] = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  useEffect(() => { if (data && !cfg) setCfg(structuredClone(data)); }, [data, cfg]);
  if (!cfg) return <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-d7-orange" /></div>;

  const salvar = async () => {
    setSalvando(true);
    try {
      const limpo = { ...cfg };
      if (limpo.planos) limpo.planos = limpo.planos.map((p: any) => ({ ...p, id: p.id || slug(p.nome) }));
      if (limpo.espacos) limpo.espacos = [...limpo.espacos].sort((a: any, b: any) => a.gb - b.gb);
      await salvarCfg(tipo, limpo);
      await qc.invalidateQueries({ queryKey: ['proposta-config', tipo] });
      toast({ title: 'Preços salvos', description: 'As próximas propostas já usam os valores novos.' });
    } catch (e: any) {
      toast({ title: 'Não foi possível salvar', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setSalvando(false);
    }
  };

  const colunasPlano = PLANOS[tipo];
  return (
    <div className="grid gap-5">
      <Bloco
        titulo="Preços"
        sub="Valores usados pelo painel ao montar as propostas. Propostas já salvas não mudam."
        acao={
          <div className="flex gap-2">
            <button type="button" onClick={() => setCfg(structuredClone(CFG_PADRAO[tipo]))} className="inline-flex items-center gap-2 rounded-lg border border-input px-3 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
              <RotateCcw className="h-4 w-4" /> Valores padrão
            </button>
            <button type="button" onClick={salvar} disabled={salvando} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-d7-orange-d disabled:opacity-60">
              {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Salvar preços
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(ROTULOS[tipo]).map(([k, l]) => (
            <label key={k}>
              <span className="mb-1.5 block text-sm font-semibold text-foreground">{l}</span>
              <Input type="number" step="any" min={0} value={cfg.precos?.[k] ?? 0} onChange={(e) => setCfg({ ...cfg, precos: { ...cfg.precos, [k]: Number(e.target.value) } })} />
            </label>
          ))}
          <label>
            <span className="mb-1.5 block text-sm font-semibold text-foreground">Validade padrão da proposta (dias)</span>
            <Input type="number" min={1} max={180} value={cfg.validade_dias ?? 15} onChange={(e) => setCfg({ ...cfg, validade_dias: Number(e.target.value) })} />
          </label>
        </div>
      </Bloco>

      {colunasPlano && (
        <Bloco titulo="Planos" sub={tipo === 'backup' ? 'O espaço de cada plano precisa existir na tabela de espaços abaixo.' : 'Cartões de plano mostrados no editor.'}>
          <Tabela colunas={colunasPlano} linhas={cfg.planos} onChange={(planos) => setCfg({ ...cfg, planos })} novo={() => ({ id: '', nome: 'Novo plano', destaque: false })} />
        </Bloco>
      )}

      {tipo === 'backup' && (
        <Bloco titulo="Espaços e preços" sub="Cada degrau do controle de espaço e o preço mensal dele.">
          <Tabela colunas={[{ k: 'gb', l: 'Espaço (GB)', tipo: 'numero' }, { k: 'preco', l: 'Preço/mês', tipo: 'numero' }]} linhas={cfg.espacos} onChange={(espacos) => setCfg({ ...cfg, espacos })} novo={() => ({ gb: 0, preco: 0 })} />
        </Bloco>
      )}
      {tipo === 'backup' && (
        <Bloco titulo="Servidores inclusos por espaço" sub="Até quantos GB, quantos servidores ou VMs vêm inclusos.">
          <Tabela colunas={[{ k: 'ate_gb', l: 'Até (GB)', tipo: 'numero' }, { k: 'srv', l: 'Servidores inclusos', tipo: 'numero' }]} linhas={cfg.inclusos} onChange={(inclusos) => setCfg({ ...cfg, inclusos })} novo={() => ({ ate_gb: 0, srv: 1 })} />
        </Bloco>
      )}
      {tipo === 'suporte' && (
        <Bloco titulo="Incluso em todos os planos" sub="Um item por linha. Aparece nos cartões de plano e no PDF.">
          <Textarea rows={7} value={(cfg.inclusos || []).join('\n')} onChange={(e) => setCfg({ ...cfg, inclusos: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) })} />
        </Bloco>
      )}
      {tipo === 'servidor' && (
        <Bloco titulo="Modelos e upgrades" sub="Os servidores, memórias, discos e serviços vêm do Catálogo de Servidores.">
          <Link to="/admin/catalogo-servidores" className="inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/60">
            Abrir o Catálogo de Servidores
          </Link>
        </Bloco>
      )}
    </div>
  );
}
