# 004 · Pin reviewed content revisions in Git

Proposed · 2026-12-22

## Context

A new draft can coexist with unrelated deployments. A clean build must be able to recover the last approved English and French text without relying on a previous deployment's filesystem.

## Proposal

Commit versioned content pairs and select the reviewed revision of each item through a release manifest. Validate the referenced files and assets and require human review of promotions. The [publication workflow](../content.md) defines the trial.

## Alternatives and costs

A single published flag on editable files loses the previous version when those files change. Separate draft branches simplify production builds but make long-running drafts harder to preview together. A manifest keeps releases reproducible at the cost of more files and an extra promotion step.

## Acceptance test

Publish one pair, edit only its French draft, then release another article from a clean checkout. The first pair must remain unchanged in both locales. Reaffirm the English version, release the pair, check that an unreviewed mutation fails and restore the old revision. Inspect the built output for draft leakage.
