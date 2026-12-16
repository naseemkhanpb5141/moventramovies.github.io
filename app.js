// MOVENTRA MOVIES — TMDB API setup
// 74f80eca8dfb6d5339b02218d3aa701e  between the quotes below.
// Never paste your TMDB account password or Read Access Token here.
const TMDB_API_KEY = "74f80eca8dfb6d5339b02218d3aa701e";
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";
const $ = id => document.getElementById(id);
const ready = TMDB_API_KEY && !TMDB_API_KEY.startsWith("PASTE_");

const samples = [
 {id:1,title:"The Shawshank Redemption",release_date:"1994-09-23",vote_average:9.3,overview:"Two imprisoned men bond over a number of years, finding solace and eventual redemption.",media_type:"movie"},
 {id:2,title:"Inception",release_date:"2010-07-16",vote_average:8.4,overview:"A skilled thief is given a chance at redemption if he can perform an impossible task.",media_type:"movie"},
 {id:3,title:"Interstellar",release_date:"2014-11-05",vote_average:8.7,overview:"A team of explorers travels beyond this galaxy to discover whether mankind has a future among the stars.",media_type:"movie"},
 {id:4,title:"The Dark Knight",release_date:"2008-07-16",vote_average:9.0,overview:"Batman faces a criminal mastermind who seeks to undermine Gotham's order.",media_type:"movie"},
 {id:5,title:"Parasite",release_date:"2019-05-30",vote_average:8.5,overview:"Greed and class discrimination threaten a newly formed relationship between two families.",media_type:"movie"},
 {id:6,title:"Dune: Part Two",release_date:"2024-02-27",vote_average:8.5,overview:"Paul Atreides unites with Chani and the Fremen while seeking revenge.",media_type:"movie"}
];
const titleOf=x=>x.title||x.name||"Untitled";
const yearOf=x=>(x.release_date||x.first_air_date||"").slice(0,4)||"Year unknown";
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function get(path){
 if(!ready)throw Error("Add your TMDB API key in app.js.");
 const r=await fetch(API+path+(path.includes("?")?"&":"?")+"api_key="+encodeURIComponent(TMDB_API_KEY)+"&language=en-US");
 if(!r.ok)throw Error("TMDB API error "+r.status);return r.json();
}
function card(x,type="movie"){
 const name=titleOf(x),poster=x.poster_path?IMG+x.poster_path:"";
 return `<article class="movie-card" tabindex="0" role="button" data-item="${encodeURIComponent(JSON.stringify({...x,media_type:x.media_type||type}))}">
 <div class="poster">${poster?`<img loading="lazy" src="${poster}" alt="${esc(name)} poster">`:`<div class="poster-fallback">${esc(name.charAt(0))}</div>`}<span class="rating">★ ${Number(x.vote_average||0).toFixed(1)}</span><span class="kind">${type==="tv"?"SERIES":"MOVIE"}</span></div>
 <h3>${esc(name)}</h3><span class="year">${yearOf(x)}</span></article>`;
}
function render(id,items,type){const el=$(id);el.innerHTML=items.map(x=>card(x,x.media_type||type)).join("");el.querySelectorAll(".movie-card").forEach(c=>{const open=()=>show(JSON.parse(decodeURIComponent(c.dataset.item)));c.addEventListener("click",open);c.addEventListener("keydown",e=>{if(e.key==="Enter")open()})})}
async function load(){
 if(!ready){render("trendingGrid",samples);render("popularGrid",[...samples].reverse());render("seriesGrid",samples.slice(0,3).map(x=>({...x,name:x.title,title:undefined,media_type:"tv"})),"tv");return}
 $("apiNotice").hidden=true;
 try{const [t,p,s]=await Promise.all([get("/trending/movie/week"),get("/movie/popular"),get("/tv/popular")]);render("trendingGrid",t.results.slice(0,12));render("popularGrid",p.results.slice(0,12));render("seriesGrid",s.results.slice(0,12),"tv")}
 catch(e){console.error(e);$("trendingGrid").innerHTML='<p class="loading">Unable to load live data. Please check your API key.</p>'}
}
async function search(q){
 $("searchResults").hidden=false;$("resultsGrid").innerHTML='<p class="loading">Searching…</p>';$("resultsEmpty").hidden=true;$("searchResults").scrollIntoView({behavior:"smooth"});
 if(!ready){$("resultsGrid").innerHTML="";$("resultsEmpty").hidden=false;return}
 try{const d=await get("/search/multi?query="+encodeURIComponent(q)+"&include_adult=false&page=1");const a=d.results.filter(x=>["movie","tv"].includes(x.media_type)).slice(0,24);render("resultsGrid",a);$("resultsEmpty").hidden=a.length>0}
 catch(e){$("resultsGrid").innerHTML='<p class="loading">Search failed. Check your API key.</p>'}
}
async function show(x){
 $("movieModal").classList.add("open");$("movieModal").setAttribute("aria-hidden","false");$("modalTitle").textContent=titleOf(x);$("modalOverview").textContent=x.overview||"No description available.";
 $("modalType").textContent=x.media_type==="tv"?"TV SERIES":"MOVIE";$("modalMeta").textContent="★ "+Number(x.vote_average||0).toFixed(1)+" • "+yearOf(x);
 $("modalBackdrop").style.backgroundImage=x.backdrop_path?`url("${BACKDROP+x.backdrop_path}")":"linear-gradient(120deg,#27354c,#121827)";$("trailerLink").hidden=true;
 if(ready&&x.id){try{const d=await get("/"+(x.media_type==="tv"?"tv":"movie")+"/"+x.id+"?append_to_response=videos");$("modalOverview").textContent=d.overview||x.overview||"No description available.";const v=(d.videos?.results||[]).find(v=>v.site==="YouTube"&&v.type==="Trailer");if(v){$("trailerLink").href="https://www.youtube.com/watch?v="+v.key;$("trailerLink").hidden=false}}catch(e){}}
}
function close(){ $("movieModal").classList.remove("open");$("movieModal").setAttribute("aria-hidden","true")}
$("searchForm").addEventListener("submit",e=>{e.preventDefault();const q=$("searchInput").value.trim();if(q)search(q)});
$("clearSearch").addEventListener("click",()=>{$("searchResults").hidden=true;$("searchInput").value=""});
$("modalClose").addEventListener("click",close);$("movieModal").addEventListener("click",e=>{if(e.target.dataset.close)close()});document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
load();
