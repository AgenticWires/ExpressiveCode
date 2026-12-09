# Expressive Code
![Skills: 2](https://img.shields.io/badge/skills-2-blue)
![Reference languages: 8](https://img.shields.io/badge/reference%20languages-8-blue)

A skill of naming and structure conventions to write expressive code in any language, with any framework or with none.

- **One verb, one meaning.** The dictionary fixes what `save()`, `push()`, `isValid()` and `markAs...()` mean, so the verb alone tells the caller what happens, before anyone opens the class.
- **One home for each piece of logic.** Transport handlers, actions, services, value objects: every piece lands in exactly one place, so the next reader knows where to look.
- **The app decides first.** The order of sources is app, framework, language, guide, so every name agrees with the code the reader already knows.

```mermaid
flowchart TD
    P["the prompt of the user"] -.->|"states a convention, wins"| APP
    APP["app<br>code and written rules"] -->|"outranks"| FW["framework"]
    FW -->|"outranks"| LG["language"]
    LG -->|"outranks"| GD["this guide"]
```

> [!TIP]
>
> The guide is the last source, not the first. When a sibling and a rule here disagree, the sibling wins.

## Become a sponsor

[![](.github/assets/support.png)](https://github.com/sponsors/DarkGhostHunter)

Your support allows me to keep this package free, up-to-date and maintainable. Alternatively, you can **[spread the word!](https://x.com/share?text=I%20am%20using%20this%20cool%20agent%20skill&url=https://github.com%2FAgenticWires%2FExpressiveCode)**

## Requirements

- An agent harness that reads skills from a discovery path (Claude Code, Codex, Cursor, Copilot and Antigravity, among others).
- Nothing more. The skill is only Markdown, so any harness that reads the Agent Skills spec loads it directly.

## Installation

You never need to clone this repository. The skill goes in with the [skills.sh](https://skills.sh) CLI, which installs it into the discovery path of every agent harness it detects:

```bash
npx skills add AgenticWires/ExpressiveCode
```

By default it asks which harnesses to use. Add `-y` to skip the questions, or `-g` to make the skill available across projects. Run the command again to update the installed skill.

Alternatively, go full manual and copy the `writing-expressive-code/` folder into the discovery path yourself, in the project or in the home:

```bash
git clone https://github.com/AgenticWires/ExpressiveCode
cp -r ExpressiveCode/writing-expressive-code/ .agents/skills/
```

That's it. Only the `writing-expressive-code/` folder is needed. Copy `inferring-conventions/` the same way if you want it too.

## How does it work?

The skill carries three things. The verb dictionary fixes what each verb means: `save()` writes to the local realm, `push()` writes to the outside world, `isValid()` asks and keeps the flow, and `validate()` stops it. The table of homes gives every piece of logic exactly one place. The order of sources decides each name.

Nothing in the skill points to a language, a framework or a harness. The order is app, framework, language, guide, and the app wins with a single file: when a sibling already calls the verb `upsert`, you call `upsert`. With no convention of its own, the framework decides the names it owns. The language comes next, and the guide covers only what the three sources above it leave open.

> [!IMPORTANT]
>
> The prompt of the user outranks all four sources when it states a convention.

## The verb dictionary

Semantics are fixed, the form is flexible. The same verb renders as `isNotConnected()` in TypeScript, `is_not_connected()` in Python and `not_connected?` in Ruby. The verb alone tells the caller what happens, before anyone opens the class.

| Verb | Use it to |
| --- | --- |
| `make()` | Build an instance in memory, without persisting it. |
| `create()` | Build an instance and persist it. |
| `update()` | Persist changes to an object that is already persisted. Never creates. |
| `isPublished()` | Ask a yes/no question about the state of the object. |
| `isValid()` / `isNotValid()` | Check validity and keep the flow. |
| `validate()` | Check validity and stop the flow. |
| `put()` / `add()` | Store an item at a key, replacing or keeping what was there. |
| `with()` / `without()` | Configure a builder or a request with no side effects. |
| `flagAs...()` | Set a state in memory, without storing. |
| `markAs...()` | Set a state, then store it with who, when and why. |
| `save()` / `push()` | Persist to the local realm, or to an external realm. |
| `run()` / `handle()` | Start the process of the object, or perform one step of it. |
| `{verb}OrFail()` | Do it or throw, instead of a chain of if and else. |

Every negation inserts `Not` into the positive name: `isNot`, `shouldNot`, `flagAsNot` and `markAsNot`. One rule then predicts them all, and the pair sorts together in autocomplete.

The full contracts, and the rules to coin a new verb when nothing owns one, live in [`writing-expressive-code/SKILL.md`](writing-expressive-code/SKILL.md).

## Where logic lives

Every piece of logic gets exactly one home. These are some of them:

| The code... | Goes in |
| --- | --- |
| Receives input from outside and returns a response | A thin transport handler. |
| Performs one business operation | An action: one operation, one public method. |
| Wraps a reusable capability | A service named after the capability. |
| Moves typed data past a boundary | A data object named for the use case. |
| Stands for a domain concept that carries rules | An immutable value object. |
| Proves behavior | A test named for the behavior. |

Services take calls from actions, and never in reverse. A transport handler passes work on. An entity holds data definitions. Business logic belongs in none of the three.

> [!TIP]
>
> Add a home when the first real unit calls for one. Do not build the structure ahead of time.

The full table, and the rules of each home, live in [`writing-expressive-code/references/architecture.md`](writing-expressive-code/references/architecture.md).

## Construction patterns

Builder, driver manager, strategy, pipeline, decorator, adapter, registry, chain of handlers and null object: [`writing-expressive-code/references/patterns.md`](writing-expressive-code/references/patterns.md) maps each problem and domain to the pattern that fits, and gives the call-site shape. The body stays the writer's choice, shaped by the app and the framework.

## Shipping and operations

The rules for the running system live in [`writing-expressive-code/references/operations.md`](writing-expressive-code/references/operations.md): queue workers and dispatch guards, webhook delivery, the delivery pipeline, releases and dependency hygiene. Read it when you configure or operate one of those parts.

## The languages

The verbs change shape between languages, the meaning does not. Each language file holds the naming forms, the tools of the ecosystem, the verbs that the language and its common frameworks already own, and one full doc comment. Its `-verbs` file holds idiomatic examples of every verb family, so an agent reads them only when it writes one.

| Language | Forms | Verb examples |
| --- | --- | --- |
| Bash | [`references/bash.md`](writing-expressive-code/references/bash.md) | included |
| C# | [`references/csharp.md`](writing-expressive-code/references/csharp.md) | [`references/csharp-verbs.md`](writing-expressive-code/references/csharp-verbs.md) |
| Go | [`references/go.md`](writing-expressive-code/references/go.md) | [`references/go-verbs.md`](writing-expressive-code/references/go-verbs.md) |
| Kotlin | [`references/kotlin.md`](writing-expressive-code/references/kotlin.md) | [`references/kotlin-verbs.md`](writing-expressive-code/references/kotlin-verbs.md) |
| PHP | [`references/php.md`](writing-expressive-code/references/php.md) | [`references/php-verbs.md`](writing-expressive-code/references/php-verbs.md) |
| Python | [`references/python.md`](writing-expressive-code/references/python.md) | [`references/python-verbs.md`](writing-expressive-code/references/python-verbs.md) |
| Ruby | [`references/ruby.md`](writing-expressive-code/references/ruby.md) | [`references/ruby-verbs.md`](writing-expressive-code/references/ruby-verbs.md) |
| Rust | [`references/rust.md`](writing-expressive-code/references/rust.md) | [`references/rust-verbs.md`](writing-expressive-code/references/rust-verbs.md) |
| TypeScript | [`references/typescript.md`](writing-expressive-code/references/typescript.md) | [`references/typescript-verbs.md`](writing-expressive-code/references/typescript-verbs.md) |

The file [`references/language-shapes.md`](writing-expressive-code/references/language-shapes.md) adds the cross-language table: predicates and negations, accessors, failure types, callables, doc comments and the tools of each ecosystem.

## Inferring conventions

The second skill, [`inferring-conventions/`](inferring-conventions/SKILL.md), reads how an existing project is actually written and records its deliberate choices as path-scoped rules in the store the project already uses (`AGENTS.md`, `.cursor/rules`, `.claude/rules`, `.github/instructions` and others). It records decisions, not defaults: a pattern needs three consistent examples, no rival, and must be something the next agent would otherwise write differently. Mixed patterns are reported as conflicts, never settled by majority. If the root `AGENTS.md` (or, without one, the harness's own file such as `CLAUDE.md`) does not yet tell agents where the rules live, it proposes a one-line pointer and writes it only once you approve.

To keep the run cheap, the model that calls the skill only judges: it hands all code reading to 1 to 6 parallel read-only explorer subagents on the cheapest model tier the harness allows, with a fixed brief and a line-based return format. It delegates even when it already runs on the cheapest model, because code it read itself would be resent on every later call and could fill its context window. It reads the code itself only when the harness has no subagents. If your harness can pin a model and read-only tools per agent, you can turn that brief into a dedicated agent definition; the skill does not ship one, so it installs as a single folder.

It works in any stack. [`references/checklist.md`](inferring-conventions/references/checklist.md) lists the forks to check, and [`references/ecosystems.md`](inferring-conventions/references/ecosystems.md) holds the particulars of each framework: default skeletons, tool-owned forms and rule stores.

> [!NOTE]
>
> The skill writes rule files, so it is manual only: call it by name (`/inferring-conventions` in Claude Code, `$inferring-conventions` in Codex). It ships with `disable-model-invocation: true` in its frontmatter and `allow_implicit_invocation: false` in `agents/openai.yaml`. Uploaders that accept only the six spec frontmatter keys reject the extra key; remove that line to upload it there.

### It's working if

One observable signal, to check an install or a run against.

- `writing-expressive-code`: every non-trivial name arrives with a trace like `upsert <- app: Order.php:12`, negations insert `Not` into the positive name, and `update()` never creates.
- `inferring-conventions`: each recorded rule is one or two imperative lines with no counts or file paths, and mixed patterns come back as questions, not rules.

## Security

If you discover any security-related issues, please [use the online form](https://github.com/AgenticWires/ExpressiveCode/security).

# License

This specific package version is licensed under the terms of the [MIT License](LICENSE), at the time of publishing.

The conventions are inspired by [Clean Code in Laravel](https://github.com/ahmadmayahi/clean-code-in-laravel) by Ahmad Mayahi, licensed [CC-BY-NC-ND-4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/). No text of the work is reused. `inferring-conventions` is adapted from the Laravel-only `infer-conventions` skill of [Laravel Boost](https://github.com/laravel/boost) (MIT) and generalized to any language and framework.
