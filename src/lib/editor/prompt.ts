/** Modelo de prompt para gerar o rascunho do JSON de itens a partir da wiki. */
export function itemsPrompt(gameName: string, apiNames: string[]): string {
  return `Você vai montar a lista de itens colecionáveis do jogo "${gameName}" para um checklist.
Fonte: o texto da página da wiki que vou colar abaixo. Use SOMENTE essa fonte; se faltar algo, deixe o campo vazio.

Responda APENAS com um array JSON, um objeto por item, com os campos:
- namePt: nome do item em português (traduza se a wiki for em inglês)
- nameEn: nome do item em inglês
- locationPt / locationEn: onde encontrar, numa frase curta, com suas próprias palavras (não copie frases da wiki)
- chapter: capítulo/área, se houver
- missable: true se o item pode ser perdido para sempre
- achievement: o apiName da conquista à qual o item conta, escolhido desta lista: ${apiNames.join(", ")}

Depois eu reviso tudo à mão antes de salvar.

[COLE AQUI O TEXTO DA WIKI]`;
}
