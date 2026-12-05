import {
  bindLanguageSelectors,
  initI18n,
  languageSelectorHtml,
} from "./i18n.js";

const host = document.querySelector("[data-portal-language]");
if (host) host.innerHTML = languageSelectorHtml();

initI18n();
bindLanguageSelectors(document);
window.lucide?.createIcons();

