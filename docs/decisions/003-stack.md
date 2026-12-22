# 003 · Use TanStack Start and targeted Effect checks

Accepted · 2026-12-22

## Context

The site needs shareable pages and an interactive scene. Agents contributing changes need fast feedback when content or code violates a project rule.

## Decision

Use TanStack Start for the application and Effect Schema for content contracts. Use pnpm, Vite+, GitHub Actions and Netlify as the primary host. Combine tests and blocking checks with short instructions and tracked exceptions.

## Consequences

The application can serve readable content even if the optional scene fails. Validation rules require fixtures and maintenance. Applying Effect to every animation would add complexity without addressing publication integrity. Keep the [checks](../architecture.md) focused on observable failures. Vercel remains an alternative if the Netlify trial exposes a blocker.
