# Delivery plan

The first two milestones are ordered. Later milestones describe a proposed sequence. No implementation milestone has started.

## 1. Concert hero

Build the [mobile composition](design.md) in both languages with a static preview of the corner shelf. Include the minimum TanStack Start setup, content validation and checks needed for this screen. Keep the hero independent of the 3D renderer.

**Review before moving on**

- At 360 × 800, verify that the full name, Schneider Electric, profile and actions are legible and the shelf edge is visible. Check French wrapping and a desktop layout.
- Verify that the text appears before the lighting effect, the sweep stops and reduced motion starts in the final state.
- Test keyboard focus, language switching, long text and browser zoom. Check the localized CV and contact destinations once supplied. Mark missing assets explicitly during review.
- Ask a first-time viewer where Nolan works and how to contact him. Adjust the hierarchy if either answer is unclear.

## 2. Functional corner shelf

Use three original test sleeves covering Music Partner, the AI series and a collection-only record. Start with the full selection. Implement the [interaction table](product.md), both faces, inspection, the filter, direct project links and simple reading.

**Review before expanding the collection**

- On a phone, scroll past the shelf without triggering a swipe. Browse horizontally, open a disc, flip it, inspect it and return to the same side.
- Compare a lightweight 3D scene and still fallback on a lower-powered phone. Record loading time, responsiveness and texture cost before choosing the renderer and asset budget.
- Test a direct project URL in a fresh session, with keyboard only and with graphics unavailable. Check that long labels and both languages fit.

## 3. Editorial release

Exercise every [publication scenario](content.md) across two successive builds. Complete the network and home lab studies, AI series, recent articles, background and contact. Replace fictional covers when photographs and associations are confirmed. Confirm that reading routes and project navigation work independently of the shelf.

## 4. Public release

Verify GitHub Actions and a Netlify preview against the same revision. Test deep links, locale changes, both PDFs, external links, metadata and recovery to a previous approved release. Confirm that draft content cannot be downloaded from the deployment.

## Open decisions and inputs

| Topic                                                    | What will resolve it                                                                                                              |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Hero typography and placement of the apprenticeship      | Compare both language versions on actual screens during milestone 1                                                               |
| Real shelf geometry, signed sleeves and project pairings | Review reference photographs and Nolan's chosen associations after testing fictional covers                                       |
| Runtime and lighting detail                              | Measure the shelf prototype on mobile before committing to a 3D library                                                           |
| Editorial approval mechanism                             | Trial the proposed Git revision and manifest workflow, including a stale approval and rollback                                    |
| Public profile assets                                    | Confirm both CV PDFs, contact address, social URLs and any employer details Nolan wishes to disclose                              |
| Player and turntable                                     | Decide the audio source, playback constraints, how to place a record and how to interact with the tonearm in a later design round |

The player and turntable can be explored separately from the first two milestones. Their release timing is open.
