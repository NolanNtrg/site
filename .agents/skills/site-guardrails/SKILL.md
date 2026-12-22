---
name: site-guardrails
description: Change or diagnose the site's Effect diagnostics, module boundaries, exception register, quality gates and CI parity.
---

# Verify a guardrail

Read [architecture](../../../docs/architecture.md). Reproduce the smallest rejected change in a disposable fixture. Check the diagnostic names the intended failure, then verify the corrected case.

- Use `pnpm check` for the Effect-enabled Vite+ launcher. When updating dependencies, compare the installed Vite+, Oxlint, tsrs and TypeScript versions with the supported versions in the installed @effect/tsgo README.
- For a suppression, inspect the actual parsed comment, count repeated occurrences and test deletion against the register. A changed register needs human review.
- For a content boundary, try an import from application code and a stale digest separately. Ensure neither test changes the live manifest.
- For CI, compare the workflow against a frozen install followed by `pnpm ready`. Report remote checks separately from local results.

Remove temporary probes and keep regression tests. Fix the source of a finding before considering any exception.
