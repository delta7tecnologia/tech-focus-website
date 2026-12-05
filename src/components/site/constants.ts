// Dados de contato e links usados nas páginas públicas (visual Delta7 — catálogo).
// Os valores abaixo são os padrões; o que for salvo em Admin > Conteúdo do site
// substitui estes valores pelo aplicarContato() (chamado pelo ConteudoProvider).
export let WA_NUMBER = '5591982370332';
let MSG_PADRAO = 'Olá! Vim pelo site da Delta7.';
const ehCelular = () =>
  typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
// No computador abre o WhatsApp Web direto (wa.me redireciona para api.whatsapp.com, que bloqueadores recusam).
export const wa = (msg?: string) => {
  const t = encodeURIComponent(msg || MSG_PADRAO);
  return ehCelular()
    ? `https://wa.me/${WA_NUMBER}?text=${t}`
    : `https://web.whatsapp.com/send?phone=${WA_NUMBER}&text=${t}`;
};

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
  horario: 'Segunda a sexta, 8h às 18h · Monitoramento 24/7',
  local: 'Paragominas-PA e região',
  facebookUrl: 'https://www.facebook.com/delta7tecnologia',
  linkedinUrl: 'https://www.linkedin.com/company/delta7tecnologia',
  googleNota: '4,9',
  googleTotal: '52',
};

export const LINKS: Record<string, string> = {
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
  catalogoPdf: '/catalogo.pdf',
};

const youtubeEmbed = (url: string) => {
  const m = url.match(/(?:youtu\.be\/|shorts\/|embed\/|[?&]v=)([\w-]{6,})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : '';
};

/** Atualiza contato e links com o conteúdo salvo no painel. */
export function aplicarContato({ contato: c, redes: r }: { contato: Record<string, any>; redes: Record<string, any> }) {
  const num = String(c.whatsapp || '').replace(/\D/g, '');
  if (num.length >= 10) WA_NUMBER = num;
  if (c.msg_padrao) MSG_PADRAO = c.msg_padrao;
  Object.assign(CONTATO, {
    whatsapp: c.whatsapp_exibicao,
    tel: `tel:+${WA_NUMBER}`,
    email: c.email,
    rua: c.rua,
    bairro: c.bairro,
    cep: c.cep,
    horario: c.horario,
    local: c.local,
    enderecoCompleto: [c.rua, c.bairro, c.cep].filter(Boolean).join(', '),
    instagram: r.instagram,
    instagramUrl: r.instagram_url,
    facebookUrl: r.facebook_url,
    linkedinUrl: r.linkedin_url,
    googleNota: r.google_nota,
    googleTotal: r.google_total,
  });
  Object.assign(LINKS, {
    portalChamados: r.portal_chamados,
    backup: r.portal_backup,
    ponto: r.portal_ponto,
    googleReviews: r.google_url,
    rota: c.mapa_link,
    video: r.video_url,
    videoEmbed: youtubeEmbed(r.video_url) || LINKS.videoEmbed,
    catalogoPdf: r.catalogo_pdf,
  });
}
