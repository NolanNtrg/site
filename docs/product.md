# Product and navigation

## Home

1. Show the profile, apprenticeship, CV, Contact and visible FR/EN switch. The top of the illuminated corner shelf is already in view.
2. Let the shelf move up with the page. A close-up of the first sleeve follows directly below it. Vertical scrolling always continues through the site. It never advances the record selection or drives a camera.
3. Display the full collection with Music Partner first. Identify linked records with a text badge and the project name. Offer a **Projects only** filter that includes the AI series. Make the collection directly reachable from navigation.
4. Continue with latest articles, background and contact. Provide a menu listing projects by name and a direct Blog link.

The CV opens a PDF in the active language. Contact leads to a section with a visible, copyable email address, an email link, GitHub and LinkedIn. Give feedback after copying and leave the address selectable if copying fails.

## Record interactions

| Starting point           | Action                                  | Result                                                                            |
| ------------------------ | --------------------------------------- | --------------------------------------------------------------------------------- |
| Closed sleeve            | Swipe horizontally or use previous/next | Select the adjacent sleeve without moving down the page                           |
| Project sleeve           | Tap, click or activate with keyboard    | The disc slides out and shows side A with context, Nolan's role and result so far |
| Open project             | Activate Flip                           | Side B explains technical choices and trade-offs. Flip again to return            |
| Either side              | Open simple reading                     | Read the entire case study in a normal document with a stable link                |
| AI experiments sleeve    | Open the disc                           | Introduce the series and link to its articles, also available from Blog           |
| Record without a project | Open the disc                           | Show album, artist, edition and a personal story                                  |
| Any open disc            | Choose Inspect                          | Rotate the sleeve and disc freely and zoom into details such as signatures        |
| Inspection               | Exit or press Escape                    | Restore the previous side, selection and focus                                    |
| Open record              | Close                                   | Return to the same sleeve and filter                                              |

**Proposed interaction details to test.** Selecting a sleeve on the overview brings its close-up into view. Swiping an open record outside inspection closes it and selects the next sleeve. Changing the filter keeps the current record if eligible, otherwise it selects the first match. Announce the change and provide a clear filter reset for empty results.

## Links and language

The following URL shapes are proposals. The navigation outcomes are required.

| Example                         | Direct load                                                             |
| ------------------------------- | ----------------------------------------------------------------------- |
| /                               | English home on first visit                                             |
| /en/collection                  | Full collection at the shelf                                            |
| /en/projects/music-partner      | Selected disc already out, side A visible                               |
| /en/projects/music-partner/read | Full case study in simple reading mode                                  |
| /en/blog                        | Article index, including the AI series                                  |
| /fr/blog/example                | French article with the same stable identity as its English counterpart |

A named project in the menu opens the same view as its shared URL. Reloading must work without prior navigation. Back from reading restores the record. Changing language keeps the current item and reading mode. Explicit locale links take precedence over preferences. Keep FR/EN visible.

## Audio

The future player starts only on an explicit play action and persists across internal navigation. Browsing, flipping and inspecting are silent. Keep playback independent of the selected project. The provider and turntable controls remain open.
