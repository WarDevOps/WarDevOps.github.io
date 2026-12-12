import { initDiscordMemberCount } from "./discord-stats.js";

const languageButtons = [...document.querySelectorAll("[data-blog-language]")];
const postLanguageButtons = [...document.querySelectorAll("[data-post-language]")];
const themeButton = document.querySelector("[data-blog-theme]");
const article = document.querySelector("[data-blog-lang]");
const params = new URLSearchParams(location.search);
const requested = params.get("lang");
const translation = lang => postLanguageButtons.find(link => link.dataset.postLanguage === lang);
let theme = "dark";

if (article && requested) {
  const target = new URL(translation(requested)?.href || location.href);
  params.delete("lang");
  target.search = params.toString();
  target.hash = location.hash;
  location.replace(target);
}

function setLanguage(language) {
  if (article && article.dataset.blogLang !== language) {
    const target = translation(language);
    if (target) location.assign(target.href);
    return;
  }
  languageButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.blogLanguage === (language === "ko" ? "ko" : "en")));
  });
  document.documentElement.lang = language;
  if (!article && params.get("lang") !== language && (requested || language !== "en" || params.has("lang"))) {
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
  setLanguage(button.dataset.blogLanguage);
}));
themeButton?.addEventListener("click", () => setTheme(theme === "dark" ? "light" : "dark"));
setLanguage(article?.dataset.blogLang || (requested === "ko" ? "ko" : "en"));
setTheme("dark");
initDiscordMemberCount();
