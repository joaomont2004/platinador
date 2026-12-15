# Extensão Platinador

Quando você abre a página de um jogo na Steam (loja ou página de conquistas da comunidade), a extensão
mostra um bloco discreto com o link para o guia de platina do jogo no Platinador, com dificuldade e horas estimadas.
Se o jogo não tem guia, não aparece nada.

## Privacidade

A extensão envia ao site apenas o número do jogo (appId) que já está na URL. Não coleta nem guarda nenhum outro dado,
não usa cookies e não pede permissões além de falar com o site do Platinador.

## Testar no Chrome

1. Abra `chrome://extensions`.
2. Ligue o **Modo do desenvolvedor** (canto superior direito).
3. Clique em **Carregar sem compactação** e escolha esta pasta (`extension/`).
4. Abra a página de um jogo com guia, por exemplo `https://store.steampowered.com/app/620/`.

## Trocar o domínio do site

Hoje o site é `https://platinador.vercel.app`. Quando houver domínio próprio, troque em dois lugares:

- `background.js`: a constante `SITE` no topo.
- `manifest.json`: o item de `host_permissions` (por exemplo `https://meudominio.com.br/*`).

Depois aumente a `version` no `manifest.json`.

## Publicar

**Chrome Web Store**: o dono cria a conta de desenvolvedor (taxa única de US$ 5), compacta o conteúdo desta pasta
em um `.zip` (com o `manifest.json` na raiz do zip) e envia pelo painel de desenvolvedor. Será preciso informar a
política de privacidade (basta dizer que só o appId é enviado) e imagens da loja.

**Firefox Add-ons**: gratuito. Crie conta em addons.mozilla.org, envie o mesmo `.zip`. O Firefox pode pedir um
`browser_specific_settings.gecko.id` no `manifest.json`.

## Aviso

Esta extensão não é afiliada, endossada nem patrocinada pela Valve ou pela Steam. Steam é marca da Valve Corporation.
