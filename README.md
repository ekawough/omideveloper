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

## Move to Cloudflare

A test copy went up on Cloudflare on December 29, 2026, with its database. The live domain was not changed. To update the copy, run `npx wrangler login` once, then `npm run deploy`.

To move the domain without downtime, change the nameservers first and the website second:

1. In Cloudflare, add `omideveloper.com` as a site on the Free plan.
2. Compare the records it imports with the full list at Hostinger, one by one. Cloudflare's scan can miss some. Email needs all of these: both `MX` records, both root `TXT` records, `_dmarc`, and the three `protonmail` `_domainkey` CNAMEs. Copy `connect` and `app` as they are.
3. Set every record to **DNS only**, including `@` and `www`, which still point to Vercel. The switch then changes nothing for visitors.
4. Check that DNSSEC is off at Hostinger. Change the nameservers there to the two Cloudflare gives you, and wait for the site to show Active and its certificate to be ready.
5. Check that email and the website still work.
6. Delete the `www` CNAME, uncomment `routes` in `wrangler.jsonc`, and run `npm run deploy`. A custom domain can't be added over an existing CNAME.
7. Set `@` to proxied, and add a Redirect Rule from the root domain to `https://www.omideveloper.com`, keeping the path, with a 301.
8. Check the live site. After a week without problems, delete `vercel.json` and the Vercel project.
9. Submit `https://www.omideveloper.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

To publish on every push to `main`, connect this repository under Workers & Pages. The Worker's name has to match `name` in `wrangler.jsonc`. Build command: `npm run check`. Deploy command: `npx wrangler deploy`.

**To go back:** in Cloudflare, remove the custom domain and put the `www` CNAME and `@` record back to their Vercel values, both DNS only. This is quicker than changing the nameservers again.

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
- `/sales-signal` is an unlisted page with its own code in `public/sales-signal`.
- Share images and icons in `public/` are generated and committed. The font is Instrument Sans (SIL Open Font License). Pendant and box images are by Based Hardware (MIT License).
