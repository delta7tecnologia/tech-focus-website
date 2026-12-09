// Imagens que já vêm no site. No banco ficam como "padrao:nome", porque o endereço real
// (/assets/arquivo-HASH.webp) muda a cada publicação.
import logo from '@/assets/site/logo-delta7-dell.png';
import logoEscuro from '@/assets/site/logo-delta7-dell-escuro.png';
import dell from '@/assets/dell-expert-network.png';
import mapa from '@/assets/site/mapa.webp';
import estrutura1 from '@/assets/site/estrutura-1.webp';
import estrutura2 from '@/assets/site/estrutura-2.webp';
import estrutura3 from '@/assets/site/estrutura-3.webp';
import estrutura4 from '@/assets/site/estrutura-4.webp';

export const IMAGENS_PADRAO: Record<string, string> = {
  logo, 'logo-escuro': logoEscuro, dell, mapa, 'estrutura-1': estrutura1, 'estrutura-2': estrutura2, 'estrutura-3': estrutura3, 'estrutura-4': estrutura4,
};
