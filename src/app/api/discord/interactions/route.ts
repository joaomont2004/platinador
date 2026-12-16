import { connection, NextResponse, type NextRequest } from "next/server";
import { appUrl, env } from "@/env";
import { localePath } from "@/i18n/urls";
import {
  findGame,
  guideMessage,
  guideNotFoundMessage,
  profileMessage,
  profileNotFoundMessage,
} from "@/lib/discord/format";
import { verifyDiscordSignature } from "@/lib/discord/verify";
import { getPublishedGames } from "@/lib/games/queries";
import { getLibrary, getPublicUser } from "@/lib/profile/queries";
import { summarizeLibrary } from "@/lib/profile/stats";

type Option = { name: string; value?: unknown };
type Interaction = {
  type: number;
  data?: { name?: string; options?: Option[] };
};

const reply = (content: string, ephemeral = false) =>
  NextResponse.json({
    type: 4,
    data: { content, ...(ephemeral ? { flags: 64 } : {}) },
  });

function option(i: Interaction, name: string): string {
  const v = i.data?.options?.find((o) => o.name === name)?.value;
  return typeof v === "string" ? v.trim() : "";
}

async function handleCommand(i: Interaction) {
  const base = appUrl();
  switch (i.data?.name) {
    case "guia": {
      const q = option(i, "jogo");
      const list = await getPublishedGames();
      const g = q ? findGame(list, q) : null;
      if (!g) {
        return reply(
          guideNotFoundMessage(base + localePath("pt", "/jogos")),
          true,
        );
      }
      return reply(
        guideMessage({
          name: g.namePt ?? g.nameEn ?? g.slug,
          url: base + localePath("pt", `/jogo/${g.slug}`),
          difficulty: g.difficulty,
          hours: g.hours,
        }),
      );
    }
    case "perfil": {
      const handle = option(i, "handle").replace(/^@/, "");
      const user = handle ? await getPublicUser(handle) : null;
      if (!user?.handle) return reply(profileNotFoundMessage(), true);
      const summary = summarizeLibrary(await getLibrary(user.id));
      return reply(
        profileMessage({
          name: user.name ?? user.handle,
          platinums: summary.platinums,
          url: base + localePath("pt", `/u/${user.handle}`),
        }),
      );
    }
    case "ofertas":
      return reply(`🔥 Ofertas: ${base + localePath("pt", "/ofertas")}`);
    default:
      return reply("Comando desconhecido.", true);
  }
}

export async function POST(request: NextRequest) {
  await connection();
  const publicKey = env().DISCORD_PUBLIC_KEY;
  if (!publicKey) return new NextResponse(null, { status: 404 });

  const body = await request.text();
  const ok = verifyDiscordSignature({
    publicKeyHex: publicKey,
    signatureHex: request.headers.get("x-signature-ed25519"),
    timestamp: request.headers.get("x-signature-timestamp"),
    body,
  });
  if (!ok)
    return new NextResponse("invalid request signature", { status: 401 });

  let interaction: Interaction;
  try {
    interaction = JSON.parse(body) as Interaction;
  } catch {
    return new NextResponse("bad request", { status: 400 });
  }
  if (interaction.type === 1) return NextResponse.json({ type: 1 });
  if (interaction.type === 2) {
    try {
      return await handleCommand(interaction);
    } catch (err) {
      console.error("[discord] erro no comando", err);
      return reply("Algo deu errado, tente de novo em instantes.", true);
    }
  }
  return reply("Interação não suportada.", true);
}
