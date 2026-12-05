import { afterEach, describe, expect, it, vi } from 'vitest';
import { consultarCnpj, normalizarEmpresaCnpj } from './cnpjLookup';
import { colunas, deLinha, formData, laudoVazio, type LinhaLaudo } from '@/components/laudos/modelo';

afterEach(() => vi.unstubAllGlobals());

describe('consulta de CNPJ', () => {
  it('consulta o CNPJ informado sem pontuação', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ razao_social: 'Empresa Teste', municipio: 'Paragominas', uf: 'PA' })));
    vi.stubGlobal('fetch', fetcher);
    expect(await consultarCnpj('00.000.000/0001-91')).toMatchObject({ empresa: 'Empresa Teste', cidade: 'Paragominas-PA' });
    expect(fetcher.mock.calls[0][0]).toBe('https://brasilapi.com.br/api/cnpj/v1/00000000000191');
  });

  it('não envia CPF nem CNPJ inválido ao serviço', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    await expect(consultarCnpj('52998224725')).rejects.toThrow('CNPJ inválido');
    await expect(consultarCnpj('00000000000192')).rejects.toThrow('CNPJ inválido');
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('retorna razão social, endereço, cidade, telefone e email quando disponíveis', () => {
    expect(normalizarEmpresaCnpj({ razao_social: 'Delta7', nome_fantasia: 'Outro', municipio: 'Paragominas', uf: 'PA', logradouro: 'Principal', descricao_tipo_de_logradouro: 'RUA', numero: '12', bairro: 'Centro', cep: '68625000', email: 'contato@example.com', ddd_telefone_1: '91999999999' })).toEqual({ empresa: 'Delta7', cidade: 'Paragominas-PA', endereco: 'RUA Principal, 12, Centro, Paragominas-PA, 68625000', email: 'contato@example.com', telefone: '91999999999' });
  });

  it('permite preenchimento manual quando o serviço falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
    await expect(consultarCnpj('00000000000191')).rejects.toThrow('preencha manualmente');
  });

  it('repassa o sinal de cancelamento para descartar consultas antigas', async () => {
    const controller = new AbortController();
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ razao_social: 'Empresa' })));
    vi.stubGlobal('fetch', fetcher);
    await consultarCnpj('00000000000191', controller.signal);
    expect(fetcher.mock.calls[0][1].signal).toBe(controller.signal);
  });

  it.each(['atendimento', 'equipamento'] as const)('preserva o CNPJ ao salvar e reabrir laudo de %s', (tipo) => {
    const laudo = { ...laudoVazio(tipo), companyName: 'Empresa Teste', companyDocument: '00.000.000/0001-91' };
    const linha = { ...colunas(laudo), form_data: formData(laudo) } as LinhaLaudo;
    expect(deLinha(linha).companyDocument).toBe('00.000.000/0001-91');
  });
});