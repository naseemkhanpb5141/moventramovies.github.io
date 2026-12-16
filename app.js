// MOVENTRA MOVIES
// Paste your NEW TMDB v3 API key between the quotes below.
// Note: GitHub Pages is public, so a key placed here can be seen by visitors.
const TMDB_API_KEY = "PASTE_YOUR_NEW_TMDB_V3_API_KEY_HERE";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";

// Add only links you are authorized to distribute.
// Use the TMDB numeric ID as the key. Example structure is shown below.
// const AUTHORIZED_DOWNLOADS = {
//   "12345": {
//     "480p": "https://your-authorized-host.example/file-480",
//     "720p": "https://your-authorized-host.example/file-720",
//     "1080p": "https://your-authorized-host.example/file-1080"
//   }
// };
const AUTHORIZED_DOWNLOADS = {};

const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
const hasKey = TMDB_API_KEY && !TMDB_API_KEY.startsWith("PASTE_");

async function api(path) {
  if (!hasKey) throw new Error("Add your NEW TMDB v3 API key in app.js to load live movie information.");
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(`${API}${path}${separator}api_key=${encodeURIComponent(TMDB_API_KEY)}`);
  if (!response.ok) throw new Error(`TMDB request failed (${response.status}). Check your API key.`);
  return response.json();
}
function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function poster(path) { return path ? IMG + path : "https://placehold.co/500x750/171c29/ffffff?text=No+Poster"; }
function year(item) { return (item.release_date || item.first_air_date || "").slice(0,4) || "Year N/A"; }
function card(item, type="movie") {
  const title = item.title || item.name || "Untitled";
  return `<article class="movie-card" data-id="${item.id}" data-type="${type}" tabindex="0" role="button" aria-label="Open ${escapeHtml(title)}">
    <img class="poster" loading="lazy" src="${poster(item.poster_path)}" alt="${escapeHtml(title)} poster">
    <div class="movie-title">${escapeHtml(title)}</div>
    <div class="movie-meta">${year(item)} · ★ ${Number(item.vote_average || 0).toFixed(1)}</div>
  </article>`;
}
function renderGrid(id, items, type="movie") {
  $(id).innerHTML = items.length ? items.map(item => card(item,type)).join("") : '<p class="muted">No results found.</p>';
}
async function loadHome() {
  try {
    const [trending,popular,tv] = await Promise.all([
      api("/trending/movie/week"), api("/movie/popular"), api("/tv/popular")
    ]);
    renderGrid("trending",trending.results);
    renderGrid("popular",popular.results);
    renderGrid("tv",tv.results,"tv");
  } catch (error) {
    ["trending","popular","tv"].forEach(id => $(id).innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`);
  }
}
async function openDetails(id,type,returnTo="home") {
  $("homeSections").classList.add("hidden");
  $("searchSection").classList.add("hidden");
  $("details").classList.remove("hidden");
  $("detailsContent").innerHTML = '<p class="muted">Loading details...</p>';
  $("backResults").dataset.returnTo = returnTo;
  try {
    const [item,videos,providers] = await Promise.all([
      api(`/${type}/${id}`),
      api(`/${type}/${id}/videos`),
      api(`/${type}/${id}/watch/providers`)
    ]);
    const title = item.title || item.name || "Untitled";
    const trailer = (videos.results || []).find(v => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"));
    const country = providers.results?.IN || providers.results?.US || {};
    const watch = [...(country.flatrate || []), ...(country.rent || []), ...(country.buy || [])];
    const uniqueWatch = [...new Map(watch.map(p => [p.provider_id,p])).values()];
    const downloads = AUTHORIZED_DOWNLOADS[String(item.id)] || {};
    const qualities = ["480p","720p","1080p"];
    const downloadButtons = qualities.map(q => downloads[q]
      ? `<a class="quality" href="${escapeHtml(downloads[q])}" target="_blank" rel="noopener noreferrer">${q} · Download</a>`
      : `<span class="quality disabled" title="No authorized link added">${q} · Not Available</span>`).join("");
    const watchHtml = uniqueWatch.length
      ? `<div class="pills">${uniqueWatch.map(p=>`<span class="pill">${escapeHtml(p.provider_name)}</span>`).join("")}</div>`
      : '<p class="muted">Streaming availability is not listed for this region.</p>';
    $("detailsContent").innerHTML = `
      <div class="detail-hero">
        <img class="detail-poster" src="${poster(item.poster_path)}" alt="${escapeHtml(title)} poster">
        <div class="detail-info">
          <p class="eyebrow">${type === "tv" ? "TV SERIES" : "MOVIE"}</p>
          <h1>${escapeHtml(title)}</h1>
          <div class="meta-line">${year(item)} · ★ ${Number(item.vote_average || 0).toFixed(1)}/10 · ${escapeHtml(item.original_language || "").toUpperCase()}</div>
          <p class="overview">${escapeHtml(item.overview || "No overview available.")}</p>
          <div class="detail-actions">
            ${trailer ? `<a class="action-link red" href="https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}" target="_blank" rel="noopener noreferrer">▶ Watch Trailer</a>` : ""}
          </div>
          <h3>Where to Watch</h3>${watchHtml}
        </div>
      </div>
      <section class="download-panel">
        <h2>Authorized Download Options</h2>
        <p>Download links appear only after an authorized link has been added for this title. Unconfigured qualities remain marked Not Available.</p>
        <div class="quality-list">${downloadButtons}</div>
      </section>`;
  } catch (error) {
    $("detailsContent").innerHTML = `<p class="notice">${escapeHtml(error.message)}</p>`;
  }
}
async function search(query) {
  $("homeSections").classList.add("hidden");
  $("details").classList.add("hidden");
  $("searchSection").classList.remove("hidden");
  $("searchTitle").textContent = `Results for “${query}”`;
  $("searchResults").innerHTML = '<p class="muted">Searching...</p>';
  try {
    const data = await api(`/search/multi?query=${encodeURIComponent(query)}&include_adult=false`);
    const items = (data.results || []).filter(x => x.media_type === "movie" || x.media_type === "tv");
    $("searchResults").innerHTML = items.map(x => card(x,x.media_type)).join("") || '<p class="muted">No matching movies or series found.</p>';
  } catch (error) {
    $("searchResults").innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`;
  }
}
document.addEventListener("click", e => {
  const c = e.target.closest(".movie-card");
  if (c) openDetails(c.dataset.id,c.dataset.type,$("searchSection").classList.contains("hidden") ? "home" : "search");
});
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("movie-card")) {
    e.preventDefault(); e.target.click();
  }
});
$("searchForm").addEventListener("submit", e => {
  e.preventDefault(); const q = $("searchInput").value.trim(); if (q) search(q);
});
$("backHome").addEventListener("click", () => {
  $("searchSection").classList.add("hidden"); $("details").classList.add("hidden"); $("homeSections").classList.remove("hidden");
});
$("backResults").addEventListener("click", () => {
  $("details").classList.add("hidden");
  if ($("backResults").dataset.returnTo === "search") $("searchSection").classList.remove("hidden");
  else $("homeSections").classList.remove("hidden");
});
$("homeLink").addEventListener("click", e => {
  e.preventDefault(); $("details").classList.add("hidden"); $("searchSection").classList.add("hidden"); $("homeSections").classList.remove("hidden");
  window.scrollTo({top:0,behavior:"smooth"});
});
if (hasKey) loadHome();
else {
  ["trending","popular","tv"].forEach(id => $(id).innerHTML = '<p class="muted">Add your NEW TMDB v3 API key in app.js to load live movies.</p>');
}


// Transparent channel promotion: show after every 3 authorized download clicks.
// The visitor chooses whether to visit the channel, close the promotion, or continue downloading.
let authorizedDownloadClicks = 0;
let pendingDownloadUrl = "";
const promoOverlay = document.getElementById("promoOverlay");
function showPromo(url) {
  pendingDownloadUrl = url;
  promoOverlay.classList.remove("hidden");
}
function closePromo(continueDownload) {
  promoOverlay.classList.add("hidden");
  if (continueDownload && pendingDownloadUrl) {
    window.open(pendingDownloadUrl, "_blank", "noopener,noreferrer");
  }
  pendingDownloadUrl = "";
}
document.addEventListener("click", event => {
  const link = event.target.closest("a.quality:not(.disabled)");
  if (!link) return;
  event.preventDefault();
  authorizedDownloadClicks += 1;
  if (authorizedDownloadClicks >= 3) {
    authorizedDownloadClicks = 0;
    showPromo(link.href);
  } else {
    window.open(link.href, "_blank", "noopener,noreferrer");
  }
});
document.getElementById("promoClose").addEventListener("click", () => closePromo(false));
document.getElementById("continueDownload").addEventListener("click", () => closePromo(true));
promoOverlay.addEventListener("click", event => {
  if (event.target === promoOverlay) closePromo(false);
});
