# Personal website

Jackson Mercuri's personal site. Plain HTML, CSS and a few lines of JavaScript —
no framework and no build step. Nothing is loaded from other servers; the Lato
font files live in `public/fonts/`.

## Layout

```
public/                  everything that goes on the server
  index.html             home: intro, experience cards, links
  projects/index.html    project list
  projects/example.html  one project page — copy it for each project
  writing/index.html     post list
  writing/example.html   one post — copy it for each post
  interests/index.html   interests list
  interests/example.html one interest — copy it for each interest
  css/style.css          all styles; colors are the variables at the top
  js/site.js             the light that follows the cursor
  fonts/                 Lato (SIL Open Font License, see OFL.txt)
  contact/               contact form, plus the sent / not-sent pages
contact/                 the program behind the form (Go); not uploaded with the site
brand/                   JM monogram files
```

The header and footer are repeated in every page, so a change to the nav has to
be made in each HTML file. Pages inside `projects/`, `writing/` and `interests/` reach shared
files with `../` (for example `../css/style.css`).

## Preview locally

```bash
python -m http.server 4173 --directory public
```

Then open http://localhost:4173.

## Upload to the server

The site is static, so publishing is copying `public/` into the web server's
folder (`/var/www/htdocs` on OpenBSD `httpd`, as in https://sive.rs/ti):

```bash
rsync -avz --delete --exclude=/pub/ --exclude=example.html --chmod=D755,F644 public/ jackson@jacksonmercuri.com:/var/www/htdocs/
```

Run it from WSL (Windows has no `rsync`). `--delete` removes files on the server
that are no longer in `public/`; `--exclude=/pub/` protects the shared-files
folder on the server from that. `--exclude=example.html` keeps the page
templates off the live site (they stay in git).

Only `public/` is ever uploaded. `pre-build-files/` (resume) is ignored by git
and must stay off the server.

### Server note: font file type

`httpd` should label `.woff2` files as fonts. If `httpd.conf` does not already
load the system list of file types, add this inside it:

```
types { include "/usr/share/misc/mime.types" }
```

Then check the result with `curl -I https://YOUR-DOMAIN/fonts/lato-400-normal.woff2`
and look for `Content-Type: font/woff2`.

## Not done yet

- All text is Lorem Ipsum placeholder.
- The contact form is installed on the server in test mode, waiting for SMTP2GO to approve the domain (see `contact/README.md`).

## Monogram

`brand/monogram.svg` is the square JM mark (scales to any size) and
`brand/monogram-512.png` is the same mark as a picture for profile photos.
The site's own icon files are `public/favicon.svg`, `public/favicon.ico` and
`public/apple-touch-icon.png`.
