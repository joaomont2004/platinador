/**
 * Registra os comandos globais do bot de Discord.
 * Uso: npx tsx scripts/discord-register.ts
 * Precisa de DISCORD_APP_ID e DISCORD_BOT_TOKEN no .env.local.
 */
import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });

const commands = [
  {
    name: "guia",
    description: "Mostra o guia de platina de um jogo",
    options: [
      {
        type: 3,
        name: "jogo",
        description: "Nome do jogo",
        required: true,
      },
    ],
  },
  {
    name: "perfil",
    description: "Mostra o perfil público de alguém no Platinador",
    options: [
      {
        type: 3,
        name: "handle",
        description: "O @ da pessoa no Platinador",
        required: true,
      },
    ],
  },
  { name: "ofertas", description: "Link para as ofertas de jogos do momento" },
];

async function main() {
  const appId = process.env.DISCORD_APP_ID;
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!appId || !token) {
    throw new Error("defina DISCORD_APP_ID e DISCORD_BOT_TOKEN no .env.local");
  }
  const res = await fetch(
    `https://discord.com/api/v10/applications/${appId}/commands`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
    },
  );
  if (!res.ok) {
    throw new Error(`Discord respondeu ${res.status}: ${await res.text()}`);
  }
  console.log(`${commands.length} comandos registrados.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
