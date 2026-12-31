// Everything that is likely to change lives here. Edit, then run `npm run build`.
export const site = {
  origin: 'https://www.omideveloper.com',
  name: 'Omi Developer',
  author: 'Ethan Kawough',
  description: 'Free prompt apps for the Omi wearable, plus plain-spoken guides and reviews from a developer who builds for it.',
  email: 'support@omideveloper.com',
  instagram: 'https://www.instagram.com/omi.developer',
  github: 'https://github.com/ekawough',
};

// While this is true, the build is one "coming soon" page plus the setup and privacy pages the apps need.
// Every other address sends people to that page. Set it to false to bring the whole site back.
export const comingSoon = !process.env.FULL_SITE;

// Paste the code from each tool's "HTML tag" option to prove the site is yours. Blank ones are left out.
export const verify = { google: '', bing: '' };

// The sign-up form saves through the Cloudflare Worker. Vercel has no Worker, so its build leaves the form out.
export const signups = !process.env.VERCEL;

// The one place the referral link is set. The coupon code is not a ref value, so it never goes here.
export const affiliate = {
  base: 'https://www.omi.me/pages/product', // Omi's $109 page. Its tracker picks up the ref here too.
  ref: 'ETHAN.OMI.DEVELOPER',
};
export const omiLink = (page, spot) =>
  `${affiliate.base}?${new URLSearchParams({ ref: affiliate.ref, utm_source: 'affiliate', utm_medium: page, utm_campaign: spot })}`;

// Prices read on omi.me on the date below. Update both together.
export const omi = {
  checked: '2026-12-29',
  checkedText: 'December 29, 2026',
  list: '$179',
  sale: '$129', // omi.me/products/omi
  low: '$109', // home page and the page our links open
  proMonth: '$29.99',
  proYear: '$269.91',
};
