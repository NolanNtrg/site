---
name: site-content
description: Prepare or troubleshoot paired English and French Markdown revisions, record associations, article series and catalog releases for Nolan's site.
---

# Prepare a revision

Read [editorial policy](../../../docs/content.md). Use the schemas in [catalog.ts](../../../tools/catalog.ts) for exact fields.

1. Locate the currently selected revision in `content/releases.json`. Copy the pair into a new revision folder. Keep the published files unchanged. An unpublished draft must stay outside the manifest.
2. Compare shared facts, record targets and article membership in both languages. Present a side-by-side summary to Nolan, including any text proposed for reuse unchanged.
3. For validation before approval, use a temporary catalog copy and the exported `loadCatalog` function. A successful build of the existing manifest says nothing about a new draft.
4. Only after explicit approval of the exact pair, update its release reference and both digests. Run `pnpm content` and `pnpm ready`. Check the generated entries in both locales. Never refresh hashes just to clear a failing gate.
