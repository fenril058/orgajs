# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

Orgajs is a flexible org-mode syntax parser for JavaScript/TypeScript. It parses Emacs org-mode content into an AST (OAST) and integrates with unified.js, React, Webpack, Rollup/Vite, Astro, and Next.js. The project dogfoods itself — the documentation website is built with `orga-build`, one of its own packages.

## Commands

```bash
# Install dependencies
pnpm install

# Build all packages (TypeScript project references)
pnpm build

# Run all tests (biome check + package tests)
pnpm test

# Lint / format
pnpm lint
pnpm lint:fix
pnpm format

# Run a single package's tests
cd packages/<package-name> && node --test --no-warnings --import tsx "src/**/*.test.ts"
# or for JS packages:
cd packages/<package-name> && node --test tests/*.test.js
```

## Code Style

Enforced by **Biome 2.x** (no ESLint/Prettier):
- Tabs for indentation
- Single quotes, no semicolons, no trailing commas
- Run `pnpm format` before committing

Conventional commits are required (`feat:`, `fix:`, `BREAKING CHANGE:`). Releases are managed via Changesets.

## Architecture

### Monorepo Layout

```
packages/    # 24 packages (pnpm workspace)
examples/    # build, editor, getting-started, webpack
```

All packages are **ESM-only** (`"type": "module"`), output `.d.ts` declarations, and use TypeScript composite project references (`tsconfig.packages.json`).

### Package Layers

**Parser core**
- `orga` — the org-mode tokenizer/parser; produces OAST (org AST using unist)
- `text-kit` — low-level text utilities used by the parser

**AST transformations**
- `oast-to-hast` — OAST → HAST (HTML AST), used for HTML output
- `oast-to-prose` — OAST → ProseMirror document
- `@orgajs/orgx` — OAST → JSX/JavaScript (the compiler with JSX support)
- `@orgajs/metadata` — extracts document metadata from OAST

**Unified.js integration** (the main prose pipeline)
- `@orgajs/reorg` — unified processor for org content
- `@orgajs/reorg-parse` — unified-compatible parser (wraps `orga`)
- `@orgajs/reorg-rehype` — rehype integration (OAST → HAST via unified)
- `@orgajs/reorg-prose` — ProseMirror integration via unified

**Bundler plugins**
- `@orgajs/loader` — Webpack loader for `.org` imports
- `@orgajs/node-loader` — Node.js ESM loader for `.org` files
- `@orgajs/rollup` — Rollup/Vite plugin

**Framework integrations**
- `@orgajs/react` — React rendering components
- `packages/next` — Next.js setup
- `packages/astro` — Astro setup

**Editor (CodeMirror 6 based)**
- `@orgajs/lezer` — Lezer grammar for org-mode (incremental parsing)
- `@orgajs/cm-lang` — CodeMirror language package (uses lezer)
- `@orgajs/react-cm` — React wrapper around CodeMirror
- `@orgajs/editor` / `@orgajs/react-editor` — full editor components

**CLI**
- `orga-build` — CLI tool that builds org-mode files into a static website; requires Node ≥20.19.0

### Data Flow

```
.org file
  → orga (tokenize + parse → OAST)
  → [optional] reorg-parse (unified entry point)
  → oast-to-hast / orgx / oast-to-prose (transform)
  → rehype / React / ProseMirror (render)
```

### TypeScript Setup

- `tsconfig.json` — strict mode, `esnext`, `bundler` module resolution, JSX preserved
- `tsconfig.packages.json` — composite project references for incremental builds
- `pnpm build` runs `tsc --build tsconfig.packages.json` then type-coverage checks
