import React from 'react';
import { Server, Trash2 } from 'lucide-react';
import { isUpgradeCompatible, planMonthly } from '@/lib/serverRental';
import {
  backupInclusos, backupPrecoEsp, brl, gb, r2, servidorBase36, suportePlano, VM_LIMITES,
  type BackupCfg, type BackupState, type Catalogo, type ServidorCfg, type ServidorState, type SuporteCfg, type SuporteState,
  type VmCfg, type VmState,
} from './modelo';
import { Bloco, Deslizante, Opcao, Planos, Quantidade, Segmentado } from './ui';

type Set<S> = (fn: (s: S) => S) => void;

// =====================================================================
// BACKUP
// =====================================================================
export function ConfBackup({ cfg, s, set }: { cfg: BackupCfg; s: BackupState; set: Set<BackupState> }) {
  const p = cfg.precos;
  const g = cfg.espacos[Math.min(s.esp, cfg.espacos.length - 1)]?.gb ?? 0;
  const base = backupPrecoEsp(cfg, g);
  const inc = backupInclusos(cfg, g);
  const anual = s.bill === 'anual';
  const escolher = (id: string) => {
    const pl = cfg.planos.find((x) => x.id === id);
    if (!pl) return;
    const idx = cfg.espacos.findIndex((e) => e.gb === pl.gb);
    set((x) => ({ ...x, plano: pl.id, esp: idx < 0 ? 0 : idx, srv: Math.max(x.srv, 1) }));
  };
  return (
    <>
      <Bloco
        n={1}
        titulo="Escolha o plano"
        sub="Ou ajuste o espaço logo abaixo para montar sob medida."
        acao={<Segmentado opcoes={[{ v: 'mensal', l: 'Mensal' }, { v: 'anual', l: `Anual −${p.desconto_anual_pct}%` }]} valor={s.bill} onChange={(v) => set((x) => ({ ...x, bill: v }))} />}
      >
        <Planos
          ativo={s.plano}
          onEscolher={escolher}
          planos={cfg.planos.map((pl) => {
            const v = backupPrecoEsp(cfg, pl.gb);
            const pv = anual ? r2(v * (1 - p.desconto_anual_pct / 100)) : v;
            return {
              id: pl.id, nome: pl.nome, sub: `${gb(pl.gb)} de backup`, preco: pv, destaque: pl.destaque,
              rodape: anual ? `economia de ${brl(r2((v - pv) * 12))}/ano` : undefined,
              itens: [`${backupInclusos(cfg, pl.gb)} servidor(es) ou VM(s) inclusos`, 'Backup automático diário', 'Criptografia e servidores no Brasil', 'Monitoramento 24/7'],
            };
          })}
        />
      </Bloco>

      <Bloco n={2} titulo="Monte o backup" sub="Espaço, máquinas protegidas e serviços adicionais.">
        <div className="grid gap-6">
          <Deslizante
            rotulo="Espaço de backup"
            mostra={`${gb(g)} · ${brl(base)}/mês`}
            valor={s.esp}
            min={0}
            max={cfg.espacos.length - 1}
            onChange={(v) => set((x) => ({ ...x, esp: v, plano: null }))}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Quantidade rotulo="Servidores e VMs" valor={s.srv} min={1} max={50} onChange={(v) => set((x) => ({ ...x, srv: v }))} dica={`${inc} incluso(s) no espaço escolhido. Adicional: ${brl(p.servidor_extra)}/mês.`} />
            <Quantidade rotulo="Computadores e notebooks" valor={s.pcs} max={500} onChange={(v) => set((x) => ({ ...x, pcs: v }))} dica={`${brl(p.pc)}/mês por equipamento.`} />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Opcao titulo="Retenção estendida" desc="Histórico de 12 meses" preco={`+${p.retencao_pct}% do espaço`} ligado={s.ret} onChange={(v) => set((x) => ({ ...x, ret: v }))} />
            <Opcao titulo="Teste de restauração mensal" desc="Validação com relatório" preco={`${brl(p.teste_restauracao)}/mês`} ligado={s.teste} onChange={(v) => set((x) => ({ ...x, teste: v }))} />
            <Opcao titulo="Cópia em segundo local" desc="Mais uma cópia, em outro datacenter" preco={`+${p.copia_pct}% do espaço`} ligado={s.copia} onChange={(v) => set((x) => ({ ...x, copia: v }))} />
            <Opcao titulo="Relatório mensal em PDF" desc="Para a diretoria e auditoria" preco={`${brl(p.relatorio)}/mês`} ligado={s.rel} onChange={(v) => set((x) => ({ ...x, rel: v }))} />
          </div>
        </div>
      </Bloco>
    </>
  );
}

// =====================================================================
// VMs
// =====================================================================
export function ConfVm({ cfg, s, set }: { cfg: VmCfg; s: VmState; set: Set<VmState> }) {
  const p = cfg.precos;
  const livre = (patch: Partial<VmState>) => set((x) => ({ ...x, ...patch, plano: null }));
  const escolher = (id: string) => {
    const pl = cfg.planos.find((x) => x.id === id);
    if (pl) set((x) => ({ ...x, plano: pl.id, vcpu: pl.vcpu, ram: pl.ram, ssd: pl.ssd, hdd: pl.hdd }));
  };
  return (
    <>
      <Bloco n={1} titulo="Escolha o plano" sub="Planos prontos, ou mexa nos recursos para montar sob medida.">
        <Planos
          ativo={s.plano}
          onEscolher={escolher}
          planos={cfg.planos.map((pl) => ({
            id: pl.id, nome: pl.nome, sub: `${pl.vcpu} vCPU · ${pl.ram} GB RAM`, preco: pl.preco, de: pl.de, destaque: pl.destaque,
            itens: [`${gb(pl.ssd)} SSD/NVMe`, 'Servidores Dell PowerEdge', 'Datacenter no Brasil'],
          }))}
        />
      </Bloco>

      <Bloco n={2} titulo="Monte o servidor" sub={s.plano ? 'Mexer nos recursos troca o plano por uma configuração sob medida.' : 'Configuração sob medida.'}>
        <div className="grid gap-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Deslizante rotulo="Processador" mostra={`${s.vcpu} vCPU`} valor={s.vcpu} {...VM_LIMITES.vcpu} onChange={(v) => livre({ vcpu: v })} dica={`${brl(p.vcpu)} por vCPU`} />
            <Deslizante rotulo="Memória" mostra={`${s.ram} GB`} valor={s.ram} {...VM_LIMITES.ram} onChange={(v) => livre({ ram: v })} dica={`${brl(p.ram_gb)} por GB`} />
            <Deslizante rotulo="Disco SSD/NVMe" mostra={gb(s.ssd)} valor={s.ssd} {...VM_LIMITES.ssd} onChange={(v) => livre({ ssd: v })} dica={`${brl(p.ssd_gb)} por GB`} />
            <Deslizante rotulo="Disco HDD" mostra={s.hdd ? gb(s.hdd) : 'Nenhum'} valor={s.hdd} {...VM_LIMITES.hdd} onChange={(v) => livre({ hdd: v })} dica={`${brl(p.hdd_gb)} por GB`} />
          </div>
          <div className="flex flex-wrap items-end gap-6">
            <Segmentado rotulo="Sistema" opcoes={[{ v: 'linux', l: 'Linux' }, { v: 'windows', l: 'Windows Server' }]} valor={s.so} onChange={(v) => set((x) => ({ ...x, so: v }))} />
            <Quantidade rotulo="Quantidade de servidores" valor={s.qtd} min={1} max={50} onChange={(v) => set((x) => ({ ...x, qtd: v }))} />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Opcao titulo="Backup em Nuvem" desc={`${gb(s.bkp)} por servidor`} preco={`${brl(p.backup_100gb)}/100 GB`} ligado={s.backup} onChange={(v) => set((x) => ({ ...x, backup: v }))} />
            <Opcao titulo="Gerenciamento e suporte 24/7" desc="Atualizações, monitoramento e chamados" preco={`${brl(p.gerenciamento)}/mês`} ligado={s.ger} onChange={(v) => set((x) => ({ ...x, ger: v }))} />
          </div>
          {s.backup && (
            <Deslizante rotulo="Espaço de backup por servidor" mostra={gb(s.bkp)} valor={s.bkp} {...VM_LIMITES.bkp} onChange={(v) => set((x) => ({ ...x, bkp: v }))} />
          )}
        </div>
      </Bloco>
    </>
  );
}

// =====================================================================
// SUPORTE DE TI
// =====================================================================
export function ConfSuporte({ cfg, s, set }: { cfg: SuporteCfg; s: SuporteState; set: Set<SuporteState> }) {
  const p = cfg.precos;
  const { plano, extra } = suportePlano(cfg, s.equip);
  const anual = s.bill === 'anual';
  return (
    <>
      <Bloco
        n={1}
        titulo="Escolha o plano"
        sub="O plano acompanha a quantidade de computadores e notebooks."
        acao={<Segmentado opcoes={[{ v: 'mensal', l: 'Mensal' }, { v: 'anual', l: `Anual −${p.desconto_anual_pct}%` }]} valor={s.bill} onChange={(v) => set((x) => ({ ...x, bill: v }))} />}
      >
        <Planos
          ativo={plano?.id ?? null}
          onEscolher={(id) => {
            const pl = cfg.planos.find((x) => x.id === id);
            if (pl) set((x) => ({ ...x, equip: pl.ate }));
          }}
          planos={[...cfg.planos].sort((a, b) => a.ate - b.ate).map((pl, i, arr) => {
            const de = i === 0 ? 1 : arr[i - 1].ate + 1;
            const pv = anual ? r2(pl.preco * (1 - p.desconto_anual_pct / 100)) : pl.preco;
            return {
              id: pl.id, nome: pl.nome, sub: de === pl.ate ? `${pl.ate} equipamento` : `${i === 0 ? 'Até' : `${de} a`} ${pl.ate} equipamentos`,
              preco: pv, destaque: pl.destaque, rodape: anual ? `economia de ${brl(r2((pl.preco - pv) * 12))}/ano` : undefined,
              itens: cfg.inclusos.slice(0, 4),
            };
          })}
        />
      </Bloco>

      <Bloco n={2} titulo="Monte o suporte" sub="Equipamentos, servidores e serviços de gestão.">
        <div className="grid gap-6">
          <div className="grid gap-5 sm:grid-cols-3">
            <Quantidade
              rotulo="Computadores e notebooks"
              valor={s.equip}
              min={1}
              max={500}
              onChange={(v) => set((x) => ({ ...x, equip: v }))}
              dica={extra ? `Plano ${plano.nome} + ${extra} adicional(is) a ${brl(p.equip_extra)}/mês.` : `Plano ${plano.nome}.`}
            />
            <Quantidade rotulo="Servidores Windows" valor={s.srvWin} max={50} onChange={(v) => set((x) => ({ ...x, srvWin: v }))} dica={`${brl(p.srv_windows)}/mês cada.`} />
            <Quantidade rotulo="Servidores Linux" valor={s.srvLinux} max={50} onChange={(v) => set((x) => ({ ...x, srvLinux: v }))} dica={`${brl(p.srv_linux)}/mês cada.`} />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Opcao titulo="Gestão de virtualização" desc="Hosts e máquinas virtuais" preco={`${brl(p.virtualizacao)}/mês`} ligado={s.virt} onChange={(v) => set((x) => ({ ...x, virt: v }))} />
            <Opcao titulo="Gestão de firewall e rede" desc="Regras, VPN, Wi-Fi e switches" preco={`${brl(p.firewall)}/mês`} ligado={s.firewall} onChange={(v) => set((x) => ({ ...x, firewall: v }))} />
            <Opcao titulo="Gestão de usuários e domínio" desc="Contas, senhas, grupos e permissões" preco={`${brl(p.ad)}/mês`} ligado={s.ad} onChange={(v) => set((x) => ({ ...x, ad: v }))} />
            <Opcao titulo="Monitoramento avançado" desc="Servidores, links e serviços críticos" preco={`${brl(p.monitoramento)}/mês`} ligado={s.monitor} onChange={(v) => set((x) => ({ ...x, monitor: v }))} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Quantidade rotulo="Visitas programadas por mês" valor={s.visitas} max={20} onChange={(v) => set((x) => ({ ...x, visitas: v }))} dica={`${brl(p.visita)} por visita.`} />
            <Quantidade rotulo="Horas técnicas por mês (projetos)" valor={s.horas} max={100} onChange={(v) => set((x) => ({ ...x, horas: v }))} dica={`${brl(p.hora_tecnica)} por hora.`} />
          </div>
        </div>
      </Bloco>
    </>
  );
}

// =====================================================================
// LOCAÇÃO DE SERVIDORES
// =====================================================================
const CATEGORIAS: Record<string, string> = {
  memoria: 'Memória', armazenamento: 'Armazenamento', rede: 'Rede', energia: 'Energia', licenca: 'Licenças', servico: 'Serviços',
};

export function ConfServidor({ cfg, cat, s, set }: { cfg: ServidorCfg; cat: Catalogo; s: ServidorState; set: Set<ServidorState> }) {
  const p = cfg.precos;
  const adicionar = (modelId: string) =>
    set((x) => ({ ...x, linhas: [...x.linhas, { uid: Math.random().toString(36).slice(2, 9), modelId, qtd: 1, upgrades: [] }] }));
  const mudarLinha = (uid: string, fn: (l: ServidorState['linhas'][number]) => ServidorState['linhas'][number]) =>
    set((x) => ({ ...x, linhas: x.linhas.map((l) => (l.uid === uid ? fn(l) : l)) }));

  return (
    <>
      <Bloco
        n={1}
        titulo="Escolha os servidores"
        sub="Modelos do Catálogo de Servidores. Clique para adicionar à proposta."
        acao={<Segmentado opcoes={cfg.prazos.map((m) => ({ v: m, l: `${m} meses` }))} valor={s.prazo} onChange={(v) => set((x) => ({ ...x, prazo: v }))} />}
      >
        {cat.modelos.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Nenhum modelo ativo no Catálogo de Servidores. Cadastre os modelos no Admin, em Catálogo de Servidores.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {cat.modelos.map((m) => {
              const n = s.linhas.filter((l) => l.modelId === m.id).reduce((a, l) => a + l.qtd, 0);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => adicionar(m.id)}
                  className="flex flex-col rounded-xl border border-border bg-background/40 p-4 text-left transition-colors hover:border-primary/60"
                >
                  <span className="mb-1 flex items-center justify-between gap-2">
                    <b className="text-foreground">{m.nome}</b>
                    {n > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">{n} na proposta</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">{[m.cpu, `${m.ram_base_gb} GB`, m.storage_base].filter(Boolean).join(' · ')}</span>
                  <span className="mt-2 text-xl font-extrabold text-foreground">
                    {brl(planMonthly(Number(m.mensalidade_base), s.prazo))}
                    <small className="ml-0.5 text-xs font-medium text-muted-foreground">/mês em {s.prazo} meses</small>
                  </span>
                  <span className="mt-2 text-xs font-semibold text-d7-orange-t">+ Adicionar</span>
                </button>
              );
            })}
          </div>
        )}
      </Bloco>

      <Bloco n={2} titulo="Monte cada servidor" sub="Quantidade, memória, discos e serviços de cada máquina.">
        <div className="grid gap-5">
          <div className="flex flex-wrap gap-6">
            <Segmentado
              rotulo="Onde o servidor fica"
              opcoes={[{ v: 'on_premise', l: 'Na empresa do cliente' }, { v: 'dedicado', l: 'Hospedado na Delta7' }]}
              valor={s.modalidade}
              onChange={(v) => set((x) => ({ ...x, modalidade: v, linhas: x.linhas.map((l) => ({ ...l, upgrades: [] })) }))}
            />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Opcao titulo="Monitoramento e gerenciamento 24/7" desc="Por servidor" preco={`${brl(p.gerenciamento)}/mês`} ligado={s.ger} onChange={(v) => set((x) => ({ ...x, ger: v }))} />
            {s.modalidade === 'dedicado' && (
              <div className="rounded-xl border border-border bg-background/40 p-3.5 text-sm text-d7-soft">
                Hospedagem no datacenter Delta7: <b className="text-foreground">{brl(p.hospedagem)}/mês</b> por servidor.
              </div>
            )}
          </div>

          {s.linhas.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              <Server className="mx-auto mb-2 h-6 w-6" />
              Escolha um modelo acima para começar.
            </p>
          )}

          {s.linhas.map((l, idx) => {
            const m = cat.modelos.find((x) => x.id === l.modelId);
            if (!m) return null;
            const compat = cat.upgrades.filter((u) => isUpgradeCompatible(u, m, s.modalidade));
            const grupos = Object.entries(
              compat.reduce<Record<string, typeof compat>>((a, u) => ((a[u.categoria] ||= []).push(u), a), {}),
            );
            const escolhidos = l.upgrades
              .map((x) => ({ u: cat.upgrades.find((u) => u.id === x.id)!, qtd: x.qtd }))
              .filter((x) => x.u);
            const mensal = planMonthly(servidorBase36(m, escolhidos), s.prazo);
            return (
              <div key={l.uid} className="rounded-xl border border-border bg-background/40 p-4">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-d7-orange-t">Servidor {idx + 1}</span>
                    <h4 className="font-bold text-foreground">{m.nome}</h4>
                    <p className="text-xs text-muted-foreground">{m.cpu} · {m.ram_base_gb} GB · {m.storage_base}</p>
                  </div>
                  <div className="flex items-end gap-3">
                    <Quantidade rotulo="Quantidade" valor={l.qtd} min={1} max={50} onChange={(v) => mudarLinha(l.uid, (x) => ({ ...x, qtd: v }))} />
                    <button
                      type="button"
                      onClick={() => set((x) => ({ ...x, linhas: x.linhas.filter((y) => y.uid !== l.uid) }))}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-input text-muted-foreground hover:border-red-500/50 hover:text-red-400"
                      aria-label={`Remover ${m.nome}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {grupos.length > 0 && (
                  <div className="grid gap-4">
                    {grupos.map(([catNome, ups]) => (
                      <div key={catNome}>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{CATEGORIAS[catNome] || catNome}</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {ups.map((u) => {
                            const sel = l.upgrades.find((x) => x.id === u.id);
                            return (
                              <div key={u.id} className="flex items-center gap-2">
                                <div className="flex-1">
                                  <Opcao
                                    titulo={u.nome}
                                    preco={u.tipo_cobranca === 'mensal' ? `+${brl(Number(u.mensalidade))}/mês` : `${brl(Number(u.mensalidade))} único`}
                                    ligado={!!sel}
                                    onChange={(on) =>
                                      mudarLinha(l.uid, (x) => ({
                                        ...x,
                                        upgrades: on
                                          ? [...x.upgrades.filter((y) => catNome !== 'memoria' || cat.upgrades.find((z) => z.id === y.id)?.categoria !== 'memoria'), { id: u.id, qtd: 1 }]
                                          : x.upgrades.filter((y) => y.id !== u.id),
                                      }))
                                    }
                                  />
                                </div>
                                {sel && u.permite_quantidade && (
                                  <input
                                    type="number"
                                    min={1}
                                    max={24}
                                    value={sel.qtd}
                                    aria-label={`Quantidade de ${u.nome}`}
                                    onChange={(e) =>
                                      mudarLinha(l.uid, (x) => ({
                                        ...x,
                                        upgrades: x.upgrades.map((y) => (y.id === u.id ? { ...y, qtd: Math.max(1, Math.min(24, Number(e.target.value) || 1)) } : y)),
                                      }))
                                    }
                                    className="h-10 w-16 rounded-lg border border-input bg-background/40 text-center text-sm font-semibold text-foreground"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-4 text-right text-sm text-muted-foreground">
                  Mensalidade por servidor: <b className="text-foreground">{brl(mensal)}</b>
                </p>
              </div>
            );
          })}
        </div>
      </Bloco>
    </>
  );
}
