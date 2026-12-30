# Devan Goyal, portfolio

An illustrated night sky, drawn live in the browser. No 3D library; the only image is a small paper texture made for this site.

    npm install
    npm run dev      # work on it
    npm run build    # makes dist/, ready for any static host

## Change the content

All the text is in `src/content.js`. Save it and the page updates.

- **Projects**: copy one block in `projects` and fill in `kind`, `name`, `what`, `result`, `tools`, `live` and `code`. Order in the file is order on the page. Leave out `live` or `code` and that button disappears. The building on each poster is generated from the project's name, so new projects need no artwork.
- **Experience** and **skills** work the same way. The skill web links each skill to the places that list it in `tools` or `also`; `also` holds tools that count for the web but aren't printed on the poster. Icons are found by name.
- **Résumé**: replace `public/Devan_Goyal_Resume.pdf`. The copy there leaves out the phone number because the site is public.

## Where things are drawn

`sky.js` comet, stars and clouds. `hill.js` mountains, lake, town, grass, the tree and the mailbox. `iso.js` the geometric buildings. `bridge.js` the turning bridge. `web.js` the skill web. `main.js` scrolling and small interactions.

## Loading

A night-colored cover (`#veil`, styled inside `index.html`) hides the page until the sky, layout and main fonts are ready. It lifts after 2.5 seconds if only the fonts are late, and after 8 seconds whatever happens. Styles are linked from the page head; keep them out of `main.js`, or the bare page will flash while developing.
