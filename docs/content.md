# Content and editorial workflow

## Profile

Approved French public copy

> Je développe et j’administre des systèmes, avec un intérêt particulier pour la cybersécurité et l’IA.

The [hero study](design.md) includes the proposed English translation. Nolan is in the third year of a Computer Science BUT at IUT2 Grenoble and is an apprentice at Schneider Electric. Confirm the role, public responsibilities and any future availability with Nolan before adding them. Review time-sensitive profile copy when the academic year changes.

## Initial editorial plan

| Entry                                    | Side A                                                                                                   | Side B or longer piece                                                                                             |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Music Partner · featured, in development | Explain the challenge of practising guitar at one's own pace and what the current prototype demonstrates | Trace one example from microphone input to note feedback. Verify the demo before making accuracy or latency claims |
| Network infrastructure                   | Describe the traffic regulation scenario, constraints and Nolan's part in the team                       | Explain one network isolation choice and how the team checked it. Confirm the roles of Proxmox, Bash and nftables  |
| Personal Proxmox lab                     | State what Nolan wanted to run at home and why                                                           | Document one operational decision with a sanitized diagram and observed outcome                                    |
| AI experiments                           | Introduce the questions behind the series                                                                | Link to individual experiments with inputs, observations, limits and follow-up questions                           |

Keep school infrastructure and the home lab separate. Remove credentials, private addresses and identifying operational details from screenshots and diagrams. Keep unfinished work clearly labeled. For each study, distinguish Nolan's contribution from the team's work.

The collection can include signed Nelick records, the tenth-anniversary deluxe edition of Travis Scott's _Days Before Rodeo_, and records by Don Toliver and Playboi Carti. Confirm exact editions, stories and project associations before publishing. Use fictional prototype assets until the real material is ready.

## Proposed Markdown contract

Use one stable English identifier per item, independent of title or locale. Pair files such as `content/music-partner/v1/en.md` and `content/music-partner/v1/fr.md`. Keep metadata keys, identifiers and filenames in English. Write both languages manually, including interface labels, descriptions, alternative text and contact actions.

| Type        | Information to validate                                                                        |
| ----------- | ---------------------------------------------------------------------------------------------- |
| All entries | ID, kind, locale, title, summary and references to existing assets with localized descriptions |
| Record      | Artist, album, edition, anecdote, artwork and optional project or series ID                    |
| Project     | Status, contribution, side A, side B and full Markdown study                                   |
| Series      | Introduction, two short sides and ordered article references                                   |
| Article     | Publication date, body and optional series ID                                                  |

Validate unique identities, locale agreement, matching shared facts and valid references. Derive project badges from links. Give each named project one unambiguous entry record. Keep the two localized CV files distinct.

## Publishing a pair

**Required outcome** · Nolan approves both languages together. An edit to either language requires a new review. Nolan can explicitly confirm that the unchanged translation still applies.

**Proposed implementation** · Keep immutable revision directories in Git and a release manifest mapping each item to one approved revision. Each revision holds both Markdown files and pins any assets that affect the published result. Build the public catalog from that manifest alone.

1. Copy the current pair to a new draft revision. For new work, start with an unpublished pair.
2. Edit and preview both languages side by side. Show which text or assets changed. Keep drafts out of production routes, search, feeds and public bundles.
3. Validate the candidate with Effect Schema. Ask Nolan to review the exact pair, including unchanged text. Record approval against both file digests and referenced assets. Any later edit invalidates that approval.
4. Promote the reviewed pair in one change. Check the resulting catalog for broken links in both languages. Require human review of promotion changes and dismiss stale approvals after edits.
5. On a failed promotion, keep serving the previous successful release. To roll back, restore the previous approved reference and rebuild.

| Situation                                    | Expected public result                                              |
| -------------------------------------------- | ------------------------------------------------------------------- |
| A new article has only English copy          | Neither locale lists it                                             |
| A published project gets a French draft      | Both previous versions remain live, even during an unrelated deploy |
| English still applies and Nolan confirms it  | Release the updated French and unchanged English together           |
| A promoted file changes after review         | Reject the release until the pair has been reviewed again           |
| An approved record points to a draft project | Reject promotion and identify the broken reference                  |

## Current implementation

Each entry in [releases.json](../content/releases.json) selects an English slug in `id`, a revision such as `v1` and two lowercase SHA-256 digests in `en` and `fr`. Hash the exact Markdown files, including YAML front matter. The [schemas](../tools/catalog.ts) define accepted fields. The generator checks file integrity and references. It cannot certify human review. Asset pinning and editorial preview remain open.
