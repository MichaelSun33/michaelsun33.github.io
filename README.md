# michaelsun33.github.io

Portfolio of Jiayong (Michael) Sun. Live at https://michaelsun33.github.io

This is a plain HTML and CSS site. There is nothing to install and nothing to build. Edit a file, push it to `main`, and the live site updates in a minute or two.

## Where things are

| File | What it is |
|---|---|
| `index.html` | Home page. A playable level, then one block for each project |
| `into-it.html` | Into It |
| `debug-diner.html` | Debug Diner |
| `combat-paper.html`, `sekiro-posture.html` | DiGRA paper and the Sekiro analysis |
| `post-apocalyptic.html` | Tabletop game |
| `about.html`, `resume.html` | About and resume |
| `assets/style.css` | All colors, fonts, and layout |
| `assets/site.js` | Menu button, looping clips, the scroll marker on the home page, the YouTube trailer, level lists, the spectrums, and the dice |
| `assets/js/into-it-levels.js`, `assets/js/into-it-play.js` | The three Into It levels that run in the browser, one on the home page and two on the project page. The first file holds the layouts and rules, the second draws them |
| `assets/js/debug-diner-play.js` | The two Debug Diner levels that run in the browser |
| `assets/img/`, `assets/video/`, `assets/fonts/` | Images, video, and fonts |
| `code/into-it/` | Unity scripts shown on the Into It page |
| `downloads/` | The Windows builds of Into It and Debug Diner |

## Common edits

- **Text.** Open the page and edit it directly.
- **Colors of one project page.** Change the variables in its theme in `style.css` (`.diner`, `.paper`, `.apoc`). Into It uses the colors in `:root`.
- **Styles and scripts.** Every page links to them with a number, such as `style.css?v=4`. After you change one, raise the number in all pages, and in the import line of `into-it-play.js`. Otherwise returning visitors can get the new page with the old styles.
- **Navigation.** The menu is repeated in every HTML file. If you add or rename a page, change it in all of them.
- **Short clips.** They are silent MP4 files in `assets/video/`, about 960 px wide. A `<video data-clip>` plays while it is on screen.
- **Images.** Use WebP, no wider than about 1700 px. Keep `width`, `height`, and `alt` on every image.

To preview before pushing, run `python -m http.server` in this folder and open http://localhost:8000.

## Working together

Please work on a branch and open a pull request, so changes can be read before they go live.

This repository is public, and deleted files stay in its history. Do not add transcripts, application essays, recommendation letters, phone numbers, or a resume with a phone number. Do not add images from the Tencent or Kuro Games internships.

## Credits

Into It uses the Low Poly Storage Pack by Broken Vector. Its music is by Osten Yu and Jiayong Sun. Debug Diner was made by a team of six.

The font is Archivo (SIL Open Font License).
