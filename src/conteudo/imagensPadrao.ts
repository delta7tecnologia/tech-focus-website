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
import equipe1 from '@/assets/site/equipe-1.webp';
import equipe2 from '@/assets/site/equipe-2.webp';
import equipe3 from '@/assets/site/equipe-3.webp';
import equipe4 from '@/assets/site/equipe-4.webp';
import equipe5 from '@/assets/site/equipe-5.webp';
import equipe6 from '@/assets/site/equipe-6.webp';
import equipe7 from '@/assets/site/equipe-7.webp';
import equipe8 from '@/assets/site/equipe-8.webp';

export const IMAGENS_PADRAO: Record<string, string> = {
  logo, 'logo-escuro': logoEscuro, dell, mapa, 'estrutura-1': estrutura1, 'estrutura-2': estrutura2, 'estrutura-3': estrutura3, 'estrutura-4': estrutura4,
  'equipe-1': equipe1,
  'equipe-2': equipe2,
  'equipe-3': equipe3,
  'equipe-4': equipe4,
  'equipe-5': equipe5,
  'equipe-6': equipe6,
  'equipe-7': equipe7,
  'equipe-8': equipe8,
};
