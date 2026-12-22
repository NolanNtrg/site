# Architecture and checks

The initial application includes locale routing, catalog generation, unit tests, static checks and a Netlify SSR build. The scene and player are planned.

## Boundaries

| Area                     | Responsibility                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| TanStack Start and React | Locale-aware routes, initial HTML, shared navigation and a future persistent player                                |
| Content build            | Read approved Markdown pairs, validate them with Effect Schema and produce a localized catalog for the application |
| Interaction state        | Track selected record, filter, open side and inspection mode independently of rendering                            |
| Visual layer             | Render the shelf, sleeve and disc from interaction state. Load optional 3D only where needed                       |
| Netlify                  | Primary deployment target. Verify direct URLs, assets and fallback behavior on a preview before production         |

Use pnpm for dependencies, Vite+ for local tooling and GitHub Actions for required checks. Keep the first implementation in a single application. This is a working assumption to revisit if an independent service becomes necessary.

## Data flow

1. At build time, resolve the [approved content](content.md) and validate its cross-references. Return errors with item ID, locale, file and field. Distinguish invalid metadata, missing translations, stale approvals and unresolved links.
2. Generate pages from the validated catalog. Deliver the profile, menu, record text and simple reading routes as usable HTML. Keep draft access and file reads out of browser code.
3. Initialize the selected item from the URL on direct load. Use the same state transitions for touch, buttons and keyboard. A renderer failure must leave the document usable.
4. Attach the 3D renderer progressively. Load the selected item before neighboring detail assets. Release resources when leaving the scene. The player belongs above individual route views when introduced.

Use Effect for external data, expected errors and composition of validation steps. Keep visual state transitions in ordinary TypeScript. The renderer and exact deployment integration remain prototype decisions.

## Agent guardrails

Adapt the [Courriel conventions](https://github.com/ntatoud/courriel/blob/main/AGENTS.md) to this site's risks. Short instructions tell contributors where to look. Automated checks catch repeatable mistakes. Human review decides whether claims, translations and exceptions are acceptable.

| Required check once the affected feature exists               | Example failure that must be visible                                 |
| ------------------------------------------------------------- | -------------------------------------------------------------------- |
| Format, lint, type checking and applicable Effect diagnostics | A content error is silently discarded                                |
| Import boundaries                                             | A client component imports the draft reader                          |
| Content validation and release integrity                      | A public entry loses its translated counterpart or bypasses approval |
| Unit tests for catalog and interaction state                  | Closing Inspect resets the selected side                             |
| Production build                                              | The server bundle fails to compile                                   |
| Suppression audit                                             | An unregistered lint or type suppression appears                     |

Keep a reviewed exception register keyed by file and rule, with reason, owner and removal condition. Start with zero exceptions. Compare actual suppressions to the register in CI. Fail on unlisted additions or obsolete entries. Require explicit human review for increased allowances, release approvals and changes to their enforcement.

Run the same checks locally and in GitHub Actions. Make successful checks a merge requirement and deploy production only from the reviewed revision. Test the gate with a deliberately invalid fixture. A passing schema check alone cannot certify a translation or authorize publication.

## Local tools

- `pnpm content` runs [generate.ts](../tools/generate.ts) before development and production builds. [catalog.ts](../tools/catalog.ts) reads the selected Markdown pairs and checks metadata, digests and references. Restart development after changing the manifest.
- `pnpm auditSite` runs [audit.ts](../tools/audit.ts). [guardrails.ts](../tools/guardrails.ts) compares source comments with the [exception register](../tools/exceptions.json).
- `pnpm check` runs the Effect-enabled Vite+ checker after the first build generates routes and the catalog. `pnpm test` runs unit tests. Verify touch, keyboard and reduced motion manually when UI changes.

GitHub branch rules and Netlify site linking are external configuration. CODEOWNERS requests review. Enforcing human approval and the Ready check requires repository settings.
