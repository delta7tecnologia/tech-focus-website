// Tudo o que pode ser editado no site pelo painel (Admin > Conteúdo do site).
// O "padrao" de cada campo é o texto que o site mostra enquanto ninguém editar.
// Formatação nos textos: *laranja*, **negrito**, [texto do link](https://...) e quebra de linha.
import type { Campo, PaginaConteudo, Secao, SubCampo } from './tipos';
import { OFERTAS } from '@/pages/oferta/ofertas';

const T = (rotulo: string, padrao: string, dica?: string): Campo => ({ tipo: 'texto', rotulo, padrao, dica });
const P = (rotulo: string, padrao: string, dica?: string): Campo => ({ tipo: 'paragrafo', rotulo, padrao, dica });
const K = (rotulo: string, padrao: string, dica?: string): Campo => ({ tipo: 'link', rotulo, padrao, dica });
const I = (rotulo: string, padrao: string, dica?: string): Campo => ({ tipo: 'imagem', rotulo, padrao, dica });
const L = (rotulo: string, padrao: string[], dica?: string): Campo => ({ tipo: 'lista', rotulo, padrao, dica });
const D = (rotulo: string, padrao: string): Campo => ({ tipo: 'documento', rotulo, padrao });
const IT = (rotulo: string, sub: SubCampo[], padrao: Record<string, any>[], extra: { dica?: string; novo?: Record<string, any>; resumo?: string } = {}): Campo =>
  ({ tipo: 'itens', rotulo, sub, padrao, ...extra });

const MSG = 'Mensagem que já vai escrita no WhatsApp';
const SEO_T = 'Aparece na aba do navegador e no Google (até uns 60 caracteres).';
const SEO_D = 'Resumo que aparece no Google (até uns 155 caracteres).';
const seo = (id: string, titulo: string, descricao: string): Secao => ({
  id, titulo: 'Google e aba do navegador', campos: { titulo: T('Título da página', titulo, SEO_T), descricao: P('Descrição', descricao, SEO_D) },
});

// ---------------------------------------------------------------------
// Sub-campos reaproveitados
// ---------------------------------------------------------------------
const S_STATS: SubCampo[] = [{ k: 'v', rotulo: 'Número ou destaque', tipo: 'texto' }, { k: 'l', rotulo: 'Legenda', tipo: 'texto' }];
const S_RECURSO: SubCampo[] = [
  { k: 'icone', rotulo: 'Ícone', tipo: 'icone' },
  { k: 't', rotulo: 'Título', tipo: 'texto' },
  { k: 'd', rotulo: 'Texto', tipo: 'paragrafo' },
];
const S_ICONE_TEXTO: SubCampo[] = [{ k: 'icone', rotulo: 'Ícone', tipo: 'icone' }, { k: 't', rotulo: 'Texto', tipo: 'texto' }];
const S_LINK: SubCampo[] = [{ k: 'nome', rotulo: 'Texto', tipo: 'texto' }, { k: 'link', rotulo: 'Endereço', tipo: 'link', dica: 'Página do site (/faq) ou endereço completo (https://...)' }];

export const CATEGORIAS_SERVICO = [
  { v: 'nuvem', l: 'Nuvem e servidores' },
  { v: 'suporte', l: 'Suporte e infraestrutura' },
  { v: 'seguranca', l: 'Segurança' },
  { v: 'sistemas', l: 'Sistemas e digital' },
  { v: 'gestao', l: 'Gestão de pessoas' },
];

export const SIMULADORES = [
  { v: '', l: 'Nenhum' },
  { v: '/orcamento/backup', l: 'Backup em Nuvem' },
  { v: '/orcamento/vps', l: 'Servidores VPS' },
  { v: '/orcamento/servidores', l: 'Locação de Servidores' },
  { v: '/orcamento/suporte', l: 'Suporte de TI' },
];

const S_SERVICO: SubCampo[] = [
  { k: 'titulo', rotulo: 'Nome do serviço', tipo: 'texto' },
  { k: 'cat', rotulo: 'Categoria', tipo: 'opcao', opcoes: CATEGORIAS_SERVICO },
  { k: 'icone', rotulo: 'Ícone', tipo: 'icone' },
  { k: 'selo', rotulo: 'Selo (opcional)', tipo: 'texto', dica: 'Ex.: Carro-chefe, Novo, IA' },
  { k: 'desc', rotulo: 'Descrição curta', tipo: 'paragrafo' },
  { k: 'itens', rotulo: 'O que está incluso', tipo: 'lista' },
  { k: 'pagina', rotulo: 'Página "Saiba mais" (opcional)', tipo: 'link', dica: 'Ex.: /backup-nuvem' },
  { k: 'orcamento', rotulo: 'Botão "Simular online"', tipo: 'opcao', opcoes: SIMULADORES },
  { k: 'link_texto', rotulo: 'Link extra: texto (opcional)', tipo: 'texto' },
  { k: 'link_url', rotulo: 'Link extra: endereço', tipo: 'link' },
  { k: 'inicio', rotulo: 'Mostrar na página inicial', tipo: 'sim' },
  { k: 'ativo', rotulo: 'Aparece no site', tipo: 'sim' },
];

const sv = (id: string, cat: string, icone: string, titulo: string, desc: string, itens: string[], extra: Record<string, any> = {}) =>
  ({ id, cat, icone, titulo, desc, itens, selo: '', pagina: '', orcamento: '', link_texto: '', link_url: '', inicio: false, ativo: true, ...extra });

const SERVICOS_PADRAO = [
  sv('backup', 'nuvem', 'cloud', 'Backup em Nuvem', 'Se o computador queimar, for roubado ou pegar vírus, seus dados continuam salvos.',
    ['Backup automático diário', 'Criptografia de ponta a ponta', 'Servidores no Brasil (LGPD)', 'Portal para acompanhar os backups'],
    { selo: 'Carro-chefe', pagina: '/backup-nuvem', orcamento: '/orcamento/backup' }),
  sv('vps', 'nuvem', 'server', 'Servidores VPS e Dedicados', 'Hospede seu sistema, ERP ou banco de dados na nuvem com desempenho garantido.',
    ['VPS e servidores dedicados', 'Colocation', 'Backup automático e seguro', 'Migração para a nuvem'],
    { selo: 'Carro-chefe', orcamento: '/orcamento/vps' }),
  sv('locacao', 'nuvem', 'package', 'Locação de Servidores Dell', 'Servidor Dell novo na sua empresa por uma mensalidade, sem investimento inicial e com tudo incluso.',
    ['Garantia oficial Dell no contrato', 'Instalação e configuração inclusas', 'Monitoramento 24/7', 'Upgrade quando a empresa crescer'],
    { selo: 'Carro-chefe', pagina: '/locacao-servidores', orcamento: '/orcamento/servidores' }),
  sv('venda', 'nuvem', 'cart', 'Venda de Servidores Dell', 'Servidores, desktops e notebooks Dell vendidos e configurados por um parceiro Dell Expert.',
    ['Servidores Dell PowerEdge', 'Dimensionamento correto', 'Entrega instalada e configurada', 'Garantia oficial Dell'], { selo: 'Carro-chefe' }),
  sv('ponto', 'gestao', 'clock', 'Controle de Ponto Eletrônico', 'Seus colaboradores batem o ponto pelo celular e o RH acompanha a jornada em tempo real, dentro da lei.',
    ['Registro pelo celular, com cerca virtual', 'Reconhecimento facial contra fraudes', 'Espelho de ponto e AFD (Portaria 671)', 'Banco de horas, atrasos e horas extras'],
    { selo: 'Portaria 671', pagina: '/ponto-eletronico', inicio: true }),
  sv('suporte', 'suporte', 'headset', 'Suporte de TI Mensal', 'Um time de TI para sua empresa por uma mensalidade fixa, sem surpresa no fim do mês.',
    ['Chamados ilimitados remotos e no local', 'Atendimento em Paragominas e região', 'SLA médio de 3h no atendimento em campo', 'App para abrir e acompanhar chamados'],
    { orcamento: '/orcamento/suporte', inicio: true }),
  sv('gestao-ti', 'suporte', 'compass', 'Gestão Estratégica de TI', 'Planejamento, inventário e controle dos ativos para a TI parar de ser custo e virar resultado.',
    ['Controle total de computadores e licenças', 'Relatórios mensais de desempenho', 'Plano de renovação de equipamentos', 'Consultoria Dell Expert Network'], { selo: 'Dell Expert' }),
  sv('monitoramento', 'suporte', 'activity', 'Monitoramento 24/7', 'Alertas antes do problema parar sua operação: disco, memória, CPU, temperatura e antivírus.',
    ['Agentes em computadores e celulares', 'Alertas em tempo real', 'Painéis personalizados', 'Relatórios mensais de disponibilidade'], { inicio: true }),
  sv('manutencao', 'suporte', 'wrench', 'Manutenção e Instalação', 'Formatação, upgrade, instalação de sistemas e reparo de computadores e notebooks.',
    ['Instalação de sistemas operacionais', 'Upgrade de SSD e memória', 'Configuração de impressoras', 'Hora técnica avulsa']),
  sv('servidores', 'suporte', 'server', 'Gerenciamento de Servidores', 'Servidores estáveis, atualizados e documentados, do pequeno escritório à grande rede.',
    ['Servidores Dell PowerEdge', 'Virtualização', 'Servidor de arquivos', 'Controle de usuários e permissões']),
  sv('redes', 'suporte', 'network', 'Redes e Cabeamento', 'Rede organizada, Wi-Fi que funciona em todo o prédio e rack montado com padrão profissional.',
    ['Projeto e montagem de rack', 'Cabeamento estruturado', 'Wi-Fi corporativo', 'Switches gerenciáveis e VLANs'], { inicio: true }),
  sv('vpn', 'suporte', 'globe', 'Conexões Remotas e VPN', 'Sua equipe acessa os sistemas da empresa de casa, da fazenda ou da filial com segurança.',
    ['VPN corporativa', 'Acesso remoto seguro', 'Interligação de filiais', 'Controle de acesso por usuário']),
  sv('firewall', 'seguranca', 'brick-wall', 'Firewall e Segurança de Rede', 'Bloqueie invasões, controle o que é acessado e proteja os dados da sua empresa.',
    ['Firewall corporativo', 'Filtro de conteúdo', 'Detecção de intrusão', 'Segmentação de rede'], { inicio: true }),
  sv('vulnerabilidades', 'seguranca', 'radar', 'Gestão de Vulnerabilidades', 'Você recebe um alerta sempre que um dispositivo da empresa estiver vulnerável.',
    ['Varredura automática', 'Classificação por risco', 'Plano de correção', 'Relatório para a diretoria']),
  sv('lgpd', 'seguranca', 'lock', 'Adequação à LGPD', 'Controles técnicos e políticas para sua empresa cumprir a LGPD sem complicação.',
    ['Diagnóstico de maturidade', 'Mapeamento de dados', 'Políticas e treinamento', 'Logs e controle de acesso'], { inicio: true }),
  sv('antivirus', 'seguranca', 'shield', 'Antivírus Corporativo Gerenciado', 'Proteção para computadores, servidores e celulares da empresa, instalada e acompanhada pela Delta7.',
    ['Computadores, servidores e celulares', 'Proteção do servidor de arquivos', 'Proteção de pagamentos online', 'Instalação e gestão inclusas']),
  sv('email', 'sistemas', 'mail', 'E-mail Corporativo', 'E-mail com o domínio da sua empresa, antispam e acesso no celular.',
    ['Domínio próprio', 'Antispam e antivírus', 'Migração de contas', 'Webmail e celular']),
  sv('sites', 'sistemas', 'site', 'Sites e Landing Pages', 'Sites rápidos e otimizados para o Google, feitos para trazer clientes pelo WhatsApp.',
    ['Site institucional', 'Landing page de vendas', 'SEO local (Paragominas)', 'Integração com WhatsApp']),
  sv('sistemas', 'sistemas', 'code', 'Sistemas Sob Medida', 'Sistemas web feitos para o processo da sua empresa, integrados ao que você já usa.',
    ['Sistemas personalizados', 'Integração com ERPs', 'Relatórios e painéis', 'Assinatura digital de documentos']),
  sv('bi', 'sistemas', 'bar-chart', 'Dados e Painéis de Gestão', 'Extraímos os dados do banco do seu sistema e entregamos painéis para decidir com números reais.',
    ['Extração de dados do banco do sistema', 'Painéis de vendas, estoque e financeiro', 'Atualização automática dos dados', 'Acesso no computador e no celular'], { selo: 'BI' }),
  sv('omnichannel', 'sistemas', 'messages', 'Atendimento Omnichannel com IA', 'WhatsApp, Instagram, e-mail e chat do site em uma única tela, com chatbot que responde seus clientes.',
    ['Todos os canais em uma única tela', 'Chatbot com IA no WhatsApp', 'Distribuição inteligente entre equipes', 'Histórico unificado de cada cliente'], { selo: 'IA' }),
  sv('licencas', 'sistemas', 'key', 'Software e Licenciamento', 'Licenças originais de sistemas operacionais, pacotes de escritório e softwares de gestão, sem risco de multa.',
    ['Sistemas operacionais e servidores', 'Pacote de escritório em nuvem', 'Auditoria de licenças', 'Renovação controlada']),
];

/** Card grande (carros-chefe e servidores Dell). */
const card = (p: { tag: string; titulo: string; desc: string; itens: string[]; ideal?: string }) => ({
  tag: T('Selo', p.tag),
  titulo: T('Título', p.titulo),
  desc: P('Descrição', p.desc),
  itens: L('Itens com ✓', p.itens),
  ...(p.ideal !== undefined ? { ideal: T('Caixa de destaque no rodapé do card', p.ideal) } : {}),
});

// =====================================================================
// PÁGINAS
// =====================================================================
export const PAGINAS: PaginaConteudo[] = [
  {
    id: 'geral',
    titulo: 'Geral: contato, menu e rodapé',
    secoes: [
      {
        id: 'geral.contato',
        titulo: 'Contato e endereço',
        dica: 'Usado no site todo: botões de WhatsApp, rodapé, contato e diagnóstico.',
        campos: {
          whatsapp: T('Número do WhatsApp (só números, com 55 e DDD)', '5591982370332', 'Todos os botões de WhatsApp do site usam este número.'),
          whatsapp_exibicao: T('WhatsApp como aparece no site', '(91) 98237-0332'),
          msg_padrao: T(MSG + ' (quando o botão não tiver uma própria)', 'Olá! Vim pelo site da Delta7.'),
          email: T('E-mail', 'contato@delta7tecnologia.com.br'),
          rua: T('Rua e número', 'Rua Benedito Rocha, 406'),
          bairro: T('Bairro e cidade', 'Promissão 1, Paragominas-PA'),
          cep: T('CEP', '68628-180'),
          horario: T('Horário de atendimento', 'Segunda a sexta, 8h às 18h · Monitoramento 24/7'),
          local: T('Selo de localização (topo das páginas)', 'Paragominas-PA e região'),
          mapa_link: K('Link "Como chegar" (Google Maps)', `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Rua Benedito Rocha, 406, Promissão 1, Paragominas-PA, 68628-180')}`),
        },
      },
      {
        id: 'geral.redes',
        titulo: 'Redes sociais, Google e sistemas',
        campos: {
          instagram: T('Instagram (como aparece)', '@delta7tecnologia'),
          instagram_url: K('Link do Instagram', 'https://www.instagram.com/delta7tecnologia'),
          facebook_url: K('Link do Facebook', 'https://www.facebook.com/delta7tecnologia'),
          linkedin_url: K('Link do LinkedIn', 'https://www.linkedin.com/company/delta7tecnologia'),
          google_nota: T('Nota no Google', '4,9'),
          google_total: T('Quantidade de avaliações no Google', '53'),
          google_url: K('Link das avaliações no Google', 'https://maps.app.goo.gl/5RbmwEGGWdrSRcqVA'),
          portal_chamados: K('Portal de Chamados', 'https://www.app.delta7tecnologia.com.br/front/login.php'),
          portal_backup: K('Portal do Backup', 'https://backup.delta7tecnologia.com.br/'),
          portal_ponto: K('Sistema de Ponto', 'https://ponto.delta7tecnologia.com.br/v2/login'),
          video_url: K('Vídeo institucional (YouTube)', 'https://youtube.com/shorts/t7GlACKyUno', 'Link normal do YouTube; o site monta o player sozinho.'),
          catalogo_pdf: K('Catálogo em PDF', '/catalogo.pdf'),
        },
      },
      {
        id: 'geral.marca',
        titulo: 'Logo e selos',
        campos: {
          logo: I('Logo (topo e rodapé)', 'padrao:logo', 'PNG com fundo transparente, de preferência. Usado no tema escuro.'),
          logo_claro: I('Logo para o tema claro', 'padrao:logo-escuro', 'Versão com letras escuras, para fundo claro.'),
          logo_alt: T('Descrição do logo (acessibilidade)', 'Delta7 Soluções em Tecnologia'),
          selo_dell: I('Selo Dell Expert', 'padrao:dell'),
        },
      },
      {
        id: 'geral.menu',
        titulo: 'Menu do topo',
        campos: {
          inicio: T('Item "Início"', 'Início'),
          solucoes: T('Item "Soluções"', 'Soluções'),
          solucoes_itens: IT('Itens do menu Soluções', [...S_LINK, { k: 'desc', rotulo: 'Descrição', tipo: 'texto' }, { k: 'icone', rotulo: 'Ícone', tipo: 'icone' }], [
            { nome: 'Visão geral', link: '/solucoes', desc: 'Todas as soluções Delta7', icone: 'grid' },
            { nome: 'Suporte Gerenciado', link: '/solucoes#suporte', desc: 'Suporte, monitoramento e segurança', icone: 'wrench' },
            { nome: 'Backup em Nuvem', link: '/backup-nuvem', desc: 'Seus dados protegidos todos os dias', icone: 'cloud' },
            { nome: 'Ponto Eletrônico', link: '/ponto-eletronico', desc: 'Jornada pelo celular, dentro da lei', icone: 'clock' },
            { nome: 'Locação de Servidores', link: '/locacao-servidores', desc: 'Servidores Dell por mensalidade', icone: 'server' },
          ], { resumo: 'nome' }),
          links: IT('Outros itens do menu', S_LINK, [
            { nome: 'Links Úteis', link: '/links-uteis' },
            { nome: 'Área Técnica', link: '/area-tecnica' },
            { nome: 'Contato', link: '/#contact' },
          ], { resumo: 'nome' }),
          portal: T('Botão do portal', 'Portal'),
          fale: T('Botão de contato', 'Fale conosco'),
          fale_msg: T(MSG, 'Olá! Vim pelo site da Delta7 e gostaria de falar com um especialista.'),
        },
      },
      {
        id: 'geral.rodape',
        titulo: 'Rodapé',
        campos: {
          cta_titulo: T('Frase do quadro no topo do rodapé', 'Pronto para ter uma TI que não para?'),
          cta_botao: T('Botão', 'Falar com um especialista'),
          cta_msg: T(MSG, 'Olá! Vim pelo site e quero falar com um especialista da Delta7.'),
          descricao: P('Texto abaixo do logo', 'TI para empresas em Paragominas e região, com atendimento remoto em todo o Brasil. Há mais de 10 anos.'),
          col_solucoes: T('Título da coluna 1', 'Soluções'),
          solucoes: IT('Links da coluna 1', S_LINK, [
            { nome: 'Todas as soluções', link: '/solucoes' },
            { nome: 'Backup em Nuvem', link: '/backup-nuvem' },
            { nome: 'Ponto Eletrônico', link: '/ponto-eletronico' },
            { nome: 'Locação de Servidores', link: '/locacao-servidores' },
            { nome: 'Suporte Gerenciado', link: '/solucoes#suporte' },
          ], { resumo: 'nome' }),
          col_empresa: T('Título da coluna 2', 'Empresa'),
          empresa: IT('Links da coluna 2', S_LINK, [
            { nome: 'Quem somos', link: '/#about' },
            { nome: 'Portfólio', link: '/portfolio' },
            { nome: 'Depoimentos', link: '/depoimentos' },
            { nome: 'Vídeo institucional', link: '/video-institucional' },
            { nome: 'Links úteis', link: '/links-uteis' },
            { nome: 'Perguntas frequentes', link: '/faq' },
          ], { resumo: 'nome' }),
          col_sistemas: T('Título da coluna 3', 'Sistemas Delta7'),
          sistemas: IT('Links da coluna 3', S_LINK, [
            { nome: 'Portal de Chamados', link: 'https://www.app.delta7tecnologia.com.br/front/login.php' },
            { nome: 'Ponto Eletrônico', link: 'https://ponto.delta7tecnologia.com.br/v2/login' },
            { nome: 'Backup em Nuvem', link: 'https://backup.delta7tecnologia.com.br/' },
            { nome: 'Área Técnica', link: '/area-tecnica' },
          ], { resumo: 'nome' }),
          col_contato: T('Título da coluna 4', 'Contato'),
          copyright: T('Linha de direitos', '© {ano} Delta7 Soluções em Tecnologia. Todos os direitos reservados.', '{ano} vira o ano atual.'),
        },
      },
      {
        id: 'geral.natal',
        titulo: 'Clima de Natal',
        dica: 'Faixa de boas festas e neve leve no topo das páginas. Liga e desliga sozinho nas datas abaixo, todo ano.',
        campos: {
          ligado: { tipo: 'sim', rotulo: 'Usar o clima de Natal', padrao: true, dica: 'Desligue para não aparecer em nenhuma data.' },
          inicio: T('Começa em (dia/mês)', '01/12'),
          fim: T('Termina em (dia/mês)', '06/01'),
          neve: { tipo: 'sim', rotulo: 'Neve caindo no topo da página', padrao: true },
          faixa: T('Mensagem da faixa', '🎄 Boas festas! A Delta7 deseja um Natal iluminado e um {ano} cheio de conquistas.', 'Deixe em branco para não mostrar a faixa. {ano} vira o próximo ano.'),
        },
      },
      {
        id: 'geral.whatsapp',
        titulo: 'Botão flutuante do WhatsApp',
        campos: { msg: T(MSG, 'Olá! Vim pelo site da Delta7 e gostaria de mais informações.') },
      },
    ],
  },

  {
    id: 'ofertas',
    titulo: 'Páginas de venda e anúncios',
    rota: '/oferta/diagnostico-gratis',
    secoes: [
      {
        id: 'geral.campanha',
        titulo: 'Campanha das páginas de venda',
        dica: 'Faixa de oferta no topo das páginas /oferta/... Só mostra contagem e vagas quando você preenche, para nunca prometer prazo falso.',
        campos: {
          ativo: { tipo: 'sim', rotulo: 'Mostrar a faixa de campanha', padrao: false },
          texto: T('Texto da oferta', 'Condição especial para novos clientes'),
          prazo: T('Termina em (dia/mês/ano hora:minuto)', '', 'Ex.: 31/12/2026 23:59. Com data, aparece a contagem regressiva; vencida, a faixa some sozinha.'),
          vagas: T('Vagas restantes (só o número)', '', 'Deixe em branco para não mostrar. Use só se o limite for real.'),
        },
      },
      {
        id: 'geral.rastreamento',
        titulo: 'Rastreamento de anúncios',
        dica: 'Cole aqui os códigos para medir os anúncios. Em branco = nada é carregado.',
        campos: {
          pixel_meta: T('ID do Pixel da Meta (Facebook/Instagram)', '1188844163607601', 'Só os números, ex.: 1234567890123456. Fica em Gerenciador de Eventos > Fontes de dados > Web.'),
          ga4: T('ID do Google Analytics 4', '', 'Começa com G-, ex.: G-ABC123XYZ.'),
        },
      },
      ...OFERTAS.map((o): Secao => ({
        id: `oferta.${o.slug}`,
        titulo: `Página de venda: ${o.nome} (/oferta/${o.slug})`,
        dica: 'Textos da página de venda. Use *palavra* para destacar em laranja. Só afirme o que a Delta7 realmente entrega.',
        campos: {
          selo: T('Selo acima do título', o.selo),
          titulo: T('Título', o.titulo),
          sub: P('Subtítulo', o.sub),
          cta: T('Texto do botão principal', o.cta),
          msg: T('Mensagem que já vai escrita no WhatsApp', o.msg),
          dores: L('Dores: "Hoje, talvez"', o.dores),
          depois: L('Soluções: "Com a Delta7"', o.depois),
          inclui: IT('O que está incluso', [
            { k: 't', rotulo: 'Título', tipo: 'texto' },
            { k: 'd', rotulo: 'Descrição', tipo: 'texto' },
          ], o.inclui, { resumo: 't' }),
          passos: IT('Como funciona (passos)', [
            { k: 't', rotulo: 'Título', tipo: 'texto' },
            { k: 'd', rotulo: 'Descrição', tipo: 'texto' },
          ], o.passos, { resumo: 't' }),
          faq: IT('Perguntas frequentes', [
            { k: 'q', rotulo: 'Pergunta', tipo: 'texto' },
            { k: 'a', rotulo: 'Resposta', tipo: 'paragrafo' },
          ], o.faq, { resumo: 'q' }),
        },
      })),
    ],
  },
  {
    id: 'blocos',
    titulo: 'Blocos que aparecem em várias páginas',
    secoes: [
      {
        id: 'blocos.diagnostico',
        titulo: 'Diagnóstico de TI gratuito (faixa laranja)',
        dica: 'Aparece no fim da maioria das páginas.',
        campos: {
          selo: T('Texto pequeno acima do título', 'Oferta para empresas de Paragominas'),
          titulo: T('Título', 'Diagnóstico de TI gratuito'),
          texto: P('Texto', 'Um técnico da Delta7 avalia seus computadores, rede, backup e segurança e entrega um relatório com os riscos e o que precisa ser feito. Sem compromisso.'),
          itens: L('Itens', ['Visita técnica na sua empresa', 'Relatório de riscos e prioridades', 'Proposta com o plano ideal']),
          card_titulo: T('Título do cartão branco', 'Agende pelo WhatsApp'),
          botao: T('Botão', 'Clique para chamar no WhatsApp'),
          msg: T(MSG, 'Olá! Quero agendar o diagnóstico de TI gratuito para minha empresa.'),
        },
      },
      {
        id: 'blocos.planos',
        titulo: 'Planos de suporte mensal',
        dica: 'Aparece na página inicial e em Soluções.',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Planos de suporte mensal'),
          titulo: T('Título', 'Um departamento de TI pelo preço de uma conta de luz'),
          sub: P('Subtítulo', 'Assinatura mensal com chamados ilimitados. Escolha pelo número de equipamentos. O valor final é confirmado após o diagnóstico do seu ambiente.'),
          planos: IT('Planos', [
            { k: 'nome', rotulo: 'Nome', tipo: 'texto' },
            { k: 'faixa', rotulo: 'Faixa', tipo: 'texto' },
            { k: 'preco', rotulo: 'Preço (só o número)', tipo: 'texto' },
            { k: 'destaque', rotulo: 'Destacar como "Mais escolhido"', tipo: 'sim' },
          ], [
            { nome: 'Essencial', faixa: 'Até 3 equipamentos', preco: '225', destaque: false },
            { nome: 'Empresa', faixa: '4 a 6 equipamentos', preco: '450', destaque: true },
            { nome: 'Empresa Plus', faixa: '7 a 10 equipamentos', preco: '600', destaque: false },
          ], { resumo: 'nome' }),
          prefixo: T('Texto acima do preço', 'A partir de'),
          itens: L('O que todos os planos incluem', ['Suporte remoto', 'Computador ou notebook', 'Chamados ilimitados no local', 'Chamados ilimitados remoto e telefone', 'Antivírus gerenciado', 'Backup de dados automático', 'Monitoramento 24/7']),
          botao: T('Botão de cada plano', 'Contratar plano'),
          simular: T('Botão do simulador', 'Simular o valor para minha empresa'),
          rodape: T('Frase abaixo dos planos', 'Mais de 10 equipamentos, servidores ou filiais?'),
          rodape_link: T('Link da frase', 'Peça uma proposta personalizada.'),
        },
      },
      {
        id: 'blocos.como_funciona',
        titulo: 'Como funciona (passo a passo)',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Como funciona'),
          titulo: T('Título', 'Do chamado à solução em 6 passos'),
          passos: IT('Passos', S_RECURSO, [
            { icone: 'message', t: 'Abertura do chamado', d: 'Pelo WhatsApp, site ou aplicativo.' },
            { icone: 'calendar', t: 'Agendamento', d: 'Você escolhe o melhor horário.' },
            { icone: 'search', t: 'Análise e orçamento', d: 'Diagnóstico feito por um técnico.' },
            { icone: 'wrench', t: 'Execução', d: 'Atendimento no horário combinado.' },
            { icone: 'check', t: 'Fechamento', d: 'Check-up pós-serviço.' },
            { icone: 'star', t: 'Avaliação', d: 'Você avalia o atendimento.' },
          ], { resumo: 't' }),
        },
      },
      {
        id: 'blocos.carros',
        titulo: 'Carros-chefe: Backup e VPS',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Nossos carros-chefe'),
          titulo: T('Título', 'Seus dados protegidos e seus sistemas sempre no ar'),
          sub: P('Subtítulo', 'Nuvem gerenciada de ponta a ponta pela equipe Delta7, com servidores no Brasil e monitoramento 24/7.'),
          ...Object.fromEntries(Object.entries(card({
            tag: 'Mais vendido', titulo: 'Backup em Nuvem',
            desc: 'Se o servidor queimar ou for roubado, os dados da sua empresa têm uma cópia guardada fora dela. Backup profissional, sem dor de cabeça.',
            itens: ['Backup automático diário, incremental e completo', 'Criptografia de ponta a ponta', 'Servidores, máquinas virtuais, bancos de dados e arquivos', 'Servidores no Brasil, adequados à LGPD', 'Equipe Delta7 monitora cada backup 24/7', 'Testes periódicos de restauração'],
            ideal: '**Portal do cliente:** acompanhe seus backups online em [backup.delta7tecnologia.com.br](https://backup.delta7tecnologia.com.br/)',
          })).map(([k, v]) => [`backup_${k}`, { ...v, rotulo: `Backup · ${v.rotulo}` }])),
          backup_botao1: T('Backup · Botão do simulador', 'Simular orçamento'),
          backup_botao2: T('Backup · Botão da página', 'Conhecer o backup'),
          ...Object.fromEntries(Object.entries(card({
            tag: 'Alta performance', titulo: 'Servidores VPS',
            desc: 'Seu ERP, sistema ou banco de dados rodando na nuvem, acessível de qualquer lugar, sem comprar nem manter servidor físico.',
            itens: ['CPU, memória e disco dedicados', 'Discos SSD/NVMe de alta velocidade', 'Sistema Windows ou Linux', 'Backup automático incluso', 'Cresce junto com a sua empresa', 'Migração e suporte feitos pela Delta7'],
            ideal: '**Ideal para:** ERP, sistemas de gestão, banco de dados, acesso remoto de filiais e fazendas.',
          })).map(([k, v]) => [`vps_${k}`, { ...v, rotulo: `VPS · ${v.rotulo}` }])),
          vps_botao1: T('VPS · Botão do simulador', 'Simular orçamento'),
          vps_botao2: T('VPS · Botão do WhatsApp', 'Quero meu servidor na nuvem'),
          vps_msg: T('VPS · ' + MSG, 'Olá! Quero colocar meu servidor na nuvem com a Delta7.'),
        },
      },
      {
        id: 'blocos.servidores_dell',
        titulo: 'Servidores Dell: locação e venda',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Servidores Dell'),
          titulo: T('Título', 'Alugue ou compre o servidor certo para sua empresa'),
          sub: P('Subtítulo', 'Hardware Dell com a gestão da Delta7, a única Dell Expert Elite de Paragominas.'),
          ...Object.fromEntries(Object.entries(card({
            tag: 'Sem investimento inicial', titulo: 'Locação de Servidores',
            desc: 'Servidor Dell novo funcionando na sua empresa por uma mensalidade fixa. Você não imobiliza capital e a Delta7 cuida de tudo.',
            itens: ['Servidores Dell PowerEdge de última geração', 'Garantia oficial Dell durante todo o contrato', 'Instalação, configuração e migração inclusas', 'Discos SSD/NVMe com redundância', 'Monitoramento 24/7 com SLA', 'Upgrade quando a empresa crescer'],
            ideal: '**Por que locar:** custo mensal previsível, sem compra de equipamento e com peças e suporte inclusos.',
          })).map(([k, v]) => [`loc_${k}`, { ...v, rotulo: `Locação · ${v.rotulo}` }])),
          loc_botao1: T('Locação · Botão do simulador', 'Simular locação'),
          loc_botao2: T('Locação · Botão do WhatsApp', 'Quero alugar'),
          loc_msg: T('Locação · ' + MSG, 'Olá! Quero alugar um servidor Dell.'),
          loc_botao3: T('Locação · Botão da página', 'Como funciona a locação'),
          ...Object.fromEntries(Object.entries(card({
            tag: 'Parceiro Dell Expert', titulo: 'Venda de Servidores',
            desc: 'Compre o servidor no tamanho certo, sem pagar a mais nem ficar sem desempenho. Entregamos instalado e pronto para usar.',
            itens: ['Servidores Dell PowerEdge', 'Dimensionamento feito por especialista', 'Entrega instalada e configurada', 'Garantia oficial Dell', 'Desktops e notebooks Dell', 'Suporte e manutenção pela Delta7'],
            ideal: '**Ideal para:** ERP, banco de dados, servidor de arquivos e sistemas da empresa.',
          })).map(([k, v]) => [`venda_${k}`, { ...v, rotulo: `Venda · ${v.rotulo}` }])),
          venda_botao: T('Venda · Botão', 'Quero comprar um servidor'),
          venda_msg: T('Venda · ' + MSG, 'Olá! Quero comprar um servidor Dell.'),
        },
      },
    ],
  },

  {
    id: 'servicos',
    titulo: 'Serviços (catálogo)',
    rota: '/solucoes',
    secoes: [
      {
        id: 'servicos.catalogo',
        titulo: 'Lista de serviços',
        dica: 'Aparecem em Soluções; os marcados com "Mostrar na página inicial" também aparecem no Início. Use as setas para mudar a ordem.',
        campos: {
          lista: IT('Serviços', S_SERVICO, SERVICOS_PADRAO, {
            resumo: 'titulo',
            novo: { cat: 'suporte', icone: 'check', titulo: 'Novo serviço', desc: '', itens: [], selo: '', pagina: '', orcamento: '', link_texto: '', link_url: '', inicio: false, ativo: true },
          }),
          categorias: IT('Nomes das categorias (filtros)', [{ k: 'nome', rotulo: 'Nome', tipo: 'texto' }],
            CATEGORIAS_SERVICO.map((c) => ({ id: c.v, nome: c.l })), { resumo: 'nome', dica: 'Só os nomes podem mudar; as categorias são fixas.' }),
          todos: T('Filtro "Todos"', 'Todos'),
          botao_whats: T('Botão de cada serviço', 'Pedir orçamento'),
          botao_msg: T(MSG + ' ({servico} vira o nome do serviço)', 'Olá! Quero um orçamento de {servico}.'),
          botao_simular: T('Botão do simulador', 'Simular online'),
          botao_pagina: T('Botão da página', 'Saiba mais'),
        },
      },
    ],
  },

  {
    id: 'inicio',
    titulo: 'Página inicial',
    rota: '/',
    secoes: [
      seo('inicio.seo', 'Delta7 Tecnologia em Paragominas-PA | Suporte de TI, Backup e Servidores',
        'Backup em nuvem, servidores VPS, servidores Dell para locação ou compra, suporte de TI mensal, segurança e sistemas. A única Dell Expert Elite de Paragominas. Diagnóstico de TI gratuito.'),
      {
        id: 'inicio.hero',
        titulo: 'Topo (primeira tela)',
        campos: {
          titulo: T('Título', 'Um departamento de TI pelo preço de uma *conta de luz*'),
          texto: P('Texto', 'Suporte de TI mensal para empresas de Paragominas: chamados ilimitados no local e remotos, antivírus, backup de dados e monitoramento 24/7. Planos a partir de **R$ 225/mês**.'),
          botao1: T('Botão principal', 'Quero um diagnóstico gratuito'),
          botao1_msg: T(MSG, 'Olá! Quero agendar o diagnóstico de TI gratuito para minha empresa.'),
          botao2: T('Segundo botão', 'Ver planos e preços'),
          prova: T('Linha abaixo dos botões', '4,9 no Google, com 53 avaliações · Mais de 10 anos em Paragominas'),
          foto: I('Foto ao lado do título', 'padrao:equipe-3'),
          foto_alt: T('Descrição da foto', 'Equipe da Delta7 trabalhando na sala técnica'),
          selo1: T('Selo 1 sobre a foto', 'Técnico no local'),
          selo2: T('Selo 2 sobre a foto', 'Chamados ilimitados'),
          numeros: IT('Números em destaque', S_STATS, [
            { v: '+10 anos', l: 'no mercado' }, { v: '3h', l: 'técnico no local, em média' }, { v: '24/7', l: 'monitoramento' }, { v: '4,9 ★', l: '53 avaliações no Google' },
          ], { resumo: 'v' }),
        },
      },
      {
        id: 'inicio.dores',
        titulo: 'Sua empresa passa por isso?',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Sua empresa passa por isso?'),
          titulo: T('Título', 'Cada hora com a TI parada é dinheiro perdido'),
          dores: L('Problemas', ['Computador travando e a equipe parada esperando o técnico', 'Medo de perder os arquivos da empresa por vírus ou defeito', 'Internet e rede caindo no meio do expediente', 'Técnico que some depois do serviço e não resolve de vez', 'Não saber quantos equipamentos tem nem o estado de cada um', 'Antivírus pirata ou vencido em todas as máquinas']),
          fechamento: T('Frase final', 'A Delta7 resolve isso com *suporte contínuo e prevenção*, não só quando quebra.'),
        },
      },
      {
        id: 'inicio.frase',
        titulo: 'Frase grande que acende ao rolar',
        campos: {
          frase: T('Frase', 'Mensalidade fixa, chamados ilimitados e *um técnico aqui em Paragominas*'),
        },
      },
      {
        id: 'inicio.passos',
        titulo: 'Como funciona (passos que mudam ao rolar)',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Como funciona'),
          titulo: T('Título', 'Do diagnóstico ao suporte *rodando*'),
          passos: IT('Passos', S_RECURSO, [
            { icone: 'search', t: 'Um técnico avalia a sua empresa', d: 'Computadores, rede, backup e segurança, numa visita sem custo e sem compromisso.' },
            { icone: 'file', t: 'Relatório de riscos e o plano certo', d: 'Você vê o que está em risco e o plano pelo número de equipamentos.' },
            { icone: 'message', t: 'Pede pelo WhatsApp ou pelo app', d: 'Chamados ilimitados, remotos, por telefone ou no local.' },
            { icone: 'activity', t: 'Alerta antes de parar', d: 'Disco, memória, temperatura e antivírus acompanhados 24 horas por dia.' },
            { icone: 'wrench', t: 'Técnico aqui em Paragominas', d: 'Quando precisa ir até a empresa, a equipe chega em 3 horas, em média.' },
          ], { resumo: 't' }),
        },
      },
      {
        id: 'inicio.catalogo',
        titulo: 'Catálogo (destaques)',
        dica: 'Os serviços mostrados aqui são os marcados em Serviços → "Mostrar na página inicial".',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Catálogo'),
          titulo: T('Título', 'Tudo o que a TI da sua empresa precisa'),
          sub: P('Subtítulo', 'Suporte, segurança, redes, sistemas e gestão de pessoas. Peça o orçamento direto no WhatsApp.'),
          link: T('Link para todos ({n} vira a quantidade)', 'Ver os {n} produtos e serviços'),
        },
      },
      {
        id: 'inicio.sobre',
        titulo: 'Quem somos e fotos da empresa',
        campos: {
          titulo: T('Título', 'A única Dell Expert Elite de Paragominas'),
          texto: P('Texto', 'Há mais de 10 anos ajudamos empresas do varejo, agronegócio, saúde e serviços a terem uma TI estável e segura. Você fala com quem está aqui, conhece a cidade e chega rápido.'),
          lista: L('Lista', ['Atendimento presencial em toda Paragominas', 'SLA acompanhado em painel e relatório mensal', 'App mobile para abrir e acompanhar chamados', 'Alerta automático de vulnerabilidades nos dispositivos']),
          numeros: IT('Quadros de números', [{ k: 'icone', rotulo: 'Ícone', tipo: 'icone' }, ...S_STATS], [
            { icone: 'clock', v: 'SLA 3h', l: 'média de atendimento no local' },
            { icone: 'smartphone', v: 'App', l: 'chamados no celular' },
            { icone: 'activity', v: '24/7', l: 'monitoramento de dispositivos' },
            { icone: 'shield', v: 'Antivírus', l: 'gerenciado em todas as máquinas' },
          ], { resumo: 'v' }),
          fotos_eyebrow: T('Fotos · texto pequeno', 'Nossa estrutura'),
          fotos_titulo: T('Fotos · título', 'Escritório e sala técnica em Paragominas'),
          fotos_link: T('Fotos · link', 'Venha nos visitar →'),
          fotos: {
            tipo: 'fotos', rotulo: 'Fotos da empresa', dica: 'Quatro fotos ficam melhores (uma linha no computador). Fotos na horizontal.',
            padrao: [
              { url: 'padrao:estrutura-1', alt: 'Recepção da Delta7 com o logo na parede' },
              { url: 'padrao:estrutura-2', alt: 'Recepção e estante da Delta7' },
              { url: 'padrao:estrutura-3', alt: 'Sala técnica da Delta7 com bancadas de trabalho' },
              { url: 'padrao:estrutura-4', alt: 'Bancada técnica da Delta7' },
            ],
          },
        },
      },
      {
        id: 'inicio.equipe',
        titulo: 'Galeria da equipe',
        dica: 'Fotos da equipe Delta7 trabalhando. Aparece logo abaixo de "Nossa estrutura", na página inicial e em Quem somos.',
        campos: {
          eyebrow: T('Texto pequeno', 'Nossa equipe'),
          titulo: T('Título', 'Quem cuida da TI da sua empresa'),
          sub: P('Subtítulo', 'A equipe da Delta7 atendendo chamados, monitorando ambientes e montando projetos aqui em Paragominas.'),
          fotos: {
            tipo: 'fotos', rotulo: 'Fotos da equipe', dica: 'Fotos na horizontal. A primeira aparece em destaque. Oito fotos preenchem a galeria completa.',
            padrao: [
              { url: 'padrao:equipe-1', alt: 'Técnico da Delta7 trabalhando no computador, com o letreiro da empresa ao fundo' },
              { url: 'padrao:equipe-2', alt: 'Dois técnicos da Delta7 resolvendo um atendimento juntos' },
              { url: 'padrao:equipe-3', alt: 'Equipe técnica da Delta7 acompanhando chamados e monitoramento na sala técnica' },
              { url: 'padrao:equipe-4', alt: 'Técnica da Delta7 atendendo chamados no painel de suporte' },
              { url: 'padrao:equipe-5', alt: 'Catálogo de serviços da Delta7 aberto no monitor da equipe' },
              { url: 'padrao:equipe-6', alt: 'Técnico da Delta7 trabalhando no teclado na sala técnica' },
              { url: 'padrao:equipe-7', alt: 'Técnicos da Delta7 em suas estações de trabalho' },
              { url: 'padrao:equipe-8', alt: 'Mousepad com a marca Delta7 Dell Expert Network' },
            ],
          },
        },
      },
      {
        id: 'inicio.clientes',
        titulo: 'Clientes',
        dica: 'Os clientes em si ficam em Admin → Clientes.',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Clientes'),
          titulo: T('Título', 'Clientes que já contam com a Delta7'),
          sub: P('Subtítulo', 'Varejo, agronegócio, saúde, construção e serviços. Não importa o segmento, nós vamos te ajudar.'),
        },
      },
      {
        id: 'inicio.depoimentos',
        titulo: 'Depoimentos',
        dica: 'Os depoimentos em si ficam em Admin → Avaliações.',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Depoimentos'),
          titulo: T('Título', 'O que nossos clientes dizem'),
          vazio: T('Quando não há depoimentos', 'Nenhuma avaliação disponível no momento.'),
          link: T('Link para a página', 'Ver todos os depoimentos'),
          botao: T('Botão do Google', 'Avaliações no Google'),
        },
      },
      {
        id: 'inicio.faq',
        titulo: 'Perguntas frequentes',
        dica: 'As perguntas em si ficam em Admin → FAQ.',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Dúvidas'),
          titulo: T('Título', 'Perguntas frequentes'),
          link: T('Link para todas', 'Ver todas as perguntas'),
          whats: T('Link do WhatsApp', 'Não encontrou? Pergunte no WhatsApp →'),
          whats_msg: T(MSG, 'Olá! Tenho uma dúvida sobre os serviços da Delta7.'),
        },
      },
      {
        id: 'inicio.contato',
        titulo: 'Contato e mapa',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Onde estamos'),
          titulo: T('Título', 'Venha conhecer a Delta7'),
          botao_rota: T('Botão do mapa', 'Como chegar'),
          mapa: I('Imagem do mapa', 'padrao:mapa'),
          mapa_selo: T('Texto sobre o mapa', 'Toque para abrir no Google Maps'),
          form_titulo: T('Formulário · título', 'Solicite um orçamento'),
          form_texto: T('Formulário · texto', 'Preencha e a conversa abre no WhatsApp com tudo escrito.'),
          form_botao: T('Formulário · botão', 'Enviar pelo WhatsApp'),
          form_msg: T('Formulário · primeira linha da mensagem', 'Olá! Vim pelo site da Delta7.'),
        },
      },
    ],
  },

  {
    id: 'solucoes',
    titulo: 'Soluções',
    rota: '/solucoes',
    secoes: [
      seo('solucoes.seo', 'Soluções de TI para Empresas | Delta7 Tecnologia',
        'Catálogo completo da Delta7: backup em nuvem, servidores VPS e Dell, suporte de TI mensal, monitoramento 24/7, segurança, LGPD, redes, ponto eletrônico, sistemas e atendimento com IA.'),
      {
        id: 'solucoes.hero',
        titulo: 'Topo',
        campos: {
          eyebrow: T('Selo', 'Catálogo Delta7'),
          titulo: T('Título', 'Tudo o que a TI da sua empresa precisa, *em um só lugar*.'),
          texto: P('Texto', 'Nuvem, servidores, suporte, segurança, sistemas e gestão de pessoas. Escolha o que sua empresa precisa e **peça o orçamento direto no WhatsApp**.'),
          botao1: T('Botão principal', 'Quero um diagnóstico gratuito'),
          botao1_msg: T(MSG, 'Olá! Quero agendar o diagnóstico de TI gratuito para minha empresa.'),
          botao2: T('Segundo botão', 'Ver catálogo'),
          eyebrow_lista: T('Lista · texto pequeno', 'Produtos e serviços'),
          titulo_lista: T('Lista · título ({n} vira a quantidade)', '{n} soluções para sua empresa'),
        },
      },
    ],
  },

  {
    id: 'backup',
    titulo: 'Backup em Nuvem',
    rota: '/backup-nuvem',
    secoes: [
      seo('backup.seo', 'Backup em Nuvem para Empresas | Delta7 Tecnologia',
        'Backup em nuvem gerenciado pela Delta7: automático, diário, criptografado, em servidores no Brasil (LGPD) e monitorado 24/7. Simule seu plano online.'),
      {
        id: 'backup.hero',
        titulo: 'Topo',
        campos: {
          eyebrow: T('Selo', 'Backup em Nuvem Delta7'),
          titulo: T('Título', 'Seus dados *protegidos*, mesmo no pior dia da sua empresa.'),
          texto: P('Texto', 'Se o servidor queimar, for roubado ou pegar **ransomware**, os dados da sua empresa têm uma cópia guardada fora dela. Backup profissional, automático, criptografado e monitorado 24/7 pela equipe Delta7.'),
          botao1: T('Botão do simulador', 'Simular meu plano'),
          botao2: T('Botão do portal', 'Acessar Sistema'),
          numeros: IT('Números em destaque', S_STATS, [
            { v: 'Diário', l: 'backup automático' }, { v: '24/7', l: 'monitoramento' }, { v: 'LGPD', l: 'servidores no Brasil' }, { v: '4,9 ★', l: '53 avaliações no Google' },
          ], { resumo: 'v' }),
        },
      },
      {
        id: 'backup.riscos',
        titulo: 'O risco é real',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'O risco é real'),
          titulo: T('Título', 'Perder os dados é perder a empresa'),
          itens: IT('Riscos', S_ICONE_TEXTO, [
            { icone: 'bug', t: 'Vírus e ransomware sequestrando os arquivos' },
            { icone: 'hard-drive', t: 'HD externo que ninguém lembra de trocar' },
            { icone: 'flame', t: 'Servidor na empresa sujeito a roubo, queda de energia e incêndio' },
            { icone: 'shield-alert', t: 'Nunca ter testado se o backup restaura' },
          ], { resumo: 't' }),
        },
      },
      {
        id: 'backup.recursos',
        titulo: 'Recursos',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Recursos'),
          titulo: T('Título', 'Backup profissional, sem dor de cabeça'),
          sub: P('Subtítulo', 'Plataforma gerenciada de ponta a ponta pela equipe Delta7.'),
          itens: IT('Recursos', S_RECURSO, [
            { icone: 'refresh', t: 'Backup automático', d: 'Agendamentos diários, incrementais e completos, sem ninguém precisar lembrar.' },
            { icone: 'lock', t: 'Criptografia de ponta a ponta', d: 'Os dados são cifrados antes do envio e continuam protegidos no armazenamento.' },
            { icone: 'database', t: 'Servidores, VMs e bancos', d: 'Servidores físicos, máquinas virtuais, bancos de dados e pastas de arquivos.' },
            { icone: 'cloud', t: 'Servidores no Brasil', d: 'Armazenamento redundante em território nacional, adequado à LGPD.' },
            { icone: 'bell', t: 'Monitoramento 24/7', d: 'A Delta7 acompanha cada backup e age na hora se algum falhar.' },
            { icone: 'file-check', t: 'Testes de restauração', d: 'Validamos periodicamente que os dados voltam íntegros quando você precisar.' },
          ], { resumo: 't' }),
        },
      },
      {
        id: 'backup.portal',
        titulo: 'Portal do cliente',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Portal do cliente'),
          titulo: T('Título', 'Acompanhe tudo pelo celular ou computador'),
          itens: L('Itens', ['Status de cada backup em tempo real', 'Histórico dos últimos 30 dias', 'Espaço usado e disponível', 'Resumo semanal por e-mail', 'Restauração assistida pela equipe Delta7', 'Retenção diária, semanal e mensal']),
          botao1: T('Botão do portal', 'Acessar Sistema'),
          botao2: T('Botão do WhatsApp', 'Falar com especialista'),
          msg: T(MSG, 'Olá! Tenho interesse no Backup em Nuvem da Delta7.'),
        },
      },
      {
        id: 'backup.passos',
        titulo: 'Como funciona',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Como funciona'),
          titulo: T('Título', 'Protegido em 4 passos'),
          passos: IT('Passos', S_RECURSO, [
            { icone: 'calculator', t: 'Simule o plano', d: 'Escolha o espaço e o que proteger e veja o valor na hora.' },
            { icone: 'settings', t: 'A Delta7 configura', d: 'Instalamos, configuramos e fazemos o primeiro backup completo.' },
            { icone: 'activity', t: 'Monitoramos 24/7', d: 'Cada backup é acompanhado e você recebe o resumo semanal.' },
            { icone: 'lifebuoy', t: 'Restauração rápida', d: 'Se algo acontecer, a equipe Delta7 restaura com você.' },
          ], { resumo: 't' }),
          botao: T('Botão final', 'Simular meu plano agora'),
        },
      },
    ],
  },

  {
    id: 'locacao',
    titulo: 'Locação de Servidores',
    rota: '/locacao-servidores',
    secoes: [
      seo('locacao.seo', 'Locação de Servidores Dell | Delta7 Tecnologia',
        'Locação de servidores Dell PowerEdge com garantia oficial, instalação, migração e monitoramento 24/7 pela Delta7, a única Dell Expert Elite de Paragominas. Sem investimento inicial.'),
      {
        id: 'locacao.hero',
        titulo: 'Topo',
        campos: {
          eyebrow: T('Selo', 'Servidores Dell'),
          titulo: T('Título', 'Servidor Dell novo na sua empresa, *por mensalidade*.'),
          texto: P('Texto', 'Servidores Dell PowerEdge configurados e gerenciados pela Delta7. **Sem investimento inicial**, com garantia oficial Dell, peças e suporte inclusos.'),
          botao1: T('Botão do simulador', 'Simular locação'),
          botao2: T('Botão do WhatsApp', 'Quero alugar um servidor'),
          msg: T(MSG, 'Olá! Tenho interesse na Locação de Servidores Dell da Delta7.'),
          botao3: T('Botão "comprar"', 'Prefiro comprar'),
          selo_rotulo: T('Selo Dell · texto pequeno', 'Parceiro oficial'),
          selo_texto: T('Selo Dell · texto', 'Única Dell Expert Elite de Paragominas'),
        },
      },
      {
        id: 'locacao.incluso',
        titulo: 'O que está incluso',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'O que está incluso'),
          titulo: T('Título', 'Hardware Dell, gestão Delta7'),
          sub: P('Subtítulo', 'Você usa o servidor. A Delta7 cuida de todo o resto durante o contrato.'),
          itens: IT('Itens', S_RECURSO, [
            { icone: 'cpu', t: 'Dell PowerEdge de última geração', d: 'Servidores corporativos novos, dimensionados para a sua carga de trabalho.' },
            { icone: 'shield', t: 'Garantia oficial Dell', d: 'Cobertura durante todo o contrato, com peças e substituição inclusas.' },
            { icone: 'wrench', t: 'Instalação e migração', d: 'A equipe Delta7 implanta, configura e migra o seu ambiente atual.' },
            { icone: 'hard-drive', t: 'SSD/NVMe com redundância', d: 'Discos corporativos em RAID para desempenho e proteção contra falhas.' },
            { icone: 'network', t: 'Gestão remota', d: 'Fontes e rede redundantes, com acesso de gerenciamento remoto do hardware.' },
            { icone: 'activity', t: 'Monitoramento 24/7', d: 'Acompanhamento contínuo com SLA e alertas antes do problema parar a empresa.' },
          ], { resumo: 't' }),
        },
      },
      {
        id: 'locacao.usos',
        titulo: 'Usos',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Usos'),
          titulo: T('Título', 'Para qualquer carga de trabalho'),
          itens: IT('Usos', S_RECURSO, [
            { icone: 'layers', t: 'Virtualização', d: 'Consolide vários servidores em um só equipamento.' },
            { icone: 'database', t: 'Bancos de dados', d: 'Desempenho de disco para bancos e sistemas pesados.' },
            { icone: 'boxes', t: 'ERP e sistemas', d: 'Servidor dedicado para o sistema de gestão da empresa.' },
            { icone: 'folders', t: 'Arquivos e usuários', d: 'Servidor de arquivos, impressão e controle de acesso.' },
          ], { resumo: 't' }),
        },
      },
      {
        id: 'locacao.porque',
        titulo: 'Por que locar / Prefere comprar?',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Por que locar'),
          titulo: T('Título', 'Mais inteligência financeira para a sua TI'),
          itens: L('Motivos', ['Sem investimento inicial em equipamento', 'Custo mensal previsível, com nota fiscal', 'Equipamento novo com garantia integral Dell', 'Substituição em caso de falha sem custo adicional', 'Atualização tecnológica ao fim do contrato', 'Opção de hospedar no datacenter Delta7']),
          botao: T('Botão', 'Montar minha configuração'),
          compra_tag: T('Comprar · selo', 'Parceiro Dell Expert'),
          compra_titulo: T('Comprar · título', 'Prefere comprar?'),
          compra_desc: P('Comprar · descrição', 'Compre o servidor no tamanho certo, sem pagar a mais nem ficar sem desempenho. Entregamos instalado e pronto para usar.'),
          compra_itens: L('Comprar · itens', ['Servidores Dell PowerEdge', 'Dimensionamento por especialista', 'Entrega instalada e configurada', 'Garantia oficial Dell', 'Desktops e notebooks Dell', 'Suporte e manutenção Delta7']),
          compra_botao: T('Comprar · botão', 'Quero comprar um servidor'),
          compra_msg: T('Comprar · ' + MSG, 'Olá! Quero comprar um servidor Dell.'),
        },
      },
    ],
  },

  {
    id: 'ponto',
    titulo: 'Ponto Eletrônico',
    rota: '/ponto-eletronico',
    secoes: [
      seo('ponto.seo', 'Ponto Eletrônico Online | Delta7 Tecnologia',
        'Ponto eletrônico pelo celular com reconhecimento facial, cerca virtual, espelho de ponto, AFD e banco de horas, conforme a Portaria 671. Solução Delta7 para sua empresa.'),
      {
        id: 'ponto.hero',
        titulo: 'Topo',
        campos: {
          eyebrow: T('Selo', 'Ponto Eletrônico Delta7'),
          titulo: T('Título', 'Controle de ponto *pelo celular*, dentro da lei.'),
          texto: P('Texto', 'Seus colaboradores batem o ponto pelo celular e o RH acompanha a jornada em tempo real, com **reconhecimento facial, cerca virtual e AFD** conforme a Portaria 671.'),
          botao1: T('Botão do WhatsApp', 'Solicitar proposta'),
          msg: T(MSG, 'Olá! Tenho interesse no Ponto Eletrônico da Delta7.'),
          botao2: T('Botão do sistema', 'Acessar Sistema'),
          numeros: IT('Números em destaque', S_STATS, [
            { v: 'Celular', l: 'registro de qualquer lugar autorizado' }, { v: 'Facial', l: 'contra fraudes' }, { v: 'Portaria 671', l: 'espelho de ponto e AFD' }, { v: 'Tempo real', l: 'jornada no painel do RH' },
          ], { resumo: 'v' }),
        },
      },
      {
        id: 'ponto.recursos',
        titulo: 'Recursos',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Recursos'),
          titulo: T('Título', 'Tudo o que sua empresa precisa para controlar a jornada'),
          sub: P('Subtítulo', 'Plataforma completa hospedada na infraestrutura segura da Delta7.'),
          itens: IT('Recursos', S_RECURSO, [
            { icone: 'smartphone', t: 'Registro pelo celular', d: 'Aplicativo e web: o colaborador bate o ponto de qualquer lugar autorizado.' },
            { icone: 'map-pin', t: 'Cerca virtual', d: 'O registro só acontece dentro das áreas permitidas pela empresa.' },
            { icone: 'scan-face', t: 'Reconhecimento facial', d: 'Validação por foto no momento do registro, contra fraudes.' },
            { icone: 'file', t: 'Espelho de ponto e AFD', d: 'Relatórios e arquivos no padrão exigido pela legislação.' },
            { icone: 'bell', t: 'Alertas e justificativas', d: 'Avisos de atrasos, faltas e horas extras, com ajustes aprovados pelo gestor.' },
            { icone: 'bar-chart', t: 'Banco de horas', d: 'Visão de jornada, atrasos, horas extras e banco de horas por equipe.' },
          ], { resumo: 't' }),
        },
      },
      {
        id: 'ponto.porque',
        titulo: 'Por que Delta7',
        campos: {
          quadros: IT('Quadros', S_ICONE_TEXTO, [
            { icone: 'scale', t: 'Portaria 671 e CLT' }, { icone: 'shield', t: 'Menos fraudes e passivos' }, { icone: 'users', t: 'Gestão por equipe' }, { icone: 'clock', t: 'Implantação assistida' },
          ], { resumo: 't' }),
          eyebrow: T('Texto pequeno acima do título', 'Por que Delta7'),
          titulo: T('Título', 'Conformidade legal e tranquilidade para o RH'),
          itens: L('Itens', ['Conformidade com a Portaria MTP 671/2021 e a CLT', 'Redução de fraudes e passivos trabalhistas', 'Aprovação de ajustes pelo gestor em poucos cliques', 'Exportação para a folha de pagamento', 'Suporte técnico Delta7 incluído', 'Implantação e treinamento da equipe']),
          botao1: T('Botão do WhatsApp', 'Falar com especialista'),
          botao2: T('Botão do sistema', 'Acessar Sistema'),
        },
      },
    ],
  },

  {
    id: 'portfolio',
    titulo: 'Portfólio',
    rota: '/portfolio',
    secoes: [
      seo('portfolio.seo', 'Portfólio e Cases de Sucesso | Delta7 Tecnologia',
        'Conheça os projetos e clientes da Delta7 Tecnologia: modernização de infraestrutura, adequação à LGPD, backup, automação e suporte de TI.'),
      {
        id: 'portfolio.hero',
        titulo: 'Topo',
        campos: {
          eyebrow: T('Selo', 'Portfólio'),
          titulo: T('Título', 'Projetos que deixaram a TI dos clientes *funcionando*.'),
          texto: P('Texto', 'Empresas do varejo, agronegócio, saúde, construção e serviços que contam com a Delta7.'),
          botao1: T('Botão do catálogo PDF', 'Baixar catálogo em PDF'),
          botao2: T('Botão do WhatsApp', 'Conversar sobre um projeto'),
          msg: T(MSG, 'Olá! Vi o portfólio da Delta7 e quero conversar sobre um projeto.'),
        },
      },
      {
        id: 'portfolio.projetos',
        titulo: 'Projetos',
        campos: {
          eyebrow: T('Texto pequeno acima do título', 'Projetos em destaque'),
          titulo: T('Título', 'Alguns dos nossos trabalhos'),
          itens: IT('Projetos', [
            { k: 'area', rotulo: 'Área (selo)', tipo: 'texto' },
            { k: 'titulo', rotulo: 'Título', tipo: 'texto' },
            { k: 'cliente', rotulo: 'Cliente', tipo: 'texto' },
            { k: 'desc', rotulo: 'Descrição', tipo: 'paragrafo' },
            { k: 'foto', rotulo: 'Foto (opcional)', tipo: 'imagem' },
          ], [
            { titulo: 'Modernização de Infraestrutura', cliente: 'Construnorte', area: 'Infraestrutura', desc: 'Atualização completa da infraestrutura de TI com servidores, rede e backup.', foto: '' },
            { titulo: 'Sistema de Videoconferência', cliente: 'Escritório Jurídico', area: 'Comunicação', desc: 'Implantação de sistema para audiências online e reuniões virtuais.', foto: '' },
            { titulo: 'Adequação à LGPD', cliente: 'Dinâmica Center', area: 'Segurança', desc: 'Consultoria e implantação de medidas para adequação à LGPD.', foto: '' },
            { titulo: 'Backup e Segurança', cliente: 'Agrotec', area: 'Backup', desc: 'Implantação de backup seguro e proteção dos dados da empresa.', foto: '' },
            { titulo: 'Automação de Processos', cliente: 'Evolução Contabilidade', area: 'Sistemas', desc: 'Automação de rotinas contábeis e financeiras.', foto: '' },
            { titulo: 'Suporte Técnico 24h', cliente: 'Grupo Empresarial', area: 'Suporte', desc: 'Contrato de suporte técnico com atendimento 24 horas.', foto: '' },
          ], { resumo: 'titulo', novo: { titulo: 'Novo projeto', cliente: '', area: '', desc: '', foto: '' } }),
        },
      },
    ],
  },

  {
    id: 'video',
    titulo: 'Vídeo institucional',
    rota: '/video-institucional',
    secoes: [
      seo('video.seo', 'Conheça a Delta7 Tecnologia | Vídeo Institucional',
        'Assista ao vídeo institucional da Delta7 Tecnologia e conheça nossa história, missão, valores e diferenciais em soluções de TI.'),
      {
        id: 'video.conteudo',
        titulo: 'Conteúdo',
        dica: 'O link do vídeo fica em Geral → Redes sociais, Google e sistemas.',
        campos: {
          eyebrow: T('Selo', 'Vídeo institucional'),
          titulo: T('Título', 'Conheça a *Delta7*.'),
          texto: P('Texto do topo', 'Nossa trajetória, nossa equipe e como cuidamos da TI das empresas de Paragominas e região.'),
          titulo2: T('Título ao lado do vídeo', 'Mais de 10 anos cuidando da TI de empresas'),
          texto2: P('Texto ao lado do vídeo', 'Conheça nossa trajetória, missão e valores, e veja como a experiência da Delta7 pode transformar os processos da sua empresa.'),
          botao: T('Botão', 'Assistir no YouTube'),
          cards: IT('Quadros (Missão, Visão…)', [
            { k: 't', rotulo: 'Título', tipo: 'texto' },
            { k: 'texto', rotulo: 'Texto (ou use a lista)', tipo: 'paragrafo' },
            { k: 'itens', rotulo: 'Lista', tipo: 'lista' },
          ], [
            { t: 'Missão', texto: 'Fornecer soluções tecnológicas e suporte técnico de excelência, contribuindo para o crescimento e o sucesso dos nossos clientes.', itens: [] },
            { t: 'Visão', texto: 'Ser reconhecida como a principal referência em soluções de TI da região, pela qualidade, confiabilidade e inovação.', itens: [] },
            { t: 'Valores', texto: '', itens: ['Excelência no atendimento', 'Confidencialidade e segurança', 'Inovação constante', 'Relacionamento duradouro'] },
            { t: 'Diferenciais', texto: '', itens: ['Suporte técnico especializado', 'Atendimento personalizado', 'Soluções sob medida', 'Equipe qualificada'] },
          ], { resumo: 't' }),
        },
      },
    ],
  },

  {
    id: 'depoimentos',
    titulo: 'Depoimentos',
    rota: '/depoimentos',
    secoes: [
      seo('depoimentos.seo', 'Depoimentos de Clientes | Delta7 Tecnologia', 'Veja o que os clientes falam da Delta7 Tecnologia. Nota 4,9 de 5 com 53 avaliações no Google.'),
      {
        id: 'depoimentos.hero',
        titulo: 'Topo',
        dica: 'Os depoimentos em si ficam em Admin → Avaliações.',
        campos: {
          eyebrow: T('Selo', 'Depoimentos'),
          titulo: T('Título', 'O que nossos *clientes* dizem.'),
          texto: P('Texto', 'A satisfação de quem conta com a Delta7 todos os dias é o nosso melhor cartão de visita.'),
          botao: T('Botão do Google', 'Ver todas as avaliações no Google'),
        },
      },
    ],
  },

  {
    id: 'faq',
    titulo: 'Perguntas frequentes',
    rota: '/faq',
    secoes: [
      seo('faq.seo', 'Perguntas Frequentes (FAQ) | Delta7 Tecnologia',
        'Tire suas dúvidas sobre suporte técnico, backup em nuvem, servidores, segurança, LGPD e contratos de TI com a Delta7 Tecnologia.'),
      {
        id: 'faq.hero',
        titulo: 'Topo e quadro final',
        dica: 'As perguntas em si ficam em Admin → FAQ.',
        campos: {
          eyebrow: T('Selo', 'Dúvidas'),
          titulo: T('Título', 'Perguntas *frequentes*'),
          texto: P('Texto', 'Respostas sobre suporte, nuvem, segurança e como trabalhamos.'),
          fim_titulo: T('Quadro final · título', 'Não encontrou sua resposta?'),
          fim_texto: T('Quadro final · texto', 'Nossa equipe responde rapidinho pelo WhatsApp.'),
          fim_botao: T('Quadro final · botão', 'Falar com a Delta7'),
          fim_msg: T(MSG, 'Olá! Tenho uma dúvida sobre os serviços da Delta7.'),
        },
      },
    ],
  },

  {
    id: 'links',
    titulo: 'Links úteis',
    rota: '/links-uteis',
    secoes: [
      seo('links.seo', 'Links Úteis e Ferramentas de Suporte | Delta7 Tecnologia',
        'Acesse rapidamente os sistemas e as ferramentas de suporte da Delta7 Tecnologia: portal de chamados, acesso remoto e mais.'),
      {
        id: 'links.hero',
        titulo: 'Topo',
        dica: 'Os links em si ficam em Admin → Links Úteis.',
        campos: {
          eyebrow: T('Selo', 'Acesso rápido'),
          titulo: T('Título', 'Links *úteis*'),
          texto: P('Texto', 'Sistemas da Delta7 e as ferramentas que nossa equipe pode pedir durante um atendimento.'),
          botao: T('Botão', 'Precisa de ajuda?'),
          msg: T(MSG, 'Olá! Preciso de ajuda para acessar uma ferramenta de suporte.'),
        },
      },
    ],
  },

  {
    id: 'orcamento',
    titulo: 'Simuladores de orçamento',
    rota: '/orcamento/backup',
    secoes: [
      {
        id: 'orcamento.geral',
        titulo: 'Textos comuns',
        campos: {
          selo: T('Selo do topo', 'Simulação online'),
          resumo: T('Resumo · título', 'Sua simulação'),
          aviso: T('Resumo · aviso', 'Valores de referência. A proposta final é confirmada pela equipe Delta7.'),
          form_titulo: T('Formulário · título', 'Receba a proposta'),
          form_texto: T('Formulário · texto', 'A Delta7 confere a simulação e envia a proposta formal. Sem compromisso.'),
          ok_texto: P('Depois de enviar', 'A equipe Delta7 vai revisar a simulação e falar com você pelo WhatsApp em horário comercial. Se quiser adiantar, chame a gente agora.'),
        },
      },
      ...([
        ['backup', 'Backup em Nuvem', 'Simule seu *Backup em Nuvem*', 'Escolha um plano ou monte o seu. O valor aparece na hora, e a equipe Delta7 confirma tudo com você antes de fechar.', 'Simular Backup em Nuvem | Delta7 Tecnologia', 'Monte seu plano de backup em nuvem e veja o valor mensal na hora. Backup automático, criptografado e monitorado pela Delta7.'],
        ['vps', 'Servidores VPS', 'Simule seu *servidor VPS*', 'Defina processador, memória, disco e sistema. O valor aparece na hora e a Delta7 faz a migração para você.', 'Simular Servidor VPS | Delta7 Tecnologia', 'Monte seu servidor VPS (CPU, memória, SSD, Windows ou Linux) e veja o valor mensal na hora.'],
        ['servidores', 'Locação de Servidores Dell', 'Simule a *locação* do seu servidor Dell', 'Escolha o modelo, os upgrades e o prazo. Servidor novo, com garantia Dell no contrato, por uma mensalidade.', 'Simular Locação de Servidores Dell | Delta7 Tecnologia', 'Monte a locação de servidores Dell PowerEdge com instalação, garantia e monitoramento, e veja a mensalidade na hora.'],
        ['suporte', 'Suporte de TI Mensal', 'Simule o *suporte de TI* da sua empresa', 'Informe quantos computadores e servidores sua empresa tem e escolha o plano. O valor aparece na hora.', 'Simular Suporte de TI Mensal | Delta7 Tecnologia', 'Simule o contrato de suporte de TI mensal da Delta7 para sua empresa e veja o valor na hora.'],
      ] as const).map(([r, nome, titulo, lead, st, sd]) => ({
        id: `orcamento.${r}`,
        titulo: nome,
        campos: {
          nome: T('Nome (abas e mensagem)', nome),
          titulo: T('Título', titulo),
          texto: P('Texto', lead),
          seo_titulo: T('Google · título', st, SEO_T),
          seo_descricao: P('Google · descrição', sd, SEO_D),
        },
      })),
    ],
  },

  {
    id: 'legal',
    titulo: 'Privacidade e termos',
    secoes: [
      {
        id: 'legal.privacidade',
        titulo: 'Política de Privacidade',
        dica: 'Use "## " no começo da linha para títulos e "- " para itens de lista.',
        campos: {
          titulo: T('Título', 'Política de Privacidade'),
          texto: D('Texto', `## 1. Quem somos
A **Delta7 Tecnologia** é uma empresa especializada em soluções de TI gerenciada, com sede em Paragominas-PA. Esta política descreve como tratamos dados pessoais coletados em nosso site e serviços, em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei 13.709/2018).

## 2. Dados que coletamos
- Dados de contato fornecidos voluntariamente (nome, e-mail, telefone, empresa) ao preencher formulários.
- Dados de navegação (endereço IP, tipo de dispositivo, páginas visitadas) por meio de cookies e ferramentas analíticas.
- Dados técnicos necessários à prestação de serviços contratados (somente para clientes).

## 3. Como usamos seus dados
- Responder solicitações de contato, orçamento e suporte.
- Enviar comunicações comerciais quando autorizadas.
- Cumprir obrigações legais e contratuais.
- Melhorar a experiência de uso do site.

## 4. Compartilhamento
Não vendemos dados pessoais. Compartilhamos apenas com parceiros estritamente necessários à prestação do serviço (ex.: provedores de e-mail, hospedagem) e com autoridades quando exigido por lei.

## 5. Seus direitos
Você pode solicitar a qualquer momento o acesso, correção, anonimização ou exclusão dos seus dados pessoais entrando em contato pelo e-mail [contato@delta7tecnologia.com.br](mailto:contato@delta7tecnologia.com.br).

## 6. Segurança
Adotamos medidas técnicas e administrativas para proteger seus dados, incluindo criptografia, controle de acesso e monitoramento contínuo.

## 7. Contato do Encarregado (DPO)
Para tratar de assuntos relacionados à privacidade, fale conosco:
E-mail: [contato@delta7tecnologia.com.br](mailto:contato@delta7tecnologia.com.br)
WhatsApp: (91) 98237-0332`),
          seo_descricao: P('Google · descrição', 'Política de Privacidade da Delta7 Tecnologia. Saiba como coletamos, usamos e protegemos seus dados pessoais em conformidade com a LGPD.', SEO_D),
        },
      },
      {
        id: 'legal.termos',
        titulo: 'Termos de Uso',
        dica: 'Use "## " no começo da linha para títulos e "- " para itens de lista.',
        campos: {
          titulo: T('Título', 'Termos de Uso'),
          texto: D('Texto', `## 1. Aceitação
Ao acessar o site da **Delta7 Tecnologia** (delta7tecnologia.com.br) você concorda com estes Termos de Uso. Caso não concorde, por favor não utilize o site.

## 2. Uso do site
O conteúdo deste site é meramente informativo. As informações sobre serviços, valores e prazos podem ser atualizadas sem aviso prévio. Propostas formais são emitidas em documento próprio.

## 3. Propriedade intelectual
Todos os textos, marcas, logotipos, imagens e elementos visuais aqui presentes são de titularidade da Delta7 Tecnologia ou de seus respectivos proprietários, sendo proibida a reprodução sem autorização.

## 4. Limitação de responsabilidade
A Delta7 envida esforços para manter o site disponível e seguro, mas não garante ausência de falhas, interrupções ou erros. Não nos responsabilizamos por danos decorrentes do uso ou impossibilidade de uso do site.

## 5. Links externos
O site pode conter links para sites de terceiros. Não somos responsáveis pelo conteúdo, políticas ou práticas de tais sites.

## 6. Alterações
Podemos atualizar estes Termos a qualquer momento. A versão vigente será sempre a publicada nesta página.

## 7. Foro
Fica eleito o foro da comarca de Paragominas-PA para dirimir quaisquer controvérsias relacionadas a estes Termos.

## 8. Contato
E-mail: [contato@delta7tecnologia.com.br](mailto:contato@delta7tecnologia.com.br)
WhatsApp: (91) 98237-0332`),
          seo_descricao: P('Google · descrição', 'Termos e condições de uso do site e dos serviços da Delta7 Tecnologia.', SEO_D),
        },
      },
    ],
  },
];

// ---------------------------------------------------------------------
// Índices
// ---------------------------------------------------------------------
export const SECOES: Record<string, Secao> = Object.fromEntries(PAGINAS.flatMap((p) => p.secoes).map((s) => [s.id, s]));
export const PAGINA_DA_SECAO: Record<string, PaginaConteudo> = Object.fromEntries(PAGINAS.flatMap((p) => p.secoes.map((s) => [s.id, p])));

export const chaveDe = (secao: string, campo: string) => `${secao}.${campo}`;

/** Todas as chaves válidas → campo (para o editor validar). */
export const CAMPOS: Record<string, Campo> = Object.fromEntries(
  PAGINAS.flatMap((p) => p.secoes.flatMap((s) => Object.entries(s.campos).map(([k, c]) => [chaveDe(s.id, k), c]))),
);
