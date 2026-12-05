// Tipos do conteúdo editável do site.

export type TipoSub = 'texto' | 'paragrafo' | 'lista' | 'icone' | 'imagem' | 'link' | 'sim' | 'opcao';

export interface SubCampo {
  k: string;
  rotulo: string;
  tipo: TipoSub;
  opcoes?: { v: string; l: string }[];
  dica?: string;
}

export type Campo =
  | { tipo: 'texto'; rotulo: string; padrao: string; dica?: string }
  | { tipo: 'paragrafo'; rotulo: string; padrao: string; dica?: string }
  | { tipo: 'link'; rotulo: string; padrao: string; dica?: string }
  | { tipo: 'imagem'; rotulo: string; padrao: string; dica?: string }
  | { tipo: 'lista'; rotulo: string; padrao: string[]; dica?: string }
  | { tipo: 'sim'; rotulo: string; padrao: boolean; dica?: string }
  | { tipo: 'documento'; rotulo: string; padrao: string; dica?: string }
  | { tipo: 'fotos'; rotulo: string; padrao: { url: string; alt: string }[]; dica?: string }
  | { tipo: 'itens'; rotulo: string; padrao: Record<string, any>[]; sub: SubCampo[]; dica?: string; novo?: Record<string, any>; resumo?: string };

export interface Secao {
  id: string; // ex.: "inicio.hero"
  titulo: string;
  dica?: string;
  campos: Record<string, Campo>;
}

export interface PaginaConteudo {
  id: string;
  titulo: string;
  rota?: string;
  secoes: Secao[];
}
