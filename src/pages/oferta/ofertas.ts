// Páginas de venda (/oferta/:slug). Só afirmações que a Delta7 já faz no site; preço só onde já existe tabela
// publicada (planos de suporte). Prazo e vagas reais são ligados em Admin > Conteúdo > Campanha das páginas de venda.
export interface Oferta {
  slug: string;
  nome: string;
  selo: string;
  titulo: string; // *destaque* em laranja
  sub: string;
  cta: string;
  msg: string; // mensagem inicial do WhatsApp
  dores: string[];
  depois: string[];
  inclui: { t: string; d: string }[];
  passos: { t: string; d: string }[];
  faq: { q: string; a: string }[];
  /** Botão secundário: simulador de orçamento */
  simulador?: { texto: string; to: string };
  /** Mostra a tabela de planos de suporte (valores do painel) */
  planos?: boolean;
  /** Faixa de preço "a partir de" (texto livre, só quando existe valor publicado) */
  aPartirDe?: string;
}

const PASSOS_PADRAO = [
  { t: 'Você chama no WhatsApp', d: 'Conta rapidamente como é a sua empresa. A resposta vem de gente da equipe, não de robô.' },
  { t: 'Fazemos o diagnóstico', d: 'Olhamos equipamentos, rede, backup e segurança e apontamos o que está em risco e o que dá para melhorar.' },
  { t: 'Você recebe a proposta por escrito', d: 'Com escopo e valor claros. Só segue se fizer sentido para o seu negócio.' },
];

export const OFERTAS: Oferta[] = [
  {
    slug: 'diagnostico-gratis',
    nome: 'Diagnóstico gratuito de TI',
    selo: 'Diagnóstico sem custo e sem compromisso',
    titulo: 'Descubra o que está *ameaçando* a TI da sua empresa antes que vire prejuízo.',
    sub: 'Em Paragominas e região, a Delta7 avalia seus computadores, rede, backup e segurança e mostra, em linguagem simples, o que precisa de atenção.',
    cta: 'Quero meu diagnóstico gratuito',
    msg: 'Olá! Quero agendar o diagnóstico gratuito de TI da minha empresa.',
    dores: [
      'Computador lento que trava no meio do expediente',
      'Backup que ninguém sabe se realmente funciona',
      'Internet e rede que caem sem explicação',
      'Medo de vírus, sequestro de dados e perda de arquivos',
      'Técnico que só aparece depois que o problema já parou a empresa',
    ],
    depois: [
      'Lista clara do que está em risco e do que é prioridade',
      'Backup conferido, com plano de recuperação',
      'Rede, equipamentos e segurança revisados',
      'Proposta por escrito, com valor definido',
      'Um parceiro de TI da região, a poucos minutos de você',
    ],
    inclui: [
      { t: 'Equipamentos', d: 'Computadores, notebooks, impressoras e servidores: estado, idade e riscos.' },
      { t: 'Rede e internet', d: 'Wi-Fi, cabeamento, roteadores e pontos de falha.' },
      { t: 'Backup', d: 'Se existe, se roda e se dá para restaurar.' },
      { t: 'Segurança', d: 'Antivírus, acessos, senhas e exposição a ransomware.' },
      { t: 'Licenças e sistemas', d: 'Windows, Office e programas em uso na empresa.' },
      { t: 'Relatório objetivo', d: 'O que fazer primeiro, o que pode esperar e quanto custa.' },
    ],
    passos: PASSOS_PADRAO,
    faq: [
      { q: 'O diagnóstico realmente não tem custo?', a: 'Não tem custo e não gera obrigação de contratar. Se fizer sentido, enviamos uma proposta; se não, você fica com o levantamento.' },
      { q: 'Atendem em qual região?', a: 'Atendemos Paragominas e região, no local, e fazemos suporte remoto para outras cidades.' },
      { q: 'Quanto tempo leva?', a: 'Depende do tamanho da empresa. Combinamos o melhor horário pelo WhatsApp para não atrapalhar o seu expediente.' },
      { q: 'Preciso ter TI estruturada?', a: 'Não. Atendemos desde quem tem 2 computadores até empresas com servidores e filiais.' },
    ],
    simulador: { texto: 'Simular suporte mensal', to: '/orcamento/suporte' },
  },
  {
    slug: 'backup',
    nome: 'Backup em nuvem',
    selo: 'Backup em Nuvem Delta7',
    titulo: 'Se o servidor queimar ou pegar *ransomware*, a sua empresa volta a funcionar.',
    sub: 'Backup automático, criptografado e monitorado 24/7 pela equipe Delta7, com servidores no Brasil. Simule o seu plano em 2 minutos.',
    cta: 'Quero proteger meus dados',
    msg: 'Olá! Quero saber mais sobre o Backup em Nuvem da Delta7.',
    dores: [
      'Backup em HD externo que ninguém lembra de fazer',
      'Servidor ou computador com todos os arquivos da empresa, sem cópia',
      'Ransomware criptografando tudo de uma vez',
      'Nunca testaram se dá para restaurar',
      'Perder dias de trabalho por uma falha de disco',
    ],
    depois: [
      'Cópia diária automática, sem depender de ninguém lembrar',
      'Dados criptografados e guardados fora da empresa',
      'Monitoramento 24/7 e alerta quando algo falha',
      'Servidores no Brasil, em linha com a LGPD',
      'Equipe local para ajudar na restauração',
    ],
    inclui: [
      { t: 'Backup diário automático', d: 'Roda sozinho, todos os dias.' },
      { t: 'Criptografia', d: 'Seus dados protegidos no envio e no armazenamento.' },
      { t: 'Monitoramento 24/7', d: 'A equipe acompanha e avisa quando há falha.' },
      { t: 'Portal de acompanhamento', d: 'Veja o status dos seus backups quando quiser.' },
      { t: 'Servidores no Brasil', d: 'Apoio à conformidade com a LGPD.' },
      { t: 'Suporte para restaurar', d: 'Ajuda de quem conhece o seu ambiente.' },
    ],
    passos: PASSOS_PADRAO,
    faq: [
      { q: 'Como sei o valor do meu plano?', a: 'Use o simulador: ele calcula pelo volume de dados e você envia o pedido. O valor final é confirmado após o diagnóstico do ambiente.' },
      { q: 'Meus dados ficam seguros?', a: 'Ficam criptografados e em servidores no Brasil, com monitoramento da equipe Delta7.' },
      { q: 'Funciona com servidor e com computadores?', a: 'Sim. Avaliamos o seu ambiente e indicamos a melhor configuração.' },
      { q: 'Quem restaura se eu perder um arquivo?', a: 'A equipe Delta7 ajuda na restauração.' },
    ],
    simulador: { texto: 'Simular meu plano de backup', to: '/orcamento/backup' },
  },
  {
    slug: 'suporte',
    nome: 'Suporte de TI mensal',
    selo: 'Suporte mensal com chamados ilimitados',
    titulo: 'Um departamento de TI *pelo preço de uma conta de luz*.',
    sub: 'Assinatura mensal com chamados ilimitados, remoto e no local, antivírus gerenciado, backup e monitoramento 24/7. Escolha pelo número de equipamentos.',
    cta: 'Quero um plano de suporte',
    msg: 'Olá! Quero contratar um plano de suporte mensal de TI para minha empresa.',
    dores: [
      'Pagar por visita e nunca saber quanto vai custar o mês',
      'Esperar dias por um técnico quando a empresa está parada',
      'Ninguém cuidando de antivírus, atualizações e backup',
      'Computadores velhos, sem manutenção preventiva',
      'Depender de um único conhecido que "entende de computador"',
    ],
    depois: [
      'Custo mensal fixo, sem surpresa no fim do mês',
      'Chamados ilimitados no local, remoto e por telefone',
      'Antivírus gerenciado e backup automático',
      'Monitoramento 24/7 do seu ambiente',
      'Equipe de verdade, com tempo de resposta combinado',
    ],
    inclui: [
      { t: 'Suporte remoto', d: 'Resolvemos muita coisa sem você esperar visita.' },
      { t: 'Chamados no local ilimitados', d: 'Quando precisa de um técnico aí, ele vai.' },
      { t: 'Antivírus gerenciado', d: 'Instalado, atualizado e acompanhado por nós.' },
      { t: 'Backup automático', d: 'Os dados importantes sempre com cópia.' },
      { t: 'Monitoramento 24/7', d: 'Problemas vistos antes de parar a operação.' },
      { t: 'Computador ou notebook', d: 'Conforme o plano contratado.' },
    ],
    passos: PASSOS_PADRAO,
    faq: [
      { q: 'O que muda do plano Essencial para o Empresa?', a: 'O número de equipamentos atendidos. Todos os planos incluem os mesmos serviços.' },
      { q: 'Tenho mais de 10 equipamentos. E agora?', a: 'Fazemos uma proposta personalizada para servidores, filiais e ambientes maiores.' },
      { q: 'O valor é final?', a: 'O valor final é confirmado após o diagnóstico do seu ambiente.' },
      { q: 'Posso simular antes de falar com vocês?', a: 'Pode. Use o simulador e envie o pedido, ou chame no WhatsApp.' },
    ],
    planos: true,
    simulador: { texto: 'Simular o valor para minha empresa', to: '/orcamento/suporte' },
  },
  {
    slug: 'servidores',
    nome: 'Servidores Dell e VPS',
    selo: 'Servidores Dell, VPS e locação',
    titulo: 'Servidor profissional *sem investir* uma fortuna: locação, compra ou VPS.',
    sub: 'Servidores Dell para locação ou compra e VPS na infraestrutura Delta7, com instalação, monitoramento e suporte da equipe que cuida do seu ambiente.',
    cta: 'Quero uma proposta de servidor',
    msg: 'Olá! Quero uma proposta de servidor (locação, compra ou VPS) para a minha empresa.',
    dores: [
      'Servidor antigo, sem garantia, rodando o sistema da empresa',
      'Capital parado em equipamento que perde valor',
      'Sem monitoramento, sem backup e sem quem cuide',
      'Sistema fora do ar e ninguém sabe a causa',
      'Dificuldade para escalar quando a empresa cresce',
    ],
    depois: [
      'Servidor dimensionado para o que você realmente usa',
      'Locação, compra ou VPS: você escolhe o modelo',
      'Instalação e configuração feitas pela Delta7',
      'Monitoramento e backup do ambiente',
      'Crescimento sem trocar tudo de uma vez',
    ],
    inclui: [
      { t: 'Locação de servidores Dell', d: 'Mensalidade em vez de grande investimento inicial.' },
      { t: 'Compra', d: 'Equipamento Dell dimensionado para a sua operação.' },
      { t: 'VPS', d: 'Servidor virtual na infraestrutura Delta7.' },
      { t: 'Instalação e configuração', d: 'Ambiente entregue funcionando.' },
      { t: 'Monitoramento', d: 'Acompanhamento do ambiente pela equipe.' },
      { t: 'Suporte local', d: 'Equipe da região para atender quando precisar.' },
    ],
    passos: PASSOS_PADRAO,
    faq: [
      { q: 'Locação ou compra: qual compensa?', a: 'Depende do seu fluxo de caixa e do tempo de uso. Fazemos a comparação para o seu caso na proposta.' },
      { q: 'Posso simular o valor?', a: 'Sim, o simulador de servidores e de VPS mostra a mensalidade; o valor final é confirmado pela equipe.' },
      { q: 'Vocês cuidam do servidor depois?', a: 'Sim, com monitoramento e suporte conforme o plano contratado.' },
      { q: 'Migram o meu sistema atual?', a: 'Avaliamos o ambiente atual e combinamos a migração na proposta.' },
    ],
    simulador: { texto: 'Simular locação de servidor', to: '/orcamento/servidores' },
  },
];

export const ofertaPorSlug = (slug?: string) => OFERTAS.find((o) => o.slug === slug) ?? OFERTAS[0];
