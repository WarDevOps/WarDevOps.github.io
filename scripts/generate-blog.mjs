#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POSTS = path.join(ROOT, "blog", "posts");
const OUT = path.join(ROOT, "blog");
const BLOG_LANGUAGES = Object.freeze({
  en: { code: "EN", name: "English", flag: "us" },
  ko: { code: "KR", name: "한국어", flag: "kr" },
  "zh-CN": { code: "CN", name: "简体中文", flag: "cn" },
  ja: { code: "JP", name: "日本語", flag: "jp" },
  de: { code: "DE", name: "Deutsch", flag: "de" },
  fr: { code: "FR", name: "Français", flag: "fr" },
  he: { code: "HE", name: "עברית", flag: "il" },
  it: { code: "IT", name: "Italiano", flag: "it" },
  ru: { code: "RU", name: "Русский", flag: "ru" },
  sv: { code: "SV", name: "Svenska", flag: "se" },
  "en-GB": { code: "EN-GB", name: "English (UK)", flag: "uk" }
});

const esc = value => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
const slugify = value => String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const safeUrl = value => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(String(value)) ? String(value) : "#";

function parseFrontMatter(source, file) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`${file}: expected YAML front matter`);
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([\w-]+):\s*(.*)$/);
    if (!pair) continue;
    let value = pair[2].trim();
    if (value.startsWith("[") && value.endsWith("]")) value = value.slice(1, -1).split(",").map(item => item.trim().replace(/^['\"]|['\"]$/g, "")).filter(Boolean);
    else value = value.replace(/^['\"]|['\"]$/g, "");
    meta[pair[1]] = value;
  }
  for (const key of ["title", "date", "lang", "translation", "summary", "image"]) {
    if (typeof meta[key] !== "string" || !meta[key]) throw new Error(`${file}: missing ${key} in front matter`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`${file}: date must use YYYY-MM-DD`);
  if (!Object.hasOwn(BLOG_LANGUAGES, meta.lang)) throw new Error(`${file}: unsupported lang '${meta.lang}'. Supported codes: ${Object.keys(BLOG_LANGUAGES).join(", ")}`);
  meta.maps = Array.isArray(meta.maps) ? meta.maps : [];
  return { meta, body: match[2] };
}

function inline(text) {
  let value = esc(text);
  value = value.replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/!\[([^\]]*)\]\(((?:[^()\s]+|\([^()\s]*\))+)(?:\s+\"([^\"]*)\")?\)/g, (_, alt, src, title = "") => `<img src="${safeUrl(src)}" alt="${alt}"${title ? ` title="${title}"` : ""} loading="lazy">`)
    .replace(/\[([^\]]+)\]\(((?:[^()\s]+|\([^()\s]*\))+)(?:\s+\"([^\"]*)\")?\)/g, (_, label, href, title = "") => `<a href="${safeUrl(href)}"${title ? ` title="${esc(title)}"` : ""}>${label}</a>`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/_(.+?)_/g, "<em>$1</em>").replace(/~~(.+?)~~/g, "<del>$1</del>");
  return value;
}

function markdown(source) {
  const lines = source.replace(/\r/g, "").split("\n");
  const out = [];
  let paragraph = [], list = "", code = null;
  const flushParagraph = () => { if (paragraph.length) out.push(`<p>${inline(paragraph.join(" "))}</p>`); paragraph = []; };
  const closeList = () => { if (list) { out.push(`</${list}>`); list = ""; } };
  const cells = line => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(cell => cell.trim());
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (line.startsWith("```")) {
      flushParagraph(); closeList();
      if (code === null) code = [];
      else { out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`); code = null; }
      continue;
    }
    if (code !== null) { code.push(line); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const item = line.match(/^\s*([-*+] |\d+\. )(.+)$/);
    const tableRule = lines[index + 1]?.trim().match(/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/);
    if (line.includes("|") && tableRule) {
      flushParagraph(); closeList();
      const headers = cells(line);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes("|")) { rows.push(cells(lines[index])); index++; }
      index--;
      out.push(`<table><thead><tr>${headers.map(cell => `<th>${inline(cell)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${headers.map((_, cellIndex) => `<td>${inline(row[cellIndex] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
    }
    else if (/^(---+|\*\*\*+|___+)\s*$/.test(line)) { flushParagraph(); closeList(); out.push("<hr>"); }
    else if (heading) { flushParagraph(); closeList(); const level = heading[1].length; out.push(`<h${level}>${inline(heading[2])}</h${level}>`); }
    else if (item) {
      flushParagraph(); const type = /^\d/.test(item[1]) ? "ol" : "ul";
      if (list && list !== type) closeList(); if (!list) { list = type; out.push(`<${list}>`); }
      out.push(`<li>${inline(item[2])}</li>`);
    } else if (/^>\s?/.test(line)) { flushParagraph(); closeList(); out.push(`<blockquote><p>${inline(line.replace(/^>\s?/, ""))}</p></blockquote>`); }
    else if (!line.trim()) { flushParagraph(); closeList(); }
    else { closeList(); paragraph.push(line.trim()); }
  }
  flushParagraph(); closeList();
  if (code !== null) out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
  return out.join("\n");
}

async function validatePostImages(meta, body, filename) {
  const imageSources = [meta.image];
  for (const match of body.matchAll(/!\[[^\]]*\]\(((?:[^()\s]+|\([^()\s]*\))+)(?:\s+\"[^\"]*\")?\)/g)) {
    imageSources.push(match[1]);
  }

  for (const source of imageSources) {
    let url;
    try {
      url = new URL(source, "https://wardevops.github.io");
    } catch {
      throw new Error(`${filename}: invalid image URL: ${source}`);
    }
    if (url.origin !== "https://wardevops.github.io") continue;
    let publicPath;
    try {
      publicPath = decodeURIComponent(url.pathname);
    } catch {
      throw new Error(`${filename}: invalid encoded image URL: ${source}`);
    }
    if (!publicPath.startsWith("/img/") && !publicPath.startsWith("/blog/images/")) {
      throw new Error(`${filename}: local blog images must be under /img/ or /blog/images/: ${source}`);
    }
    const imagePath = path.resolve(ROOT, publicPath.slice(1));
    const relativePath = path.relative(ROOT, imagePath);
    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      throw new Error(`${filename}: image path escapes the site root: ${source}`);
    }
    try {
      if (!(await fs.stat(imagePath)).isFile()) throw new Error();
    } catch {
      throw new Error(`${filename}: image file does not exist: ${source}`);
    }
  }
}

function searchTitle(post) {
  if (!post.maps.length) return post.title;
  const name = post.title.replace(/\s*(?:Tactical Summary|전술 요약|택티컬 서머리|战术摘要|戦術概要|戦術サマリー)$/i, "").trim();
  if (!name || name === post.title) return post.title;
  switch (post.lang) {
    case "en": return `War Thunder ${post.maps.length === 1 ? post.maps[0] : name} Map Guide & Tactics`;
    case "ko": return `워썬더 ${name} 맵 공략 및 전술 가이드`;
    case "zh-CN": return `战争雷霆 ${name} 地图攻略与战术指南`;
    case "ja": return `War Thunder ${name} マップ攻略・戦術ガイド`;
    default: return post.title;
  }
}

function shell(title, description, content, page, translations = []) {
  const alternate = (lang, url) => `<link rel="alternate" hreflang="${lang}" href="https://wardevops.github.io${url}">`;
  const variants = translations.map(post => alternate(post.lang, post.url));
  if (translations.length) variants.push(alternate("x-default", translations[0].url));
  return `<!doctype html>
<html lang="${page?.lang || "en"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#111719">
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="https://wardevops.github.io${page?.url || "/blog/"}">
  ${variants.join("\n  ")}
  <title>${esc(title)} | WarDevOps Blog</title>
  <link rel="stylesheet" href="/assets/css/site.css">
  <link rel="stylesheet" href="/assets/css/blog.css">
</head>
<body>
  <header class="site-header">
    <a class="brand" href="/" aria-label="WarDevOps MapTactic"><span class="brand-mark" aria-hidden="true"></span><span class="brand-name"><span class="brand-owner">WarDevOps</span> <span class="brand-product">MAPTACTIC</span></span></a>
    <nav class="primary-nav" aria-label="Primary navigation">
      <a href="/">MAP LIBRARY</a><a href="/blog/" aria-current="page">BLOG</a><a href="/tier-list/">TIER LIST</a><a href="/brc/">BRC</a>
    </nav>
    <div class="header-actions">
      <div class="language-switch" aria-label="Language selection">
        <button class="language-button" type="button" data-blog-language="en" aria-pressed="true"><img src="/icon/flag-us.svg" alt="" width="21" height="14">EN</button>
        <span class="language-divider" aria-hidden="true">|</span>
        <button class="language-button" type="button" data-blog-language="ko" aria-pressed="false"><img src="/icon/flag-kr.svg" alt="" width="21" height="14">KR</button>
      </div>
      <button class="theme-toggle" type="button" data-blog-theme aria-pressed="false" aria-label="Switch color theme">LIGHT</button>
    </div>
  </header>
  <main class="blog-main">${content}</main>
  <footer class="site-footer">
    <div class="footer-community">
      <a class="community-link" href="https://www.reddit.com/r/Warthunder/" target="_blank" rel="noopener noreferrer" aria-label="Visit r/Warthunder on Reddit"><img src="/icon/Reddit_Small.svg" alt="" width="22" height="22"><span>r/Warthunder</span></a>
      <a class="community-link" href="https://discord.gg/6hscsyf4Z" target="_blank" rel="noopener noreferrer" aria-label="Join the Discord"><img src="/icon/Discord_Small.webp" alt="" width="22" height="22"><span>Join the Discord</span><span class="member-count" id="discord-member-count" aria-live="polite">— / 256</span></a>
      <a class="community-link" href="https://www.youtube.com/@Nari-d7g" target="_blank" rel="noopener noreferrer" aria-label="Visit Nari on YouTube"><img src="/icon/Youtube_Small.svg" alt="" width="22" height="22"><span>Supported YouTuber</span></a>
    </div>
    <nav class="footer-links" aria-label="Legal and privacy links"><a href="/privacy/">Privacy Policy</a><button type="button" data-consent-settings>Privacy &amp; cookie settings</button></nav>
    <p class="consent-settings-status" data-consent-status role="status" aria-live="polite" hidden></p>
    <p>© 2026 WarDevOps &amp; 부릉부릉. All Rights Reserved.</p>
    <p>Unofficial fan project. Not affiliated with or endorsed by Gaijin Entertainment. War Thunder and related game materials belong to their respective rights holders.</p>
  </footer>
  <script type="module" src="/assets/js/blog-shell.js?v=20261212"></script>
  <script type="module" src="/assets/js/blog-feed.js?v=20261212"></script>
  <script type="module" src="/assets/js/consent-controls.js?v=20260828"></script>
</body>
</html>`;
}

async function generate() {
  const files = (await fs.readdir(POSTS)).filter(name => name.toLowerCase().endsWith(".md"));
  const posts = [];
  for (const name of files) {
    const { meta, body } = parseFrontMatter(await fs.readFile(path.join(POSTS, name), "utf8"), name);
    await validatePostImages(meta, body, name);
    const slug = slugify(meta.translation);
    if (!slug) throw new Error(`${name}: translation must contain letters or numbers`);
    posts.push({ ...meta, slug, html: markdown(body) });
  }
  const keys = new Set();
  for (const post of posts) { const key = `${post.slug}:${post.lang}`; if (keys.has(key)) throw new Error(`Duplicate translation: ${key}`); keys.add(key); }
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  const groups = new Map();
  const languages = Object.keys(BLOG_LANGUAGES);
  for (const post of posts) {
    if (!groups.has(post.slug)) groups.set(post.slug, []);
    groups.get(post.slug).push(post);
  }
  for (const translations of groups.values()) {
    translations.sort((a, b) => languages.indexOf(a.lang) - languages.indexOf(b.lang));
    translations.forEach((post, index) => {
      post.url = `/blog/${post.slug}/${index === 0 ? "" : post.lang.toLowerCase() + "/"}`;
    });
  }
  const publicPosts = posts.map(({ html, ...post }) => post);
  await fs.mkdir(OUT, { recursive: true });
  const activeSlugs = new Set(groups.keys());
  for (const entry of await fs.readdir(OUT, { withFileTypes: true })) {
    if (entry.isDirectory() && !["posts", "images"].includes(entry.name) && !activeSlugs.has(entry.name)) {
      await fs.rm(path.join(OUT, entry.name), { recursive: true, force: true });
    }
  }
  await fs.writeFile(path.join(OUT, "posts.json"), `${JSON.stringify(publicPosts, null, 2)}\n`);
  const feed = `<section class="blog-feed" id="blog-feed" aria-labelledby="blog-feed-title"><h1 id="blog-feed-title" data-blog-feed-title>Latest Posts</h1><div class="blog-feed-list" data-blog-feed-list role="list"></div><div class="blog-feed-sentinel" data-blog-feed-sentinel aria-hidden="true"></div><p class="blog-feed-status" data-blog-feed-status role="status" aria-live="polite" hidden></p></section>`;
  await fs.writeFile(path.join(OUT, "index.html"), shell("Blog", "WarDevOps map tactics and field notes.", feed));
  for (const translations of groups.values()) {
    for (const post of translations) {
      const slug = post.slug;
      const links = translations.map(other => {
        const language = BLOG_LANGUAGES[other.lang];
        return `<a class="blog-language-option${other.lang === post.lang ? " is-active" : ""}" data-post-language="${esc(other.lang)}" lang="${esc(other.lang)}" href="${other.url}" title="${esc(language.name)} version" aria-label="${esc(language.name)} version"${other.lang === post.lang ? ' aria-current="page"' : ""}><img src="/icon/flag-${language.flag}.svg" alt="" width="21" height="14" loading="lazy"><span>${esc(language.code)}</span></a>`;
      }).join("");
      const content = `<article class="blog-article" data-blog-translation="${esc(slug)}" data-blog-lang="${esc(post.lang)}" lang="${esc(post.lang)}"><a class="blog-back" href="/blog/">← Blog</a><div class="blog-article-meta"><time datetime="${esc(post.date)}">${esc(post.date)}</time><nav class="blog-language-picker" aria-label="Available post languages">${links}</nav></div><h1>${esc(post.title)}</h1><p class="blog-summary">${esc(post.summary)}</p><img class="blog-cover" src="${esc(post.image)}" alt=""><div class="blog-prose">${post.html}</div></article>`;
      const folder = path.join(ROOT, post.url);
      await fs.mkdir(folder, { recursive: true });
      await fs.writeFile(path.join(folder, "index.html"), shell(searchTitle(post), post.summary, content, post, translations));
    }
  }
  console.log(`Generated blog pages for ${posts.length} translations.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await generate();
