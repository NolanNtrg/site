# Collection

A French-language portfolio and journal built with Node 24, pnpm and Vite+.

- Run `vp install` and then `vp dev` to start the development server.
- Run `vp run ready` to check the code, run unit tests and build the static site in `dist`.
- Edit `src/albums.json` to change the album order and metadata. Cover images live in `public/covers` and French interface text lives in `src/locales/fr.json`.

Scroll or tap a cover to zoom in. Swipe horizontally or use the arrow keys to switch records. Press Escape to return to the collection.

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
