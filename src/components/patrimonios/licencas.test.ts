import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diferencas, validarLicencas, legadasPendentes, mascarar } from './licencas';

const orig = (id: string, extra: any = {}) => ({
  id, asset_id: 'A', category: 'windows', product: 'Windows 11', edition: 'Pro',
  license_key: 'AAAAA-BBBBB', activation_date: '2026-01-10', notes: null, ...extra,
});
const draft = (extra: any = {}) => ({
  category: 'windows', product: 'Windows 11', edition: 'Pro', license_key: 'AAAAA-BBBBB',
  activation_date: '2026-01-10', notes: '', ...extra,
});

test('sem mudanças não gera nenhuma operação', () => {
  const d = diferencas('A', [orig('1')], [draft({ id: '1' })]);
  assert.deepEqual(d, { inserir: [], atualizar: [], remover: [] });
});

test('lista vazia na tela só remove o que o usuário tirou, um por um', () => {
  const d = diferencas('A', [orig('1'), orig('2', { license_key: 'X' })], [draft({ id: '1' })]);
  assert.deepEqual(d.remover, ['2']);
  assert.equal(d.inserir.length, 0);
});

test('nova licença é inserida e a editada é atualizada', () => {
  const d = diferencas('A', [orig('1')], [draft({ id: '1', edition: 'Enterprise' }), draft({ license_key: 'NOVA' })]);
  assert.equal(d.atualizar.length, 1);
  assert.equal(d.atualizar[0].dados.edition, 'Enterprise');
  assert.equal(d.inserir.length, 1);
  assert.equal(d.inserir[0].license_key, 'NOVA');
  assert.deepEqual(d.remover, []);
});

test('id desconhecido vira inserção, nunca remoção', () => {
  const d = diferencas('A', [], [draft({ id: 'fantasma' })]);
  assert.equal(d.inserir.length, 1);
  assert.deepEqual(d.remover, []);
});

test('linha totalmente vazia é ignorada', () => {
  const d = diferencas('A', [], [draft({ category: '', product: '', edition: '', license_key: '', activation_date: '' })]);
  assert.equal(d.inserir.length, 0);
});

test('licença incompleta bloqueia o salvamento em vez de sumir', () => {
  const e = validarLicencas([draft({ product: '' })]);
  assert.equal(e.length, 1);
  assert.match(e[0], /produto/);
});

test('chave repetida é apontada', () => {
  const e = validarLicencas([draft(), draft({ license_key: 'aaaaa-bbbbb' })]);
  assert.match(e[0], /mesma chave/);
});

test('licença antiga já copiada não aparece como pendente', () => {
  const p = legadasPendentes(
    { windows_license: 'aaaaa-bbbbb ', office_license: 'OFF-1', office_activation_date: '2025-05-01' },
    [{ license_key: 'AAAAA-BBBBB' }],
  );
  assert.deepEqual(p, [{ categoria: 'office', chave: 'OFF-1', data: '2025-05-01' }]);
});

test('máscara mostra só o final', () => {
  assert.equal(mascarar('ABCDE-12345-XYZ99'), '•••••-XYZ99');
});
