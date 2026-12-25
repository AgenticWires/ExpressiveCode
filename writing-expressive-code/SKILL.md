---
name: writing-expressive-code
description: "Naming and structure rules for expressive code in any language, shell scripts included, with or without a framework. Use when you write, name, review or refactor code, or when the user mentions code style, naming conventions, readability, clean code or idiomatic code. It also covers adding, designing or renaming a class, method, property, error type, file or module; choosing a builder, driver manager, pipeline or other construction pattern; building a data object, entity, service, action, job, handler or test; reviewing a diff for style or naming. Trigger it even for one method or one name."
---

# Writing expressive code

## Principle and terms

Principle: low cognitive effort to read and write. Every rule below serves it. When a rule allows two readings, take the one that the next reader, human or agent, understands with less effort.

Terms:
- **realm**: the storage that holds an object: a database, a file system, a cache or a remote API.
- **sibling**: a file in the same directory, namespace or package.
- **family**: code related by role or type: same parent, interface, trait or mixin, or same name suffix (`*Repository`).
- **throw**: signal failure the way the language does: an exception, an error value or a result type.

## Sources and precedence

The order is app, then framework, then language, then best practices.

1. **App.** The code of the project and its written rules. In this order: the file being edited, its siblings and family, then the project rules (the style guides and contributor docs at the repository root, the agent instruction files, the linter and formatter configuration).
2. **Framework.** The libraries that the project builds on. This is the usual source for a project that shows no convention of its own yet. The framework covers helper names, base classes, and the verbs that it already owns.
3. **Language.** The official style guide of the programming language and the conventions of its standard library.
4. **Best practices.** This guide.

When the user's prompt states a convention, it outranks all four.

A source above another one wins, and this guide covers only what the three sources above it leave open. If two sources at one level conflict, the level below settles it.

<example>

Input: name a method that updates a stored record, or creates it when the record is missing.

- A sibling in the app calls the verb `upsert`. Use `upsert`. <- app
- The app has no such verb, and the framework ships `update_or_create`. Use that name. <- framework
- Neither exists, and the language style guide says nothing. Use `createOrUpdate()`. <- guide

</example>

## Workflow for each task

These rules apply to every file you create, edit or review in the task, not only the first one.

1. **Survey.** Open the file being edited, its nearest siblings and family, and the project rules. Read the manifest and lock file for the framework and its version. Use the file tools directly, without subagents. Stop when two files agree on the convention you need.
2. **Find helpers first.** Before you write a helper, a utility or a new verb, search for the capability by name and by synonym. Search the project first (Helpers, Support, Tools, Composables, Utils), then the framework source in the dependencies directory. Use the first match.
3. **Decide.** For each naming or style choice, take the answer from the highest source that covers it.
4. **Write.** Use the dictionary's semantics for a verb and the form that the sources give it. Change only the code that the task asks for. Leave other lines in their current style.
5. **Check.** Run the checklist at the end once.
6. **Trace.** Close with one line per non-trivial decision: `decision <- source`. A source is a file location you opened (`app: Server.ts:41`, `framework: http/Response.ts:41`, `project rule: .editorconfig`), a language guide (`language: Rust API Guidelines`) or a guide section (`guide: State and timestamps`); otherwise `no source: chose X`. A pattern decision, including the choice of no pattern, writes its input and its reason before the arrow: `same retry around three gateway calls + gateways must stay untouched -> decorator <- guide: patterns`, `one exporter + no second format in sight -> no pattern <- guide: patterns`.

A decision is non-trivial when it takes a name from the dictionary, departs from the dictionary, or copies a convention from another source.

When a framework or a standard library already owns a verb with different semantics (a `push` that appends to a list, a `save` that also creates), call and extend it as its owner intends. Use the dictionary's stricter meaning for verbs that nothing owns. State each divergence in the trace.

<example>

Input: in `Server.ts`, "skip the reboot when the server is disconnected". The file already has `isDisconnected()` at line 41.

Output: `if (this.isDisconnected()) return;` and no new method.

Trace: `isDisconnected <- app: Server.ts:41, guide: Booleans prefers isNotConnected(), app wins`.

</example>

## Non-negotiables

- A transport handler, a template and an entity never hold business logic.
- Unvalidated input never reaches storage; only validated data gets written.
- An environment variable is read only in the configuration code or the composition root. Domain code receives those values.
- A raw entity never leaves an API; return a dedicated output shape instead.
- Money never lives in a floating point value; use integer minor units or a decimal type.
- The code that uses a service never constructs it; inject the service. Constructing a data object or a value object stays correct.
- An entry point that touches user data always carries an authorization check.
- An idiom that the installed versions do not support never enters the code.
- A static analysis error never disappears under a suppression that has no written reason.
- Background work never swallows an error. Let the job fail, so that it retries.

## Gotchas: code that works but does not read

Generated code drifts to the left column: it passes tests, yet the reader must decode it. Write the right column. The pairs are pseudocode: render them in the form of the sources, and a sibling's form still wins.

| Drifts | Expressive |
| ------ | ---------- |
| `if (user) { if (user.active) { if (plan) { send() } } }` | `if (!user \|\| user.isNotActive()) return;` `if (!plan) return;` `send();` |
| `if (valid) { ...20 lines... } else { throw ... }` | `if (isNotValid) throw ...;` then the main path, flat, last |
| `if (order.status == "paid" && order.paidAt != null)` | `if (order.isPaid())`: the object answers, an enum replaces the string |
| `notify(user, true, false, null)` | `notify(user).viaMail().withoutTracking().send()`, or two named methods |
| `// skip users that cannot be refunded` above a three-part condition | `if (user.cannotRefund(order)) continue;`: the name replaces the comment |
| `result = []; for x in items { if x.active { result.add(x.email) } }` | `emails = items.filter(isActive).map(email)` where siblings use the collection API |
| `try { return repo.find(id) } catch { return null }` | `repo.findOrFail(id)`, or `repo.findOr(id, fallback)`; never a silent `null` |
| `if (type == "pdf") {...} else if (type == "csv") {...}` that grows per feature | An enum with an exhaustive match, or a dispatch table (`references/patterns.md`) |
| `data`, `result`, `tmp`, `list2`, `UserHelper`, `processStuff()` | `overdueInvoices`, `TaxCalculator`, `sendReminders()`: the name of the content |
| `order.shipOrder()`, `user.getUserEmail()` | `order.ship()`, `user.email` |
| `PaymentInterface` + `AbstractPayment` + `PaymentFactory` for one gateway | One `StripePaymentGateway`; extract the contract at the second implementation |

Body shape: the method body is level one. One level is the goal, two is normal, three is acceptable once. Three levels twice, four levels, or a body far past 10 lines mean mixed responsibilities: extract a method named for each. Flat dispatch tables and data declarations are exempt.

## Blocks and blank lines

The eye finds the steps of a body by its gaps. These two rules hold in every language:

- **One blank line between tasks.** A task is a run of lines that do one thing: a group of declarations, a control block (`if`, loop, `switch`, `try`), a group of calls, the final `return` or `throw`. Lines of one kind that serve one purpose stay together. A comment sits directly on the task that it explains, with the blank line above the comment. No blank line follows an opening delimiter or precedes a closing one.
- **An opened block is a whole block.** When a statement, function or multi-statement closure opens a body (`{`, `:`, `do`, `then`), the body goes on its own lines, one statement per line, even when it holds one short statement.

<example>

Input: `$foo = 'bar'; $baz = 'quz'; if ($foo === 'bar') { $baz = 'already bar'; return; } // Foo is required to fix Bug #5488`

Output:

```php
$foo = 'bar';
$baz = 'quz';

// Foo is required to fix Bug #5488
if ($foo === 'bar') {
    $baz = 'already bar';

    return;
}
```

</example>

These open no block and stay on one line: a guard without delimiters (`if (!plan) return;`, `return unless plan`), a closure or an arrow that holds one expression, an empty body, a data literal. Consecutive one-line guards form one task.

A formatter or a written project rule outranks this section. A sibling that is a wall of text does not: it shows no convention, so space the lines that you write and leave the others. The "File organization" or "Script layout" section of each language file holds the exceptions of that language.

## Verb dictionary

Semantics are fixed; form is flexible. The verb alone tells the caller: memory or persistence, boolean or failure, local or remote. Render each camelCase verb the way existing code does (`is_not_connected` in Python); when no file shows the form, read `references/language-shapes.md`.

Receivers: entities expose `is...`, `get...` and `set...` and change in place. Builders and request objects expose `with...` and `include...` and return the object or a copy, per the language idiom. Jobs expose `run()` and keep `handle()` internal.

### Construction and persistence

| Method | Use it to | Contract |
| ------ | --------- | -------- |
| `make()` | Build an instance in memory | Never persists or transforms. May apply defaults. Plain construction is fine when no defaults are needed |
| `create()` | Build an instance and persist it | A record exists in the storage after the call |
| `createOrUpdate()` | Update the record if it exists, create it otherwise | When a framework or library ships one (`update_or_create`, `upsert`), use that name without an alias |
| `update()` | Persist changes to an object that is already persisted | Never creates. Throws an error such as `UpdatingNonExistingResource` when the object was never persisted. Upserts go through `createOrUpdate()` |
| `parse()` | Build an instance from any value | Tries its best. Throws when it cannot |
| `from{Scalar}()` | Build an instance from one typed value | `fromJson()`, `fromArray()`, `fromInt()`. Type errors surface from the type of the parameter |

### Booleans and checks

| Method | Use it to | Contract |
| ------ | --------- | -------- |
| `is(other)` | Ask whether two objects are the same record | Compares ids, labels or names, not every property. Accepts an object or its id |
| `is{State}()` | Ask a yes/no question about the state of the object | `isPublished()`, `isVisible()`. Takes no argument. Prefers a stored field or timestamp over a value computed on each call |
| `isNot...()` | Negate an `is...()` | The pair is explicit: `isNotConnected()`. A synonym such as `isDisconnected()` hides the pair |
| `isValid()` / `isNotValid()` | Check validity and keep the flow | Returns a boolean, so the caller can react |
| `validate()` | Check validity and stop the flow | Throws when invalid. `assert()` is for test environments only |
| `can()` / `cannot()` | Authorize the current user | "Can this user update the article?" |
| `should()` / `shouldNot()` | Decide from the state of the object itself | "Should this article reach the front page?" Never about the user |

### Collections and data

| Method | Use it to | Contract |
| ------ | --------- | -------- |
| `get...()` | Read stored data | No argument except the key, no side effects, a typed return. Use the accessor idiom of the sources |
| `put(key, value)` | Store an item at a key | Replaces the item that was at the key |
| `add(key, value)` | Store an item at a key | Keeps the item that was at the key |
| `set...()` | Replace all the data of the object | `set()` takes no key. `setRole(role)` when the value must have a particular type |
| `with()` / `without()` | Add or remove data, with no side effect | On a builder: configure it, `withBasicAuth()`. On a request or query object: ask for related data to come back, `withMetadata('created_at')`. The counterpart for data that you send is `include...()` |
| `toggle()` | Flip a boolean | Returns the new value. Use it only when the earlier value does not matter |

### State and timestamps

| Method | Use it to | Contract |
| ------ | --------- | -------- |
| `touch(property)` | Set a timestamp, as the shell command does | `touch('updated_at')`. Suits access records and audit trails. Changes the object in memory |
| `flagAs...()` | Record a binary state | Changes the object in memory and does not store; the caller stores once, at the end. Idempotent. Name the positive state (`flagAsExtensive()`). Reverse it with `flagAsNot...()` |
| `markAs...()` | Record a state with evidence | Sets the state and stores the object in the same call, through `save()` or the project's store verb. Records when, who and why: `markAsRemoved(remover, reason)`. Its last argument is `save`, `true` by default, where the language allows it. Not idempotent. Reverse it with `markAsNot...(restorer, reason)`, which records its own when, who and why |

The argument `save` keeps its name in each language. A call with `save: false` changes the object in memory only, so callers batch state changes into one write. Use an options object only where siblings use one.

Every negation inserts `Not` into the positive name and keeps the prefix (`isNot`, `shouldNot`, `flagAsNot`, `markAsNot`): one rule predicts them all, and an `un` prefix would suggest erasure.

### Flow control and fallbacks

| Method | Use it to | Contract |
| ------ | --------- | -------- |
| `{verb}Or(...)` | Do this, or do that when it fails | The argument states what happens instead: a callback to call, a throwable to throw, or another value to return. The convention of the language decides which forms it allows. `fetchOr(fallback)` returns the fallback. It replaces chains of if and else |
| `{verb}OrFail(message?)` | Do this, or throw when it fails | It throws at once. The error carries its default message. The argument replaces that message. Example: `findOrFail('No article has the ID 42')` |
| `when()` / `unless()` | Run a step under a condition | Use the helper of the sources when one exists. `if...` is a keyword in most languages, so it is not a method name |

### Processes and realms

| Method | Use it to | Contract |
| ------ | --------- | -------- |
| `run()` | Start the process of the object itself | User-facing. Throws on failure. Takes no arguments unless strictly needed |
| `handle()` | Perform one internal step of a process | Another class calls it and passes arguments that the developer does not control. Not user-facing |
| `execute()` | Run a shell command or an external process | |
| `fresh()` | Get a new instance that mirrors the source | For comparisons against the source of truth |
| `refresh()` | Restore the state of the object in place | Fetches again from the source |
| `retrieve(fields)` | Refresh one part of the state | For large resources, where a full `refresh()` is wasteful. A fetch that can fail takes the or-suffix |
| `save()` | Persist to the local realm | Database, file, cache |
| `push()` | Persist to an external realm | REST API, network, FTP |
| `include...()` | Set values that travel with data that you send | `includeHeader('X-ENV', 'Testing')`. The counterpart when you receive data is `with...()` |

### Coining new verbs

When no verb fits and the helper search found none, coin one: one verb, one meaning, a negation pair, a fallback pair, the same coinage project-wide (`remember()`, `retry()`).

## Where logic lives

Every piece of logic gets exactly one home. `references/architecture.md` holds the table of homes and the rules of each home. Before you add a unit, or move one between homes, read it.

Services take calls from actions, and never in reverse. A transport handler passes work on. An entity holds data definitions. Business logic belongs in none of the three. Scale the structure to the project: add a home when the first real unit calls for one, never ahead of time.

## Construction patterns

Choose a pattern from the need, not from its name. Before you introduce one, state two lines: the **input** (what the code shows: a long signature, `null` placeholders, a growing switch, repeated checks) and the **because** (what the code must do that the plain form does badly). Then read `references/patterns.md`: it lists the candidates whose input and reason match, with their pros and cons, and the call-site shape of each. The same input can lead to different patterns: many arguments configured in steps suggest a builder, many arguments that form one concept suggest a value object. Pick the candidate that adds the least structure for today's callers; when no pattern beats a plain function, use none. Its trace line writes the actual input and reason before the arrow, in your own words: `same retry around three gateway calls + gateways must stay untouched -> decorator <- guide: patterns`. A line that names only the pattern (`registry <- guide: patterns`) or keeps placeholder words is incomplete. Leave existing signatures alone unless the task asks.

## Naming and structure

Use these rules on code that you write or change. Code outside the task keeps its current form.

- A class is named for the domain concept it manages (`Article`); a builder may borrow its action (`Transcode`). A one-action class is callable when siblings are.
- A use case reads verb plus noun (`PlaceOrder`). An event takes the past tense (`OrderPlaced`). A job or listener takes an action phrase (`SendOrderConfirmation`).
- An error takes its name from the broken rule (`UpdatingNonExistingResource`, not `StorageProblem`), with the suffix and word order of the language.
- A variable names its content, in the vocabulary of the domain: plural for a collection, singular for one item, no abbreviations. A single letter is only a loop counter in a tiny scope. A boolean reads like a question: `hasDiscount`, `canRefund`.
- Avoid generic names: `Helper`, `Util`, `Handler`, `Processor`, `Common`, `Misc`, `Base` (unless abstract), `Data` alone, and `Manager` outside a driver manager.
- A trait or mixin names the capability it gives (`Searchable`). A middleware names what it enforces (`EnsureEmailIsVerified`).
- Swap magic strings and loose primitives for an enum (closed set) or a value object (concept with rules), and branch on it with the exhaustive construct of the language.
- One directory or namespace per domain; files that share a sub-domain get a sub-directory. One responsibility per file. Never gather unrelated code in `helpers`, `common` or `utils`. Split over responsibilities, never over a line count.

## Documentation

Every public member that you write gets a doc comment in the form of the language and the project; when the `writing-code-comments` skill is installed, it supplies the text. In order: one summary sentence under 100 characters that does not restate the name (`Retrieve the users as instances from the filesystem`, not `Get the users`), the behavior that the signature hides, the return cases, the failures. Properties, constants and enum cases state why they exist. Past about six sentences, split the member. Above a block that indexes raw arrays, strings or bytes, one comment states the input shape, the transformation and the output shape.

## Simplicity before structure

Prefer an existing helper or a plain function to a new abstraction; someone new to the team understands the code in thirty seconds.

- Clear beats clever: extra lines that buy clarity are a good trade, and no condition forces a second read.
- Extend a framework class through its extension points; a language shortcut around them loses what the framework attaches to that lifecycle.
- Comments carry the why. When a comment must explain what the code does, rename or restructure instead.
- An action that only forwards one query is noise; call the query.
- Copy the best similar unit in the codebase: structure, naming and placement. Do not blend two styles unless a written rule says when each applies.

## Verify before you report done

Run the tools that the project ships, in order: formatter, static analyzer, then the affected tests. Fix what each reports. The project's scripts decide; `references/language-shapes.md` lists the usual tools. Name each tool that you could not run.

## Check before finishing

Give what you wrote or reviewed one final pass:

- Each non-trivial naming or style decision carries a source in its trace.
- Before each new helper, verb or pattern, a helper search has run, and each pattern decision has one trace line that states its actual input and reason before the arrow.
- No line of the diff matches the left column of the gotchas table.
- A blank line separates the tasks in each body that you wrote, and no opened block sits on one line.
- Each verb and each negation agrees with the dictionary, and the naming, structure and documentation rules hold in each changed file.
- No non-negotiable is broken.
- New collaborators still arrive from outside, reflection still decides no behavior, and tests still build, fake and assert as before.
- No query runs inside a loop when one query can load the data; no debug call or unrelated change remains.

## References

Read a reference only when the task needs it.

| File | Read it when |
| ---- | ------------ |
| `references/language-shapes.md` | No file that you opened shows the form of a verb, a failure type, a callable or a doc comment. |
| `references/patterns.md` | You consider a construction pattern, or the code shows a long parameter list, a growing switch or repeated checks. |
| `references/testable-design.md` | You write a unit that takes a collaborator, an effect (clock, file system, network, database, randomness) or a service. |
| `references/workflows.md` | You build a feature, you refactor, or you review a diff: it holds the procedure for each. |
| `references/architecture.md` | You add a unit or move one across homes. |
| `references/operations.md` | You configure queues, rate limits, webhook delivery, the delivery pipeline, releases or dependency hygiene. |
| `references/{bash,csharp,go,kotlin,php,python,ruby,rust,typescript}.md` | You write or review code in that language. Laravel Go and Laravel Rust names are in go.md and rust.md. |
| `references/{csharp,go,kotlin,php,python,ruby,rust,typescript}-verbs.md` | No opened file shows a verb family you write; read only its section. |
