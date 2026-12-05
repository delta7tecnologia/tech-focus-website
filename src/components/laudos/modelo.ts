/**
 * Modelo único dos laudos (Atendimento e Equipamento).
 * Lê e grava no MESMO formato que as telas antigas usavam em technical_reports,
 * para os laudos já emitidos, a página de validação e os links de assinatura
 * continuarem funcionando.
 */

export type TipoLaudo = 'atendimento' | 'equipamento';
export type SituacaoHW = 'Bom' | 'Regular' | 'Ruim' | '';

export const HARDWARE_COMPONENTES = [
  'CPU / Processador', 'Memória RAM', 'Armazenamento (HD/SSD)', 'Placa-mãe', 'Placa de Vídeo',
  'Placa de Rede', 'Fonte de Alimentação', 'Monitor', 'Teclado / Mouse', 'Periféricos / Outros',
];
export const FINALIDADES = [
  'Uso Administrativo', 'Desenvolvimento de Software', 'Edição de Imagens / Vídeo', 'CAD / Engenharia',
  'Atendimento / Call Center', 'Ensino / Laboratório',
];
export const TIPOS_EQUIP = ['Desktop', 'Notebook', 'All-in-One', 'Workstation'];
export const SOFTWARE_LINHAS = [
  { key: 'so', label: 'Sistema operacional', opts: ['Original', 'Pirata'] },
  { key: 'office', label: 'Pacote Office / produtividade', opts: ['Licenciado', 'Pirata', 'N/A'] },
  { key: 'antivirus', label: 'Antivírus / segurança', opts: ['Ativo', 'Expirado', 'Sem'] },
  { key: 'especifico', label: 'Software específico', opts: ['OK', 'Com falha', 'N/A'] },
  { key: 'drivers', label: 'Drivers / atualizações', opts: ['Atualizados', 'Pendentes'] },
] as const;
export type ChaveSW = (typeof SOFTWARE_LINHAS)[number]['key'];
export const ESTADO_LINHAS = [
  { key: 'conservacao', label: 'Conservação física', opts: ['Ótimo', 'Bom', 'Regular', 'Ruim', 'Péssimo'] },
  { key: 'desempenho', label: 'Desempenho', opts: ['Ótimo', 'Bom', 'Regular', 'Ruim', 'Péssimo'] },
  { key: 'seguranca', label: 'Segurança', opts: ['Adequada', 'Com ressalvas', 'Vulnerável', 'Comprometida'] },
  { key: 'conectividade', label: 'Conectividade', opts: ['Funcional', 'Instável', 'Sem acesso à rede', 'N/A'] },
] as const;
export const CRITICIDADES = ['Alta', 'Média', 'Baixa', 'N/A'];
export const PARECERES = [
  { v: 'ADEQUADO', l: 'Adequado para uso', cor: 'verde' },
  { v: 'ADEQUADO_RESSALVAS', l: 'Adequado com ressalvas', cor: 'ambar' },
  { v: 'INADEQUADO', l: 'Inadequado para uso', cor: 'vermelho' },
  { v: 'CONDENADO', l: 'Condenado', cor: 'vermelho' },
] as const;
export const ESTADOS_ATEND = ['Bom', 'Regular', 'Crítico'];
export const LACRE_OPCOES = [
  { v: 'Não', l: 'Íntegro (sem violação)' },
  { v: 'Sim', l: 'Violado' },
];
export const STATUS_ATEND = ['Resolvido', 'Pendente', 'Condenado'];

type ItemSW = { descricao: string; situacao: string; obs: string };
export interface Hardware { componente: string; descricao: string; situacao: SituacaoHW; obs: string }
export interface Problema { area: string; descricao: string; criticidade: string; acao: string }
export interface Recomendacao { texto: string; responsavel: string; prazo: string }
export interface Revisao { em: string; por: string; motivo?: string }

/** Estado do editor. Os nomes seguem os campos antigos de form_data. */
export interface Laudo {
  tipo: TipoLaudo;
  companyName: string;
  companyDocument?: string;
  technicianName: string;
  // Atendimento
  equipment: string;
  estadoAtend: string; // triagem.estado
  lacre: string;
  acessorios: string;
  testes: string;
  causaRaiz: string;
  pecas: string;
  recomendacoesTexto: string; // conclusao.recomendacoes (texto)
  statusFinal: string;
  // Equipamento
  patrimonio: string; marca: string; modelo: string; tipoEquip: string;
  setor: string; unidade: string; usuario: string; contato: string;
  dataAquisicao: string; garantia: string;
  finalidades: string[]; finalidadeOutro: string;
  hardware: Hardware[];
  software: Record<ChaveSW, ItemSW>;
  problemas: Problema[];
  estado: { conservacao: string; desempenho: string; seguranca: string; conectividade: string };
  parecer: string; parecerTexto: string;
  recomendacoes: Recomendacao[];
  observacoesFinais: string;
  // Assinaturas (os dois tipos)
  assinaturaTecnico: string; assinaturaGestor: string; assinaturaUsuario: string;
  gestorNome: string; gestorCargo: string; usuarioNome: string; usuarioMatricula: string;
}

const swVazio = (): Record<ChaveSW, ItemSW> => ({
  so: { descricao: '', situacao: '', obs: '' },
  office: { descricao: '', situacao: '', obs: '' },
  antivirus: { descricao: '', situacao: '', obs: '' },
  especifico: { descricao: '', situacao: '', obs: '' },
  drivers: { descricao: '', situacao: '', obs: '' },
});
export const problemaVazio = (): Problema => ({ area: '', descricao: '', criticidade: '', acao: '' });
export const recVazia = (): Recomendacao => ({ texto: '', responsavel: '', prazo: '' });

export function laudoVazio(tipo: TipoLaudo, tecnico = ''): Laudo {
  return {
    tipo, companyName: '', companyDocument: '', technicianName: tecnico,
    equipment: '', estadoAtend: '', lacre: '', acessorios: '', testes: '', causaRaiz: '', pecas: '', recomendacoesTexto: '', statusFinal: '',
    patrimonio: '', marca: '', modelo: '', tipoEquip: '', setor: '', unidade: '', usuario: '', contato: '', dataAquisicao: '', garantia: '',
    finalidades: [], finalidadeOutro: '',
    hardware: HARDWARE_COMPONENTES.map((c) => ({ componente: c, descricao: '', situacao: '' as SituacaoHW, obs: '' })),
    software: swVazio(),
    problemas: [problemaVazio()],
    estado: { conservacao: '', desempenho: '', seguranca: '', conectividade: '' },
    parecer: '', parecerTexto: '', recomendacoes: [recVazia()], observacoesFinais: '',
    assinaturaTecnico: '', assinaturaGestor: '', assinaturaUsuario: '', gestorNome: '', gestorCargo: '', usuarioNome: '', usuarioMatricula: '',
  };
}

const s = (v: any) => (typeof v === 'string' ? v : v == null ? '' : String(v));
const primeiro = (...vs: any[]) => s(vs.find((v) => (typeof v === 'string' ? v.trim().length > 0 : Boolean(v))) ?? '');

export interface LinhaLaudo {
  id: string;
  report_number: string;
  report_type: string;
  created_by: string;
  technician_name: string;
  company_name: string;
  equipment: string;
  triagem: any;
  diagnostico: any;
  conclusao: any;
  photos: any;
  form_data: any;
  integrity_hash: string;
  status_final: string;
  generated_at: string;
  is_draft: boolean;
  signature_history: any;
  created_at: string;
  updated_at: string;
}

/** Tipo do laudo, com a mesma heurística da página de validação para linhas antigas. */
export function tipoDaLinha(r: Pick<LinhaLaudo, 'report_type' | 'form_data'>): TipoLaudo {
  if (r.report_type === 'equipamento') return 'equipamento';
  if (r.report_type === 'atendimento') return 'atendimento';
  const fd = r.form_data || {};
  return fd.patrimonio || fd.hardware || fd.parecer ? 'equipamento' : 'atendimento';
}

/** Lê uma linha de technical_reports (antiga ou nova) para o estado do editor. */
export function deLinha(r: LinhaLaudo): Laudo {
  const tipo = tipoDaLinha(r);
  const fd = r.form_data || {};
  const tri = r.triagem || {};
  const dia = r.diagnostico || {};
  const conc = r.conclusao || {};
  const ass = { ...(conc.assinaturas || {}), ...(fd.signatures || {}) };
  const base = laudoVazio(tipo);
  const comum = {
    companyDocument: s(fd.companyDocument),
    companyName: r.company_name && r.company_name !== 'Rascunho' ? r.company_name : s(fd.companyName),
    technicianName: r.technician_name && r.technician_name !== 'Não informado' ? r.technician_name : s(fd.technicianName),
    assinaturaTecnico: primeiro(fd.assinaturaTecnico, ass.assinaturaTecnico),
    assinaturaGestor: primeiro(fd.assinaturaGestor, ass.assinaturaGestor),
    assinaturaUsuario: primeiro(fd.assinaturaUsuario, ass.assinaturaUsuario),
    gestorNome: primeiro(fd.gestorNome, ass.gestorNome),
    gestorCargo: primeiro(fd.gestorCargo, ass.gestorCargo),
    usuarioNome: primeiro(fd.usuarioNome, ass.usuarioNome),
    usuarioMatricula: primeiro(fd.usuarioMatricula, ass.usuarioMatricula),
  };
  if (tipo === 'atendimento') {
    return {
      ...base, ...comum,
      equipment: r.equipment && r.equipment !== 'Rascunho' ? r.equipment : s(fd.equipment),
      estadoAtend: s(tri.estado ?? fd.estado),
      lacre: s(tri.lacre ?? fd.lacre),
      acessorios: s(tri.acessorios ?? fd.acessorios),
      testes: s(dia.testes ?? fd.testes),
      causaRaiz: s(dia.causaRaiz ?? fd.causaRaiz),
      pecas: s(dia.pecas ?? fd.pecas),
      recomendacoesTexto: s(typeof conc.recomendacoes === 'string' ? conc.recomendacoes : fd.recomendacoes),
      statusFinal: s(conc.statusFinal ?? fd.statusFinal ?? (r.is_draft ? '' : r.status_final)),
    };
  }
  const id = tri.identificacao || {};
  const hwSalvo: any[] = fd.hardware ?? tri.hardware ?? [];
  // Mantém todos os componentes salvos (inclusive nomes fora da lista padrão) e completa os que faltarem.
  const hardware: Hardware[] = [
    ...hwSalvo.map((h) => ({ componente: s(h.componente), descricao: s(h.descricao), situacao: s(h.situacao) as SituacaoHW, obs: s(h.obs) })),
    ...HARDWARE_COMPONENTES.filter((c) => !hwSalvo.some((h) => h.componente === c)).map((c) => ({ componente: c, descricao: '', situacao: '' as SituacaoHW, obs: '' })),
  ];
  const swSalvo = fd.software ?? tri.software ?? {};
  const software = swVazio();
  (Object.keys(software) as ChaveSW[]).forEach((k) => {
    software[k] = { descricao: s(swSalvo[k]?.descricao), situacao: s(swSalvo[k]?.situacao), obs: s(swSalvo[k]?.obs) };
  });
  const est = fd.estado ?? dia.estado ?? {};
  const probs: any[] = fd.problemas ?? dia.problemas ?? [];
  const recs = fd.recomendacoes ?? conc.recomendacoes;
  return {
    ...base, ...comum,
    patrimonio: s(fd.patrimonio ?? id.patrimonio), marca: s(fd.marca ?? id.marca), modelo: s(fd.modelo ?? id.modelo),
    tipoEquip: s(fd.tipo ?? id.tipo), setor: s(fd.setor ?? id.setor), unidade: s(fd.unidade ?? id.unidade),
    usuario: s(fd.usuario ?? id.usuario), contato: s(fd.contato ?? id.contato),
    dataAquisicao: s(fd.dataAquisicao ?? id.dataAquisicao), garantia: s(fd.garantia ?? id.garantia),
    finalidades: Array.isArray(fd.finalidades ?? id.finalidades) ? [...(fd.finalidades ?? id.finalidades)] : [],
    finalidadeOutro: s(fd.finalidadeOutro ?? id.finalidadeOutro),
    hardware, software,
    problemas: probs.length ? probs.map((p) => ({ area: s(p.area), descricao: s(p.descricao), criticidade: s(p.criticidade), acao: s(p.acao) })) : [problemaVazio()],
    estado: { conservacao: s(est.conservacao), desempenho: s(est.desempenho), seguranca: s(est.seguranca), conectividade: s(est.conectividade) },
    parecer: s(fd.parecer ?? conc.parecer), parecerTexto: s(fd.parecerTexto ?? conc.parecerTexto),
    recomendacoes: Array.isArray(recs) && recs.length ? recs.map((x: any) => ({ texto: s(x.texto), responsavel: s(x.responsavel), prazo: s(x.prazo) })) : [recVazia()],
    observacoesFinais: s(fd.observacoesFinais ?? conc.observacoesFinais),
  };
}

export const rotuloEquipamento = (l: Laudo) =>
  l.tipo === 'atendimento'
    ? l.equipment.trim()
    : [l.marca, l.modelo, l.patrimonio ? `SN: ${l.patrimonio}` : ''].filter(Boolean).join(' ').trim();

/** form_data no formato antigo de cada tipo (as chaves extras ficam guardadas). */
export function formData(l: Laudo, extras: Record<string, any> = {}) {
  const ass = {
    assinaturaTecnico: l.assinaturaTecnico, assinaturaGestor: l.assinaturaGestor, assinaturaUsuario: l.assinaturaUsuario,
    gestorNome: l.gestorNome, gestorCargo: l.gestorCargo, usuarioNome: l.usuarioNome, usuarioMatricula: l.usuarioMatricula,
  };
  if (l.tipo === 'atendimento') {
    return {
      ...extras,
      companyDocument: l.companyDocument || '',
      companyName: l.companyName, equipment: l.equipment, technicianName: l.technicianName,
      estado: l.estadoAtend, lacre: l.lacre, acessorios: l.acessorios, testes: l.testes, causaRaiz: l.causaRaiz,
      pecas: l.pecas, recomendacoes: l.recomendacoesTexto, statusFinal: l.statusFinal,
      ...ass,
    };
  }
  return {
    ...extras,
    companyDocument: l.companyDocument || '',
    patrimonio: l.patrimonio, marca: l.marca, modelo: l.modelo, tipo: l.tipoEquip, setor: l.setor, unidade: l.unidade,
    usuario: l.usuario, contato: l.contato, dataAquisicao: l.dataAquisicao, garantia: l.garantia,
    finalidades: l.finalidades, finalidadeOutro: l.finalidadeOutro, companyName: l.companyName, technicianName: l.technicianName,
    hardware: l.hardware, software: l.software, problemas: l.problemas, estado: l.estado,
    parecer: l.parecer, parecerTexto: l.parecerTexto, recomendacoes: l.recomendacoes, observacoesFinais: l.observacoesFinais,
    ...ass,
  };
}

/** Colunas de technical_reports montadas a partir do estado (sem hash, datas e fotos). */
export function colunas(l: Laudo) {
  if (l.tipo === 'atendimento') {
    return {
      report_type: 'atendimento',
      technician_name: l.technicianName.trim() || 'Não informado',
      company_name: l.companyName.trim() || 'Rascunho',
      equipment: l.equipment.trim() || 'Rascunho',
      triagem: { estado: l.estadoAtend, lacre: l.lacre, acessorios: l.acessorios },
      diagnostico: { testes: l.testes, causaRaiz: l.causaRaiz, pecas: l.pecas },
      conclusao: { recomendacoes: l.recomendacoesTexto, statusFinal: l.statusFinal },
      status_final: l.statusFinal || 'Pendente',
    };
  }
  return {
    report_type: 'equipamento',
    technician_name: l.technicianName.trim() || 'Não informado',
    company_name: l.companyName.trim() || 'Rascunho',
    equipment: rotuloEquipamento(l) || 'Equipamento sem identificação',
    triagem: {
      identificacao: {
        patrimonio: l.patrimonio, marca: l.marca, modelo: l.modelo, tipo: l.tipoEquip, setor: l.setor, unidade: l.unidade,
        usuario: l.usuario, contato: l.contato, dataAquisicao: l.dataAquisicao, garantia: l.garantia,
        finalidades: l.finalidades, finalidadeOutro: l.finalidadeOutro,
      },
      hardware: l.hardware,
      software: l.software,
    },
    diagnostico: { problemas: l.problemas, estado: l.estado },
    conclusao: {
      parecer: l.parecer, parecerTexto: l.parecerTexto, recomendacoes: l.recomendacoes, observacoesFinais: l.observacoesFinais,
      assinaturas: {
        tecnico: !!l.assinaturaTecnico, gestor: !!l.assinaturaGestor, usuario: !!l.assinaturaUsuario,
        assinaturaTecnico: l.assinaturaTecnico, assinaturaGestor: l.assinaturaGestor, assinaturaUsuario: l.assinaturaUsuario,
        gestorNome: l.gestorNome, gestorCargo: l.gestorCargo, usuarioNome: l.usuarioNome, usuarioMatricula: l.usuarioMatricula,
      },
    },
    status_final: l.parecer || 'Pendente',
  };
}

/** Conteúdo que entra no hash na emissão (o mesmo recorte das telas antigas). */
export function conteudoDoHash(l: Laudo, numero: string) {
  if (l.tipo === 'atendimento') {
    const c = colunas(l);
    return { reportNumber: numero, companyName: l.companyName, equipment: l.equipment, triagem: c.triagem, diagnostico: c.diagnostico, conclusao: c.conclusao };
  }
  return {
    reportNumber: numero, patrimonio: l.patrimonio, marca: l.marca, modelo: l.modelo,
    hardware: l.hardware, software: l.software, problemas: l.problemas, parecer: l.parecer,
  };
}

export interface Pendencia { label: string; ok: boolean; obrigatoria: boolean; passo: number }

/** O que falta para emitir. "passo" aponta a etapa do editor onde se resolve. */
export function pendencias(l: Laudo, nFotos: number): Pendencia[] {
  if (l.tipo === 'atendimento') {
    return [
      { label: 'Cliente informado', ok: !!l.companyName.trim(), obrigatoria: true, passo: 1 },
      { label: 'Equipamento informado', ok: !!l.equipment.trim(), obrigatoria: true, passo: 1 },
      { label: 'Técnico responsável', ok: !!l.technicianName.trim(), obrigatoria: true, passo: 1 },
      { label: 'Estado geral do equipamento', ok: !!l.estadoAtend, obrigatoria: true, passo: 2 },
      { label: 'Condição do lacre', ok: !!l.lacre, obrigatoria: true, passo: 2 },
      { label: 'Testes realizados descritos', ok: !!l.testes.trim(), obrigatoria: false, passo: 3 },
      { label: 'Pelo menos uma foto', ok: nFotos > 0, obrigatoria: false, passo: 4 },
      { label: 'Status final', ok: !!l.statusFinal, obrigatoria: true, passo: 5 },
      { label: 'Assinatura do técnico', ok: !!l.assinaturaTecnico, obrigatoria: false, passo: 5 },
    ];
  }
  return [
    { label: 'Cliente informado', ok: !!l.companyName.trim(), obrigatoria: true, passo: 1 },
    { label: 'Patrimônio, nº de série ou modelo', ok: !!(l.patrimonio.trim() || l.modelo.trim()), obrigatoria: true, passo: 1 },
    { label: 'Técnico responsável', ok: !!l.technicianName.trim(), obrigatoria: true, passo: 1 },
    { label: 'Hardware avaliado', ok: l.hardware.some((h) => h.situacao), obrigatoria: false, passo: 2 },
    { label: 'Parecer conclusivo', ok: !!l.parecer, obrigatoria: true, passo: 4 },
    { label: 'Justificativa do parecer', ok: !!l.parecerTexto.trim(), obrigatoria: false, passo: 4 },
    { label: 'Pelo menos uma foto', ok: nFotos > 0, obrigatoria: false, passo: 5 },
    { label: 'Assinatura do técnico', ok: !!l.assinaturaTecnico, obrigatoria: true, passo: 6 },
  ];
}

export const podeEmitir = (l: Laudo, nFotos: number) => pendencias(l, nFotos).every((p) => p.ok || !p.obrigatoria);

/** Rótulo e cor do resultado, para a lista e o PDF. */
export function resultado(tipo: TipoLaudo, status: string): { label: string; cor: 'verde' | 'ambar' | 'vermelho' | 'cinza' } {
  if (tipo === 'equipamento') {
    const p = PARECERES.find((x) => x.v === status);
    if (p) return { label: p.l, cor: p.cor };
  }
  if (status === 'Resolvido') return { label: 'Resolvido', cor: 'verde' };
  if (status === 'Condenado') return { label: 'Condenado', cor: 'vermelho' };
  if (status === 'Pendente') return { label: 'Pendente', cor: 'ambar' };
  return { label: status || '—', cor: 'cinza' };
}

/** Assinaturas que valem para o laudo: as locais e as recebidas pelo link (form_data.signatures). */
export function mesclarAssinaturasRemotas(l: Laudo, sigs: any): Laudo {
  if (!sigs) return l;
  return {
    ...l,
    assinaturaGestor: l.assinaturaGestor || s(sigs.assinaturaGestor),
    gestorNome: l.gestorNome || s(sigs.gestorNome),
    assinaturaUsuario: l.assinaturaUsuario || s(sigs.assinaturaUsuario),
    usuarioNome: l.usuarioNome || s(sigs.usuarioNome),
  };
}
