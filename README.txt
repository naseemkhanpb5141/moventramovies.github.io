MOVENTRA MOVIES — UPDATED WEBSITE

FILES
- index.html
- style.css
- app.js

SETUP
1. Upload all three files to the root of your GitHub Pages repository.
2. Open app.js.
3. Replace PASTE_YOUR_NEW_TMDB_V3_API_KEY_HERE with your NEW TMDB v3 API key.
4. Commit changes and refresh the website.

AUTHORIZED DOWNLOAD LINKS
The website includes 480p, 720p and 1080p slots on each movie/series detail page.
They show "Not Available" until you add a link that you are authorized to distribute.

To add authorized links:
1. Open app.js.
2. Find: const AUTHORIZED_DOWNLOADS = {};
3. Replace it with an object using the TMDB numeric movie/TV ID as the key.

Example format (illustration only; use links to files you have rights to distribute):
const AUTHORIZED_DOWNLOADS = {
  "12345": {
    "480p": "https://your-authorized-host.example/file-480",
    "720p": "https://your-authorized-host.example/file-720",
    "1080p": "https://your-authorized-host.example/file-1080"
  }
};

Do not add unauthorized copies of copyrighted movies.
TMDB API keys in browser JavaScript are visible to site visitors. Do not use this setup for sensitive credentials.
TMDB attribution: This product uses the TMDB API but is not endorsed or certified by TMDB.
TMDB personal-use access does not automatically grant commercial/advertising rights. Check TMDB licensing terms before monetizing.

DESIGN UPDATE
Owner: Naseem Khan is displayed directly beneath MOVENTRA MOVIES on the homepage header.
Visual design uses a custom dark cinema look with red/cyan accents and graphic-style hero artwork.


CHANNEL LINKS & PROMOTION
- Header/footer include "Join Our Telegram".
- After every third click on an authorized download link, a clearly labelled MOVENTRA channel-promotion panel appears.
- Visitors can choose YouTube, Telegram, close the panel, or continue to their chosen download.
- It does not force an automatic redirect or disguise self-promotion as a third-party ad.
YouTube: https://youtube.com/@torinfiles
Telegram: https://t.me/+vnUR_hi7Hb45MzNl
