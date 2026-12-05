// Dados de contato e links usados nas páginas públicas (visual Delta7 — catálogo).
export const WA_NUMBER = '5591982370332';
export const wa = (msg = 'Olá! Vim pelo site da Delta7.') =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

export const CONTATO = {
  whatsapp: '(91) 98237-0332',
  tel: 'tel:+5591982370332',
  email: 'contato@delta7tecnologia.com.br',
  instagram: '@delta7tecnologia',
  instagramUrl: 'https://www.instagram.com/delta7tecnologia',
  rua: 'Rua Benedito Rocha, 406',
  bairro: 'Promissão 1, Paragominas-PA',
  cep: '68628-180',
  enderecoCompleto: 'Rua Benedito Rocha, 406, Promissão 1, Paragominas-PA, 68628-180',
};

export const LINKS = {
  portalChamados: 'https://www.app.delta7tecnologia.com.br/front/login.php',
  backup: 'https://backup.delta7tecnologia.com.br/',
  ponto: 'https://ponto.delta7tecnologia.com.br/v2/login',
  // Simuladores dentro do próprio site (o portal do cliente, LINKS.backup, continua externo)
  orcamentoBackup: '/orcamento/backup',
  orcamentoVps: '/orcamento/vps',
  orcamentoServidores: '/orcamento/servidores',
  orcamentoSuporte: '/orcamento/suporte',
  googleReviews: 'https://maps.app.goo.gl/5RbmwEGGWdrSRcqVA',
  rota: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    'Rua Benedito Rocha, 406, Promissão 1, Paragominas-PA, 68628-180'
  )}`,
  video: 'https://youtube.com/shorts/t7GlACKyUno',
  videoEmbed: 'https://www.youtube-nocookie.com/embed/t7GlACKyUno',
};
