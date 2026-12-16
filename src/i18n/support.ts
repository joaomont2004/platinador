import type { Locale } from "./config";

const pt = {
  footer: "Apoie o Platinador",
  aboutBefore:
    "O Platinador é gratuito e feito por uma pessoa só. Se ele te ajudou, você pode ",
  aboutLink: "apoiar o site",
};

const en: typeof pt = {
  footer: "Support Platinador",
  aboutBefore:
    "Platinador is free and made by a single person. If it helped you, you can ",
  aboutLink: "support the site",
};

export const supportText = (lang: Locale) => (lang === "pt" ? pt : en);
