# omideveloper.com

Free prompt apps for the Omi wearable, plus reviews, comparisons and tutorials. Plain static pages with one small Cloudflare Worker for email sign-ups and buy link counts.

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

Vercel publishes `main`. It has no Worker, so its build leaves out the email form and buy link taps aren't counted. To see that version locally, run `VERCEL=1 npm run check`. A Cloudflare build has the form.

## First deploy to Cloudflare

Nothing here touches the live domain until step 5.

1. `npx wrangler login`
2. `npx wrangler d1 create omideveloper`, then add the id it prints to `wrangler.jsonc` as `database_id`.
3. `npx wrangler d1 migrations apply omideveloper --remote`
4. `npm run deploy`. The site is now on a `workers.dev` address that search engines are told to skip. Check it there.
5. Move the domain:
   1. In Cloudflare, add `omideveloper.com` as a site. Compare the records it imports with the ones at Hostinger.
   2. Keep `connect` as an A record, copied from Hostinger, with the proxy **off**.
   3. Delete the imported `www` CNAME. A custom domain can't be added over an existing one.
   4. At Hostinger, change the nameservers to the two Cloudflare gives you, and wait for the zone to show Active.
   5. Uncomment `routes` in `wrangler.jsonc` and run `npm run deploy`.
   6. Set the root record `@` to proxied, and add a Redirect Rule from the root domain to `https://www.omideveloper.com`, keeping the path, with a 301.
6. Check the live site, then delete `vercel.json` and the Vercel project.
7. Submit `https://www.omideveloper.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

To publish on every push to `main`, connect this repository under Workers & Pages. The Worker's name has to match `name` in `wrangler.jsonc`. Build command: `npm run check`. Deploy command: `npx wrangler deploy`.

**To go back:** point the nameservers at Hostinger again. Keep the Vercel project until you're happy.

## See the numbers

```bash
npx wrangler d1 execute omideveloper --remote --command "SELECT page, spot, SUM(count) AS taps FROM clicks GROUP BY page, spot ORDER BY taps DESC"
npx wrangler d1 execute omideveloper --remote --command "SELECT COUNT(*) FROM subscribers"
```

Counts are taps on a buy link. They hold nothing about who tapped.

## Things that depend on other places

- `/showing-notes/*` is passed through to the old server at `connect.omideveloper.com`, which was down when last checked in December 2026.
- Tesla Connect runs on its own server, from the `omi-connect-tesla` repository. Tesla's sign-in returns there, not here, so `/tesla-connect` just redirects to the app's page.
- Tesla Connect's privacy policy is in `content/tesla-privacy.html`. It must match the one in the `omi-connect-tesla` repository, so change both together.
- When Tesla Connect is public in the Omi app store, paste its link into `store` in `content/apps.mjs`. The pages then show an install button.
- `/connect/<app>` pages (`public/connect`) and the policies in `content/app-privacy` are built in the `omi-app-factory` repository, `apps/notes-server`. Change them there and copy them over together.
- When a work app is public in the Omi app store, paste its link into `store` in `content/apps.mjs`.
- `/sales-signal` is an unlisted page with its own code in `public/sales-signal`.
- Share images and icons in `public/` are generated and committed. The font is Instrument Sans (SIL Open Font License). Pendant and box images are by Based Hardware (MIT License).
