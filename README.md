# michaelsun33.github.io

Portfolio of Jiayong (Michael) Sun. Live at https://michaelsun33.github.io

This is a plain HTML and CSS site. There is nothing to install and nothing to build. Edit a file, push it to `main`, and the live site updates in a minute or two.

## Where things are

| File | What it is |
|---|---|
| `index.html` | Home page and introduction |
| `into-it.html` | Into It |
| `debug-diner.html` | Debug Diner |
| `combat-paper.html`, `sekiro-posture.html` | DiGRA paper and the Sekiro analysis |
| `post-apocalyptic.html` | Tabletop game |
| `about.html`, `resume.html` | About and resume |
| `assets/style.css` | All colors, fonts, and layout |
| `assets/site.js` | Menu button, the switch demo on Into It, and the reading position |
| `assets/img/`, `assets/video/`, `assets/fonts/` | Images, video, and fonts |
| `code/into-it/` | Unity scripts shown on the Into It page |
| `downloads/` | The Windows build of Into It |

## Common edits

- **Text.** Open the page and edit it directly.
- **Colors of one project page.** Change the variables in its theme in `style.css` (`.diner`, `.paper`, `.apoc`). Into It uses the colors in `:root`.
- **Navigation.** The menu is repeated in every HTML file. If you add or rename a page, change it in all of them.
- **Main button and notes on a project page.** They appear twice in the file, in `.actions` for phones and in `.side` for wide screens. Change both.
- **Images.** Use WebP, no wider than about 1700 px. Keep `width`, `height`, and `alt` on every image.

To preview before pushing, run `python -m http.server` in this folder and open http://localhost:8000.

## Working together

Please work on a branch and open a pull request, so changes can be read before they go live.

This repository is public, and deleted files stay in its history. Do not add transcripts, application essays, recommendation letters, phone numbers, or a resume with a phone number. Do not add images from the Tencent or Kuro Games internships.

## Credits

Into It uses the Low Poly Storage Pack by Broken Vector. Its music is by Osten Yu and Jiayong Sun. The 2022 jam prototype was made with Nofer Xue. Debug Diner was made by a team of six.

Fonts are Archivo, Pixelify Sans, and Michroma (SIL Open Font License), and Special Elite (Apache License 2.0).
