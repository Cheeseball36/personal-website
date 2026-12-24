# Personal website

Jackson Mercuri's personal site: static HTML, CSS and a little JavaScript. See
`README.md` for the file layout, local preview and server upload steps.

## How to work here

- **Build in small previews.** Make one small stage, show it in the preview, and
  wait for Jackson's reaction before the next. Do not build large pieces in one pass.
- **Jackson writes all site text.** Use Lorem Ipsum for anything new. The only real
  content so far is the companies, titles and years on the experience cards.
  Claude may write factual details: titles, dates, alt text, meta and page
  descriptions, file names.
- **Commit and push only when asked.** Work goes straight to `main`.

## Hard rules

- No framework, no build step, no package manager. Pages are plain files that can
  be edited by hand.
- Nothing loads from another server: no CDN fonts, scripts, images or analytics.
  Lato is self-hosted in `public/fonts/`.
- Only `public/` is the site. `pre-build-files/` holds the resume (phone number,
  email) and is gitignored — never copy contact details from it into `public/`,
  and check for them before committing.
- Use document-relative links (`../css/style.css` from `projects/`, `writing/` and `interests/`),
  so pages work both on the server and when opened directly.
- The site will be served by OpenBSD `httpd` from `/var/www/htdocs`
  (https://sive.rs/ti), so everything must work as static files.

## Structure conventions

- The header, nav and footer are repeated in every HTML file. A nav change must be
  made in all pages. Nav order: Projects, Writing, Interests.
- The current page's nav link gets `aria-current="page"`. On the home page the
  site name carries it instead; elsewhere the name is muted grey.
- New projects, posts and interests are copies of `projects/example.html`,
  `writing/example.html` and `interests/example.html`, added to the matching
  `index.html` list.
- Every public page is also listed in `public/sitemap.xml` (for Google); add a
  line there for each new page.
- Every public page has a `<link rel="canonical">` with its full address, matching
  its sitemap line (section pages end in `/`, not `index.html`). Change it when
  copying an `example.html`. The contact pages are `noindex` on purpose: no
  canonical, not in the sitemap.
- External links open in a new tab with `rel="noopener noreferrer"` and a
  visually hidden "(opens in new tab)"; internal links do not.

## Design conventions

- One centered 640px column, text left-aligned.
- Headings are the same size as body text and stand out by weight and color only.
- Colors are CSS variables at the top of `public/css/style.css`: a warm off-white
  light theme and a warm off-black dark theme, following `prefers-color-scheme`.
  No theme toggle. Avoid pure black, pure white and brown.
- `--muted` text must keep at least 4.5:1 contrast against the page in both themes.
- Icons and arrows are inline SVG, not text characters or icon fonts.
- Motion: `.page` fades in over 0.9s; `.glow` is the cursor light (375px radius,
  deliberately faint). Keep the fade-in off `<body>` and off any ancestor of
  `.glow`, or the light drifts when scrolling. Both are off under
  `prefers-reduced-motion`, and the light ignores touch input.
- Hover effects go inside `@media (hover: hover)` so they don't stick on phones.

## Contact form program

- `contact/` (repo root, not `public/`) is a Go CGI program for the contact form;
  see `contact/README.md`. It runs under OpenBSD `httpd` + `slowcgi` and hands
  email to the server's own `smtpd` (127.0.0.1:25), which relays via SMTP2GO;
  no email password lives in the web chroot. The form posts to
  `/cgi-bin/contact` (root-relative on purpose). Update it on the server with
  `contact/install.sh`.
- Jackson's email address must never appear in `public/`.
- Windows Smart App Control blocks Go on this PC. Do not change or work around
  that setting; run Go inside WSL Ubuntu at `~/.local/go/bin/go`. From Git Bash:
  `MSYS_NO_PATHCONV=1 wsl.exe -d Ubuntu -- bash -c 'cd "/mnt/c/Users/Jackson Mercuri/projects/personal-website/contact" && GOFLAGS=-buildvcs=false ~/.local/go/bin/go test ./...'`
- Real settings live only on the server (`/var/www/contact/contact.conf`); never
  put them in the repo.

## Server

- `jacksonmercuri.com`, OpenBSD, set up per https://sive.rs/ti. SSH from WSL as
  `jackson` (key-based); `doas` works without a password, so ask before any
  admin change.
- Upload the site from WSL:
  `rsync -avz --delete --exclude=/pub/ --exclude=example.html --chmod=D755,F644 public/ jackson@jacksonmercuri.com:/var/www/htdocs/`
  (`/pub/` is Jackson's shared-files folder: never delete it; the `example.html`
  templates stay in git but off the live site). Uploading
  publishes; confirm with Jackson first.
- `relayd` terminates TLS and forwards to `httpd` on 127.0.0.1:8080.
- DNS for the domain is managed at Vultr (ns1/ns2.vultr.com).
- Mail: `smtpd` delivers incoming mail to `~/Maildir` (so the `mail` command
  shows nothing; list `~/Maildir/new`). Outgoing mail relays through SMTP2GO
  (port 465) with the login in `/etc/mail/secrets`: one line,
  `smtp2go USERNAME:PASSWORD`; the SMTP2GO SMTP user is `jacksonmercuri.com`.
  Jackson enters the password himself; never read or print that file.
  After changing it, `doas smtpctl update table secrets` is not enough for a
  connection already retrying: restart smtpd (`doas rcctl restart smtpd`,
  with Jackson's OK). A failing relay retries every few seconds, so pause it
  (`doas smtpctl pause mta`) rather than let it hammer SMTP2GO.
- SMTP2GO only sends from a verified sender: the domain must be verified on
  its Sending → Verified Senders page (DNS records at Vultr).

## Preview

`.claude/launch.json` defines a `site` server (Python `http.server` on port 4173
serving `public/`) and `contact-dev` (port 4174: the site plus a working form,
emails printed to the server log instead of sent). The browser pane caches the stylesheet; hard refresh after
CSS changes. Check changes in dark, light and at phone width.
