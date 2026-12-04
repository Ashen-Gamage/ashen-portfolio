# ashen-portfolio

Personal portfolio built with Next.js and exported as a static site.

## Run locally

```bash
pnpm install
pnpm dev
```

Create a production export with `pnpm build`.

## GitHub Pages

The `main` branch workflow builds the static export and deploys it to GitHub Pages. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The configured base path in `next.config.ts` matches this repository (`ashen-portfolio`). If deploying to a different repository, update `repoName` there to match; use an empty string for a `username.github.io` repository.

## Add a certification

Add certifications to the `Certifications` Google Sheet tab with a name, issuer and date. Add `credential_url` when the certificate has a public verification link. The existing values in `src/data/certifications.ts` are used if the sheet cannot be reached.

## Manage portfolio content with Google Sheets

The portfolio loads each content tab from the [Google Sheet](https://docs.google.com/spreadsheets/d/1HQGt79UxPAvzncueHiMniwE0byl-KfAznf_i3SDez2A/edit) in `src/data/sheets.ts` through OpenSheet whenever a visitor opens the site. Changes appear after the page is refreshed. Keep the tab names and column headers below (or update the matching tab names in `src/data/sheets.ts`). The spreadsheet must be shared with **Anyone with the link → Viewer** for OpenSheet to read it.

| Tab | Column headers |
| --- | --- |
| About | `key`, `value` |
| Projects | `title`, `summary`, `tech_stack`, `image_url`, `live_url`, `repo_url`, `featured` |
| Skills | `id`, `label`, `meta` |
| Certifications | `name`, `issuer`, `date`, `credential_url` |
| Experience | `category`, `period`, `title`, `organization`, `details`, `url` |
| Volunteering | `type`, `id`, `title`, `organization`, `period`, `status`, `summary`, `highlights`, `image_url`, `label`, `alt` |
| Sports | `category`, `title`, `summary` |
| Contact | `label`, `url` |

Use one row per item. In About, add one row per setting; supported keys include `displayName`, `summary`, `headline`, `heroTitle`, `heroAccent`, `location`, `githubHandle`, and `githubUrl`. In Projects, separate technology names with commas and set `featured` to `true` or `false`. In Volunteering, use `type=role` for leadership entries (separate `highlights` with semicolons) and `type=image` for gallery entries. URLs may be left blank when optional. If a tab cannot be loaded, the site shows its saved fallback content and a notice.
