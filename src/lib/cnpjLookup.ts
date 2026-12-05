import { isValidCnpj, onlyDigits } from './validators/document';

export interface EmpresaCnpj {
  empresa: string;
  cidade: string;
  endereco: string;
  email: string;
  telefone: string;
}

const texto = (v: unknown): string => typeof v === 'string' ? v.trim() : '';

export function normalizarEmpresaCnpj(data: Record<string, unknown>): EmpresaCnpj {
  const cidade = [texto(data.municipio), texto(data.uf)].filter(Boolean).join('-');
  const rua = [texto(data.descricao_tipo_de_logradouro), texto(data.logradouro)].filter(Boolean).join(' ');
  return {
    empresa: texto(data.razao_social) || texto(data.nome_fantasia),
    cidade,
    endereco: [rua, texto(data.numero), texto(data.complemento), texto(data.bairro), cidade, texto(data.cep)].filter(Boolean).join(', '),
    email: texto(data.email),
    telefone: texto(data.ddd_telefone_1) || texto(data.ddd_telefone_2),
  };
}

export async function consultarCnpj(cnpj: string, signal?: AbortSignal): Promise<EmpresaCnpj> {
  if (!isValidCnpj(cnpj)) throw new Error('CNPJ inválido. Confira os dígitos.');
  const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${onlyDigits(cnpj)}`, { signal });
  if (response.status === 404) throw new Error('CNPJ não encontrado. Preencha os dados manualmente.');
  if (!response.ok) throw new Error('Consulta indisponível. Tente novamente ou preencha manualmente.');
  const empresa = normalizarEmpresaCnpj(await response.json());
  if (!empresa.empresa) throw new Error('Cadastro sem razão social. Preencha os dados manualmente.');
  return empresa;
}