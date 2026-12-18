import type { ComponentProps } from "react";
import { Markdown } from "@/components/markdown";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { getGameWithAchievements } from "@/lib/games/queries";
import { isNewAchievement } from "@/lib/games/platinum-drop";
import {
  achievementSlugs,
  hasAchievementPage,
} from "@/lib/games/achievement-pages";
import type { AchievementList } from "./achievement-list";
import type { Checklist } from "./checklist";
import type { GuideProgress } from "./guide-progress";
import type { Roadmap } from "./roadmap";

type GameData = NonNullable<
  Awaited<ReturnType<typeof getGameWithAchievements>>
>;

type Ctx = {
  data: GameData;
  locale: Locale;
  dict: Dictionary;
  name: string;
  guidePath: string;
  profileHref: string;
};

/** Ids das conquistas adicionadas depois da publicação do guia. */
export function newAchievementIds({ game, achievements }: GameData) {
  return achievements
    .filter((a) => isNewAchievement(a.createdAt, game.createdAt))
    .map((a) => a.id);
}

export function guideProgressProps({
  data,
  dict,
  name,
  guidePath,
  profileHref,
}: Ctx): ComponentProps<typeof GuideProgress> {
  return {
    appId: data.game.appId,
    achievementIds: data.achievements.map((a) => a.id),
    newAchievementIds: newAchievementIds(data),
    path: guidePath,
    profileHref,
    labels: {
      label: dict.plat.progress.label,
      platinumTitle: dict.plat.progress.platinumTitle,
      platinumText: dict.plat.progress.platinumText(name),
      shareText: dict.plat.progress.shareText(name),
      guideShareText: dict.game.guideTitle(name),
      sync: dict.plat.progress.sync,
      lostTitle: dict.seo.lostTitle,
      lostText: dict.seo.lostText,
      lostTextOne: dict.seo.lostTextOne,
      lostSee: dict.seo.lostSee,
      guestTitle: dict.plat.progress.guestTitle,
      guestText: dict.plat.progress.guestText(data.achievements.length),
      signIn: dict.auth.signIn,
      share: dict.plat.share,
    },
  };
}

export function roadmapProps({
  data,
  locale,
  dict,
}: Ctx): ComponentProps<typeof Roadmap> {
  return {
    steps: data.steps,
    achievements: data.achievements.map((a) => ({
      id: a.id,
      nameEn: a.nameEn,
      namePt: a.namePt,
      missable: a.tags.includes("missable"),
    })),
    lang: locale,
    dict,
  };
}

export function checklistProps({
  data,
  locale,
  dict,
}: Ctx): ComponentProps<typeof Checklist> {
  const { game, achievements, items } = data;
  return {
    appId: game.appId,
    labels: dict.checklist,
    items: items.map((it) => {
      const ach = achievements.find((a) => a.id === it.achievementId);
      return {
        id: it.id,
        name: locale === "pt" ? it.namePt : it.nameEn,
        location: locale === "pt" ? it.locationPt : it.locationEn,
        missable: it.missable,
        group: ach
          ? locale === "pt"
            ? (ach.namePt ?? ach.nameEn)
            : ach.nameEn
          : null,
      };
    }),
  };
}

export function achievementListProps({
  data,
  locale,
  dict,
  guidePath,
}: Ctx): ComponentProps<typeof AchievementList> {
  const { game, achievements, items } = data;
  const slugs = achievementSlugs(achievements);
  const itemCount = new Map<number, number>();
  for (const it of items) {
    if (it.achievementId) {
      itemCount.set(
        it.achievementId,
        (itemCount.get(it.achievementId) ?? 0) + 1,
      );
    }
  }
  const pageHref = (a: (typeof achievements)[number]) =>
    hasAchievementPage(a, locale, itemCount.get(a.id))
      ? `${guidePath}/conquista/${slugs.get(a.id)}`
      : null;
  const newIds = newAchievementIds(data);
  return {
    appId: game.appId,
    labels: {
      unlocked: dict.game.unlocked,
      hideUnlocked: dict.game.hideUnlocked,
      nextEasiest: dict.game.nextEasiest,
      nextHint: dict.game.nextHint,
      sortCommon: dict.game.sortCommon,
      search: dict.game.search,
      allTags: dict.game.allTags,
      noResults: dict.game.noResults,
      spoiler: dict.game.spoiler,
      globalPercent: dict.game.globalPercent,
      hidden: dict.game.hidden,
      tags: dict.game.tags,
      pageLink: dict.seo.tipLink,
      newBadge: dict.seo.newBadge,
    },
    items: achievements.map((a) => {
      const tipText =
        locale === "pt" ? (a.tipPt ?? a.tipEn) : (a.tipEn ?? a.tipPt);
      return {
        id: a.id,
        name: locale === "pt" ? (a.namePt ?? a.nameEn) : a.nameEn,
        description:
          locale === "pt"
            ? (a.descriptionPt ?? a.descriptionEn)
            : a.descriptionEn,
        tipText,
        tip: tipText ? <Markdown>{tipText}</Markdown> : null,
        hidden: a.hidden,
        iconUrl: a.iconUrl,
        globalPercent: a.globalPercent,
        tags: a.tags,
        pageHref: pageHref(a),
        isNew: newIds.includes(a.id),
      };
    }),
  };
}
