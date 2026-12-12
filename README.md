# bai.studio

Corporate website for BAI Studio, built with [Astro](https://astro.build) as a static site (no server or database needed).

## Commands

| Command           | Action                                   |
| ----------------- | ---------------------------------------- |
| `npm install`     | Install dependencies                     |
| `npm run dev`     | Start the dev server at `localhost:4321` |
| `npm run build`   | Build the static site to `./dist/`       |
| `npm run preview` | Preview the production build             |
| `npm run check`   | Type-check all `.astro` and `.ts` files  |

## Structure

```
src/
  data/            Company facts and content — edit these first
    site.ts        Company details, contact emails, navigation, values
    products.ts    Product portfolio, themes, external links
    people.ts      Leadership, board and team definitions
    careers.ts     Vacancies (empty list → "no current vacancies" state)
    glowroot.ts    Glowroot Hollow patch notes & dev announcements
  content/news/    News posts (Markdown, validated by src/content.config.ts)
  components/      Reusable UI (Header, Footer, cards, Icon, EmptyState…)
  layouts/         BaseLayout, ProductLayout, LegalLayout
  pages/           One file per route
  styles/global.css  Design system: tokens, base, layout, components
```

## Unconfirmed details

Facts that have not been confirmed are deliberately set to `null` and render as
"To be published" / "coming soon". Fill them in before launch:

- `src/data/site.ts` — legal company name, company number, registered office, VAT, ICO registration.
- `src/data/site.ts` — **contact email addresses must be confirmed as live mailboxes.**
- `src/data/products.ts` — `glowrootRobloxUrl`, `magicInteractiveUrl`.
- `src/data/people.ts` — CEO and board director profiles (placeholders until announced).

Legal pages (`src/pages/legal/`) are a starting point written for a UK company and
UK GDPR, and should be reviewed by a qualified adviser before publication.

## Adding content

- **News:** add a Markdown file to `src/content/news/` with `title`, `summary`, `date`, `category`.
- **Vacancy:** add an object to `vacancies` in `src/data/careers.ts`; filters update automatically.
- **Patch notes:** add to `patchNotes` in `src/data/glowroot.ts` (newest first).
