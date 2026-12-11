const feed = document.querySelector("#blog-feed");
if (feed) {
  const list = feed.querySelector("[data-blog-feed-list]");
  const sentinel = feed.querySelector("[data-blog-feed-sentinel]");
  const status = feed.querySelector("[data-blog-feed-status]");
  const heading = feed.querySelector("[data-blog-feed-title]");
  const batchSize = 10;
  let allPosts = [];
  let visiblePosts = [];
  let renderedCount = 0;
  let language = document.documentElement.lang === "ko" ? "ko" : "en";

  const copy = {
    en: { title: "Latest Posts", loading: "Loading posts…", more: "Loaded {count} more posts.", end: "You’ve reached the end.", empty: "No posts yet.", error: "Posts couldn’t be loaded right now." },
    ko: { title: "최신 블로그 글", loading: "글을 불러오는 중…", more: "글 {count}개를 더 불러왔습니다.", end: "모든 글을 불러왔습니다.", empty: "아직 등록된 글이 없습니다.", error: "지금은 글을 불러올 수 없습니다." }
  };

  function translatedPosts() {
    const groups = new Map();
    for (const post of allPosts) {
      if (!post?.slug) continue;
      if (!groups.has(post.slug)) groups.set(post.slug, []);
      groups.get(post.slug).push(post);
    }
    return [...groups.values()].map(group => group.find(post => post.lang === language)
      || group.find(post => post.lang === "en") || group[0])
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(a.title).localeCompare(String(b.title)));
  }

  function makeCard(post) {
    const card = document.createElement("a");
    card.className = "blog-feed-card";
    card.href = `/blog/${encodeURIComponent(post.slug)}/?lang=${encodeURIComponent(post.lang || "en")}`;
    card.setAttribute("role", "listitem");

    const image = document.createElement("img");
    image.src = post.image;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";

    const text = document.createElement("span");
    text.className = "blog-feed-card-copy";
    const date = document.createElement("time");
    date.dateTime = post.date;
    date.textContent = post.date;
    const title = document.createElement("strong");
    title.textContent = post.title;
    const excerpt = document.createElement("span");
    excerpt.textContent = post.summary;
    text.append(date, title, excerpt);
    card.append(image, text);
    return card;
  }

  function updateLabels() {
    const words = copy[language] || copy.en;
    heading.textContent = words.title;
    feed.lang = language;
  }

  function renderNextBatch() {
    if (renderedCount >= visiblePosts.length) {
      if (visiblePosts.length && renderedCount >= visiblePosts.length) {
        status.textContent = copy[language]?.end || copy.en.end;
        status.hidden = false;
      }
      sentinel.hidden = true;
      return;
    }
    const nextPosts = visiblePosts.slice(renderedCount, renderedCount + batchSize);
    const fragment = document.createDocumentFragment();
    nextPosts.forEach(post => fragment.append(makeCard(post)));
    list.append(fragment);
    renderedCount += nextPosts.length;
    status.hidden = false;
    sentinel.hidden = renderedCount >= visiblePosts.length;
    status.textContent = sentinel.hidden
      ? (copy[language]?.end || copy.en.end)
      : (copy[language]?.more || copy.en.more).replace("{count}", String(nextPosts.length));
  }

  function resetForLanguage() {
    updateLabels();
    visiblePosts = translatedPosts();
    renderedCount = 0;
    list.replaceChildren();
    status.hidden = true;
    if (!visiblePosts.length) {
      status.textContent = copy[language]?.empty || copy.en.empty;
      status.hidden = false;
      sentinel.hidden = true;
      return;
    }
    sentinel.hidden = false;
    renderNextBatch();
  }

  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) renderNextBatch();
    }, { rootMargin: "420px 0px" })
    : null;
  if (observer) observer.observe(sentinel);
  else window.addEventListener("scroll", () => {
    if (!sentinel.hidden && sentinel.getBoundingClientRect().top < window.innerHeight + 420) renderNextBatch();
  }, { passive: true });

  window.addEventListener("maptactic:languagechange", event => {
    if (/^[a-z]{2}(?:-[A-Z]{2})?$/.test(event.detail?.language || "")) {
      language = event.detail.language;
      if (allPosts.length) resetForLanguage();
    }
  });

  status.textContent = copy[language].loading;
  status.hidden = false;
  fetch("/blog/posts.json")
    .then(response => { if (!response.ok) throw new Error("Blog posts unavailable"); return response.json(); })
    .then(posts => { allPosts = Array.isArray(posts) ? posts : []; resetForLanguage(); })
    .catch(() => {
      status.textContent = copy[language]?.error || copy.en.error;
      status.hidden = false;
      sentinel.hidden = true;
    });
}
