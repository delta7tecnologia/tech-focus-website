import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colunas, deLinha, formData, laudoVazio, mesclarAssinaturasRemotas, pendencias, podeEmitir, tipoDaLinha, type LinhaLaudo } from './modelo';

// Laudo de atendimento gravado pela tela antiga
const atendAntigo: LinhaLaudo = {
  id: 'r1', report_number: 'LDO-20260510-AB12', report_type: 'atendimento', created_by: 'u1',
  technician_name: 'Marcos', company_name: 'Clínica São Lucas', equipment: 'Notebook Dell Latitude 5420',
  triagem: { estado: 'Regular', lacre: 'Não', acessorios: 'Fonte original' },
  diagnostico: { testes: 'Memtest, SMART', causaRaiz: 'SSD com setores ruins', pecas: 'SSD 480GB' },
  conclusao: { recomendacoes: 'Backup semanal', statusFinal: 'Resolvido' },
  photos: [{ path: 'u1/LDO/1.jpg', caption: 'SSD' }], form_data: { companyName: 'Clínica São Lucas', estado: 'Regular' },
  integrity_hash: 'a'.repeat(64), status_final: 'Resolvido', generated_at: '2026-05-10T12:00:00Z', is_draft: false,
  signature_history: [], created_at: '', updated_at: '',
};

// Laudo de equipamento antigo, com dados só em triagem/diagnostico/conclusao (sem form_data) e assinatura remota
const equipAntigo: LinhaLaudo = {
  id: 'r2', report_number: 'LDO-20260601-ZZ99', report_type: '', created_by: 'u2',
  technician_name: 'Ana', company_name: 'Agro Boa Vista', equipment: 'Dell OptiPlex SN: 7XK',
  triagem: {
    identificacao: { patrimonio: '7XK', marca: 'Dell', modelo: 'OptiPlex 7010', tipo: 'Desktop', finalidades: ['Uso Administrativo'] },
    hardware: [{ componente: 'Memória RAM', descricao: '8GB', situacao: 'Regular', obs: '' }, { componente: 'Leitor biométrico', descricao: 'USB', situacao: 'Bom', obs: '' }],
    software: { so: { descricao: 'Win 11', situacao: 'Original', obs: '' } },
  },
  diagnostico: { problemas: [{ area: 'Desempenho', descricao: 'Lento', criticidade: 'Média', acao: 'Upgrade RAM' }], estado: { conservacao: 'Bom' } },
  conclusao: { parecer: 'ADEQUADO_RESSALVAS', parecerTexto: 'Ok com upgrade', recomendacoes: [{ texto: 'RAM 16GB', responsavel: 'TI', prazo: '30 dias' }], assinaturas: { assinaturaTecnico: 'data:tec' } },
  photos: [], form_data: { parecer: 'ADEQUADO_RESSALVAS', signatures: { assinaturaUsuario: 'data:cli', usuarioNome: 'João' } },
  integrity_hash: 'b'.repeat(64), status_final: 'ADEQUADO_RESSALVAS', generated_at: '2026-06-01T09:00:00Z', is_draft: false,
  signature_history: [], created_at: '', updated_at: '',
};

test('tipo é deduzido em linhas antigas sem report_type', () => {
  assert.equal(tipoDaLinha(equipAntigo), 'equipamento');
  assert.equal(tipoDaLinha({ report_type: '', form_data: {} }), 'atendimento');
});

test('atendimento antigo abre com todos os campos', () => {
  const l = deLinha(atendAntigo);
  assert.equal(l.tipo, 'atendimento');
  assert.equal(l.equipment, 'Notebook Dell Latitude 5420');
  assert.equal(l.estadoAtend, 'Regular');
  assert.equal(l.causaRaiz, 'SSD com setores ruins');
  assert.equal(l.recomendacoesTexto, 'Backup semanal');
  assert.equal(l.statusFinal, 'Resolvido');
});

test('atendimento volta para o banco no mesmo formato', () => {
  const c = colunas(deLinha(atendAntigo));
  assert.deepEqual(c.triagem, atendAntigo.triagem);
  assert.deepEqual(c.diagnostico, atendAntigo.diagnostico);
  assert.deepEqual(c.conclusao, atendAntigo.conclusao);
  assert.equal(c.equipment, atendAntigo.equipment);
  assert.equal(c.status_final, 'Resolvido');
});

test('equipamento antigo: dados de triagem, componente fora da lista e assinaturas remotas', () => {
  const l = deLinha(equipAntigo);
  assert.equal(l.tipo, 'equipamento');
  assert.equal(l.modelo, 'OptiPlex 7010');
  assert.deepEqual(l.finalidades, ['Uso Administrativo']);
  assert.ok(l.hardware.some((h) => h.componente === 'Leitor biométrico' && h.situacao === 'Bom'));
  assert.equal(l.hardware.find((h) => h.componente === 'Memória RAM')!.descricao, '8GB');
  assert.equal(l.hardware.length, 11);
  assert.equal(l.software.so.situacao, 'Original');
  assert.equal(l.software.office.situacao, '');
  assert.equal(l.problemas[0].acao, 'Upgrade RAM');
  assert.equal(l.estado.conservacao, 'Bom');
  assert.equal(l.recomendacoes[0].prazo, '30 dias');
  assert.equal(l.assinaturaTecnico, 'data:tec');
  assert.equal(l.assinaturaUsuario, 'data:cli');
  assert.equal(l.usuarioNome, 'João');
});

test('equipamento grava identificação, parecer e assinaturas nos lugares antigos', () => {
  const l = deLinha(equipAntigo);
  const c: any = colunas(l);
  assert.equal(c.triagem.identificacao.marca, 'Dell');
  assert.equal(c.conclusao.parecer, 'ADEQUADO_RESSALVAS');
  assert.equal(c.conclusao.assinaturas.usuario, true);
  assert.equal(c.status_final, 'ADEQUADO_RESSALVAS');
  assert.equal(c.equipment, 'Dell OptiPlex 7010 SN: 7XK');
  const fd: any = formData(l, { signatures: { x: 1 } });
  assert.equal(fd.tipo, 'Desktop');
  assert.deepEqual(fd.signatures, { x: 1 });
});

test('form_data do atendimento não tem as chaves que marcam laudo de equipamento', () => {
  const fd: any = formData(deLinha(atendAntigo));
  assert.equal(fd.patrimonio, undefined);
  assert.equal(fd.hardware, undefined);
  assert.equal(fd.parecer, undefined);
});

test('pendências impedem emitir sem o obrigatório', () => {
  const l = laudoVazio('equipamento', 'Ana');
  assert.equal(podeEmitir(l, 0), false);
  const ok = { ...l, companyName: 'X', modelo: 'Y', parecer: 'ADEQUADO', assinaturaTecnico: 'data:x' };
  assert.equal(podeEmitir(ok, 0), true);
  assert.ok(pendencias(ok, 0).some((p) => !p.ok && !p.obrigatoria));
});

test('assinaturas do link preenchem só o que está vazio', () => {
  const l = { ...laudoVazio('atendimento'), usuarioNome: 'Local' };
  const m = mesclarAssinaturasRemotas(l, { assinaturaUsuario: 'data:r', usuarioNome: 'Remoto', assinaturaGestor: 'data:g' });
  assert.equal(m.usuarioNome, 'Local');
  assert.equal(m.assinaturaUsuario, 'data:r');
  assert.equal(m.assinaturaGestor, 'data:g');
});
