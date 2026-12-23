# Collection

A French-language portfolio and journal built with Node 24, pnpm and Vite+.

- Run `vp install` and then `pnpm dev` to start the development server.
- Run `vp run ready` to check the code, run unit tests and build the static site in `dist`.
- Edit `src/albums.json` to change the album order and metadata. Cover images live in `public/covers` and French interface text lives in `src/locales/fr.json`.

## Parallel development

Run `pnpm dev` or `vp run dev` in each terminal. Vite listens on `127.0.0.1` and tries ports 5173, 5174, 5175 and so on until it finds a free port. Open the URL printed in each terminal.

The script runs `vp dev --bypass-lock`. Plain `vp dev` is a built-in command that skips the package script and checks for another server in the same project and mode. Servers started in the same folder share source files. Use separate Git worktrees for independent edits.

## Browsing the collection

Scroll down or use the discovery button to reveal the shelf. Keep scrolling or tap a cover to zoom in. Swipe horizontally or use the left and right arrows to switch albums. Tap the focused cover or the disc button to move the record from its sleeve to the turntable. The down arrow moves from the introduction to the shelf, then focuses the album and takes out the record on successive presses.

Drag the record, tap a section, scroll or use the left and right arrows to bring a section to the top. Tap the top section, use the read button or press the down arrow to zoom in. Turn pages with the chevrons, a horizontal swipe, the mouse wheel or Page Up and Page Down. The left and right arrows switch sections. Escape zooms out to the same section.

Tap the centre label or the flip button to turn the record over. Escape returns the record to its sleeve and a second press returns to the collection. Reduced motion skips the camera movement and transitions. Without WebGL, the same controls work on a flat record.

Each album references a demo by its `project` key in `src/albums.json`. Edit the matching entry under `projects` in `src/locales/fr.json` to change the print on the record.

- Side A has three sections for the project introduction, `details` and `journal`. Write a short first line for the overview. Add `\n` before each new paragraph in the same JSON string. The close-up shows the complete text and paginates it to fit the screen. The same format works for `stack` on side B.
- Side B shows the `stack`, two `links` and the album credits. Each link needs a short title and an HTTPS URL. Rotate the links to the top to open them by touch or keyboard. The demos link to technical resources.

## Netlify deployment

Import the repository in Netlify with the repository root as the base directory.
`netlify.toml` selects Node 24, runs `pnpm run build` and publishes `dist`.
Netlify uses the pnpm version pinned in `package.json`. Hash routes such as
`/#/index` work without server rewrites.

## Artwork sources

- [Travis Scott — UTOPIA](https://music.apple.com/us/album/utopia/1699712635)
- [nelick — Vanille Fraise](https://music.apple.com/us/album/vanille-fraise/1643154765)
- [Travis Scott — ASTROWORLD](https://music.apple.com/us/album/astroworld/1421241217)
- [Travis Scott — Birds In The Trap Sing McKnight](https://music.apple.com/us/album/birds-in-the-trap-sing-mcknight/1150135681)
- [Travis Scott — Rodeo](https://music.apple.com/us/album/rodeo/1456176981)
- [Playboi Carti — MUSIC](https://music.apple.com/us/album/music/1802175271)
- [Playboi Carti — Whole Lotta Red](https://music.apple.com/us/album/whole-lotta-red/1546163603)
- [Playboi Carti — Playboi Carti](https://music.apple.com/us/album/playboi-carti/1440887343)
- [Don Toliver — Love Sick (Deluxe)](https://music.apple.com/us/album/love-sick-deluxe/1674872963)
- Travis Scott — Days Before Rodeo, anniversary edition ([cover](https://www.grailed.com/listings/66296712-travis-scott-travis-scott-days-before-rodeo-deluxe-album-vinyl-record), [outer sleeve](https://www.grailed.com/listings/71938747-spider-worldwide-x-travis-scott-travis-scott-days-before-rodeo-vinyl-deluxe))
