# omideveloper.com

Free prompt apps for the Omi wearable, plus reviews, comparisons and tutorials. Plain static pages with one small Cloudflare Worker for email sign-ups and buy link counts.

## The site is closed for now

`comingSoon` in `site.config.mjs` is `true`. The build is one "coming soon" page, plus `/connect/*`, `/privacy/*` and `/sales-signal`, which the apps need. Every other address sends people to the front page. Set it to `false` to bring the whole site back, or run `FULL_SITE=1 npm run build` to look at the whole site without changing it.

## Change something

| To change | Edit |
|---|---|
| Prices, referral link, social links | `site.config.mjs` |
| An app or its prompt | `content/apps.mjs` |
| A blog post | `content/posts/*.md` |
| Page layout, look | `src/templates.mjs`, `src/site.css` |

When a price changes, search `content/posts` for the old one too, and update each post's `updated` date.

```bash
npm install
npm run dev      # build and open a local copy
npm run check    # build, then test links, SEO tags, buy links and wording
npm run images   # redraw share images after adding a page (needs Playwright)
```

A new post is one Markdown file. Copy an existing one and keep all the fields at the top. The build adds it to the blog, sitemap, RSS feed, `llms.txt` and structured data.

## On Vercel for now

Vercel still builds `main` as a backup, but it isn't the live site. It has no Worker, so its build leaves out the email form and buy link taps aren't counted. To see that version locally, run `VERCEL=1 npm run check`. A Cloudflare build has the form.

## Hosting

The site has run on Cloudflare since December 29, 2026: a Worker named `omideveloper` with a D1 database of the same name, in the Kawough Marketing account. DNS is on Cloudflare too, with nameservers `darwin` and `gina.ns.cloudflare.com`. Hostinger is still the registrar.

**Merging to `main` does not update the live site yet.** To publish, run `npx wrangler login` once, then `npm run check` and `npx wrangler deploy` from an up-to-date `main`.

To publish on every push instead, connect this repository in the Worker's Build settings. Build command: `npm run check`. Deploy command: `npx wrangler deploy`.

- `www` is a custom domain on the Worker. The root domain redirects to it with a Redirect Rule (301).
- Keep `app`, `connect`, `audio`, `tesla` and all Proton mail records on **DNS only**.
- Keep Cloudflare Web Analytics off. The privacy page says what the site collects.

**To go back to Vercel:** remove the custom domain from the Worker, then put `www` and `@` back to their Vercel values, both DNS only. Once the site has run a week without problems, delete `vercel.json` and the Vercel project.

## See the numbers

```bash
npx wrangler d1 execute omideveloper --remote --command "SELECT page, spot, SUM(count) AS taps FROM clicks GROUP BY page, spot ORDER BY taps DESC"
npx wrangler d1 execute omideveloper --remote --command "SELECT COUNT(*) FROM subscribers"
```

Counts are taps on a buy link. They hold nothing about who tapped.

## Getting found

- `public/*.txt` holds the IndexNow key. Bing and other search engines read it to accept new page addresses.
- To prove the site is yours in Google Search Console or Bing Webmaster Tools, paste the HTML tag's code into `verify` in `site.config.mjs`.

## Things that depend on other places

- `/showing-notes/*` is passed through to the old server at `connect.omideveloper.com`, which was down when last checked in December 2026.
- Tesla Connect runs on its own server, from the `omi-connect-tesla` repository. Tesla's sign-in returns there, not here, so `/tesla-connect` just redirects to the app's page.
- Tesla Connect's privacy policy is in `content/tesla-privacy.html`. It must match the one in the `omi-connect-tesla` repository, so change both together.
- When Tesla Connect is public in the Omi app store, paste its link into `store` in `content/apps.mjs`. The pages then show an install button.
- `/connect/<app>` pages (`public/connect`) and the policies in `content/app-privacy` are built in the `omi-app-factory` repository, `apps/notes-server`. Change them there and copy them over together.
- When a work app is public in the Omi app store, paste its link into `store` in `content/apps.mjs`.
- `/sales-signal` is an unlisted page with its own code in `public/sales-signal`.
- Share images and icons in `public/` are generated and committed. The fonts are Funnel Display and Funnel Sans (SIL Open Font License). The five clips in `public/clips` are free Pexels videos (Pexels License): 15887298, 41269610, 6339930, 8135728 and 34194673. Pendant and box images are by Based Hardware (MIT License).
