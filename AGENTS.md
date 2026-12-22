# Working on Nolan's site

Use English for code, filenames, documentation, commits, issues and pull requests. The only exception is French public copy, including the French CV.

- For scope or sequencing, read the [roadmap](docs/roadmap.md). Keep open decisions and prototype ideas distinct from approved requirements.
- For routes, gestures or navigation, read [product](docs/product.md). For layout, motion or rendering, also read [design](docs/design.md). Check touch, keyboard, reduced motion and a direct page load without 3D.
- For copy, translations or publication, read [content](docs/content.md). Never mark a pair as human-reviewed on Nolan's behalf. Keep private infrastructure and employer details out of examples.
- For dependencies, validation or CI, read [architecture](docs/architecture.md). Record any new suppression with its scope, reason and removal condition. Never loosen a check to make a change pass silently.
- For a lasting design or engineering decision, update the [decision log](docs/decisions/README.md). Keep implementation details in the relevant topic guide.

Check every changed local Markdown link and inspect the diff. For application changes, run the available checks covering the affected paths and both locales. Report what passed, what failed and what remains unverified.

## Commits and pull requests

- Use Conventional Commits for every commit subject and PR title. Write a short imperative summary in English with an optional scope, such as `feat(collection): filter records by project` or `fix(i18n): preserve the selected language`.
- Use the [pull request template](.github/pull_request_template.md) for every PR, including those created through tools. Explain the change and its motivation under **What and why**, provide observed results under **Proof**, and list untested cases under **Not verified**. Replace the comments and keep all three headings.
- Before opening or updating a PR, check the commit subjects against the base branch and refresh the description to match the current diff and verification results.
