# Nolan Notargiacomo

A personal portfolio and blog in English and French. The home page starts with Nolan's work and studies, then opens onto his corner shelf of French and American rap records. Pull out a record to read a project on its two sides, or explore the story behind a particular pressing.

## Development

Use Node 24.24.0 and pnpm 12.30.1. Run `pnpm install --frozen-lockfile` and `pnpm dev`. The current shell serves /en and /fr. The concert hero and interactive shelf are upcoming milestones.

Run `pnpm ready` before pushing. The pre-push hook, GitHub Actions and Netlify use the same command. It audits suppressions, validates the selected Markdown pairs, builds the SSR app, checks formatting, types and Effect rules, runs unit tests and checks dead code, duplication and complexity.

The [release manifest](content/releases.json) starts empty. No public text has been approved through this workflow yet.

## Project guide

| To understand…                                                     | Start here                               |
| ------------------------------------------------------------------ | ---------------------------------------- |
| Who visits and what they should learn                              | [Vision](docs/vision.md)                 |
| What happens when someone opens a record or follows a link         | [Product](docs/product.md)               |
| How to compose the hero and handle motion, touch and small screens | [Design](docs/design.md)                 |
| What to write and how to release both languages together           | [Content](docs/content.md)               |
| Where TanStack Start, Effect and the automated checks fit          | [Architecture](docs/architecture.md)     |
| What to build first, what to test and what is undecided            | [Roadmap](docs/roadmap.md)               |
| Why these choices were made                                        | [Decision log](docs/decisions/README.md) |
| How agents should work in this repository                          | [Agent instructions](AGENTS.md)          |
