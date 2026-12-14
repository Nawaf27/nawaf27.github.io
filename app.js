// المدونة صفحة وحدة: المحتوى يتبدل بدون إعادة تحميل.
// الروابط: #/  ·  #/post/<id>  ·  #/about

const el = id => document.getElementById(id);
const view = el("view");
const bayt = el("bayt");

// ===== الصفحات =====

function renderHome() {
  const sorted = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));
  view.innerHTML = sorted.length
    ? sorted.map(p => `
        <article class="article feed-item">
          <h1><a href="#/post/${p.id}">${p.title}</a></h1>
          <span class="date">${p.date}</span>
          ${p.content}
        </article>`).join("")
    : `<p class="empty">ما فيه مقالات للحين.</p>`;
}

function renderPost(id) {
  const post = POSTS.find(p => p.id === id);
  if (!post) {
    view.innerHTML = `<article class="article"><h1>المقال غير موجود</h1><p>يمكن انحذف أو الرابط غلط.</p></article>`;
    return;
  }
  document.title = post.title + " | نواف";
  // الترتيب من الأقدم للأحدث: السابق = الأقدم، التالي = الأحدث
  const byDate = [...POSTS].sort((a, b) => a.date.localeCompare(b.date));
  const i = byDate.findIndex(p => p.id === id);
  const prev = byDate[i - 1], next = byDate[i + 1];
  view.innerHTML = `
    <article class="article post-page">
      <header class="post-hero">
        <span class="post-kicker">مقال</span>
        <h1>${post.title}</h1>
        <div class="post-meta">
          <button class="meta-btn" id="copy-top">
            <svg class="icon" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            <span>نسخ الرابط</span>
          </button>
          <span class="sep">·</span>
          <span>${arDate(post.date)}</span>
          <span class="sep">·</span>
          <span>${readTime(post.content)}</span>
        </div>
      </header>
      <div class="post-body">${post.content}</div>
      <div class="post-end"></div>
    </article>
    <!-- التالي يمين (تقدّم)، مشاركة بالنص، السابق يسار (رجوع) -->
    <nav class="post-nav">
      ${next ? `<a class="pn next" href="#/post/${next.id}"><span class="pn-label">→ التالي</span><span class="pn-title">${next.title}</span></a>` : `<span></span>`}
      ${shareHTML(post)}
      ${prev ? `<a class="pn prev" href="#/post/${prev.id}"><span class="pn-label">السابق ←</span><span class="pn-title">${prev.title}</span></a>` : `<span></span>`}
    </nav>
    <a href="#/" class="all-posts">كل المقالات ←</a>`;
  wireShare(post);
}

// ===== مشاركة المقال =====
function postLink(post) {
  return location.href.split("#")[0] + "#/post/" + post.id;
}

function shareHTML(post) {
  const url = encodeURIComponent(postLink(post));
  const text = encodeURIComponent(post.title);
  return `
    <div class="share">
      <button class="share-toggle" id="share-toggle" aria-expanded="false">
        <svg class="icon" viewBox="0 0 24 24"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>
        مشاركة
      </button>
      <div class="share-menu" id="share-menu" hidden>
        <button id="share-copy">نسخ الرابط</button>
        <a target="_blank" rel="noopener" href="https://x.com/intent/post?text=${text}&url=${url}">X</a>
        <a target="_blank" rel="noopener" href="https://wa.me/?text=${text}%20${url}">واتساب</a>
        <a target="_blank" rel="noopener" href="https://t.me/share/url?url=${url}&text=${text}">تيليجرام</a>
        ${navigator.share ? `<button id="share-native">خيارات أخرى…</button>` : ""}
      </div>
    </div>`;
}

// نسخ الرابط: النص يتغير لـ «تم النسخ ✓» ثانيتين
function copyButton(label, post, btn = label) {
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(postLink(post));
      label.textContent = "تم النسخ ✓";
    } catch {
      label.textContent = "ما قدرت أنسخ";
    }
    setTimeout(() => (label.textContent = "نسخ الرابط"), 2000);
  });
}

// زر «مشاركة» يفتح قائمة صغيرة، وتنقفل بالضغط برّا أو بزر Esc
function closeShare() {
  const menu = el("share-menu");
  if (menu && !menu.hidden) {
    menu.hidden = true;
    el("share-toggle").setAttribute("aria-expanded", false);
  }
}
document.addEventListener("click", closeShare);
document.addEventListener("keydown", e => e.key === "Escape" && closeShare());

function wireShare(post) {
  const toggle = el("share-toggle");
  const menu = el("share-menu");
  const setOpen = open => {
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", open);
  };
  toggle.addEventListener("click", e => {
    e.stopPropagation();
    setOpen(menu.hidden);
  });
  menu.addEventListener("click", e => e.stopPropagation());
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));

  copyButton(el("share-copy"), post);
  copyButton(el("copy-top").querySelector("span"), post, el("copy-top"));
  const native = el("share-native");
  if (native) native.addEventListener("click", () => {
    setOpen(false);
    navigator.share({ title: post.title, url: postLink(post) }).catch(() => {});
  });
}

function arDate(d) {
  return new Date(d + "T12:00:00").toLocaleDateString("ar-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });
}

function readTime(html) {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const m = Math.max(1, Math.round(words / 200));
  if (m === 1) return "قراءة في دقيقة";
  if (m === 2) return "قراءة في دقيقتين";
  return `قراءة في ${m} ${m <= 10 ? "دقائق" : "دقيقة"}`;
}

// شريط تقدّم القراءة أعلى الصفحة (يظهر في صفحة المقال فقط)
const progress = el("read-progress");
function updateProgress() {
  if (progress.hidden) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 1})`;
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);

function renderAbout() {
  document.title = "عنّي | نواف";
  view.innerHTML = el("about-page").innerHTML;
}

function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const page = parts[0] || "home";
  document.title = "نواف";

  if (page === "post") renderPost(decodeURIComponent(parts[1] || ""));
  else if (page === "about") renderAbout();
  else renderHome();

  const navKey = page === "post" ? "home" : page;
  document.querySelectorAll(".site-nav a").forEach(a => {
    a.classList.toggle("active", a.dataset.route === navKey);
  });
  bayt.hidden = page !== "home";
  progress.hidden = page !== "post";
  window.scrollTo(0, 0);
  updateProgress();
}

window.addEventListener("hashchange", route);
el("year").textContent = new Date().getFullYear();
route();
