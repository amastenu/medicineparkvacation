# Brief for Claude Code

Say to Claude Code: "Read CLAUDE-CODE-BRIEF.md and start on the photo task."
Everything it needs is here.

## What this repo is

A Next.js rebuild of medicineparkvacation.com, which is still live on WordPress
at GoDaddy. The rebuild is content-complete and verified: every URL on the old
site returns 200 with an identical title tag, or a permanent redirect. It has
not been deployed yet.

The point of the rebuild is SEO continuity. Do not change URLs, title tags, or
meta descriptions.

## Where the photos are

The high-resolution originals are already sorted by cabin, in the repo:

    photos-source/alys-oasis/
    photos-source/tosans-cottage/
    photos-source/mountainview-lake-inn/

They are 2-6 MB each straight off a camera. `photos-source/` is gitignored —
leave it that way. Read from there, write converted images into
`public/images/<cabin-slug>/`.

Note that some filenames carry the street address rather than the cabin name
(for example `407 east lake drive`). That is fine; the folder a file sits in
is what identifies the cabin.

There is a fourth cabin, Red Cabin, which is not operational — see below. No
photo work for it.

## The photo job

For each of the three cabins:

1. Look at every image. Discard duplicates, blurry frames, and anything that
   does not show the property well.
2. Pick a hero (the best exterior or main living space) and 8-12 gallery
   images. Order them the way someone would walk through the place: exterior,
   living space, kitchen, bedrooms, bathroom, outdoor space, view.
3. Convert to WebP, max 2000px on the long edge, quality ~82, into
   `public/images/<cabin-slug>/`. Use `next/image` and let it generate the
   responsive sizes.
4. Rename descriptively: `alys-oasis-living-room.webp`, not `IMG_4521.webp`.
   Filenames are read by Google Images.
5. Write alt text for each. Describe what is actually in the frame. Reuse
   wording from `image-manifest.csv` where an old photo of the same room
   exists — that alt text was hand-written and is worth keeping.
6. Add the gallery to each cabin page, and replace the `/photos/` placeholder
   page with a combined gallery.
7. Set `public/og-image.jpg` to the best single image across all three cabins.
   The old site had no og:image, so shared links showed no photo.

Lazy-load everything below the fold, but let each page's hero load eagerly —
it is the Largest Contentful Paint element and Google measures it.

## Red Cabin

Red Cabin is not operational. Do NOT delete `content/red-cabin.md` and do not
delete the route. `/red-cabin/` is indexed by Google; deleting it creates a
404 and throws away whatever ranking it has.

Instead:

- Remove the `red-cabin` entry from the `cabins` array in `lib/site.js` so it
  stops appearing in the home page grid and the booking links.
- Leave the page live, and add a short line near the top saying the cabin is
  not currently taking bookings, with a link to the other three.
- Leave its title and description untouched.

If it is ever permanently retired, the right move then is a 301 to
`/medicine-park/` in `next.config.mjs` — not a deletion.

## Rules that must not break

- `trailingSlash: true` in `next.config.mjs`. WordPress URLs ended in a slash
  and that is how Google has them indexed.
- The seven redirects in `next.config.mjs`.
- The Google Search Console verification code in `app/layout.js`.
- The `title` and `description` in each markdown file's front matter. They
  were copied character-for-character off the live site. Leave them alone
  until the migration is verified.
- Do not rewrite body copy yet. See REWRITE-QUEUE.md for why, and the order to
  do it in afterwards.

## Verifying before launch

After the photos are in:

    npm install
    npm run build
    npm start

Then confirm every old URL still resolves correctly. `medicineparkvacation-seo-inventory.csv`
in the repo root has all 34 original URLs with their live titles. Write a short
script that fetches each path against localhost and compares the `<title>` to
the CSV. It should report zero mismatches, with only the known redirects listed.

Also check image weight: no page should ship more than about 1.5 MB of images
on first load.

## Deploying

Vercel, imported from this repo. The preview URL Vercel generates is
automatically noindex, so the whole site can be reviewed safely before DNS is
touched. Only after review: add the domain in Vercel, update nameservers at
GoDaddy, and keep the GoDaddy hosting running for 30 days as a rollback.

After DNS propagates, resubmit the sitemap in Search Console and watch the
coverage report daily for two weeks.
