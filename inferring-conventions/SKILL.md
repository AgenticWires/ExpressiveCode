---
name: inferring-conventions
description: "Infers the conventions a codebase actually follows and records them as path-scoped agent rules (AGENTS.md or the project's rule files), in any language or framework. Manual only: run it when the user calls it to detect, infer or document a project's house style or patterns, to create or grow agent rule files, or to settle a mixed pattern. Not for reviewing a diff, configuring a linter, or a framework's own naming rules."
disable-model-invocation: true
license: MIT
---

# Inferring conventions

Learn how this project writes code, then record it as short, path-scoped rules for the next agent. You document reality; you do not improve it. Run only when the user calls this skill: a sweep reads much of the repository and writes rule files.

## Ground rules

- **Consistency first.** The majority style is the convention. Do not judge it or record what the code should do. If the app validates inline everywhere, that is the rule.
- **Evidence or silence.** A convention needs at least 3 consistent examples (units of code: functions, handlers, classes, tests; not files) and no meaningful rival. Under that bar it is no signal: drop it, never propose it as a "low-confidence" candidate.
- **Decisions, not defaults.** Record a pattern only when the app took one valid option where the framework or common practice offered others, or when it would surprise a competent agent. Skip the generator's layout, the scaffolded test setup, the idiomatic error type. Watch for false forks: framework fakes for mail next to "no mocking library" double different things. Test: without this rule, would the next agent plausibly write it differently?
- **Skip what an active tool produces; keep what it would fight.** A formatter, linter or codemod owns a form only when the project declares it (dependency, config, CI step or hook) and the rule is enabled. Code at the tool's target form: record nothing. Code that deliberately holds a form the tool would rewrite: record the hold.
- **Architecture is the gold.** Record presence and deliberate absence: action or use-case classes and their exact call shape (`X.call(...)`, `new X().execute(...)`, an injected `handle`, `__invoke`), service and query objects, DTOs, where validation lives, events versus direct calls, module folders, and non-patterns such as "no repository layer, handlers query the ORM directly".
- **Never duplicate.** A dimension a rule store already covers is done.
- **The rule states the convention, nothing else.** One or two imperative lines, "do X, not Y", where Y is what an agent would otherwise reach for. No counts, file lists or example paths; those are evidence for Step 3.
- **Mixed is a conflict, not a vote.** When both styles appear in meaningful numbers, report the split and record no winner, even when told not to ask. Keep the conflicted form out of every other rule too.

## Delegate the reading

Every call resends your whole context, so code you read is paid again on each later call, and a large sweep fills your window. Reading is mechanical; judging is not. Whenever you can start subagents, hand all reading to read-only explorers on the cheapest model the harness offers, even if you already run on it, and keep the verdicts, rule text and the talk with the user. Without subagents, do the reading yourself with the same steps.

After the Step 0 size check, dispatch at once, even for a small project: your own context may already be large. Use one explorer per 100 source files or so, 1 to 6, in parallel. Split the checklist groups (A validation, B transport, C authorization, D data access, E architecture, F frontend, G database, H testing, I responses, J idioms) so no group goes to two explorers, and give B, D and E to the same one. On a monorepo, split by package.

| Harness | Cheapest explorer |
| --- | --- |
| Claude Code | Agent tool, built-in `Explore` agent, `model: "haiku"`. |
| Codex | Parallel subagents. They inherit your model unless a custom agent in `.codex/agents/` sets `model`. |
| Cursor | Task tool, `model: "fast"`. |
| Copilot | `runSubagent`, smallest model offered. |
| Antigravity | `invoke_subagent`, `flash` tier. |

Elsewhere, use the harness's subagent tool with its smallest model. The explorer sees neither this skill nor this conversation, so send this brief with the brackets filled in:

```
Objective: gather evidence for a convention sweep of [project path]. Read only: create, edit or delete nothing and run no command that changes state.
Read first: groups [letters] of [skill path]/references/checklist.md and the [stack] row of [skill path]/references/ecosystems.md.
Do: find and read every rule store, dot folders included (`.ai/rules`, `.cursor/rules`, `.claude/rules`, `.github/instructions`, `.github/copilot-instructions.md`, and `AGENTS.md`, `CLAUDE.md`, `STYLE.md`, `CONTRIBUTING.md` at any depth; not `skills/` folders); note the formatter, linter and CI configuration; map directories beyond the default skeleton; for each assigned dimension run one batched search per group and open 1 to 3 matched files to confirm what the hits are.
Skip: vendor, node_modules, build output and agent skill folders.
Return only these lines, at most 150, with no verdicts and no prose:
STORE <path> covers: <topics or dimension numbers> | names: <other store paths it mentions> | generated by: <tool, or none>
TOOL <name> <config path> owns: <forms>
DIR <path> <file count> <what it holds>
DIM <number> | <form A> <count> <path:line> | <form B> <count> <path:line> | <note>
(Name every form you find, hand-written ones included; write "none" only after opening the remaining files of that kind.)
WRITTEN <store path> says: <rule> | code follows: <n>/<total> e.g. <path:line>
```

Give the verdicts from those lines. Open at most 3 files or searches yourself, only for judgment calls the lines cannot settle.

## Process

Each step ends on a completion criterion. Do not advance until it holds. Batch: one shell call can run all searches of a checklist group (`grep -rEn 'a|b|c' src | head -40`); read several files per call.

### Step 0: Orient

In one call, list the source tree with a count of source files and print the dependency manifests (`package.json`, `composer.json`, `Gemfile`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, `build.gradle*`, `*.csproj`, `mix.exs`). Open nothing else before this passes.

**Stop if the project is too small.** With fewer than 3 units of any one kind (typically under 5 source files), say "not enough code to infer conventions yet", record nothing, and read no reference.

With subagents, dispatch now; the explorers do the rest of Steps 0 to 2. Without them, in one more call print the formatter, linter, analyzer and CI configuration and every rule store at the paths the brief lists (they hide in dot folders; `skills/` folders are not stores), and read them all. Then read the [ecosystems.md](references/ecosystems.md) row for the stack and only the [checklist.md](references/checklist.md) groups the project has.

Done when: you have the stack, the applicable groups, the dimensions the stores cover, and every directory beyond the framework's skeleton (`actions`, `services`, `use_cases`, `queries`, `dto`, `policies`, `domain`, `modules`, `features`...).

### Step 1: Predefined sweep

Give every applicable dimension exactly one verdict. Hits are a start: open the matched files (1 to 3 per candidate, by you or an explorer) before deciding; never decide on a raw count.

| Verdict | Meaning | Action |
| --- | --- | --- |
| Pattern | Clears the bar, rival under about 20% of sites, and a real choice. Count the rival first; an explanation for it does not lower the count. | Candidate, with 2 or 3 example files. |
| Conflict | Two styles of the same thing, each in meaningful numbers; 2 against 2 counts (the 3-example bar is not per side). A missing feature, a duplicated module or a broken written rule is not a conflict. | Report the split. |
| Drift | Code breaks a rule store or style doc, wholly or in part (6 models use `scopeX()`, 0 the `#[Scope]` that `STYLE.md` lists). | Name it in the Skipped line. Never list it under Conflicts, record the code's form, or reword the written rule: the user decides which side changes. |
| Default | Consistent, but the framework or common practice produces it. | Skip. |
| No signal | Feature unused, or fewer than 3 examples. | Skip. |
| Tool-owned | An active tool produces this form. | Skip. |
| Already recorded | A rule store covers it. | Skip. |

Done when: every applicable dimension has one verdict.

### Step 2: Open-ended pass

Confirm how each non-default directory is used, with the same bar; a sparse or generator-standard folder is not a convention by itself. Scope each pattern to its directory. Then look for what makes this codebase itself: base classes most code extends, helpers used everywhere, tenancy scoping woven through queries, naming schemes, error-handling idioms. Record every structural pattern; cap the other house findings at about 5.

Done when: every non-default directory has a verdict.

### Step 3: Confirm

Choose the pointer first. Agents load the root instruction file on every task, but not every rule store, so that file must say where the rules are:

- Target: the root `AGENTS.md`; if there is none, the file the harness you run in loads (`CLAUDE.md` in Claude Code; others in [ecosystems.md](references/ecosystems.md) § Instruction files), created if missing. If a tool generates the target, use the tool's source, or the next run erases the line.
- Skip when the target already names the store, or when the rules go into `AGENTS.md` files, root or nested: harnesses load those on their own.
- Otherwise propose one line: "Before you edit code, read the rules in `[store]` that match the files you change."

Present everything in one batch, in exactly this form. The user reads it to approve rules, so add no other section (observations, bugs, risks, caveats, process notes), before or after it, in this or your final message:

```
Stack: [stack] · Rule store: [store] · Files read: [n]

| # | Scope | Title | Rule | Evidence |
|---|---|---|---|---|
| 1 | src/actions/** | Action classes | Put each operation in its own class with one execute(input) method, not in the route handler. | 4 of 4 classes, e.g. src/actions/CreateOrder.ts |

Conflicts (not recorded):
- [dimension]: [style A] in [files] vs [style B] in [files]. Question: [is there a boundary, or is it cleanup?]

Skipped: [one line: defaults, tool-owned, no signal, drift]

Pointer: add to [target]: "[line]"   (or: Pointer: [target] already points to [store])
```

Ask conflicts as questions about an existing boundary ("is `legacy/` meant to keep the old style?") or as deferred cleanup, never as a choice of future style.

Record only what the user approves. When the request says not to ask ("just record them"), write the rules without asking, but conflicts and the pointer still wait for the user: the pointer edits a file loaded on every task.

Done when: every candidate, conflict and the pointer is approved, rejected or waiting on the user.

### Step 4: Record

First check every rule text against the open conflicts and delete any word that names or implies a side (the library, "inline", "policy", "authorize", a call only one side uses). "Validate the input, then call the action" is safe; "validate inline" picks a side.

Write each approved rule to the store, scoped to the most specific paths that cover its evidence, with the Rule column as its text, in as few calls as possible. One rule is one entry with one scope list, even when its paths are far apart. Write the pointer line only once the user approves it. If the store keeps an index of its rule files and their paths, update the entry in the same write, copying the paths from the rule file; the file is the truth, so fix the index when they differ. Never create an index. If you cannot write, print each rule with its scope.

Record "Accessors: use explicit getter methods (`getFullName()`), not computed properties." Not "Accessors use getter methods (13 vs 0), e.g. `src/models/user.ts`."

Done when: every approved rule is written or printed.

### Step 5: Summarize

Reuse the Step 3 template with a `Status` column (`written: [file]` or `rejected`), the conflicts, the Skipped line and the Pointer line, plus one line reminding the user to commit the rule files. Nothing else.

## Rule store and scoping

Use the store the project has. With several, prefer one with frontmatter path scoping (`.cursor/rules`, `.claude/rules`, `.github/instructions`, `.ai/rules`) over `AGENTS.md`, even when `AGENTS.md` holds other rules. Use a rule-recording tool instead of editing files when one exists. Stores and their scoping syntax are in [ecosystems.md](references/ecosystems.md) § Rule stores. With no store, ask the user; without an answer, use the root `AGENTS.md` for app-wide rules and a nested `AGENTS.md` for scoped ones.

Scope each rule to the most specific path that covers its evidence, as the Step 0 map found it (`app/Models/**` or `src/Domain/Billing/**`; tests by root or file pattern, `**/*_test.go`). App-wide rules are rare. A convention spanning several areas is one rule whose scope lists every area (a `paths:` array, `globs:` or `applyTo:` list). In a store that scopes by directory only (nested `AGENTS.md`), write the same text once per directory; naming another path in the text does not make it load there. On a monorepo, run per package and scope every rule to its package.
