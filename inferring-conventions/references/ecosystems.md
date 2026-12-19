# Ecosystem particulars

Read only the rows that match the stack found in Step 0. Each row tells you what not to record: the folders that are the framework's default skeleton, and the tool configuration that owns certain forms. Everything else follows the general rules in `SKILL.md`.

## Contents
- Stacks
- Tool-owned forms
- Rule stores
- Instruction files

## Stacks

"Skeleton" lists the folders a generator or the framework's docs create. They are defaults, not conventions. A folder beyond them is a candidate for Step 2.

| Stack | Manifest | Skeleton (defaults, do not record) | Common real forks |
| --- | --- | --- | --- |
| Laravel (PHP) | `composer.json` | `app/Http`, `app/Models`, `app/Providers`, `app/Console`, `app/Exceptions`, `routes/`, `database/`, `resources/`, `tests/Feature`, `tests/Unit` | Form Requests vs inline `validate()`; Actions (`handle`/`execute`/`__invoke`); Pest vs PHPUnit; Livewire vs Inertia; spatie/laravel-data vs readonly classes |
| Laravel Go (Go) | `go.mod` requiring `go.laravel.com` | Official skeleton `laravel/go`: `bootstrap/app.go`, `routes/{web,api,channels}.go`, `handlers/<resource>/` packages, `models/`, `services/services.go`, `commands/`, `jobs/`, `events/`, `listeners/`, `database/{migrations,seeders,factories,schema}`, `resources/js/pages`, `tests/feature` with `tests.go`. Resource handlers use the CRUD functions `Index`, `Show`, `Create`, `Store`, `Edit`, `Update`, `Destroy`. Not Goravel (`goravel/framework`), a separate project with its own skeleton | Folders the skeleton lacks (`actions/`, `policies/`, `support/`, `workflows/`, `mails/`); sub-resource handler packages vs custom verbs on one resource; policies in the model file vs `policies/`; one `events` file vs a file per domain; `middleware` inside the feature package |
| Laravel Rust (Rust) | `Cargo.toml` requiring `laravel-rust` | Official skeleton `laravel/rust`: a lib crate named `app`, `src/{app,lib,main,testing}.rs`, `src/routes/{web,api,channels}.rs`, `src/http/{handlers,middleware}/`, `src/models/` (model, factory and policy in one file), `src/config/`, `src/console/`, `src/events/`, `src/listeners/`, `database/migrations`, `resources/js/pages`, `tests/` with `#[laravel::test]`. Handlers are functions in a module per resource, not structs | Folders the skeleton lacks (`src/jobs/`, `src/services/`, `src/policies/`); sub-resource handler modules vs custom verbs on one resource; models, factories and policies in one file vs split; events grouped vs one file per type |
| Symfony (PHP) | `composer.json` | `src/Controller`, `src/Entity`, `src/Repository`, `config/`, `templates/`, `migrations/` | attributes vs YAML routing; Messenger handlers vs direct services; DTOs with `#[MapRequestPayload]` vs forms |
| Rails (Ruby) | `Gemfile` | `app/{models,controllers,views,helpers,jobs,mailers,channels}`, `config/`, `db/`, `test/` or `spec/` | service objects or interactors in `app/services`; concerns vs modules; RSpec vs Minitest; Hotwire vs a JS framework |
| Django (Python) | `pyproject.toml`, `requirements*.txt` | per-app `models.py`, `views.py`, `urls.py`, `admin.py`, `apps.py`, `tests.py`, `migrations/` | class-based vs function views; DRF serializers vs forms; `services.py` or `selectors.py` layers; pytest vs unittest |
| FastAPI / Flask (Python) | `pyproject.toml` | `app/` or package root with `main.py`; Flask blueprints | routers per feature vs per layer; Pydantic schemas folder; dependency injection via `Depends` vs globals; SQLAlchemy sessions per request |
| Express / Fastify / NestJS (Node) | `package.json` | NestJS: `*.module.ts`, `*.controller.ts`, `*.service.ts`; Express has no skeleton | NestJS modules vs layered folders; Zod vs class-validator; Jest vs Vitest; ESM vs CommonJS |
| Next.js / Nuxt / SvelteKit / Remix | `package.json` | `app/` or `pages/` routing, `public/`, `components/`, `server/` (Nuxt) | server vs client components; server actions vs API routes; data fetching in loaders vs components; state library |
| Spring Boot (Java, Kotlin) | `pom.xml`, `build.gradle*` | `controller`, `service`, `repository`, `model` or `entity` packages under the main package | package-by-layer vs package-by-feature; records as DTOs vs Lombok; MapStruct vs manual mapping; JUnit vs Kotest |
| ASP.NET Core (C#) | `*.csproj`, `*.sln` | `Controllers/`, `Models/`, `Views/`, `Pages/`, `Program.cs` | controllers vs minimal APIs; MediatR handlers vs services; FluentValidation vs annotations; xUnit vs NUnit |
| Go | `go.mod` | `cmd/`, `internal/`, `pkg/` | error wrapping style; interfaces at consumer vs provider; table-driven tests; router library; sqlc or ORM vs `database/sql` |
| Rust | `Cargo.toml` | `src/main.rs` or `src/lib.rs`, `src/bin/`, `tests/`, `benches/` | `thiserror` vs `anyhow` vs hand-written errors; module files vs `mod.rs`; async runtime; builder vs constructor functions |
| Phoenix (Elixir) | `mix.exs` | `lib/app/` contexts, `lib/app_web/` | context boundaries; LiveView vs controllers; Ecto changesets per action |

A stack not listed here works the same way: find what its generator creates (that is the skeleton) and what its official guides recommend (that is the default).

## Tool-owned forms

Read the configuration, not just the dependency list: the tool must be active and the rule enabled (see `SKILL.md`).

| Ecosystem | Formatters | Linters and analyzers | Codemods that rewrite forms |
| --- | --- | --- | --- |
| PHP | Pint, PHP-CS-Fixer | PHPStan, Psalm | Rector |
| PHP (Mago) | `mago format` | `mago lint`, `mago analyze`, `mago guard` (dependency and structure rules) | `mago fix` (lint, analyzer and formatter fixes only, not Rector-style refactors) |
| Go (Laravel Go) | `gofmt` | `go vet` | - |
| Rust (Laravel Rust) | `cargo fmt` with `rustfmt.toml` | `cargo clippy --all-targets` | - |
| Ruby | (RuboCop layout cops) | RuboCop, Standard | RuboCop autocorrect |
| Python | Black, Ruff format | Ruff, Pylint, mypy, Pyright | Ruff fixes, pyupgrade |
| JavaScript, TypeScript | Prettier, Biome | ESLint, Biome, `tsc` strict flags | ESLint fixers, jscodeshift |
| Java, Kotlin | Spotless, ktfmt, ktlint | Checkstyle, PMD, SpotBugs, detekt, Error Prone | OpenRewrite |
| C# | `dotnet format`, CSharpier | Roslyn analyzers, `.editorconfig` severities | analyzer code fixes |
| Go | gofmt, gofumpt, goimports | go vet, staticcheck, golangci-lint | `gofmt -r`, gopls modernizers |
| Rust | rustfmt | Clippy | `cargo fix`, Clippy fixes |
| Elixir | `mix format` | Credo, Dialyzer | - |

Mago is one binary (`mago.toml`; also `mago.{yaml,yml,json}` or `mago.dist.*`) that does the work of a formatter (PER-CS by default), a linter, a static analyzer that understands PHPStan and Psalm annotations, and an architectural guard. When `mago.toml` exists, treat it as the PHP formatter and linter owner and read its enabled rules; Pint, PHP-CS-Fixer, PHPStan and Psalm configs found beside it may be leftovers, so check which tool CI runs. Mago does not replace Rector. Laravel Go and Laravel Rust skeletons name no linter beyond the language's own; their `AGENTS.md` lists the commands.

## Rule stores

Use the store the project already has. Path scoping lets a rule load only where it applies, so prefer a store that has it.

| Store | Location | Path scoping |
| --- | --- | --- |
| AGENTS.md (read by Codex, Cursor, Copilot and others) | `AGENTS.md` at the root and nested in subdirectories | By directory: a nested file applies to its subtree |
| Laravel Boost | `.ai/rules/*.md` | `paths:` array in the frontmatter, one entry per directory sharing the rule; write through its rule-recording tool when available |
| Laravel Go, Laravel Rust skeletons | `AGENTS.md`, `CLAUDE.md`, `.agents/skills/` | By directory only; the skeleton rules are defaults, so do not re-record them |
| Cursor | `.cursor/rules/*.mdc` | `globs:` in the frontmatter |
| Claude Code | `CLAUDE.md` (root or nested), `.claude/rules/*.md` | `paths:` in the frontmatter of a rules file; nested `CLAUDE.md` by directory |
| GitHub Copilot | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` | `applyTo:` in the frontmatter |
| Contributor docs | `CONTRIBUTING.md`, `docs/conventions.md` | None; for humans, so use only if the user asks |

When a store has no path scoping, start each rule with its scope ("In `app/Actions/**`: ...").

## Instruction files

The file each harness loads on every task, which gets the Step 3 pointer. Target the root `AGENTS.md` when it exists; otherwise the file of the harness you run in.

| Harness | Loads |
| --- | --- |
| Codex | `AGENTS.md`, root down to the working directory |
| Cursor | `AGENTS.md`, `.cursor/rules` |
| Copilot | `AGENTS.md`, `.github/copilot-instructions.md` |
| Antigravity | `AGENTS.md`, `GEMINI.md`, `.agents/rules` |
| Claude Code | `CLAUDE.md`; `AGENTS.md` only in a folder without a `CLAUDE.md`. When both exist, the pointer also needs `CLAUDE.md` to import `@AGENTS.md`; propose that import if it is missing. |

Generated files: Laravel Boost rebuilds `AGENTS.md` and `CLAUDE.md` from `.ai/guidelines/` on install and update, so the pointer goes in a guideline file there.
