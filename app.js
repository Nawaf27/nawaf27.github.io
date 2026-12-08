// المدونة صفحة وحدة: المحتوى يتبدل بدون إعادة تحميل، عشان الصوت يكمل وأنت تتصفح.
// الروابط: #/  ·  #/post/<id>  ·  #/audio  ·  #/about

const ICONS = {
  play: '<svg class="icon fill" viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z"/></svg>',
  pause: '<svg class="icon fill" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/></svg>',
  vol: '<svg class="icon" viewBox="0 0 24 24"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/></svg>',
  mute: '<svg class="icon" viewBox="0 0 24 24"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
};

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
  document.title = post.title + " | مدونتي";
  view.innerHTML = `
    <a href="#/" class="btn back">→ رجوع</a>
    <article class="article">
      <h1>${post.title}</h1>
      <span class="date">${post.date}</span>
      ${post.content}
    </article>`;
}

// الغلاف: الصورة اللي حددتها، أو صورة فيديو يوتيوب، أو غلاف ملوّن بأول حرف
function coverHTML(a) {
  const src = a.cover || (a.youtube ? `https://i.ytimg.com/vi/${a.youtube}/mqdefault.jpg` : "");
  return src
    ? `<img src="${src}" alt="">`
    : `<span class="cover-fallback">${a.title.trim().charAt(0)}</span>`;
}

function renderAudio() {
  document.title = "صوتيات | مدونتي";
  view.innerHTML = `
    <h1 class="page-title">صوتيات</h1>
    <p class="page-intro">هنا جمعٌ من أشياء صوتية أعجبتني، إما درس أو شعر أو وعظ وغيرها.</p>
    ${AUDIOS.length ? `<div class="audio-grid">
      ${AUDIOS.map(a => `
        <button class="audio-card" data-id="${a.id}">
          <span class="audio-cover">
            ${coverHTML(a)}
            <span class="audio-play">${ICONS.play}</span>
            <span class="now-badge">يُشغَّل الآن</span>
          </span>
          <span class="audio-title">${a.title}</span>
          <span class="audio-sub">${a.subtitle || ""}</span>
        </button>`).join("")}
    </div>` : `<p class="empty">ما فيه صوتيات للحين.</p>`}`;

  view.querySelectorAll(".audio-card").forEach(card => {
    card.addEventListener("click", () => playTrack(card.dataset.id));
  });
  syncCards();
}

function renderAbout() {
  document.title = "عنّي | مدونتي";
  view.innerHTML = el("about-page").innerHTML;
}

function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const page = parts[0] || "home";
  document.title = "مدونتي";

  if (page === "post") renderPost(decodeURIComponent(parts[1] || ""));
  else if (page === "audio") renderAudio();
  else if (page === "about") renderAbout();
  else renderHome();

  const navKey = page === "post" ? "home" : page;
  document.querySelectorAll(".site-nav a").forEach(a => {
    a.classList.toggle("active", a.dataset.route === navKey);
  });
  bayt.hidden = page !== "home";
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
el("year").textContent = new Date().getFullYear();

// ===== المشغّل =====
// يشغّل نوعين: ملف صوت (audio) أو فيديو يوتيوب (yt) في نافذة صغيرة

const audio = el("audio");
const player = el("player");
let current = null;
let yt = null;          // مشغّل يوتيوب
let ytApi = null;       // تحميل مكتبة يوتيوب (مرة وحدة)
let ytTimer = null;

const isYT = () => !!(current && current.youtube);

function fmt(s) {
  if (!isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  return m + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}

function showTime(t, d) {
  el("player-time").textContent = fmt(t);
  el("player-duration").textContent = fmt(d);
  el("player-seek").value = d ? (t / d) * 1000 : 0;
}

function loadYouTubeApi() {
  if (!ytApi) {
    ytApi = new Promise(resolve => {
      window.onYouTubeIframeAPIReady = resolve;
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    });
  }
  return ytApi;
}

function isPlaying() {
  if (!current) return false;
  if (isYT()) return !!(yt && yt.getPlayerState && [1, 3].includes(yt.getPlayerState()));
  return !audio.paused;
}

function stopAll() {
  audio.pause();
  if (yt && yt.pauseVideo) yt.pauseVideo();
  clearInterval(ytTimer);
}

function ytProblem() {
  el("player-sub").textContent = location.protocol === "file:"
    ? "يوتيوب يحتاج تفتح المدونة من start.bat"
    : "تعذّر تشغيل الفيديو";
}

function playTrack(id) {
  const track = AUDIOS.find(a => a.id === id);
  if (!track) return;
  if (current && current.id === id) { togglePlay(); return; }

  stopAll();
  current = track;

  el("player-cover").innerHTML = coverHTML(track);
  el("player-title").textContent = track.title;
  el("player-sub").textContent = track.subtitle || "";
  showTime(0, 0);
  player.classList.toggle("has-video", !!track.youtube);
  player.hidden = false;
  document.body.classList.add("has-player");

  if (track.youtube) {
    audio.removeAttribute("src");
    if (location.protocol === "file:") ytProblem();
    loadYouTubeApi().then(() => {
      if (current !== track) return;
      if (!yt) {
        yt = new YT.Player("yt-frame", {
          videoId: track.youtube,
          playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
          events: {
            onReady: e => { applyVolume(); e.target.playVideo(); },
            onStateChange: syncCards,
            onError: ytProblem,
          },
        });
      } else {
        yt.loadVideoById(track.youtube);
      }
    });
    ytTimer = setInterval(() => {
      if (isYT() && yt && yt.getCurrentTime) showTime(yt.getCurrentTime(), yt.getDuration());
    }, 500);
  } else {
    audio.src = track.src;
    audio.play().catch(() => {});
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.subtitle || "مدونتي",
        artwork: track.cover ? [{ src: track.cover }] : [],
      });
    }
  }
  syncCards();
}

function togglePlay() {
  if (!current) return;
  if (isYT()) {
    if (!yt || !yt.getPlayerState) return;
    isPlaying() ? yt.pauseVideo() : yt.playVideo();
  } else {
    audio.paused ? audio.play().catch(() => {}) : audio.pause();
  }
}

function closePlayer() {
  stopAll();
  if (yt && yt.stopVideo) yt.stopVideo();
  audio.removeAttribute("src");
  audio.load();
  current = null;
  player.hidden = true;
  document.body.classList.remove("has-player");
  syncCards();
}

// يحدّث شكل البطاقات وزر المشغّل حسب الشي الشغّال
function syncCards() {
  const playing = isPlaying();
  document.querySelectorAll(".audio-card").forEach(card => {
    const isCurrent = !!(current && card.dataset.id === current.id);
    card.classList.toggle("is-current", isCurrent);
    card.querySelector(".audio-play").innerHTML = isCurrent && playing ? ICONS.pause : ICONS.play;
  });
  el("player-play").innerHTML = playing ? ICONS.pause : ICONS.play;
}

audio.addEventListener("play", syncCards);
audio.addEventListener("pause", syncCards);
audio.addEventListener("ended", syncCards);
audio.addEventListener("loadedmetadata", () => showTime(audio.currentTime, audio.duration));
audio.addEventListener("timeupdate", () => showTime(audio.currentTime, audio.duration));
audio.addEventListener("error", () => {
  if (current && !isYT() && audio.getAttribute("src")) {
    el("player-sub").textContent = "تعذّر تشغيل الملف — تأكد من المسار";
  }
});

el("player-seek").addEventListener("input", e => {
  const ratio = e.target.value / 1000;
  if (isYT()) {
    if (yt && yt.getDuration) yt.seekTo(ratio * yt.getDuration(), true);
  } else if (audio.duration) {
    audio.currentTime = ratio * audio.duration;
  }
});
el("player-play").addEventListener("click", togglePlay);
el("player-close").addEventListener("click", closePlayer);

// مسافة = تشغيل/إيقاف (إذا ما كنت تكتب في حقل)
document.addEventListener("keydown", e => {
  if (e.code === "Space" && current && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) {
    e.preventDefault();
    togglePlay();
  }
});

if ("mediaSession" in navigator) {
  navigator.mediaSession.setActionHandler("play", togglePlay);
  navigator.mediaSession.setActionHandler("pause", togglePlay);
}

// ===== التحكم بالصوت — المتصفح يتذكر المستوى =====
let volume = 1;
let muted = false;
try {
  const saved = JSON.parse(localStorage.getItem("volume"));
  if (saved) { volume = saved.volume; muted = saved.muted; }
} catch (e) {}

function applyVolume() {
  const silent = muted || volume === 0;
  audio.volume = volume;
  audio.muted = silent;
  if (yt && yt.setVolume) {
    yt.setVolume(volume * 100);
    silent ? yt.mute() : yt.unMute();
  }
  el("player-mute").innerHTML = silent ? ICONS.mute : ICONS.vol;
  el("player-volume").value = silent ? 0 : volume * 100;
  try { localStorage.setItem("volume", JSON.stringify({ volume, muted })); } catch (e) {}
}

el("player-volume").addEventListener("input", e => {
  volume = e.target.value / 100;
  muted = false;
  applyVolume();
});
el("player-mute").addEventListener("click", () => {
  if (volume === 0) { volume = 1; muted = false; }
  else muted = !muted;
  applyVolume();
});
applyVolume();

// أول عرض للصفحة (بعد ما يجهز المشغّل)
route();
