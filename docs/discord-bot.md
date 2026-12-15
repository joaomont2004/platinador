# Bot de Discord do Platinador

O bot roda dentro do próprio site (na Vercel). Você não precisa de servidor. Enquanto as variáveis abaixo não existirem, tudo fica desligado.

O que ele faz:

- `/guia jogo:<nome>` mostra o link do guia, a dificuldade e as horas.
- `/perfil handle:<nome>` mostra as platinas e o link do perfil público.
- `/ofertas` manda o link das ofertas.
- Quando alguém com perfil público ganha uma platina nova, o bot avisa no canal #platinas.

**Aviso: nunca cole o token do bot (nem a chave do webhook) em lugar público, chat, print ou GitHub. Quem tem o token controla o bot. Se vazar, gere outro no mesmo lugar onde você o copiou.**

## 1. Criar o servidor

1. No Discord, clique no `+` na barra da esquerda, "Criar o meu".
2. Dê um nome e crie um canal de texto chamado `#platinas`.

## 2. Criar o aplicativo

1. Entre em https://discord.com/developers/applications e clique em "New Application".
2. Escolha um nome (ex.: Platinador) e crie.
3. Na página "General Information" copie:
   - **Application ID** (vai ser `DISCORD_APP_ID`)
   - **Public Key** (vai ser `DISCORD_PUBLIC_KEY`)

## 3. Criar o bot e o token

1. No menu da esquerda, abra "Bot".
2. Clique em "Reset Token", confirme e copie o token (vai ser `DISCORD_BOT_TOKEN`). Ele só aparece uma vez.

## 4. Criar o webhook do canal #platinas

1. No Discord, clique na engrenagem do canal `#platinas`, "Integrações", "Webhooks", "Novo webhook".
2. Clique em "Copiar URL do webhook" (vai ser `DISCORD_WEBHOOK_URL`). Ela começa com `https://discord.com/api/webhooks/`.

## 5. Colocar as variáveis na Vercel

1. No projeto na Vercel: Settings, Environment Variables.
2. Crie as 4 variáveis: `DISCORD_APP_ID`, `DISCORD_PUBLIC_KEY`, `DISCORD_BOT_TOKEN`, `DISCORD_WEBHOOK_URL`.
3. Marque **Production** e **Preview** em cada uma.
4. Faça um **redeploy** (Deployments, os três pontinhos do último, Redeploy). Sem isso as variáveis não valem.

## 6. Ligar o site ao Discord

1. No Developer Portal, "General Information", campo **Interactions Endpoint URL**.
2. Cole `https://<domínio do site>/api/discord/interactions` (troque pelo domínio real, sem barra no final) e salve.
3. O Discord testa o endereço na hora. Se der erro, confira se o redeploy terminou e se a Public Key está certa.

## 7. Registrar os comandos (no seu PC)

1. Coloque `DISCORD_APP_ID` e `DISCORD_BOT_TOKEN` no arquivo `.env.local` do projeto.
2. Rode no terminal, dentro da pasta do projeto:
   ```
   npx tsx scripts/discord-register.ts
   ```
3. Deve aparecer "3 comandos registrados". Só precisa repetir se os comandos mudarem. Pode levar alguns minutos para aparecerem no Discord.

## 8. Convidar o bot para o servidor

Abra este link trocando `SEU_APP_ID` pelo Application ID:

```
https://discord.com/oauth2/authorize?client_id=SEU_APP_ID&scope=applications.commands+bot&permissions=0
```

Escolha seu servidor e autorize. Não precisa de nenhuma permissão especial.

## Problemas comuns

- "Endpoint inválido" ao salvar a URL: variáveis não chegaram no deploy (faça redeploy) ou a Public Key está errada.
- Comandos não aparecem: rode o passo 7 de novo e reinicie o Discord (Ctrl+R).
- Não anuncia platina: só anuncia quem tem perfil público e @ definido, e só platinas novas (jogos que já eram platina antes não contam). No máximo 3 por sincronização.
