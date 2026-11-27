# Vera Black · Tattoo Studio

A dark, editorial booking site for an independent tattoo artist.

## Features

- **Flash Drops:** filterable gallery of one-off designs with live Available / Claimed status.
- **Claim drawer:** body placement, date and time slot picker, contact details with 18+ check, and a simulated non-refundable deposit checkout ending in a receipt. The card flips to Claimed straight away.
- **Custom request wizard:** concept and style, an interactive body map with size in inches or cm, drag-and-drop reference images, then budget, preferred days and contact.
- **Healed Work:** fresh vs healed toggle per piece or for the whole gallery.
- **Aftercare & FAQ:** accordion with deposit, rescheduling, pain and aftercare guidance.
- **Artist View (Demo):** switch in the footer. Publish new flash, toggle availability, and manage reservations and custom requests by status.

## Run it

```bash
npm install
npm run dev
```

Demo card number: `4242 4242 4242 4242`, any future expiry, any CVC.

## Note

There is no server. Everything is saved in this browser's localStorage. Use **Reset demo data** in the Artist View to restore the samples. Some artwork uses external photos and falls back to built-in line art when offline.

## Adding detailed tattoo art

1. Put a PNG or JPG in `art-src/`, ideally black ink on white or transparent, at least 900px tall. The file name becomes its id, for example `koi-sleeve.png`.
2. Optionally give it a title in `art-src/meta.json`: `{ "koi-sleeve": { "title": "Koi Sleeve", "note": "Black & grey · forearm" } }`.
3. Run `npm run trace`. Each image becomes a layered SVG in `public/art/` that draws itself on the site, and it appears in the "Sleeves & statement pieces" gallery.
