// MOVENTRA MOVIES
// Add your NEW TMDB v3 API key between the quotes below.
// IMPORTANT: GitHub Pages is public. Anyone can view a key placed in this file.
// Do not use a personal-use key on a monetized/commercial website without TMDB permission.
const TMDB_API_KEY = "PASTE_YOUR_NEW_TMDB_V3_API_KEY_HERE";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";
const ready = TMDB_API_KEY && !TMDB_API_KEY.startsWith("PASTE_");

const $ = (id) => document.getElementById(id);
async function request(path) {
  const response = await fetch(`${API}${path}${path.includes("?") ? "&" : "?"}api_key=${encodeURIComponent(TMDB_API_KEY)}`);
  if (!response.ok) throw new Error(`TMDB request failed (${response.status})`);
  return response.json();
}
function showNotice(target, message) { $(target).innerHTML = `<p class="notice">${message}</p>`; }
function card(item, type) {
  const title = item.title || item.name || "Untitled";
  const date = (item.release_date || item.first_air_date || "").slice(0,4) || "—";
  const poster = item.poster_path ? `${IMG}${item.poster_path}` : "https://placehold.co/500x750/171c29/ffffff?text=No+Poster";
  const rating = Number(item.vote_average || 0).toFixed(1);
  return `<article class="movie" data-id="${item.id}" data-type="${type}"><img class="poster" src="${poster}" alt="${escapeHtml(title)}" loading="lazy"><h3>${escapeHtml(title)}</h3><div class="meta">${date}<span class="rating">★ ${rating}</span></div></article>`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function render(target, items, type) {
  $(target).innerHTML = items.length ? items.map(item => card(item,type)).join("") : '<p class="empty">No results found.</p>';
}
async function loadHome() {
  if (!ready) {
    const msg = 'To load live movie data, open <b>app.js</b> and replace <code>PASTE_YOUR_NEW_TMDB_V3_API_KEY_HERE</code> with your NEW TMDB v3 API key. Then save and upload/commit the file to GitHub.';
    ["trendingGrid","moviesGrid","seriesGrid"].forEach(id => showNotice(id,msg));
    return;
  }
  try {
    const [trending,movies,series] = await Promise.all([
      request("/trending/all/week"), request("/movie/popular"), request("/tv/popular")
    ]);
    render("trendingGrid",trending.results.slice(0,12),"multi");
    render("moviesGrid",movies.results.slice(0,12),"movie");
    render("seriesGrid",series.results.slice(0,12),"tv");
  } catch (e) {
    ["trendingGrid","moviesGrid","seriesGrid"].forEach(id => showNotice(id,`Could not load data. Check that the API key is correct and saved. ${escapeHtml(e.message)}`));
  }
}
async function search(query) {
  $("results").classList.remove("hidden");
  $("resultsTitle").textContent = `Search: ${query}`;
  $("resultsGrid").innerHTML = '<p class="loading">Searching...</p>';
  $("results").scrollIntoView({behavior:"smooth"});
  try {
    const data = await request(`/search/multi?query=${encodeURIComponent(query)}`);
    render("resultsGrid",data.results.filter(x=>["movie","tv"].includes(x.media_type)).slice(0,20),"multi");
  } catch(e) { showNotice("resultsGrid",`Search failed. ${escapeHtml(e.message)}`); }
}
async function openDetails(id,type) {
  const actualType = type === "multi" ? "movie" : type;
  try {
    const item = await request(`/${actualType}/${id}`);
    const title = item.title || item.name || "Details";
    const poster = item.poster_path ? `${IMG}${item.poster_path}` : "https://placehold.co/500x750/171c29/ffffff?text=No+Poster";
    const date = item.release_date || item.first_air_date || "Date unavailable";
    $("modalContent").innerHTML = `<div class="detail"><img src="${poster}" alt="${escapeHtml(title)}"><div><p class="eyebrow">${actualType.toUpperCase()}</p><h2>${escapeHtml(title)}</h2><p class="facts">${escapeHtml(date)} · ★ ${Number(item.vote_average||0).toFixed(1)}/10</p><p>${escapeHtml(item.overview || "No overview available.")}</p><p class="meta">MOVENTRA MOVIES · Owner: Naseem Khan</p></div></div>`;
    $("modal").classList.remove("hidden");
  } catch(e) { alert("Could not load details. Please try again."); }
}
document.addEventListener("click", e => {
  const movie = e.target.closest(".movie");
  if (movie) openDetails(movie.dataset.id,movie.dataset.type);
});
$("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  const q = $("searchInput").value.trim();
  if (q && ready) search(q);
  else if (!ready) alert("First add your new TMDB API key in app.js and upload the file to GitHub.");
});
$("closeModal").addEventListener("click", () => $("modal").classList.add("hidden"));
$("modal").addEventListener("click", e => { if(e.target === $("modal")) $("modal").classList.add("hidden"); });
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("modal").classList.add("hidden");});
loadHome();
