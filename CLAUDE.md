# Critique: project context

Living context for Claude. **Read this at the start of every session and update it whenever the app changes**
(new pages, routes, tables, decisions, or finished/added TODOs). Keep it short and current; history lives in git.

## What it is
IMDb-style site for rating, reviewing and getting recommendations for movies, books and music. Brand: **Critique.**
(logo `Critique<span>.</span>`), tagline "Your world of stories, sounds and cinema."

## Stack (decided by the user)
Python **Flask** · HTML5 / CSS / JS · **PostgreSQL**.
For now the user wants **basic functionality with placeholders ready for DB integration**, not a live database.
Don't wire in Postgres until asked.

## How it's built
- `app.py`: routes `/`, `/signup`, `/login`, `POST /logout`; `/movies` `/books` `/music` (browse, `?sort=rating|year|title`) and `/<section>/<id>` (item page with reviews at the bottom); `POST /items/<id>/bookmark`, `/bookmarks`; `POST /items/<id>/review`, `/reviews/<id>/delete`, `/reviews/<id>/react` (value like|dislike, repeat toggles off). Write routes use `@login_required` (redirects to login) and forms redirect via `safe_next`. Jinja filters `compact`, `stars`, `date`; global `item_url()`. Session cookie is SameSite=Lax (no CSRF tokens yet).
- `db.py`: the **only** place data comes from. Functions return dicts shaped like the PostgreSQL rows
  (column names from `schema.sql`); each has a `TODO(db)` comment with its query. DB integration = rewrite these bodies.
  Users are stored in an in-memory list for now.
- `schema.sql`: full PostgreSQL schema + demo seed (re-runnable). Core tables db.py uses: `users` (email unique case-insensitive, `role`),
  `items` (`type` movie/book/music, creator, year, description, color1/color2 poster gradient, `cover_url`, one `featured`),
  `reviews` (1–5 rating + optional body, one per user per item), `bookmarks`, `review_reactions` (1/-1).
  Ratings/averages are computed from `reviews`, never stored. In memory, item ratings = seed baseline blended with user reviews.
  Items no longer have a `genre` column; it comes from the `item_cards` view. Also adds genres (`item_genres`, position 1 = card genre), `movie/book/album_details` (type-locked via FK on `items(id, type)`), `tracks`, `people`/`credits`, review `contains_spoilers`/comments/reports, bookmark `status`, `lists`, `follows`, `recommendation_dismissals`, `items.search` tsvector. Views `item_cards` (the "<item select>": rating, counts, Bayesian `score`, NULL until rated), `item_stats`, `review_details`. Functions `recommend_items(user, limit, type)` and `similar_items(item, limit)`. Same item ids as db.py. Re-runnable; checked on PostgreSQL 16 (PGlite).
- `static/site.js` (loaded on every page): mobile **Menu** button. Below 900px `.nav-menu` (links + search) is hidden and the Menu button opens it as a full-width panel; account buttons stay visible in the header.
- `templates/`: `base.html`, `_nav.html` (shared header), `_macros.html` (`poster`, `card`), `index.html`, `browse.html`, `item.html`, `bookmarks.html`, `signup.html`, `login.html`. Jinja autoescapes all data.
- Passwords: Werkzeug `generate_password_hash` / `check_password_hash` in `app.py`; `db.py` only stores the hash.
- Auth: Flask signed-cookie session, `session["user"] = {id, name}` set by `log_in()` (clears session first).
  Signup logs you in. `POST /logout`. Header shows name + Log out when logged in.
  Session also holds `role`. Built-in demo admin in `db._users`: `admin@example.com` / `critique-admin` (public repo, so public password).
  Admin can delete any review ("Delete review (admin)" link on item pages). New signups get role `user`.
  `SECRET_KEY` env var; without it a random key is used (everyone logged out on restart).
- Rating scale is 1–5 everywhere.

## Style (keep new pages consistent)
Plain editorial / print look. The user explicitly wants it to **not look AI-generated**: no gradients on backgrounds
or buttons, no glassmorphism/blur, no pill badges, no glowing shadows, no stat-number tiles, no gradient CTA banners,
no avatar circles, no coloured dot after the logo, no em-dash marketing copy.
- Colours are CSS variables in `:root`: paper `#f5f2eb`, ink `#1c1b19`, muted `#6b665c`, rule `#d8d2c4`, one accent purple `#5b3fa6` (dark: `#b39cf0`). Errors stay red.
- Dark mode follows the OS setting (`prefers-color-scheme`) by redefining the same variables. Never hard-code a colour:
  add a variable to both `:root` blocks. (Only exception: white poster titles.)
- Fonts: Source Serif 4 (`--serif`) for logo, headings, descriptions, review quotes; IBM Plex Sans for UI text.
- Structure via thin rules (1px `--rule`, 2px ink above section headings), square-ish corners (3–4px), no shadows.
- Buttons: solid ink, hover turns accent; `.ghost` = outline; `.small`, `.full` modifiers.
- Reusable classes: `.navbar`, `.logo`, `.button`, `.kicker` (small uppercase accent label), `.poster` (`--c1`/`--c2`,
  `.square` for albums), `.card` (auto-numbered via CSS counter), `.row` / `.row-head`, `.stars`, `.meta`, `.subtitle`,
  `.form-error`, `.sr-only`.
- Breakpoints: 900px (hide nav links + search, stack hero) and 480px (phones).

## Workflow (user's standing instruction)
After every change: run `python test_app.py`, commit, push the working branch, open a PR to `master` and merge it
without asking. The merge deploys GitHub Pages automatically.

## Running and checking
- `python app.py` → http://localhost:5500 (preview config `critique` in `.claude/launch.json`).
- `python test_app.py` → prints `ok` (also builds the static site into a temp dir).
- GitHub Pages: `freeze.py [out] [base_path]` renders a static copy (env `STATIC_SITE=1` hides review/bookmark/reaction forms; sign up / log in / log out run in the browser via `static/demo-auth.js` with localStorage accounts, same rules and same admin login as the Flask app, toggling `[data-auth="in|out"]` elements; sort links become `/movies/year/` via the `sort_url()` global, so use it, not `?sort=`). `.github/workflows/pages.yml` runs tests + freeze and deploys on push to `master`. Pages source must be set to "GitHub Actions" in repo settings. New GET pages must be added to `freeze.py`.
- PostgreSQL 18 is installed on the user's machine (`C:\Program Files\PostgreSQL\18`, localhost:5432, password auth) but not used yet.

## Status / TODO
- [x] Item pages, review form + delete, bookmarks, like/dislike on reviews, browse pages. 
- [ ] Search, "See all" for latest reviews, recommendations of any kind.
- [ ] Recommendations: nothing implemented yet.
- [ ] Connect PostgreSQL: `psycopg`, run `schema.sql`, implement the `TODO(db)`s in `db.py`.
- [x] GitHub Pages static preview (browser-only demo login; reviews read-only).
- [x] Mobile menu button.
- [ ] Real cover images (posters are gradient + title for now).
