import type { Locale } from "@/i18n/config";

/**
 * Textos legais em Markdown. "{email}" vira o e-mail de contato (ou um link
 * para /contato enquanto não há e-mail) e "{contactLine}" a frase de contato.
 * Revisar com um profissional antes do lançamento; atualizar UPDATED_AT ao mudar.
 */
export const LEGAL_UPDATED_AT = "2026-12-15";

export const legalDocs = ["privacidade", "termos", "sobre", "contato"] as const;
export type LegalDoc = (typeof legalDocs)[number];

// Fornecedores mudam conforme onde o site roda (VERCEL=1 só no build da Vercel).
const onVercel = Boolean(process.env.VERCEL);
const HOST = onVercel ? "Vercel" : "Cloudflare";
const STATS_PT = onVercel
  ? "\n- **Estatísticas de visita:** contagem anônima de páginas vistas e medições de velocidade (Vercel Web Analytics e Speed Insights), sem cookies e sem identificar você."
  : "";
const STATS_EN = onVercel
  ? "\n- **Visit statistics:** anonymous page view counts and speed measurements (Vercel Web Analytics and Speed Insights), with no cookies and without identifying you."
  : "";

type Doc = { title: string; description: string; body: string };

const pt: Record<LegalDoc, Doc> = {
  privacidade: {
    title: "Política de privacidade",
    description:
      "Quais dados o Platinador coleta, para que usa, cookies, anúncios e como apagar sua conta.",
    body: `
O Platinador ("nós") é um site de guias de conquistas para jogos da Steam. Esta política explica como tratamos dados pessoais conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).

## Dados que coletamos

- **Ao entrar com a Steam:** seu SteamID64, nome de exibição e URL do avatar públicos. Nunca recebemos sua senha da Steam: o login acontece no site da Steam (OpenID).
- **Progresso:** os itens que você marca nos checklists e as conquistas e jogos que a Steam informa como públicos no seu perfil.
- **Dados técnicos:** endereço IP e informações do navegador, usados apenas para segurança (limite de tentativas) e registros de erro, mantidos por pouco tempo.${STATS_PT}

Visitantes sem login não têm conta: o progresso dos checklists fica só no próprio navegador (armazenamento local).

## Para que usamos

- Manter você conectado e mostrar seu progresso (execução do serviço que você pediu).
- Proteger o site contra abuso (legítimo interesse).
- Exibir anúncios e medir audiência, **somente com o seu consentimento**.

## Cookies e armazenamento local

- **Essenciais:** cookie de sessão (\`plt_session\`), assinado e sem dados pessoais legíveis, válido por até 30 dias. Sem ele o login não funciona.
- **Preferências:** sua escolha de cookies e o progresso de visitante ficam no armazenamento local do navegador.
- **Anúncios (opcional):** se você aceitar, carregamos o Google AdSense, que pode usar cookies para exibir e medir anúncios. Veja [como o Google usa dados](https://policies.google.com/technologies/partner-sites).

Você pode mudar sua escolha a qualquer momento em "Preferências de cookies", no rodapé.

## Compartilhamento

Não vendemos dados. Usamos fornecedores que processam dados em nosso nome: hospedagem (${HOST}), banco de dados (Neon) e, com consentimento, Google AdSense. Alguns ficam fora do Brasil; nesses casos a transferência segue as garantias previstas na LGPD.

## Seus direitos

Você pode acessar, corrigir, exportar e apagar seus dados, além de revogar o consentimento. Em **Minha conta** você apaga a conta e todo o progresso na hora. Para outros pedidos, use {email}.

## Retenção

Mantemos os dados enquanto a conta existir. Ao apagar a conta, removemos perfil, sessões e progresso imediatamente; cópias de segurança expiram em até 30 dias.

## Menores

O site não é direcionado a menores de 13 anos, e a própria Steam exige idade mínima para ter conta.

## Mudanças

Avisaremos no site quando esta política mudar. Última atualização: {updated}.
`,
  },
  termos: {
    title: "Termos de uso",
    description: "Regras para usar o Platinador.",
    body: `
Ao usar o Platinador você concorda com estes termos.

## O serviço

Oferecemos guias, roadmaps e checklists de conquistas de jogos da Steam, e mostramos seu progresso a partir de dados públicos da Steam. O serviço é gratuito e mantido por anúncios.

## Sua conta

O login é feito pela Steam. Você é responsável pelo uso da sua conta. Podemos suspender contas usadas para abuso, spam ou ataques ao site.

## Conteúdo

Os guias são escritos pela equipe do Platinador, com fontes citadas em cada página. Informações de jogos, nomes e imagens pertencem aos seus donos e são exibidos com fins informativos. Guias da comunidade linkados levam a páginas da Steam, de responsabilidade de seus autores.

Fazemos o possível para manter os guias corretos, mas jogos mudam com atualizações. O conteúdo é fornecido "como está", sem garantia de que funcione em todos os casos.

## Uso aceitável

Não é permitido copiar o site em massa (scraping), tentar burlar limites de uso ou segurança, nem usar o serviço para fins ilegais.

## Marcas

O Platinador não é afiliado à Valve Corporation. Steam e o logotipo Steam são marcas da Valve Corporation. Dados fornecidos pela Steam Web API.

## Mudanças e contato

Podemos atualizar estes termos; a versão em vigor fica sempre nesta página. Última atualização: {updated}. Dúvidas: {email}.
`,
  },
  sobre: {
    title: "Sobre o Platinador",
    description:
      "Quem somos e como fazemos os guias de platina para jogos da Steam.",
    body: `
O Platinador nasceu para quem gosta de fechar jogos em 100%. Em vez de pular entre fóruns e planilhas, você encontra num só lugar:

- **Roadmap** em etapas, para não perder nada que fique bloqueado.
- **Checklist** de colecionáveis que você marca e que fica salvo.
- **Seu progresso real**, puxado do seu perfil da Steam.
- Avisos de conquistas **perdíveis**, **online** e de **grind**.

## Como os guias são feitos

Cada guia é escrito e revisado por nós a partir de jogo próprio e de fontes citadas no fim da página (wikis e guias da comunidade, sempre com crédito e licença). As porcentagens e listas de conquistas vêm direto da Steam e são atualizadas todo dia.

## Independente

Somos um projeto independente, sem ligação com a Valve ou com as desenvolvedoras dos jogos. O site se mantém com anúncios exibidos só com o seu consentimento.

Encontrou um erro num guia? Fale com a gente: {email}.
`,
  },
  contato: {
    title: "Contato",
    description:
      "Fale com o Platinador: correções em guias, privacidade e parcerias.",
    body: `
{contactLine}

- **Correção em guia:** diga o jogo, a conquista ou etapa e o que está errado.
- **Privacidade e dados:** pedidos sobre seus dados pessoais (LGPD). Lembre que você pode apagar a conta sozinho em Minha conta.
- **Direitos autorais:** se algum conteúdo seu aparece aqui sem crédito correto, avise que corrigimos ou removemos.

Respondemos em até 5 dias úteis.
`,
  },
};

const en: Record<LegalDoc, Doc> = {
  privacidade: {
    title: "Privacy policy",
    description:
      "What data Platinador collects, why, cookies, ads and how to delete your account.",
    body: `
Platinador ("we") is an achievement guide site for Steam games. This policy explains how we handle personal data under Brazil's General Data Protection Law (LGPD) and similar laws.

## Data we collect

- **When you sign in with Steam:** your public SteamID64, display name and avatar URL. We never receive your Steam password: sign-in happens on Steam's site (OpenID).
- **Progress:** checklist items you tick, plus the achievements and games Steam reports as public on your profile.
- **Technical data:** IP address and browser information, used only for security (rate limiting) and error logs, kept briefly.${STATS_EN}

Visitors who don't sign in have no account: checklist progress stays in their own browser (local storage).

## Why we use it

- To keep you signed in and show your progress (providing the service you asked for).
- To protect the site against abuse (legitimate interest).
- To show ads and measure audience, **only with your consent**.

## Cookies and local storage

- **Essential:** a session cookie (\`plt_session\`), signed and without readable personal data, valid for up to 30 days. Sign-in doesn't work without it.
- **Preferences:** your cookie choice and guest progress are kept in your browser's local storage.
- **Ads (optional):** if you accept, we load Google AdSense, which may use cookies to serve and measure ads. See [how Google uses data](https://policies.google.com/technologies/partner-sites).

You can change your choice at any time under "Cookie preferences" in the footer.

## Sharing

We don't sell data. We use providers that process data on our behalf: hosting (${HOST}), database (Neon) and, with consent, Google AdSense. Some are outside Brazil; such transfers follow the safeguards the LGPD requires.

## Your rights

You can access, correct, export and delete your data, and withdraw consent. Under **My account** you can delete your account and all progress instantly. For anything else, use {email}.

## Retention

We keep data while your account exists. When you delete it, profile, sessions and progress are removed immediately; backups expire within 30 days.

## Children

The site is not directed at children under 13, and Steam itself requires a minimum age.

## Changes

We'll post a notice on the site when this policy changes. Last updated: {updated}.
`,
  },
  termos: {
    title: "Terms of use",
    description: "Rules for using Platinador.",
    body: `
By using Platinador you agree to these terms.

## The service

We provide achievement guides, roadmaps and checklists for Steam games, and show your progress from public Steam data. The service is free and supported by ads.

## Your account

Sign-in is through Steam. You're responsible for how your account is used. We may suspend accounts used for abuse, spam or attacks on the site.

## Content

Guides are written by the Platinador team, with sources cited on each page. Game information, names and images belong to their owners and are shown for informational purposes. Linked community guides lead to Steam pages owned by their authors.

We do our best to keep guides accurate, but games change with updates. Content is provided "as is", with no guarantee it works in every case.

## Acceptable use

Bulk copying of the site (scraping), attempts to bypass rate limits or security, and illegal use are not allowed.

## Trademarks

Platinador is not affiliated with Valve Corporation. Steam and the Steam logo are trademarks of Valve Corporation. Data provided by the Steam Web API.

## Changes and contact

We may update these terms; the current version is always on this page. Last updated: {updated}. Questions: {email}.
`,
  },
  sobre: {
    title: "About Platinador",
    description:
      "Who we are and how we make 100% achievement guides for Steam games.",
    body: `
Platinador is for people who like finishing games at 100%. Instead of jumping between forums and spreadsheets, you get in one place:

- A step-by-step **roadmap**, so nothing gets locked out.
- A **checklist** of collectibles you can tick off and keep.
- **Your real progress**, pulled from your Steam profile.
- Warnings for **missable**, **online** and **grind** achievements.

## How guides are made

Each guide is written and reviewed by us from our own playthroughs and the sources cited at the end of the page (wikis and community guides, always credited and within their licenses). Achievement lists and percentages come straight from Steam and refresh daily.

## Independent

We're an independent project, not connected to Valve or the game developers. The site is supported by ads shown only with your consent.

Found a mistake in a guide? Reach us via {email}.
`,
  },
  contato: {
    title: "Contact",
    description:
      "Reach Platinador: guide corrections, privacy and partnerships.",
    body: `
{contactLine}

- **Guide corrections:** tell us the game, the achievement or step and what's wrong.
- **Privacy and data:** requests about your personal data. Remember you can delete your account yourself under My account.
- **Copyright:** if your content appears here without proper credit, let us know and we'll fix or remove it.

We reply within 5 business days.
`,
  },
};

export function getLegalDoc(
  lang: Locale,
  doc: LegalDoc,
  email: string | null,
): Doc {
  const d = (lang === "pt" ? pt : en)[doc];
  const pt_ = lang === "pt";
  const mail = email ? `[${email}](mailto:${email})` : null;
  const contactLine = mail
    ? pt_
      ? `Escreva para **${mail}**.`
      : `Email **${mail}**.`
    : pt_
      ? "O e-mail de contato será publicado aqui em breve."
      : "A contact email will be published here soon.";
  const emailRef =
    mail ??
    (pt_
      ? "a nossa [página de contato](/pt/contato)"
      : "our [contact page](/en/contato)");
  return {
    ...d,
    body: d.body
      .trim()
      .replaceAll("{contactLine}", contactLine)
      .replaceAll("{email}", emailRef)
      .replaceAll("{updated}", LEGAL_UPDATED_AT),
  };
}
