MOVENTRA MOVIES — SETUP GUIDE

FILES
- index.html: website structure
- style.css: dark red/black responsive design
- app.js: movie data, search and details
- favicon.svg: browser tab icon

STEP 1 — TMDB API KEY
1. Create an account at https://www.themoviedb.org/signup
2. Open Account Settings > API and request an API key.
3. Copy the API Key (v3 auth).
4. Open app.js and replace PASTE_YOUR_TMDB_API_KEY_HERE with your key, keeping the quotation marks.
5. Save app.js.

STEP 2 — UPLOAD TO GITHUB
1. Open your GitHub repository.
2. Choose Add file > Upload files.
3. Upload index.html, style.css, app.js and favicon.svg (README is optional).
4. Commit changes.

STEP 3 — PUBLISH
1. In your repository open Settings > Pages.
2. Under Build and deployment choose Deploy from a branch.
3. Select branch main and folder /(root), then Save.
4. Wait for deployment. Your site address will look like:
   https://YOUR-USERNAME.github.io/REPOSITORY-NAME/

IMPORTANT
- This is a movie discovery website, not a movie download/streaming host.
- TMDB data and images require internet access and must follow TMDB terms and attribution requirements.
- TMDB's free API is generally for non-commercial use. Get permission/licensing before monetizing or using it commercially.
- The API key in browser JavaScript is visible to visitors. Never put your account password or TMDB Read Access Token here.
- GitHub Pages is static hosting and cannot keep private server secrets.
