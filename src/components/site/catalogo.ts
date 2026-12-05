// Catálogo de produtos e serviços Delta7 (fonte: Catálogo Delta7).
// Regra do site: tudo apresentado como solução Delta7, sem marcas de terceiros (o selo Dell é a exceção).
import {
  Cloud, Server, Package, ShoppingCart, Clock, Headset, Compass, Activity, Wrench, Network, Globe,
  BrickWall, Radar, Lock, ShieldCheck, Mail, LayoutTemplate, Code2, BarChart3, MessagesSquare, KeyRound,
  type LucideIcon,
} from 'lucide-react';
import { LINKS } from './constants';

export type Categoria = 'nuvem' | 'suporte' | 'seguranca' | 'sistemas' | 'gestao';

export interface ItemCatalogo {
  id: string;
  cat: Categoria;
  icon: LucideIcon;
  titulo: string;
  selo?: string;
  desc: string;
  itens: string[];
  /** Página do site com mais detalhes */
  pagina?: string;
  /** Sistema/portal externo */
  link?: { texto: string; url: string };
  /** Simulador de orçamento online */
  orcamento?: string;
}

export const CATEGORIAS: { id: 'todos' | Categoria; nome: string }[] = [
  { id: 'todos', nome: 'Todos' },
  { id: 'nuvem', nome: 'Nuvem e servidores' },
  { id: 'suporte', nome: 'Suporte e infraestrutura' },
  { id: 'seguranca', nome: 'Segurança' },
  { id: 'sistemas', nome: 'Sistemas e digital' },
  { id: 'gestao', nome: 'Gestão de pessoas' },
];

export const CATALOGO: ItemCatalogo[] = [
  {
    id: 'backup', cat: 'nuvem', icon: Cloud, titulo: 'Backup em Nuvem', selo: 'Carro-chefe',
    desc: 'Se o computador queimar, for roubado ou pegar vírus, seus dados continuam salvos.',
    itens: ['Backup automático diário', 'Criptografia de ponta a ponta', 'Servidores no Brasil (LGPD)', 'Portal para acompanhar os backups'],
    pagina: '/backup-nuvem', orcamento: LINKS.orcamentoBackup,
  },
  {
    id: 'vps', cat: 'nuvem', icon: Server, titulo: 'Servidores VPS e Dedicados', selo: 'Carro-chefe',
    desc: 'Hospede seu sistema, ERP ou banco de dados na nuvem com desempenho garantido.',
    itens: ['VPS e servidores dedicados', 'Colocation', 'Backup automático e seguro', 'Migração para a nuvem'],
    orcamento: LINKS.orcamentoVps,
  },
  {
    id: 'locacao', cat: 'nuvem', icon: Package, titulo: 'Locação de Servidores Dell', selo: 'Carro-chefe',
    desc: 'Servidor Dell novo na sua empresa por uma mensalidade, sem investimento inicial e com tudo incluso.',
    itens: ['Garantia oficial Dell no contrato', 'Instalação e configuração inclusas', 'Monitoramento 24/7', 'Upgrade quando a empresa crescer'],
    pagina: '/locacao-servidores', orcamento: LINKS.orcamentoServidores,
  },
  {
    id: 'venda', cat: 'nuvem', icon: ShoppingCart, titulo: 'Venda de Servidores Dell', selo: 'Carro-chefe',
    desc: 'Servidores, desktops e notebooks Dell vendidos e configurados por um parceiro Dell Expert.',
    itens: ['Servidores Dell PowerEdge', 'Dimensionamento correto', 'Entrega instalada e configurada', 'Garantia oficial Dell'],
  },
  {
    id: 'ponto', cat: 'gestao', icon: Clock, titulo: 'Controle de Ponto Eletrônico', selo: 'Portaria 671',
    desc: 'Seus colaboradores batem o ponto pelo celular e o RH acompanha a jornada em tempo real, dentro da lei.',
    itens: ['Registro pelo celular, com cerca virtual', 'Reconhecimento facial contra fraudes', 'Espelho de ponto e AFD (Portaria 671)', 'Banco de horas, atrasos e horas extras'],
    pagina: '/ponto-eletronico',
  },
  {
    id: 'suporte', cat: 'suporte', icon: Headset, titulo: 'Suporte de TI Mensal',
    desc: 'Um time de TI para sua empresa por uma mensalidade fixa, sem surpresa no fim do mês.',
    itens: ['Chamados ilimitados remotos e no local', 'Atendimento em Paragominas e região', 'SLA médio de 3h no atendimento em campo', 'App para abrir e acompanhar chamados'],
    orcamento: LINKS.orcamentoSuporte,
  },
  {
    id: 'gestao-ti', cat: 'suporte', icon: Compass, titulo: 'Gestão Estratégica de TI', selo: 'Dell Expert',
    desc: 'Planejamento, inventário e controle dos ativos para a TI parar de ser custo e virar resultado.',
    itens: ['Controle total de computadores e licenças', 'Relatórios mensais de desempenho', 'Plano de renovação de equipamentos', 'Consultoria Dell Expert Network'],
  },
  {
    id: 'monitoramento', cat: 'suporte', icon: Activity, titulo: 'Monitoramento 24/7',
    desc: 'Alertas antes do problema parar sua operação: disco, memória, CPU, temperatura e antivírus.',
    itens: ['Agentes em computadores e celulares', 'Alertas em tempo real', 'Painéis personalizados', 'Relatórios mensais de disponibilidade'],
  },
  {
    id: 'manutencao', cat: 'suporte', icon: Wrench, titulo: 'Manutenção e Instalação',
    desc: 'Formatação, upgrade, instalação de sistemas e reparo de computadores e notebooks.',
    itens: ['Instalação de sistemas operacionais', 'Upgrade de SSD e memória', 'Configuração de impressoras', 'Hora técnica avulsa'],
  },
  {
    id: 'servidores', cat: 'suporte', icon: Server, titulo: 'Gerenciamento de Servidores',
    desc: 'Servidores estáveis, atualizados e documentados, do pequeno escritório à grande rede.',
    itens: ['Servidores Dell PowerEdge', 'Virtualização', 'Servidor de arquivos', 'Controle de usuários e permissões'],
  },
  {
    id: 'redes', cat: 'suporte', icon: Network, titulo: 'Redes e Cabeamento',
    desc: 'Rede organizada, Wi-Fi que funciona em todo o prédio e rack montado com padrão profissional.',
    itens: ['Projeto e montagem de rack', 'Cabeamento estruturado', 'Wi-Fi corporativo', 'Switches gerenciáveis e VLANs'],
  },
  {
    id: 'vpn', cat: 'suporte', icon: Globe, titulo: 'Conexões Remotas e VPN',
    desc: 'Sua equipe acessa os sistemas da empresa de casa, da fazenda ou da filial com segurança.',
    itens: ['VPN corporativa', 'Acesso remoto seguro', 'Interligação de filiais', 'Controle de acesso por usuário'],
  },
  {
    id: 'firewall', cat: 'seguranca', icon: BrickWall, titulo: 'Firewall e Segurança de Rede',
    desc: 'Bloqueie invasões, controle o que é acessado e proteja os dados da sua empresa.',
    itens: ['Firewall corporativo', 'Filtro de conteúdo', 'Detecção de intrusão', 'Segmentação de rede'],
  },
  {
    id: 'vulnerabilidades', cat: 'seguranca', icon: Radar, titulo: 'Gestão de Vulnerabilidades',
    desc: 'Você recebe um alerta sempre que um dispositivo da empresa estiver vulnerável.',
    itens: ['Varredura automática', 'Classificação por risco', 'Plano de correção', 'Relatório para a diretoria'],
  },
  {
    id: 'lgpd', cat: 'seguranca', icon: Lock, titulo: 'Adequação à LGPD',
    desc: 'Controles técnicos e políticas para sua empresa cumprir a LGPD sem complicação.',
    itens: ['Diagnóstico de maturidade', 'Mapeamento de dados', 'Políticas e treinamento', 'Logs e controle de acesso'],
  },
  {
    id: 'antivirus', cat: 'seguranca', icon: ShieldCheck, titulo: 'Antivírus Corporativo Gerenciado',
    desc: 'Proteção para computadores, servidores e celulares da empresa, instalada e acompanhada pela Delta7.',
    itens: ['Computadores, servidores e celulares', 'Proteção do servidor de arquivos', 'Proteção de pagamentos online', 'Instalação e gestão inclusas'],
  },
  {
    id: 'email', cat: 'sistemas', icon: Mail, titulo: 'E-mail Corporativo',
    desc: 'E-mail com o domínio da sua empresa, antispam e acesso no celular.',
    itens: ['Domínio próprio', 'Antispam e antivírus', 'Migração de contas', 'Webmail e celular'],
  },
  {
    id: 'sites', cat: 'sistemas', icon: LayoutTemplate, titulo: 'Sites e Landing Pages',
    desc: 'Sites rápidos e otimizados para o Google, feitos para trazer clientes pelo WhatsApp.',
    itens: ['Site institucional', 'Landing page de vendas', 'SEO local (Paragominas)', 'Integração com WhatsApp'],
  },
  {
    id: 'sistemas', cat: 'sistemas', icon: Code2, titulo: 'Sistemas Sob Medida',
    desc: 'Sistemas web feitos para o processo da sua empresa, integrados ao que você já usa.',
    itens: ['Sistemas personalizados', 'Integração com ERPs', 'Relatórios e painéis', 'Assinatura digital de documentos'],
  },
  {
    id: 'bi', cat: 'sistemas', icon: BarChart3, titulo: 'Dados e Painéis de Gestão', selo: 'BI',
    desc: 'Extraímos os dados do banco do seu sistema e entregamos painéis para decidir com números reais.',
    itens: ['Extração de dados do banco do sistema', 'Painéis de vendas, estoque e financeiro', 'Atualização automática dos dados', 'Acesso no computador e no celular'],
  },
  {
    id: 'omnichannel', cat: 'sistemas', icon: MessagesSquare, titulo: 'Atendimento Omnichannel com IA', selo: 'IA',
    desc: 'WhatsApp, Instagram, e-mail e chat do site em uma única tela, com chatbot que responde seus clientes.',
    itens: ['Todos os canais em uma única tela', 'Chatbot com IA no WhatsApp', 'Distribuição inteligente entre equipes', 'Histórico unificado de cada cliente'],
  },
  {
    id: 'licencas', cat: 'sistemas', icon: KeyRound, titulo: 'Software e Licenciamento',
    desc: 'Licenças originais de sistemas operacionais, pacotes de escritório e softwares de gestão, sem risco de multa.',
    itens: ['Sistemas operacionais e servidores', 'Pacote de escritório em nuvem', 'Auditoria de licenças', 'Renovação controlada'],
  },
];

export const DORES = [
  'Computador travando e a equipe parada esperando o técnico',
  'Medo de perder os arquivos da empresa por vírus ou defeito',
  'Internet e rede caindo no meio do expediente',
  'Técnico que some depois do serviço e não resolve de vez',
  'Não saber quantos equipamentos tem nem o estado de cada um',
  'Antivírus pirata ou vencido em todas as máquinas',
];

export const PLANOS_SUPORTE = [
  { nome: 'Essencial', faixa: 'Até 3 equipamentos', preco: '225', destaque: false },
  { nome: 'Empresa', faixa: '4 a 6 equipamentos', preco: '450', destaque: true },
  { nome: 'Empresa Plus', faixa: '7 a 10 equipamentos', preco: '600', destaque: false },
];

export const PLANO_ITENS = [
  'Suporte remoto',
  'Computador ou notebook',
  'Chamados ilimitados no local',
  'Chamados ilimitados remoto e telefone',
  'Antivírus gerenciado',
  'Backup de dados automático',
  'Monitoramento 24/7',
];
