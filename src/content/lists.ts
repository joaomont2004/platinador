import type { Locale } from "@/i18n/config";

/**
 * Listas temáticas (/listas/<slug>) geradas a partir dos dados dos guias.
 * O texto é fixo e editorial; os jogos de cada lista vêm do banco, então a
 * lista cresce sozinha quando um guia novo é publicado.
 */
export type ListGame = {
  difficulty: number | null;
  hours: number | null;
  hasMissable: boolean;
  genres: string[];
};

export type ListText = {
  /** Título da aba e do resultado no Google. */
  title: string;
  /** H1 da página. */
  heading: string;
  /** Meta description e texto do card no índice de listas. */
  description: string;
  /** Parágrafos de abertura (texto próprio, não gerado). */
  intro: string[];
  /** Regra usada para entrar na lista, dita em uma frase. */
  criteria: string;
  /** Dicas práticas para quem vai platinar algo desta lista. */
  tips: string[];
};

export type ListDef = {
  slug: string;
  /** Rótulo curto para links (home, guia, rodapé). */
  label: Record<Locale, string>;
  filter: (g: ListGame) => boolean;
  sort: (a: ListGame, b: ListGame) => number;
  text: Record<Locale, ListText>;
};

const num = (n: number | null, fallback: number) => n ?? fallback;
const easierFirst = (a: ListGame, b: ListGame) =>
  num(a.difficulty, 99) - num(b.difficulty, 99) ||
  num(a.hours, 9999) - num(b.hours, 9999);
const shorterFirst = (a: ListGame, b: ListGame) =>
  num(a.hours, 9999) - num(b.hours, 9999) ||
  num(a.difficulty, 99) - num(b.difficulty, 99);
const harderFirst = (a: ListGame, b: ListGame) =>
  num(b.difficulty, -1) - num(a.difficulty, -1) ||
  num(b.hours, -1) - num(a.hours, -1);
const hasGenre = (id: string) => (g: ListGame) => g.genres.includes(id);

/** Limites usados nos filtros (aparecem também nos textos). */
export const EASY_MAX = 3;
export const QUICK_MAX_HOURS = 10;
export const HARD_MIN = 7;

export const lists: ListDef[] = [
  {
    slug: "platinas-faceis",
    label: { pt: "Platinas fáceis", en: "Easy platinums" },
    filter: (g) => g.difficulty !== null && g.difficulty <= EASY_MAX,
    sort: easierFirst,
    text: {
      pt: {
        title: "Platinas mais fáceis da Steam: jogos fáceis de platinar no PC",
        heading: "Platinas mais fáceis da Steam",
        description:
          "Jogos de PC com platina fácil (dificuldade até 3/10): sem conquista de reflexo, sem grind punitivo. Com tempo estimado e guia completo de cada um.",
        intro: [
          "Platina fácil não é a mesma coisa que platina curta. Nesta lista entram os jogos com nota de dificuldade de até 3 de 10 nos nossos guias: nenhuma conquista pede reflexo fino, dificuldade máxima ou sorte. Alguns você fecha numa tarde, outros levam dezenas de horas, mas em nenhum deles existe aquele ponto em que você empaca e pensa em desistir.",
          'A nota de cada guia olha para a conquista mais exigente do jogo, não para a média. Um jogo inteiro tranquilo com uma única conquista de "zerar sem morrer" não entra aqui. Já um jogo longo, mas sem pressão nenhuma, entra, e por isso a lista mostra também as horas estimadas: escolha pelo tempo que você tem.',
          "É o melhor lugar para começar se você quer as primeiras platinas na Steam, quer jogar algo relaxante entre dois jogos pesados ou só quer ver o contador de jogos 100% subir no perfil.",
        ],
        criteria: `Entram os guias publicados com dificuldade de 1 a ${EASY_MAX} em 10, da mais fácil para a mais difícil e, no empate, da mais curta para a mais longa.`,
        tips: [
          "Fácil não quer dizer sem perdíveis. Antes de começar, veja no topo do guia se o jogo tem conquistas perdíveis e siga o roadmap na ordem.",
          "Jogos com seleção de capítulos costumam deixar a limpeza para o fim: zere uma vez jogando normalmente e use o checklist para voltar só no que faltou.",
          "Entre com a Steam no Platinador para o checklist marcar sozinho as conquistas que você já tem.",
        ],
      },
      en: {
        title: "Easiest Steam Platinums: Easy 100% Games on PC",
        heading: "Easiest Steam platinums",
        description:
          "Steam PC games with an easy platinum (difficulty up to 3/10): no reflex achievements, no punishing grind. Estimated time and full guide for each one.",
        intro: [
          "An easy platinum is not the same as a quick one. This list includes games with a difficulty score of up to 3 out of 10 in our guides: no achievement demands fine reflexes, maximum difficulty or luck. Some you can finish in an afternoon, others take dozens of hours, but none of them has that point where you get stuck and think about giving up.",
          'Each guide\'s score looks at the most demanding achievement in the game, not the average. A relaxed game with a single "beat it without dying" achievement does not make the list. A long game with no pressure at all does, which is why the list also shows estimated hours: pick based on the time you have.',
          "It's the best place to start if you want your first Steam platinums, want something relaxing between two heavy games, or just want to watch your 100% games counter go up on your profile.",
        ],
        criteria: `Published guides with a difficulty from 1 to ${EASY_MAX} out of 10, from easiest to hardest and, when tied, from shortest to longest.`,
        tips: [
          "Easy doesn't mean missable-free. Before you start, check the top of the guide to see if the game has missable achievements and follow the roadmap in order.",
          "Games with chapter select often leave cleanup for the end: beat it once playing normally and use the checklist to go back only for what's missing.",
          "Sign in with Steam on Platinador so the checklist marks the achievements you already have automatically.",
        ],
      },
    },
  },
  {
    slug: "platinas-rapidas",
    label: { pt: "Platinas rápidas", en: "Quick platinums" },
    filter: (g) => g.hours !== null && g.hours <= QUICK_MAX_HOURS,
    sort: shorterFirst,
    text: {
      pt: {
        title: `Platinas rápidas: jogos para platinar em até ${QUICK_MAX_HOURS} horas na Steam`,
        heading: `Platinas rápidas (até ${QUICK_MAX_HOURS} horas)`,
        description: `Jogos da Steam que dá para platinar em até ${QUICK_MAX_HOURS} horas, do mais curto ao mais longo, com dificuldade e guia de cada conquista.`,
        intro: [
          `Aqui estão os jogos que dá para platinar em até ${QUICK_MAX_HOURS} horas, contando a limpeza das conquistas e não só o tempo para zerar. Dá para fechar a maioria num fim de semana, e vários numa noite só.`,
          "O tempo de cada guia é uma estimativa para quem segue o roadmap desde o começo, sem precisar de segunda run por ter perdido algo. Quem joga às cegas e só depois corre atrás do que faltou costuma levar mais. Por isso vale abrir o guia antes de começar, mesmo nos jogos de duas horas.",
          "Curto também não quer dizer fácil: um jogo de dez horas pode pedir uma run sem morrer ou uma fase em tempo limite. Por isso cada card mostra a nota de dificuldade ao lado das horas.",
        ],
        criteria: `Entram os guias publicados com tempo estimado de platina de até ${QUICK_MAX_HOURS} horas, do mais curto para o mais longo.`,
        tips: [
          "Leia a lista de conquistas inteira antes de jogar. Em jogos curtos, uma conquista perdida no capítulo 1 pode custar uma run inteira.",
          "Se o jogo tem conquista de speedrun ou de zerar sem morrer, deixe para a última run, quando você já conhece o caminho.",
          "Platinas curtas são ótimas para o desafio do mês e para subir no ranking do site.",
        ],
      },
      en: {
        title: `Quick Steam platinums: games you can 100% in ${QUICK_MAX_HOURS} hours`,
        heading: `Quick platinums (up to ${QUICK_MAX_HOURS} hours)`,
        description: `Steam games you can platinum in up to ${QUICK_MAX_HOURS} hours, from shortest to longest, with difficulty and a guide for each achievement.`,
        intro: [
          `Here are the games you can platinum in up to ${QUICK_MAX_HOURS} hours, counting achievement cleanup and not just the time to finish the story. Most can be wrapped up over a weekend, and several in a single night.`,
          "Each guide's time is an estimate for someone who follows the roadmap from the start, without needing a second run because they missed something. Players who go in blind and only then chase what's left usually take longer. That's why it's worth opening the guide before you start, even for the two-hour games.",
          "Short doesn't mean easy: a ten-hour game can require a no-death run or a timed stage. That's why each card shows the difficulty score next to the hours.",
        ],
        criteria: `Published guides with an estimated platinum time of up to ${QUICK_MAX_HOURS} hours, from shortest to longest.`,
        tips: [
          "Read the full achievement list before you play. In short games, an achievement missed in chapter 1 can cost you an entire run.",
          "If the game has a speedrun or beat-without-dying achievement, save it for your last run, when you already know the route.",
          "Quick platinums are great for the monthly challenge and for climbing the site leaderboard.",
        ],
      },
    },
  },
  {
    slug: "platinas-sem-perdiveis",
    label: { pt: "Sem perdíveis", en: "No missables" },
    filter: (g) => !g.hasMissable,
    sort: easierFirst,
    text: {
      pt: {
        title: "Platinas sem conquistas perdíveis: jogue no seu ritmo",
        heading: "Platinas sem conquistas perdíveis",
        description:
          "Jogos da Steam sem nenhuma conquista perdível: dá para jogar às cegas e limpar o resto depois. Ordenados do mais fácil ao mais difícil.",
        intro: [
          "Conquista perdível é aquela que some se você passar de certo ponto sem pegar: uma escolha de diálogo, um item que só aparece uma vez, um chefe opcional que fecha com a história. Errou, e a saída é começar de novo ou carregar um save antigo.",
          "Nos jogos desta lista isso não acontece. Todas as conquistas continuam disponíveis depois dos créditos, seja por seleção de capítulo, mundo aberto depois do final ou progresso que fica salvo. Dá para jogar a primeira vez às cegas, sem medo de spoiler, e só abrir o guia na hora de limpar o que faltou.",
          "Isso não quer dizer que a platina seja fácil: tem jogo aqui com conquista de dificuldade máxima ou de muitas horas de grind. A lista vai do mais fácil ao mais difícil, então role até onde você se sentir à vontade.",
        ],
        criteria:
          "Entram os guias publicados em que nenhuma conquista foi marcada como perdível, do mais fácil para o mais difícil.",
        tips: [
          "Mesmo sem perdíveis, algumas conquistas ficam muito mais rápidas se você souber delas cedo, como colecionáveis espalhados pelo caminho.",
          "Depois de zerar, use o checklist do guia: ele mostra só o que falta e evita revisitar áreas à toa.",
          "Se uma atualização do jogo trouxer conquistas novas, o guia avisa no topo que a platina caiu.",
        ],
      },
      en: {
        title: "Platinums with no missable achievements: play at your own pace",
        heading: "Platinums with no missable achievements",
        description:
          "Steam games with no missable achievements: you can play blind and clean up the rest later. Sorted from easiest to hardest.",
        intro: [
          "A missable achievement is one that disappears if you pass a certain point without getting it: a dialogue choice, an item that only appears once, an optional boss that locks when the story moves on. You get it wrong, and the fix is to start over or load an old save.",
          "The games on this list don't have that problem. Every achievement stays available after the credits, whether through chapter select, an open world after the ending, or progress that stays saved. You can play the first time blind, without fear of spoilers, and only open the guide when it's time to clean up what's left.",
          "That doesn't mean the platinum is easy: some games here have maximum-difficulty achievements or many hours of grinding. The list goes from easiest to hardest, so scroll down as far as you feel comfortable.",
        ],
        criteria:
          "Published guides where no achievement is marked as missable, from easiest to hardest.",
        tips: [
          "Even without missables, some achievements are much faster if you know about them early, such as collectibles scattered along the way.",
          "After you beat the game, use the guide's checklist: it shows only what's missing and avoids revisiting areas for no reason.",
          "If a game update adds new achievements, the guide will note at the top that the platinum has changed.",
        ],
      },
    },
  },
  {
    slug: "platinas-mais-dificeis",
    label: { pt: "Mais difíceis", en: "Hardest platinums" },
    filter: (g) => g.difficulty !== null && g.difficulty >= HARD_MIN,
    sort: harderFirst,
    text: {
      pt: {
        title: "Jogos mais difíceis de platinar na Steam",
        heading: "Jogos mais difíceis de platinar",
        description: `As platinas mais difíceis da Steam (dificuldade ${HARD_MIN}/10 ou mais): chefes, modos extremos e conquistas de precisão, com guia para cada uma.`,
        intro: [
          `Estas são as platinas que separam quem joga de quem caça conquista. Entram os jogos com nota de dificuldade ${HARD_MIN} ou mais em 10 nos nossos guias: chefes opcionais brutais, modos de dificuldade extrema, fases de precisão ao pixel ou conquistas que pedem centenas de runs.`,
          "A nota mede a conquista mais difícil do jogo, não a campanha. Um jogo cuja história é tranquila pode estar aqui por causa de um único desafio final. No guia de cada um, a etapa que pesa na nota aparece explicada no roadmap, com dicas para treinar antes de encarar.",
          "Não precisa encarar tudo de uma vez. Quase todas estas platinas ficam mais leves se você deixar a parte mais dura para o fim, depois de dominar o jogo nas etapas anteriores.",
        ],
        criteria: `Entram os guias publicados com dificuldade de ${HARD_MIN} a 10, da mais difícil para a menos difícil e, no empate, da mais longa para a mais curta.`,
        tips: [
          "Siga a ordem do roadmap: ele costuma colocar os desafios mais duros no fim, quando você já tem equipamento e prática.",
          "Em jogos com dificuldade máxima, veja no guia se as conquistas de dificuldade acumulam. Muitas vezes zerar no modo mais difícil já desbloqueia as dos modos fáceis.",
          "Faça pausas. Platina difícil é maratona: alternar com algo da lista de platinas fáceis ajuda a não queimar.",
        ],
      },
      en: {
        title: "Hardest Steam Platinums: The Toughest Games to 100%",
        heading: "Hardest games to platinum",
        description: `The hardest Steam platinums (difficulty ${HARD_MIN}/10 or higher): brutal bosses, extreme modes and precision achievements, with a guide for each one.`,
        intro: [
          `These are the platinums that separate players from achievement hunters. This list includes games with a difficulty score of ${HARD_MIN} or higher out of 10 in our guides: brutal optional bosses, extreme difficulty modes, pixel-perfect precision stages, or achievements that take hundreds of runs.`,
          "The score measures the game's hardest achievement, not its campaign. A game with a relaxed story can be on this list because of a single final challenge. In each guide, the step that drives the score is explained in the roadmap, with tips for practicing before you attempt it.",
          "You don't have to tackle everything at once. Almost all of these platinums get easier if you save the hardest part for the end, after you've mastered the game through the earlier stages.",
        ],
        criteria: `Published guides with a difficulty of ${HARD_MIN} to 10, from hardest to least hard and, when tied, from longest to shortest.`,
        tips: [
          "Follow the roadmap order: it usually puts the toughest challenges at the end, when you already have the gear and practice.",
          "In games with maximum-difficulty achievements, check the guide to see whether difficulty achievements stack. Often beating the game on the hardest mode also unlocks the ones for easier modes.",
          "Take breaks. Hard platinums are a marathon: alternating with something from the easy platinums list helps you avoid burnout.",
        ],
      },
    },
  },
  {
    slug: "platinas-indie",
    label: { pt: "Indies", en: "Indie games" },
    filter: hasGenre("23"),
    sort: easierFirst,
    text: {
      pt: {
        title: "Platinas de jogos indie na Steam, da mais fácil à mais difícil",
        heading: "Platinas de jogos indie",
        description:
          "Jogos indie da Steam com guia de platina, do mais fácil ao mais difícil: tempo estimado, dificuldade e perdíveis de cada um.",
        intro: [
          "Os indies têm as platinas mais variadas da Steam. Tem jogo narrativo que fecha em duas horas, plataforma de precisão que pede uma run sem morrer e roguelike com conquista para cada personagem e cada desafio. Como o estúdio é pequeno, as conquistas costumam ser pensadas à mão: segredos escondidos, finais alternativos e brincadeiras que só aparecem para quem explora.",
          "Por isso a lista vai do mais fácil ao mais difícil, e não por popularidade. Se você quer algo para relaxar, as primeiras posições resolvem. Se quer um desafio de verdade, o fim da lista tem algumas das platinas mais duras do site.",
          "O gênero vem da própria loja da Steam: entra aqui todo jogo que a Steam classifica como indie e que já tem guia publicado no Platinador.",
        ],
        criteria:
          "Entram os guias publicados de jogos com o gênero Indie na loja da Steam, do mais fácil para o mais difícil.",
        tips: [
          "Muitos indies escondem conquistas em segredos do cenário. Na dúvida, abra a página da conquista no guia antes de procurar no escuro.",
          "Em roguelikes, as conquistas de desbloqueio vêm naturalmente. Foque nas de desafio só depois de liberar os melhores itens.",
          "Jogos com speedrun ou modo sem morte: treine o caminho na run normal e deixe o desafio para o fim.",
        ],
      },
      en: {
        title: "Indie Game Platinums on Steam, From Easiest to Hardest",
        heading: "Indie game platinums",
        description:
          "Steam indie games with a platinum guide, from easiest to hardest: estimated time, difficulty and missable achievements for each one.",
        intro: [
          "Indie games have some of the most varied platinums on Steam. You'll find narrative games that wrap up in two hours, precision platformers that demand a no-death run, and roguelikes with an achievement for every character and every challenge. Because the studios are small, achievements are often hand-crafted: hidden secrets, alternate endings and jokes that only appear for players who explore.",
          "That's why the list goes from easiest to hardest, not by popularity. If you want something relaxing, the first spots will do it. If you want a real challenge, the end of the list has some of the toughest platinums on the site.",
          "The genre comes from Steam's own store: every game Steam classifies as Indie that already has a guide on Platinador is included here.",
        ],
        criteria:
          "Published guides for games with the Indie genre on the Steam store, from easiest to hardest.",
        tips: [
          "Many indies hide achievements in secrets within the scenery. When in doubt, open the achievement's page in the guide before searching in the dark.",
          "In roguelikes, unlock achievements come naturally. Focus on the challenge ones only after you've unlocked the best items.",
          "Games with speedrun or no-death mode: practice the route on a normal run and save the challenge for last.",
        ],
      },
    },
  },
  {
    slug: "platinas-rpg",
    label: { pt: "RPGs", en: "RPGs" },
    filter: hasGenre("3"),
    sort: easierFirst,
    text: {
      pt: {
        title: "Platinas de RPG na Steam: guias e dificuldade de cada jogo",
        heading: "Platinas de RPG",
        description:
          "RPGs da Steam com guia de platina: escolhas, finais, perdíveis e tempo estimado de cada um, do mais fácil ao mais difícil.",
        intro: [
          "Platina de RPG é quase sempre longa e cheia de armadilhas. Escolhas que trancam missões, personagens que só entram no grupo em uma rota, finais diferentes e conquistas de completar compêndio fazem desses jogos os campeões de conquistas perdíveis. Quem joga sem roteiro geralmente descobre no fim que vai precisar de uma segunda run inteira.",
          "Os guias desta lista foram escritos para evitar isso: o roadmap diz em que ponto salvar em outro slot, quais escolhas fazer em cada run e o que dá para deixar para o pós-jogo ou para o New Game+. As conquistas perdíveis ficam marcadas e a etapa em que elas somem tem aviso.",
          "A lista vai do mais fácil ao mais difícil. Repare nas horas: em RPG, a dificuldade raramente é o problema, e sim o tempo e a organização.",
        ],
        criteria:
          "Entram os guias publicados de jogos com o gênero RPG na loja da Steam, do mais fácil para o mais difícil.",
        tips: [
          "Antes de cada decisão grande, faça um save manual em outro slot. Muitas conquistas de final saem recarregando esse save.",
          "Veja no guia se existe New Game+ e o que passa para ele. Às vezes é melhor deixar colecionáveis para a segunda run.",
          "Conquistas de compêndio e de bestiário costumam ter itens perdíveis. Marque no checklist conforme pega.",
        ],
      },
      en: {
        title: "Steam RPG Platinums: Guides and Difficulty for Each Game",
        heading: "RPG platinums",
        description:
          "Steam RPGs with a platinum guide: choices, endings, missables and estimated time for each one, from easiest to hardest.",
        intro: [
          "An RPG platinum is almost always long and full of traps. Choices that lock off quests, characters who only join the party on one route, multiple endings, and compendium-completion achievements make these games champions of missable achievements. Players who go in without a plan usually find out at the end that they need a whole second run.",
          "The guides on this list are written to prevent that: the roadmap tells you when to save to another slot, which choices to make on each run, and what can wait until post-game or New Game+. Missable achievements are flagged, and the stage where they disappear has a warning.",
          "The list goes from easiest to hardest. Pay attention to the hours: in an RPG, difficulty is rarely the problem; time and organization are.",
        ],
        criteria:
          "Published guides for games with the RPG genre on the Steam store, from easiest to hardest.",
        tips: [
          "Before each big decision, make a manual save in another slot. Many ending achievements come from reloading that save.",
          "Check the guide to see if there's New Game+ and what carries over. Sometimes it's better to leave collectibles for the second run.",
          "Compendium and bestiary achievements often have missable items. Check them off in the checklist as you collect them.",
        ],
      },
    },
  },
  {
    slug: "platinas-acao",
    label: { pt: "Ação", en: "Action" },
    filter: hasGenre("1"),
    sort: easierFirst,
    text: {
      pt: {
        title:
          "Platinas de jogos de ação na Steam, da mais fácil à mais difícil",
        heading: "Platinas de jogos de ação",
        description:
          "Jogos de ação da Steam com guia de platina: soulslikes, plataforma, tiro e hack and slash, com dificuldade e horas de cada um.",
        intro: [
          "Ação é um dos gêneros com mais guias no Platinador e também o que mais varia em dificuldade. No começo da lista estão aventuras de ação em que a platina é basicamente explorar tudo. No fim estão soulslikes, plataformas de precisão e jogos com conquista na dificuldade máxima.",
          "Em jogos de ação, a platina costuma girar em torno de três coisas: chefes (incluindo os opcionais e as revanches), modos de dificuldade e conquistas de estilo, como combos, notas máximas ou vencer sem tomar dano. Os guias explicam em que momento encarar cada uma e o que levar para facilitar.",
          "Use a nota de dificuldade de cada card para escolher. A diferença entre um 4 e um 8 nesta lista é a diferença entre um fim de semana tranquilo e semanas treinando o mesmo chefe.",
        ],
        criteria:
          "Entram os guias publicados de jogos com o gênero Ação na loja da Steam, do mais fácil para o mais difícil.",
        tips: [
          "Conquistas de dificuldade máxima: veja no guia se elas acumulam com as dos modos mais fáceis, para não zerar três vezes à toa.",
          "Chefes opcionais muitas vezes fecham quando a história avança. Confira o aviso de perdíveis antes do chefe final.",
          "Deixe conquistas de combo e de nota máxima para quando já tiver os melhores upgrades.",
        ],
      },
      en: {
        title: "Action Game Platinums on Steam, From Easiest to Hardest",
        heading: "Action game platinums",
        description:
          "Steam action games with a platinum guide: soulslikes, platformers, shooters and hack and slash, with difficulty and hours for each one.",
        intro: [
          "Action is one of the genres with the most guides on Platinador and also the one with the widest range of difficulty. At the start of the list are action-adventures where the platinum is basically exploring everything. At the end are soulslikes, precision platformers and games with maximum-difficulty achievements.",
          "In action games, the platinum usually revolves around three things: bosses (including optional ones and rematches), difficulty modes, and style achievements such as combos, maximum ratings or winning without taking damage. The guides explain when to tackle each one and what to bring to make it easier.",
          "Use each card's difficulty score to choose. The gap between a 4 and an 8 on this list is the difference between a relaxed weekend and weeks spent training against the same boss.",
        ],
        criteria:
          "Published guides for games with the Action genre on the Steam store, from easiest to hardest.",
        tips: [
          "Maximum-difficulty achievements: check the guide to see whether they stack with the ones for easier modes, so you don't beat the game three times for nothing.",
          "Optional bosses often lock once the story moves forward. Check the missable warning before the final boss.",
          "Save combo and max-rating achievements for when you already have the best upgrades.",
        ],
      },
    },
  },
  {
    slug: "platinas-aventura",
    label: { pt: "Aventura", en: "Adventure" },
    filter: hasGenre("25"),
    sort: easierFirst,
    text: {
      pt: {
        title: "Platinas de jogos de aventura na Steam",
        heading: "Platinas de jogos de aventura",
        description:
          "Jogos de aventura da Steam com guia de platina: colecionáveis, finais e perdíveis de cada um, do mais fácil ao mais difícil.",
        intro: [
          "Em jogo de aventura, a platina quase nunca depende de habilidade. O que pesa é achar tudo: colecionáveis escondidos, diálogos opcionais, finais alternativos e aquela conquista por interagir com um objeto que ninguém percebe na primeira vez.",
          "É também onde mais aparecem conquistas perdíveis ligadas à história. Um capítulo que não volta, uma escolha que muda o final, um colecionável numa área que fecha. Os guias desta lista apontam cada um desses pontos no roadmap e dizem se o jogo tem seleção de capítulos para corrigir depois.",
          "A lista começa pelos jogos mais tranquilos, muitos deles curtos e narrativos, e termina nos de aventura com combate mais exigente.",
        ],
        criteria:
          "Entram os guias publicados de jogos com o gênero Aventura na loja da Steam, do mais fácil para o mais difícil.",
        tips: [
          "Explore cada área antes de avançar a história, principalmente em jogos sem seleção de capítulos.",
          "Use o checklist do guia para os colecionáveis: marcar na hora evita voltar a um capítulo inteiro por um item.",
          "Em jogos com vários finais, veja no guia qual o menor número de runs para pegar todos.",
        ],
      },
      en: {
        title: "Steam Adventure Game Platinums: Guides and Difficulty",
        heading: "Adventure game platinums",
        description:
          "Steam adventure games with a platinum guide: collectibles, endings and missables for each one, from easiest to hardest.",
        intro: [
          "In an adventure game, the platinum almost never depends on skill. What matters is finding everything: hidden collectibles, optional dialogue, alternate endings, and that achievement for interacting with an object nobody notices the first time.",
          "This is also where story-related missable achievements show up most often. A chapter that can't be revisited, a choice that changes the ending, a collectible in an area that closes off. The guides on this list point out each of these moments in the roadmap and say whether the game has chapter select to fix things later.",
          "The list starts with the more relaxed games, many of them short and narrative, and ends with adventure games that have more demanding combat.",
        ],
        criteria:
          "Published guides for games with the Adventure genre on the Steam store, from easiest to hardest.",
        tips: [
          "Explore each area before advancing the story, especially in games without chapter select.",
          "Use the guide's checklist for collectibles: checking them off as you go saves you from returning to an entire chapter for a single item.",
          "In games with multiple endings, check the guide for the smallest number of runs needed to get them all.",
        ],
      },
    },
  },
];

export const listBySlug = (slug: string) => lists.find((l) => l.slug === slug);

/** Aplica filtro e ordem de uma lista (não altera o array recebido). */
export function gamesForList<T extends ListGame>(
  def: ListDef,
  games: T[],
): T[] {
  return games.filter(def.filter).sort(def.sort);
}

/** Listas em que um jogo aparece (links a partir do guia). */
export function listsForGame(game: ListGame): ListDef[] {
  return lists.filter((l) => l.filter(game));
}
