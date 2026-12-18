// Páginas de venda (/oferta/:slug). Só afirmações que a Delta7 já faz no site; preço só onde já existe tabela
// publicada (planos de suporte e gerador do backup). Prazo e vagas reais são ligados em Admin > Conteúdo > Campanha das páginas de venda.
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
  /** Mostra a seção "O que a equipe olha na sua empresa" (painel do diagnóstico). */
  porDentro?: boolean;
  /** Mostra a faixa e o texto da campanha do painel (padrão: sim). */
  campanha?: boolean;
  /** Frase curta da barra fixa e do cartão do topo, no lugar de "sem custo e sem compromisso". */
  nota?: string;
  /** Título da seção "Como funciona". */
  passosTitulo?: string;
  /** Caixa de segurança antes das perguntas. */
  semRisco?: { t: string; d: string };
  /** Chamada final: título (*destaque* em laranja) e texto. */
  fechamento?: { t: string; d: string };
  /** Conversa de exemplo no "Como funciona" (ilustrativa). */
  conversa?: { eu: boolean; t: string }[];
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
    porDentro: true,
  },
  {
    slug: 'backup',
    nome: 'Backup em nuvem',
    selo: 'Backup em nuvem para empresas de Paragominas',
    titulo: 'Quanto custa ter uma cópia dos arquivos da sua empresa *fora dela*?',
    sub: 'A partir de R$ 149 por mês: 500 GB no servidor em nuvem da Delta7 pra guardar a cópia de 1 servidor da sua empresa. A implantação é paga uma vez só, a partir de R$ 150. Se o computador ou o servidor queimar ou for roubado, os dados da sua empresa têm uma cópia guardada em outro lugar.',
    cta: 'Quero o valor pra minha empresa',
    msg: 'Olá! Vi o backup em nuvem a partir de R$ 149 e quero saber o valor pra minha empresa.',
    dores: [
      'O backup fica num HD do lado do servidor',
      'A cópia depende de alguém lembrar de fazer',
      'Os arquivos da empresa estão num computador só',
      'Ninguém conferiu se a cópia volta quando precisa',
      'Num roubo ou incêndio, o original e a cópia podem ir juntos',
    ],
    depois: [
      'Cópia automática todo dia, sem ninguém precisar lembrar',
      'Arquivos criptografados e guardados fora da empresa, em servidores no Brasil',
      'A equipe de Paragominas acompanha os backups e vai atrás quando algum falha',
      'Teste de restauração periódico, pra saber que a cópia volta',
      'Restauração feita com você, sem cobrança',
    ],
    inclui: [
      { t: 'Cópia todo dia', d: 'Roda sozinha, sem depender de alguém lembrar.' },
      { t: 'Guardado fora da empresa', d: 'Criptografado antes do envio, em servidores no Brasil.' },
      { t: 'Acompanhamento da equipe', d: 'A Delta7 confere os backups e vai atrás quando algum falha.' },
      { t: 'Restauração sem cobrança', d: 'Precisou recuperar, a equipe restaura com você e não cobra por isso.' },
      { t: 'Sem multa pra sair', d: 'Você fica porque o serviço é bom, não por causa de contrato.' },
      { t: 'Portal do cliente', d: 'Acompanhe como estão os seus backups quando quiser.' },
    ],
    passos: [
      { t: 'Você chama no WhatsApp', d: 'Conta quantos servidores e computadores quer proteger. Quem responde é gente da equipe.' },
      { t: 'Você recebe a proposta', d: 'Com o espaço, os equipamentos e o valor por mês. O valor final é confirmado pela equipe.' },
      { t: 'A Delta7 configura', d: 'Faz a implantação e deixa a cópia rodando todo dia. Daí em diante, a equipe acompanha.' },
    ],
    passosTitulo: 'Do primeiro contato ao backup rodando',
    conversa: [
      { eu: true, t: 'Oi! Vi o backup em nuvem a partir de R$ 149 e quero saber o valor.' },
      { eu: false, t: 'Olá! Aqui é a Delta7. É pra servidor, pra computadores ou os dois?' },
      { eu: true, t: 'Um servidor e 6 computadores.' },
      { eu: false, t: 'Certo! Vou montar a sua proposta.' },
    ],
    faq: [
      { q: 'Quanto custa?', a: 'A partir de R$ 149 por mês, com 500 GB na nuvem da Delta7 pra cópia de 1 servidor da sua empresa. Cada servidor a mais custa R$ 30 por mês, e cada computador ou notebook, R$ 15. A implantação é paga uma vez, a partir de R$ 150, conforme o que precisar configurar. O valor final é confirmado na proposta.' },
      { q: 'Já tenho backup no contrato de TI. Por que outro?', a: 'O do contrato fica aí na empresa, numa mídia externa. O da nuvem fica fora. Num roubo ou incêndio, o que está no mesmo lugar do servidor pode ir junto.' },
      { q: 'Pago pra restaurar?', a: 'Não. A restauração não é cobrada.' },
      { q: 'Meus arquivos ficam seguros?', a: 'Eles são criptografados antes do envio e ficam em servidores no Brasil.' },
      { q: 'Tem fidelidade?', a: 'Não tem multa pra sair. A Delta7 quer que você fique pela qualidade do serviço.' },
      { q: 'Tem desconto no plano anual?', a: 'Tem. No plano anual, o valor fica 10% menor.' },
    ],
    simulador: { texto: 'Simular o valor do meu backup', to: '/orcamento/backup' },
    campanha: false,
    nota: 'a partir de R$ 149 por mês',
    semRisco: { t: 'Sem multa pra sair', d: 'Você recebe a proposta por escrito antes de fechar. Se um dia não fizer mais sentido, pode sair sem pagar multa.' },
    fechamento: { t: 'Quer saber quanto fica pra *sua empresa*?', d: 'Chame a equipe no WhatsApp ou simule o valor no site. A conversa é com gente de Paragominas.' },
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
