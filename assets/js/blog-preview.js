const preview = document.querySelector("#map-blog-preview");
const summary = document.querySelector("#map-tactical-summary");

if (preview && summary) {
  let posts = [];
  let language = document.documentElement.lang === "ko" ? "ko" : "en";
  let mapName = summary.dataset.mapName || "";

  function render() {
    const matching = posts.filter(post => Array.isArray(post.maps) && post.maps.some(tag => String(tag).toLowerCase() === mapName.toLowerCase()));
    const post = matching.find(item => item.lang === language) || matching.find(item => item.lang === "en");
    if (!post) { preview.hidden = true; preview.replaceChildren(); return; }

    const link = document.createElement("a");
    link.className = "map-blog-card";
    link.href = `/blog/${encodeURIComponent(post.slug)}/?lang=${post.lang}`;
    const image = document.createElement("img");
    image.src = post.image;
    image.alt = "";
    image.loading = "lazy";
    const copy = document.createElement("span");
    copy.className = "map-blog-card-copy";
    const date = document.createElement("time");
    date.dateTime = post.date;
    date.textContent = post.date;
    const title = document.createElement("strong");
    title.textContent = post.title;
    const excerpt = document.createElement("span");
    excerpt.textContent = post.summary;
    copy.append(date, title, excerpt);
    link.append(image, copy);
    preview.replaceChildren(link);
    preview.hidden = false;
  }

  fetch("/blog/posts.json").then(response => response.ok ? response.json() : []).then(value => { posts = value; render(); }).catch(() => {});
  new MutationObserver(() => { mapName = summary.dataset.mapName || ""; render(); }).observe(summary, { attributes: true, attributeFilter: ["data-map-name"] });
  window.addEventListener("maptactic:languagechange", event => { language = event.detail?.language || language; render(); });
}
