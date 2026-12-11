import { initDiscordMemberCount } from "./discord-stats.js";

const languageButtons = [...document.querySelectorAll("[data-blog-language]")];
const postLanguageButtons = [...document.querySelectorAll("[data-post-language]")];
const themeButton = document.querySelector("[data-blog-theme]");
const articles = [...document.querySelectorAll("[data-blog-lang]")];
const availableLanguages = new Set(articles.map(article => article.dataset.blogLang));
const requestedLanguage = new URLSearchParams(location.search).get("lang");
let language = requestedLanguage && (!availableLanguages.size || availableLanguages.has(requestedLanguage))
  ? requestedLanguage
  : (availableLanguages.has("en") ? "en" : [...availableLanguages][0] || "en");
let interfaceLanguage = language === "ko" ? "ko" : "en";
let theme = "dark";

function setLanguage(nextLanguage, updateHistory = true) {
  if (!/^[a-z]{2}(?:-[A-Z]{2})?$/.test(nextLanguage)) return;
  language = nextLanguage;
  languageButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.blogLanguage === interfaceLanguage));
  });

  let selectedArticle = articles.find(article => article.dataset.blogLang === language);
  if (!selectedArticle && articles.length) selectedArticle = articles.find(article => article.dataset.blogLang === "en") || articles[0];
  articles.forEach(article => { article.hidden = article !== selectedArticle; });
  postLanguageButtons.forEach(button => {
    const active = button.dataset.postLanguage === selectedArticle?.dataset.blogLang;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.documentElement.lang = language;

  if (selectedArticle) {
    const title = selectedArticle.querySelector("h1")?.textContent;
    const summary = selectedArticle.querySelector(".blog-summary")?.textContent;
    if (title) document.title = `${title} | WarDevOps Blog`;
    if (summary) document.querySelector('meta[name="description"]')?.setAttribute("content", summary);
  }

  if (updateHistory) {
    const params = new URLSearchParams(location.search);
    params.set("lang", language);
    history.replaceState(null, "", `${location.pathname}?${params}${location.hash}`);
  }
  window.dispatchEvent(new CustomEvent("maptactic:languagechange", { detail: { language } }));
}

function setTheme(nextTheme) {
  theme = nextTheme;
  const isLight = theme === "light";
  document.body.classList.toggle("light-theme", isLight);
  document.documentElement.style.colorScheme = isLight ? "light" : "dark";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isLight ? "#edf2ed" : "#111719");
  if (themeButton) {
    themeButton.setAttribute("aria-pressed", String(isLight));
    themeButton.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeButton.textContent = isLight ? "DARK" : "LIGHT";
  }
}

languageButtons.forEach(button => button.addEventListener("click", () => {
  interfaceLanguage = button.dataset.blogLanguage;
  setLanguage(interfaceLanguage);
}));
themeButton?.addEventListener("click", () => setTheme(theme === "dark" ? "light" : "dark"));
setLanguage(language, false);
setTheme("dark");
initDiscordMemberCount();
