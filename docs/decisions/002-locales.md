# 002 · Publish English and French together

Accepted · 2026-12-22

## Context

Visitors should be able to switch languages without losing a project or encountering a half-translated article.

## Decision

Default to English on first entry. Offer explicit English and French routes. Author both versions manually in Markdown and publish each pair after human review. Keep the last reviewed pair available while edits are pending. French public content is the sole exception to English repository and GitHub communication.

## Consequences

Writing and review take time in both languages. An unchanged translation can be reaffirmed. Automatic translation and independent publication by locale are outside the current workflow. See the [editorial scenarios](../content.md).
