import { describe, it } from 'vitest';
import { deepStrictEqual as igual, ok } from 'node:assert';

const contem = (obj: Record<string, unknown>, parte: Record<string, unknown>) => Object.entries(parte).forEach(([k, v]) => igual(obj[k], v));
import {
  totalPrimeiroMes,
  comSetupManual,
  BACKUP_CFG, SUPORTE_CFG, VM_CFG, SERVIDOR_CFG, backupInicial, calcBackup, calcServidor, calcSuporte, calcVm, suportePlano, vmInicial,
} from './modelo';

const semDesc = { descontoPct: 0 };

describe('backup (mesma regra da página pública)', () => {
  it('plano Empresa: 1 TB, 2 servidores inclusos', () => {
    const r = calcBackup(BACKUP_CFG, backupInicial(BACKUP_CFG), semDesc);
    igual(r.mensal, 249);
    igual(r.setup, 150);
    contem(r.itens[1] as any, { incl: true, qtd: 2 });
  });
  it('adicionais, servidor extra e anual com 10%', () => {
    const s = { ...backupInicial(BACKUP_CFG), srv: 4, pcs: 3, ret: true, teste: true, bill: 'anual' as const };
    const r = calcBackup(BACKUP_CFG, s, semDesc);
    // 249 + 2*30 + 3*15 + 49,80 + 90 = 493,80 ; -10% = 444,42
    igual(r.bruto, 493.8);
    igual(r.mensal, 444.42);
    igual(r.totalExtra?.valor, 5333.04);
  });
  it('desconto comercial soma com o anual', () => {
    const s = { ...backupInicial(BACKUP_CFG), bill: 'anual' as const };
    const r = calcBackup(BACKUP_CFG, s, { descontoPct: 5 });
    igual(r.desconto, 37.35);
    ok(String(r.descontoLabel).includes('plano anual'));
    ok(String(r.descontoLabel).includes('comercial'));
  });
});

describe('VMs (mesma regra da página pública)', () => {
  it('plano Business com backup 300 GB e gerenciamento', () => {
    const r = calcVm(VM_CFG, vmInicial(VM_CFG), semDesc);
    igual(r.mensal, 289 + 75 + 150);
    igual(r.setup, 250);
  });
  it('sob medida, Windows e 2 servidores', () => {
    const s = { ...vmInicial(VM_CFG), plano: null, vcpu: 3, ram: 6, ssd: 100, hdd: 0, so: 'windows' as const, qtd: 2, backup: false, ger: false };
    const r = calcVm(VM_CFG, s, semDesc);
    // (75 + 72 + 60 + 2*45) * 2 = 594
    igual(r.mensal, 594);
    igual(r.setup, 500);
  });
});

describe('suporte de TI', () => {
  it('escolhe o plano pelo número de equipamentos', () => {
    igual(suportePlano(SUPORTE_CFG, 2).plano.id, 'essencial');
    igual(suportePlano(SUPORTE_CFG, 4).plano.id, 'empresa');
    igual(suportePlano(SUPORTE_CFG, 10).plano.id, 'plus');
    contem(suportePlano(SUPORTE_CFG, 14) as any, { extra: 4 });
  });
  it('14 equipamentos, 1 servidor Windows e firewall', () => {
    const r = calcSuporte(SUPORTE_CFG, { equip: 14, srvWin: 1, srvLinux: 0, virt: false, firewall: true, ad: false, monitor: false, visitas: 0, horas: 0, bill: 'mensal' }, semDesc);
    igual(r.mensal, 600 + 4 * 55 + 250 + 200);
    igual(r.setup, 300);
  });
});

describe('locação de servidores', () => {
  const modelo: any = { id: 'm1', nome: 'PowerEdge R650', cpu: 'Xeon Silver', ram_base_gb: 32, padrao_memoria: 'DDR4', storage_base: '2x SSD 480GB', mensalidade_base: 600, ativo: true };
  const mem: any = { id: 'u1', categoria: 'memoria', nome: '+32GB', mensalidade: 80, tipo_cobranca: 'mensal', capacidade_gb: 32, ativo: true };
  const lic: any = { id: 'u2', categoria: 'licenca', nome: 'Windows Server', mensalidade: 1200, tipo_cobranca: 'unica', ativo: true };
  const cat = { modelos: [modelo], upgrades: [mem, lic] };
  it('36 meses no cliente com gerenciamento', () => {
    const r = calcServidor(SERVIDOR_CFG, cat, { modalidade: 'on_premise', prazo: 36, ger: true, linhas: [{ uid: 'a', modelId: 'm1', qtd: 2, upgrades: [{ id: 'u1', qtd: 1 }, { id: 'u2', qtd: 1 }] }] }, semDesc);
    contem(r.itens[0] as any, { qtd: 2, unit: 680 });
    igual(r.mensal, 2 * 680 + 2 * 150);
    igual(r.setup, 2 * 450 + 2 * 1200);
    igual(r.totalExtra?.valor, r.mensal * 36);
  });
  it('12 meses hospedado custa mais e cobra hospedagem', () => {
    const r = calcServidor(SERVIDOR_CFG, cat, { modalidade: 'dedicado', prazo: 12, ger: false, linhas: [{ uid: 'a', modelId: 'm1', qtd: 1, upgrades: [] }] }, semDesc);
    igual(r.itens[0].unit, 1440);
    ok(r.itens.some((i) => i.desc.startsWith('Hospedagem')));
  });
});

describe('total no primeiro mês', () => {
  it('soma mensalidade e implantação', () => {
    igual(totalPrimeiroMes({ mensal: 249, setup: 150 }), 399);
    igual(totalPrimeiroMes({ mensal: 100.1, setup: 0.2 }), 100.3);
  });
});

describe('implantação personalizada', () => {
  const base = { setup: 150, mensal: 249 };
  it('sem valor combinado mantém o padrão', () => {
    igual(comSetupManual(base, { descontoPct: 0 }).setup, 150);
    igual(comSetupManual(base, { descontoPct: 0, setupManual: null }).setup, 150);
  });
  it('usa o valor combinado, inclusive zero para isentar', () => {
    igual(comSetupManual(base, { descontoPct: 0, setupManual: 400 }).setup, 400);
    igual(comSetupManual(base, { descontoPct: 0, setupManual: 0 }).setup, 0);
  });
  it('o total do 1º mês acompanha a implantação combinada', () => {
    igual(totalPrimeiroMes(comSetupManual(base, { descontoPct: 0, setupManual: 400 })), 649);
  });
});
