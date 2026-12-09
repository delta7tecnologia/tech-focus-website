/**
 * Propostas Delta7 — modelo único para Backup, Suporte TI, VMs e Servidores.
 * Cálculos puros (sem React), no mesmo formato das páginas públicas de
 * Backup em Nuvem e VPS: plano + "monte seu" + itens + total mensal + implantação.
 */
import { planMonthly, serverConfiguration, type ServerModel, type ServerUpgrade } from '@/lib/serverRental';

export type Tipo = 'backup' | 'suporte' | 'vm' | 'servidor';
export type Status = 'rascunho' | 'enviada' | 'aprovada' | 'recusada';

export const TIPOS: Record<Tipo, { nome: string; curto: string; pdf: string; titulo: string }> = {
  backup: { nome: 'Backup em Nuvem', curto: 'Backup', pdf: 'BACKUP EM NUVEM', titulo: 'Seus dados protegidos com a Delta7' },
  suporte: { nome: 'Suporte de TI', curto: 'Suporte TI', pdf: 'SUPORTE DE TI GERENCIADO', titulo: 'O departamento de TI da sua empresa' },
  vm: { nome: 'Servidores em Nuvem (VMs)', curto: 'VMs', pdf: 'SERVIDORES EM NUVEM', titulo: 'Seu servidor na nuvem da Delta7' },
  servidor: { nome: 'Locação de Servidores', curto: 'Servidores', pdf: 'LOCAÇÃO DE SERVIDORES DELL', titulo: 'Servidor Dell na sua empresa, por mensalidade' },
};

export const STATUS: Record<Status, string> = {
  rascunho: 'Rascunho',
  enviada: 'Enviada',
  aprovada: 'Aprovada',
  recusada: 'Recusada',
};

export interface Cliente {
  nome: string;
  empresa: string;
  cnpj: string;
  email: string;
  whatsapp: string;
  cidade: string;
}
export const CLIENTE_VAZIO: Cliente = { nome: '', empresa: '', cnpj: '', email: '', whatsapp: '', cidade: '' };

export interface Item {
  desc: string;
  qtd: number;
  unit: number;
  total: number;
  incl?: boolean;
}

export interface Calculo {
  itens: Item[];
  bruto: number;
  desconto: number;
  descontoLabel: string;
  mensal: number;
  setup: number;
  /** Linha extra de total (ex.: total no ano, total no contrato). */
  totalExtra: { label: string; valor: number } | null;
  plano: string;
  /** Linhas do quadro "PLANO" no PDF: a primeira vai em negrito. */
  resumo: string[];
  condicoes: string[];
  whats: string;
}

/** Ajustes comuns a todas as propostas: desconto manual dado pelo técnico. */
export interface Comum {
  descontoPct: number;
  /** Implantação combinada com o cliente. Vazio (null) usa o valor padrão da tabela de preços; 0 isenta. */
  setupManual?: number | null;
}

/** Troca a implantação calculada pelo valor combinado com o cliente, quando houver. */
export const comSetupManual = <T extends { setup: number }>(c: T, comum: Comum): T =>
  comum.setupManual == null ? c : { ...c, setup: Math.round(Math.max(0, comum.setupManual) * 100) / 100 };

export const brl = (v: number) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const gb = (v: number) => (v >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' TB' : v + ' GB');
export const r2 = (v: number) => Math.round(v * 100) / 100;
/** Mensalidade + implantação: o que a pessoa paga no primeiro mês. */
export const totalPrimeiroMes = (c: { mensal: number; setup: number }) => r2(c.mensal + c.setup);

const fecharItens = (itens: Item[]) => itens.map((i) => ({ ...i, unit: r2(i.unit), total: r2(i.unit * i.qtd) }));
const somar = (itens: Item[]) => r2(itens.reduce((a, i) => a + i.total, 0));

/** Junta desconto do plano (anual, prazo) com o desconto manual, sem passar de 100%. */
function aplicarDescontos(bruto: number, partes: { label: string; pct: number }[]) {
  const validas = partes.filter((p) => p.pct > 0);
  const pct = Math.min(100, validas.reduce((a, p) => a + p.pct, 0));
  const desconto = r2((bruto * pct) / 100);
  const label = validas.map((p) => `${p.label} (${p.pct.toLocaleString('pt-BR')}%)`).join(' + ');
  return { desconto, label: label ? `Desconto ${label}` : '', mensal: r2(bruto - desconto) };
}

// =====================================================================
// BACKUP EM NUVEM (mesma regra da página backup-nuvem.html)
// =====================================================================
export interface BackupCfg {
  espacos: { gb: number; preco: number }[];
  precos: {
    servidor_extra: number;
    pc: number;
    retencao_pct: number;
    teste_restauracao: number;
    copia_pct: number;
    relatorio: number;
    setup: number;
    desconto_anual_pct: number;
  };
  inclusos: { ate_gb: number; srv: number }[];
  planos: { id: string; nome: string; gb: number; destaque: boolean }[];
  validade_dias: number;
}
export interface BackupState {
  plano: string | null;
  esp: number;
  srv: number;
  pcs: number;
  bill: 'mensal' | 'anual';
  ret: boolean;
  teste: boolean;
  copia: boolean;
  rel: boolean;
}

export const BACKUP_CFG: BackupCfg = {
  espacos: [
    { gb: 250, preco: 89 }, { gb: 500, preco: 149 }, { gb: 1000, preco: 249 }, { gb: 2000, preco: 449 },
    { gb: 3000, preco: 649 }, { gb: 5000, preco: 999 }, { gb: 10000, preco: 1890 }, { gb: 20000, preco: 3590 },
  ],
  precos: { servidor_extra: 30, pc: 15, retencao_pct: 20, teste_restauracao: 90, copia_pct: 50, relatorio: 30, setup: 150, desconto_anual_pct: 10 },
  inclusos: [{ ate_gb: 500, srv: 1 }, { ate_gb: 1000, srv: 2 }, { ate_gb: 3000, srv: 3 }, { ate_gb: 999999, srv: 5 }],
  planos: [
    { id: 'essencial', nome: 'Essencial', gb: 500, destaque: false },
    { id: 'empresa', nome: 'Empresa', gb: 1000, destaque: true },
    { id: 'corporate', nome: 'Corporate', gb: 2000, destaque: false },
    { id: 'enterprise', nome: 'Enterprise', gb: 5000, destaque: false },
  ],
  validade_dias: 15,
};

export const backupInclusos = (cfg: BackupCfg, g: number) => (cfg.inclusos.find((x) => g <= x.ate_gb) || { srv: 1 }).srv;
export const backupPrecoEsp = (cfg: BackupCfg, g: number) => (cfg.espacos.find((x) => x.gb === g) || cfg.espacos[0]).preco;

export const backupInicial = (cfg: BackupCfg): BackupState => {
  const pl = cfg.planos.find((p) => p.destaque) || cfg.planos[0];
  const esp = Math.max(0, cfg.espacos.findIndex((e) => e.gb === pl?.gb));
  return { plano: pl?.id ?? null, esp, srv: 2, pcs: 0, bill: 'mensal', ret: false, teste: false, copia: false, rel: false };
};

export function calcBackup(cfg: BackupCfg, s: BackupState, c: Comum): Calculo {
  const p = cfg.precos;
  const esp = cfg.espacos[Math.min(Math.max(0, s.esp), cfg.espacos.length - 1)];
  const g = esp.gb;
  const base = backupPrecoEsp(cfg, g);
  const inc = backupInclusos(cfg, g);
  const plano = s.plano ? cfg.planos.find((x) => x.id === s.plano) : null;
  const it: Item[] = [];
  it.push({ desc: plano ? `Plano ${plano.nome} · ${gb(g)} de backup` : `Espaço de backup · ${gb(g)}`, qtd: 1, unit: base, total: 0 });
  it.push({ desc: `Servidores e VMs inclusos (${inc})`, qtd: Math.min(s.srv, inc), unit: 0, total: 0, incl: true });
  const extra = Math.max(0, s.srv - inc);
  if (extra) it.push({ desc: 'Servidor ou VM adicional', qtd: extra, unit: p.servidor_extra, total: 0 });
  if (s.pcs) it.push({ desc: 'Computador ou notebook', qtd: s.pcs, unit: p.pc, total: 0 });
  if (s.ret) it.push({ desc: 'Retenção estendida (12 meses)', qtd: 1, unit: (base * p.retencao_pct) / 100, total: 0 });
  if (s.teste) it.push({ desc: 'Teste de restauração mensal', qtd: 1, unit: p.teste_restauracao, total: 0 });
  if (s.copia) it.push({ desc: 'Cópia em segundo local', qtd: 1, unit: (base * p.copia_pct) / 100, total: 0 });
  if (s.rel) it.push({ desc: 'Relatório mensal em PDF', qtd: 1, unit: p.relatorio, total: 0 });
  const itens = fecharItens(it);
  const bruto = somar(itens);
  const anual = s.bill === 'anual';
  const d = aplicarDescontos(bruto, [
    { label: 'plano anual', pct: anual ? p.desconto_anual_pct : 0 },
    { label: 'comercial', pct: c.descontoPct },
  ]);
  const nomePlano = (plano ? `Plano ${plano.nome}` : 'Plano sob medida') + ` · ${gb(g)}`;
  return {
    itens, bruto, desconto: d.desconto, descontoLabel: d.label, mensal: d.mensal, setup: p.setup,
    totalExtra: anual ? { label: 'Total no ano (12 meses)', valor: r2(d.mensal * 12) } : null,
    plano: nomePlano,
    resumo: [
      nomePlano,
      `${s.srv} servidor(es)/VM(s)` + (s.pcs ? ` · ${s.pcs} computador(es)` : ''),
      `Cobrança ${s.bill}` + (anual ? ` (${p.desconto_anual_pct}% de desconto)` : ''),
      'Backup automático diário, criptografado',
    ],
    condicoes: [
      'Backup diário, incremental e completo, criptografado, em servidores no Brasil (LGPD).',
      'Monitoramento 24/7 pela Delta7, portal backup.delta7tecnologia.com.br e resumo semanal por e-mail.',
      'Implantação e configuração feitas pela Delta7, cobradas uma única vez.' + (anual ? ' Plano anual com vigência de 12 meses.' : ''),
    ],
    whats:
      `Backup em Nuvem: ${gb(g)}, ${s.srv} servidor(es)/VM(s)` +
      (s.pcs ? `, ${s.pcs} computador(es)` : '') +
      [s.ret && 'retenção estendida', s.teste && 'teste de restauração', s.copia && 'cópia em segundo local', s.rel && 'relatório mensal']
        .filter(Boolean).map((x) => ', ' + x).join('') +
      `, plano ${s.bill}`,
  };
}

// =====================================================================
// VMs / SERVIDORES EM NUVEM (mesma regra da página orcamento.html)
// =====================================================================
export interface VmCfg {
  precos: { vcpu: number; ram_gb: number; ssd_gb: number; hdd_gb: number; windows_2vcpu: number; backup_100gb: number; gerenciamento: number; setup: number };
  planos: { id: string; nome: string; vcpu: number; ram: number; ssd: number; hdd: number; preco: number; de: number; destaque: boolean }[];
  validade_dias: number;
}
export interface VmState {
  plano: string | null;
  vcpu: number;
  ram: number;
  ssd: number;
  hdd: number;
  so: 'linux' | 'windows';
  qtd: number;
  backup: boolean;
  bkp: number;
  ger: boolean;
}

export const VM_CFG: VmCfg = {
  precos: { vcpu: 25, ram_gb: 12, ssd_gb: 0.6, hdd_gb: 0.25, windows_2vcpu: 45, backup_100gb: 25, gerenciamento: 150, setup: 250 },
  planos: [
    { id: 'start', nome: 'VPS Start', vcpu: 2, ram: 4, ssd: 80, hdd: 0, preco: 149, de: 189, destaque: false },
    { id: 'business', nome: 'VPS Business', vcpu: 4, ram: 8, ssd: 160, hdd: 0, preco: 289, de: 349, destaque: true },
    { id: 'pro', nome: 'VPS Pro', vcpu: 8, ram: 16, ssd: 320, hdd: 0, preco: 549, de: 649, destaque: false },
    { id: 'enterprise', nome: 'VPS Enterprise', vcpu: 16, ram: 32, ssd: 500, hdd: 0, preco: 999, de: 1190, destaque: false },
  ],
  validade_dias: 15,
};

export const VM_LIMITES = {
  vcpu: { min: 1, max: 32, step: 1 },
  ram: { min: 1, max: 128, step: 1 },
  ssd: { min: 20, max: 2000, step: 10 },
  hdd: { min: 0, max: 4000, step: 50 },
  bkp: { min: 100, max: 5000, step: 100 },
};

export const vmInicial = (cfg: VmCfg): VmState => {
  const pl = cfg.planos.find((p) => p.destaque) || cfg.planos[0];
  return { plano: pl?.id ?? null, vcpu: pl?.vcpu ?? 4, ram: pl?.ram ?? 8, ssd: pl?.ssd ?? 160, hdd: pl?.hdd ?? 0, so: 'linux', qtd: 1, backup: true, bkp: 300, ger: true };
};

export function calcVm(cfg: VmCfg, s: VmState, c: Comum): Calculo {
  const p = cfg.precos;
  const q = Math.max(1, s.qtd | 0);
  const plano = s.plano ? cfg.planos.find((x) => x.id === s.plano) : null;
  const it: Item[] = [];
  if (plano) {
    it.push({ desc: `${plano.nome} · ${plano.vcpu} vCPU, ${plano.ram} GB RAM, ${gb(plano.ssd)} SSD`, qtd: q, unit: plano.preco, total: 0 });
  } else {
    it.push({ desc: `Processador · ${s.vcpu} vCPU`, qtd: q, unit: s.vcpu * p.vcpu, total: 0 });
    it.push({ desc: `Memória · ${s.ram} GB RAM`, qtd: q, unit: s.ram * p.ram_gb, total: 0 });
    it.push({ desc: `Disco SSD/NVMe · ${gb(s.ssd)}`, qtd: q, unit: s.ssd * p.ssd_gb, total: 0 });
    if (s.hdd > 0) it.push({ desc: `Disco HDD · ${gb(s.hdd)}`, qtd: q, unit: s.hdd * p.hdd_gb, total: 0 });
  }
  const vcpu = plano ? plano.vcpu : s.vcpu;
  if (s.so === 'windows') {
    const packs = Math.ceil(vcpu / 2);
    it.push({ desc: `Licença Windows Server · ${packs} pacote(s) de 2 vCPU`, qtd: q, unit: packs * p.windows_2vcpu, total: 0 });
  }
  if (s.backup) it.push({ desc: `Backup em Nuvem · ${gb(s.bkp)}`, qtd: q, unit: Math.ceil(s.bkp / 100) * p.backup_100gb, total: 0 });
  if (s.ger) it.push({ desc: 'Gerenciamento e suporte 24/7', qtd: q, unit: p.gerenciamento, total: 0 });
  const itens = fecharItens(it);
  const bruto = somar(itens);
  const d = aplicarDescontos(bruto, [{ label: 'comercial', pct: c.descontoPct }]);
  const conf = plano
    ? `${plano.vcpu} vCPU · ${plano.ram} GB RAM · ${gb(plano.ssd)} SSD`
    : `${s.vcpu} vCPU · ${s.ram} GB RAM · ${gb(s.ssd)} SSD` + (s.hdd ? ` · ${gb(s.hdd)} HDD` : '');
  const nomePlano = plano ? plano.nome : 'Servidor sob medida';
  return {
    itens, bruto, desconto: d.desconto, descontoLabel: d.label, mensal: d.mensal, setup: r2(p.setup * q), totalExtra: null,
    plano: nomePlano,
    resumo: [
      `${nomePlano}${q > 1 ? ` × ${q}` : ''}`,
      conf,
      `Sistema ${s.so === 'windows' ? 'Windows Server' : 'Linux'}`,
      [s.backup && `Backup de ${gb(s.bkp)}`, s.ger && 'gerenciamento 24/7'].filter(Boolean).join(' · ') || 'Sem serviços adicionais',
    ],
    condicoes: [
      'Servidores Dell PowerEdge com CPU, memória e disco dedicados.',
      'Migração e suporte feitos pela equipe Delta7.',
      ...(s.backup ? ['Backup automático diário, criptografado, com acompanhamento em backup.delta7tecnologia.com.br.'] : []),
      ...(s.so === 'windows' ? ['Licença Windows Server calculada por pacotes de 2 vCPU.'] : []),
      'Valores mensais em reais. A implantação é cobrada uma única vez, por servidor.',
    ],
    whats: `Servidor em nuvem: ${q}× ${conf}, ${s.so === 'windows' ? 'Windows' : 'Linux'}` + (s.backup ? `, backup ${gb(s.bkp)}` : '') + (s.ger ? ', gerenciamento 24/7' : ''),
  };
}

// =====================================================================
// SUPORTE DE TI (novo)
// =====================================================================
export interface SuporteCfg {
  planos: { id: string; nome: string; ate: number; preco: number; destaque: boolean }[];
  precos: {
    equip_extra: number;
    srv_windows: number;
    srv_linux: number;
    virtualizacao: number;
    firewall: number;
    ad: number;
    monitoramento: number;
    visita: number;
    hora_tecnica: number;
    setup: number;
    desconto_anual_pct: number;
  };
  inclusos: string[];
  validade_dias: number;
}
export interface SuporteState {
  equip: number;
  srvWin: number;
  srvLinux: number;
  virt: boolean;
  firewall: boolean;
  ad: boolean;
  monitor: boolean;
  visitas: number;
  horas: number;
  bill: 'mensal' | 'anual';
}

export const SUPORTE_CFG: SuporteCfg = {
  planos: [
    { id: 'essencial', nome: 'Essencial', ate: 3, preco: 225, destaque: false },
    { id: 'empresa', nome: 'Empresa', ate: 6, preco: 450, destaque: true },
    { id: 'plus', nome: 'Empresa Plus', ate: 10, preco: 600, destaque: false },
  ],
  precos: {
    equip_extra: 55, srv_windows: 250, srv_linux: 200, virtualizacao: 180, firewall: 200, ad: 250, monitoramento: 120,
    visita: 150, hora_tecnica: 180, setup: 300, desconto_anual_pct: 10,
  },
  inclusos: [
    'Suporte remoto e por telefone ilimitado',
    'Chamados no local em Paragominas',
    'Antivírus gerenciado',
    'Backup de dados automático',
    'Monitoramento 24/7',
    'Relatório mensal de atendimentos',
  ],
  validade_dias: 15,
};

export const suporteInicial = (cfg: SuporteCfg): SuporteState => ({
  equip: (cfg.planos.find((p) => p.destaque) || cfg.planos[0])?.ate ?? 5,
  srvWin: 0, srvLinux: 0, virt: false, firewall: false, ad: false, monitor: false, visitas: 0, horas: 0, bill: 'mensal',
});

/** Plano pelo número de equipamentos: o menor que comporta; acima do maior, o maior + equipamentos extras. */
export function suportePlano(cfg: SuporteCfg, equip: number) {
  const ordenados = [...cfg.planos].sort((a, b) => a.ate - b.ate);
  const plano = ordenados.find((p) => equip <= p.ate) || ordenados[ordenados.length - 1];
  return { plano, extra: Math.max(0, equip - (plano?.ate ?? 0)) };
}

export function calcSuporte(cfg: SuporteCfg, s: SuporteState, c: Comum): Calculo {
  const p = cfg.precos;
  const equip = Math.max(1, s.equip | 0);
  const { plano, extra } = suportePlano(cfg, equip);
  const it: Item[] = [];
  it.push({ desc: `Plano ${plano.nome} · até ${plano.ate} computadores ou notebooks`, qtd: 1, unit: plano.preco, total: 0 });
  if (extra) it.push({ desc: 'Computador ou notebook adicional', qtd: extra, unit: p.equip_extra, total: 0 });
  if (s.srvWin) it.push({ desc: 'Suporte a servidor Windows Server', qtd: s.srvWin, unit: p.srv_windows, total: 0 });
  if (s.srvLinux) it.push({ desc: 'Suporte a servidor Linux', qtd: s.srvLinux, unit: p.srv_linux, total: 0 });
  if (s.virt) it.push({ desc: 'Gestão de virtualização', qtd: 1, unit: p.virtualizacao, total: 0 });
  if (s.firewall) it.push({ desc: 'Gestão de firewall e rede', qtd: 1, unit: p.firewall, total: 0 });
  if (s.ad) it.push({ desc: 'Gestão de usuários e domínio', qtd: 1, unit: p.ad, total: 0 });
  if (s.monitor) it.push({ desc: 'Monitoramento avançado de servidores e links', qtd: 1, unit: p.monitoramento, total: 0 });
  if (s.visitas) it.push({ desc: 'Visita técnica programada por mês', qtd: s.visitas, unit: p.visita, total: 0 });
  if (s.horas) it.push({ desc: 'Pacote de horas técnicas para projetos', qtd: s.horas, unit: p.hora_tecnica, total: 0 });
  const itens = fecharItens(it);
  const bruto = somar(itens);
  const anual = s.bill === 'anual';
  const d = aplicarDescontos(bruto, [
    { label: 'contrato anual', pct: anual ? p.desconto_anual_pct : 0 },
    { label: 'comercial', pct: c.descontoPct },
  ]);
  const srv = s.srvWin + s.srvLinux;
  return {
    itens, bruto, desconto: d.desconto, descontoLabel: d.label, mensal: d.mensal, setup: p.setup,
    totalExtra: anual ? { label: 'Total no ano (12 meses)', valor: r2(d.mensal * 12) } : null,
    plano: `Plano ${plano.nome}`,
    resumo: [
      `Plano ${plano.nome}`,
      `${equip} computador(es) ou notebook(s)` + (srv ? ` · ${srv} servidor(es)` : ''),
      `Contrato ${s.bill}` + (anual ? ` (${p.desconto_anual_pct}% de desconto)` : ''),
      'Atendimento remoto, por telefone e no local',
    ],
    condicoes: [
      'Incluso no plano: ' + cfg.inclusos.map((x, i) => (i === 0 ? x : x.charAt(0).toLowerCase() + x.slice(1))).join('; ') + '.',
      'Atendimento em horário comercial, de segunda a sexta, com SLA médio de 3 horas no local.',
      `Fora do escopo: hardware, licenças de software, cabeamento e projetos, cobrados à parte (hora técnica ${brl(p.hora_tecnica)}).`,
      'Inventário e implantação feitos pela Delta7, cobrados uma única vez.' + (anual ? ' Contrato anual com vigência de 12 meses.' : ''),
    ],
    whats: `Suporte de TI: plano ${plano.nome}, ${equip} computador(es)` + (srv ? `, ${srv} servidor(es)` : '') + `, contrato ${s.bill}`,
  };
}

// =====================================================================
// LOCAÇÃO DE SERVIDORES (nova, usa o Catálogo de Servidores do Admin)
// =====================================================================
export interface ServidorCfg {
  precos: { setup_servidor: number; hospedagem: number; gerenciamento: number };
  prazos: number[];
  validade_dias: number;
}
export interface ServidorLinha {
  uid: string;
  modelId: string;
  qtd: number;
  upgrades: { id: string; qtd: number }[];
}
export interface ServidorState {
  modalidade: 'on_premise' | 'dedicado';
  prazo: number;
  ger: boolean;
  linhas: ServidorLinha[];
}

export const SERVIDOR_CFG: ServidorCfg = {
  precos: { setup_servidor: 450, hospedagem: 180, gerenciamento: 150 },
  prazos: [12, 24, 36],
  validade_dias: 15,
};

export const servidorInicial = (): ServidorState => ({ modalidade: 'on_premise', prazo: 36, ger: true, linhas: [] });

export interface Catalogo {
  modelos: ServerModel[];
  upgrades: ServerUpgrade[];
}

/** Mensalidade de 36 meses de um servidor montado (modelo + upgrades mensais). */
export function servidorBase36(m: ServerModel, ups: { u: ServerUpgrade; qtd: number }[]) {
  return Number(m.mensalidade_base || 0) + ups.filter((x) => x.u.tipo_cobranca === 'mensal').reduce((a, x) => a + Number(x.u.mensalidade || 0) * x.qtd, 0);
}

export function calcServidor(cfg: ServidorCfg, cat: Catalogo, s: ServidorState, c: Comum): Calculo {
  const p = cfg.precos;
  const it: Item[] = [];
  let unicos = 0;
  let maquinas = 0;
  for (const l of s.linhas) {
    const m = cat.modelos.find((x) => x.id === l.modelId);
    if (!m) continue;
    const q = Math.max(1, l.qtd | 0);
    maquinas += q;
    const ups = l.upgrades
      .map((x) => ({ u: cat.upgrades.find((u) => u.id === x.id)!, qtd: Math.max(1, x.qtd | 0) }))
      .filter((x) => x.u);
    const conf = serverConfiguration({ id: l.uid, model: m, quantidade: q, upgrades: ups.map((x) => ({ ...x.u, quantidade: x.qtd })), mensalidade: 0 });
    it.push({ desc: `${m.nome} · ${conf}`, qtd: q, unit: planMonthly(servidorBase36(m, ups), s.prazo), total: 0 });
    // cobrança única do catálogo (mesma regra das propostas antigas: valor no campo mensalidade)
    unicos += ups.filter((x) => x.u.tipo_cobranca === 'unica').reduce((a, x) => a + Number(x.u.mensalidade || 0) * x.qtd, 0) * q;
  }
  if (maquinas && s.modalidade === 'dedicado') it.push({ desc: 'Hospedagem no datacenter Delta7 (energia, link e climatização)', qtd: maquinas, unit: p.hospedagem, total: 0 });
  if (maquinas && s.ger) it.push({ desc: 'Monitoramento e gerenciamento 24/7', qtd: maquinas, unit: p.gerenciamento, total: 0 });
  const itens = fecharItens(it);
  const bruto = somar(itens);
  const d = aplicarDescontos(bruto, [{ label: 'comercial', pct: c.descontoPct }]);
  const onde = s.modalidade === 'dedicado' ? 'hospedado na Delta7' : 'instalado na sua empresa';
  return {
    itens, bruto, desconto: d.desconto, descontoLabel: d.label, mensal: d.mensal,
    setup: r2(p.setup_servidor * maquinas + unicos),
    totalExtra: maquinas ? { label: `Total no contrato (${s.prazo} meses)`, valor: r2(d.mensal * s.prazo) } : null,
    plano: `${maquinas} servidor(es) Dell`,
    resumo: [
      `${maquinas} servidor(es) Dell PowerEdge`,
      `Servidor ${onde}`,
      `Contrato de ${s.prazo} meses`,
      s.ger ? 'Com monitoramento e gerenciamento 24/7' : 'Sem gerenciamento mensal',
    ],
    condicoes: [
      'Equipamentos novos com garantia oficial Dell durante todo o contrato; peças e substituição inclusas.',
      s.modalidade === 'dedicado'
        ? 'Servidor exclusivo hospedado na infraestrutura Delta7, com energia, link e climatização.'
        : 'Os equipamentos permanecem de propriedade da Delta7 e devem ficar em local com energia estabilizada e climatização.',
      `Prazo mínimo de ${s.prazo} meses, com reajuste anual pelo IPCA.`,
      'Instalação, configuração e migração feitas pela Delta7, cobradas uma única vez.',
    ],
    whats: `Locação de servidores: ${maquinas} servidor(es) Dell, ${onde}, contrato de ${s.prazo} meses`,
  };
}

// =====================================================================
// Pedidos feitos nas páginas públicas (Backup e VPS) → estado do editor
// =====================================================================
export interface PedidoSite {
  id: string;
  numero: string;
  /** Pedidos das páginas /orcamento/* do próprio site trazem o tipo e o estado do configurador. */
  tipo?: Tipo | null;
  origem?: 'site' | 'externo';
  produto: string | null;
  nome: string;
  empresa: string;
  email: string;
  whatsapp: string;
  cnpj: string | null;
  cidade: string | null;
  obs: string | null;
  config: Record<string, any>;
  mensal: number;
  setup: number;
  status: string;
  created_at: string;
}

export const pedidoTipo = (p: PedidoSite): Tipo => p.tipo || (p.produto === 'backup' ? 'backup' : 'vm');

export function pedidoParaEstado(p: PedidoSite, tipo: Tipo, cfgBackup: BackupCfg, cfgVm: VmCfg): any {
  const c = p.config || {};
  // Pedido feito no simulador do próprio site: o estado já vem pronto.
  if (c.estado && typeof c.estado === 'object') return c.estado;
  if (tipo === 'backup') {
    const base = backupInicial(cfgBackup);
    const idx = cfgBackup.espacos.findIndex((e) => e.gb === Number(c.espaco_gb));
    return {
      ...base,
      plano: cfgBackup.planos.some((x) => x.id === c.plano) ? c.plano : null,
      esp: idx >= 0 ? idx : base.esp,
      srv: Number(c.srv) || base.srv,
      pcs: Number(c.pcs) || 0,
      bill: c.bill === 'anual' ? 'anual' : 'mensal',
      ret: !!c.ret, teste: !!c.teste, copia: !!c.copia, rel: !!c.rel,
    };
  }
  const base = vmInicial(cfgVm);
  return {
    ...base,
    plano: cfgVm.planos.some((x) => x.id === c.plano) ? c.plano : null,
    vcpu: Number(c.vcpu) || base.vcpu,
    ram: Number(c.ram) || base.ram,
    ssd: Number(c.ssd) || base.ssd,
    hdd: Number(c.hdd) || 0,
    so: c.so === 'windows' ? 'windows' : 'linux',
    qtd: Number(c.qtd) || 1,
    backup: c.backup !== false,
    bkp: Number(c.bkp) || base.bkp,
    ger: c.ger !== false,
  };
}

/** Junta o que está salvo no banco com os valores padrão (o banco pode ter só parte dos campos). */
export function mesclarCfg<T extends Record<string, any>>(padrao: T, salvo: any): T {
  if (!salvo || typeof salvo !== 'object') return padrao;
  const out: any = { ...padrao, ...salvo };
  if (padrao.precos) out.precos = { ...padrao.precos, ...(salvo.precos || {}) };
  return out as T;
}

export const CFG_PADRAO = { backup: BACKUP_CFG, suporte: SUPORTE_CFG, vm: VM_CFG, servidor: SERVIDOR_CFG };
