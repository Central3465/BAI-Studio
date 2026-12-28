# bai.studio

Corporate website for BAI Studio, built with [Astro](https://astro.build). Public pages are prerendered; an optional
Node server with a SQLite database adds user accounts, a request inbox and admin tools.

## Commands

| Command           | Action                                   |
| ----------------- | ---------------------------------------- |
| `npm install`     | Install dependencies                     |
| `npm run dev`     | Start the dev server at `localhost:4321` |
| `npm run build`   | Build to `./dist/client` (static) and `./dist/server` |
| `npm start`       | Run the built server (accounts enabled if `DATABASE_URL` is set) |
| `npm run preview` | Preview the production build             |
| `npm run check`   | Type-check all `.astro` and `.ts` files  |

## Accounts and server

Requires Node 22.13+ (uses the built-in `node:sqlite`, still marked experimental in Node 22).

```bash
cp .env.example .env   # or set the variables in your host
npm run build
DATABASE_URL=file:./data/bai.db ADMIN_EMAILS=you@example.com npm start
```

- `DATABASE_URL` — `file:path`, `sqlite:path` or a plain path. The file and tables are
  created on first use. **If unset, the site still works:** account pages show
  "Accounts are not available" and account links stay hidden. Hosting only
  `dist/client` as static files gives the same result.
- `ADMIN_EMAILS` — comma-separated; these accounts become admins when they register or sign in.
  Admins can then change anyone's role under **Users & roles**.

- `SMTP_URL`, `MAIL_FROM` — optional. When both are set, people can reset a forgotten
  password by email, and are told when a team replies to or updates their request (they can
  opt out in account settings; the message itself is never emailed). If unset, no email is
  sent and the "forgotten password" link is hidden.
- `SITE_URL` — base address for links in emails; defaults to `https://bai.studio`.

Two-factor authentication is optional for each account, under **Security**: an authenticator app
(TOTP), codes by email, or both. Email codes need `SMTP_URL` and `MAIL_FROM`; if you later unset
them, accounts that use only email codes can't sign in until email is back or their 2FA is turned
off. There are no recovery codes: an admin can turn off someone's 2FA under **Users & roles**
(check who is asking first). If the only admin is locked out, run this on the server:

```bash
node -e 'new (require("node:sqlite").DatabaseSync)(process.argv[1]).prepare("UPDATE users SET totp_secret = NULL, totp_last_step = 0, email_2fa = 0 WHERE email = ?").run(process.argv[2])' ./data/bai.db you@example.com
```

Authenticator secrets are stored unencrypted in the database (the server needs them to check
codes), so protect the database file and its backups.

Roles: `user`, `admin`, `legal`, `privacy`, `careers`, and one team per product
(`travelut`, `headway`, `jamtime`, `glow`, `wanted`,
`escape-baron-von-toast`). Requests are routed by category:
general/business → admin, support → the chosen product's team, privacy → privacy,
legal → legal, careers (applications) → careers. Staff see and reply to their team's
inbox at `/staff`; admins see everything and can manage news posts, game patch notes and
career postings under `/admin`. The site's contact routes all point to the online request form.

Applications (and speculative careers requests) require a CV upload: PDF, DOC or DOCX up to
5 MB, checked by file signature and stored in the database. Admins can ban accounts from
**Users & roles**; banned accounts can still sign in and read their requests but can't submit
requests, applications or replies. Administrators can't be banned.

## Structure

```
src/
  data/            Company facts and content — edit these first
    site.ts        Company details, contact emails, navigation, values
    products.ts    Product portfolio, themes, external links
    people.ts      Leadership, board and team definitions
    careers.ts     Vacancies (empty list → "no current vacancies" state)
    glow.ts        Glow dev announcements
    patchNotes.ts  Patch notes for each game
  content/news/    News posts (Markdown, validated by src/content.config.ts)
  components/      Reusable UI (Header, Footer, cards, Icon, EmptyState…)
  layouts/         BaseLayout, ProductLayout, LegalLayout
  pages/           One file per route (account/, staff/, admin/, api/ are server-rendered)
  server/          Database, auth, requests and content logic (server only)
  middleware.ts    Loads the signed-in user for server-rendered routes
  styles/global.css  Design system: tokens, base, layout, components
```

## Optional links

`magicInteractiveUrl` in `src/data/products.ts` is `null` until a real URL exists; the
related button is hidden while it is unset.
Confirm the contact addresses in `src/data/site.ts` are live mailboxes.

## Adding content

- **News:** add a Markdown file to `src/content/news/` with `title`, `summary`, `date`, `category`.
- **News / vacancies (with accounts):** admins can publish from `/admin/news` and `/admin/careers`.
- **Vacancy:** add an object to `vacancies` in `src/data/careers.ts`; filters update automatically.
- **Patch notes:** admins can publish from `/admin/patch-notes`; without accounts, add to `src/data/patchNotes.ts`.
- **Game:** give a product a `playUrl` in `src/data/products.ts`, and artwork in `src/pages/games.astro`, to list it on `/games`.
- **Link previews:** `public/og/` holds the social images; `ogImage` in `src/data/products.ts` sets one per product.
