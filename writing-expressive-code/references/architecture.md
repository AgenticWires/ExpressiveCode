# Architecture: the homes in detail

Every piece of logic owns a single home. The sections below state the rules of each home. They apply with any framework, and with none.

Authority comes in this order: the app, the framework, the language, then this file. The prompt of the user outranks all four when it states a convention. The app decides first: read its files, then its written conventions. When the app shows no convention, the framework decides the shape and the name of a layer it owns. Trace `framework: <path>` in that case. That is the usual case in a brand-new project that has no code yet. The language files list the names that common frameworks use for each home.

Add a home when the first real unit needs it. Do not create the structure in advance. Match the scale of the project: an operation with two fields needs no input type, no data object and no action. Each home has a trigger: an action when a handler stops being receive, delegate, return; a service when one calculation appears in two actions; a trait when three entities share one behavior. A trait that serves one family sits beside that family; a generic one sits with the support code. Describe each trait in one short sentence; when you need "and", it is two traits.

## Contents

- Transport handlers
- Input types and validation
- Actions
- Services
- Data objects
- Read models
- Background work
- Pipelines
- Entities
- Query builders and collections
- Value objects, enums and states
- Authorization
- Migrations and schema
- Tests
- Calls to an external AI service
- Code quality and tooling
- Failure modes of generated code

## Table of homes

| The code... | Goes in |
| ----------- | ------- |
| Receives input from outside (HTTP, queue, command line) and returns a response | A thin transport handler: receive, delegate, return |
| Validates external input, or authorizes a caller | A dedicated input type or policy at the boundary |
| Performs one business operation | An action: one operation, one public method, named verb plus noun |
| Wraps a reusable capability or a third-party API | A service named after the capability (`TaxCalculator`, `PaymentGateway`) |
| Runs many ordered steps | A pipeline or middleware chain inside the action |
| Moves typed data past a boundary | A data object named for the use case (`PlaceOrderData`) |
| Prepares data for one page or response | A read model (view model, presenter, resource) |
| Runs in the background | An idempotent job, named as an action phrase |
| Defines data, relationships and storage mapping | A lean entity or model |
| Holds query logic | A query scope, or a query builder |
| Stands for a closed set of values | An enum or sum type |
| Stands for a domain concept that carries rules | An immutable value object |
| Changes state under transition rules | A state type for each state, with the transitions in one place |
| Decides who may do what | A policy or ability |
| Changes the schema | A self-explanatory migration with constraints and indexes |
| Proves behavior | A test named for the behavior |

## Transport handlers

A transport handler links input to output: receive, delegate, return. It serves HTTP, a queue, a scheduled run or the command line. It does nothing more.

1. Business logic stays out: calculations, conditions and orchestration belong to an action or a service.
2. Heavy queries stay out. A lookup by one key may remain; the rest moves to a scope, a query builder or a read model.
3. Rules that are not trivial never validate inline. Use an input type.
4. One handler stays within one screen. When you must scroll, extract a part. About 30 lines per operation, or 200 per class, mark the same limit in numbers.
5. The handler receives its dependencies; it constructs no service itself.
6. A handler that touches user data must authorize the caller.

Model an operation that is not create, read, update or delete as CRUD over a new resource, or as a single-action handler that takes the name of the action (`CancelOrder`). Take the routing idiom from the app first. When the app shows no idiom, take it from the framework. When no source above this guide rules the paths, the defaults are: plural nouns in the path, no verbs, dashes between words, and one casing for path parameters everywhere.

An API adds these rules:

- Each endpoint returns its own output shape, never a raw entity or a map built by hand.
- Build each output shape as a typed object, with nested objects typed at every level and dates as ISO 8601 strings. A dynamic property lookup turns a misspelled field into a silent null; a typed field turns it into an error.
- Pick the correct status code each time: `200` for success, `201` for a creation, `204` for an empty reply, `401` when no caller is authenticated, `403` when the caller is denied, `404` when nothing sits at the path, `409` for a clash, `422` for invalid input, `429` when the rate limit answered.
- Give each error one shape for the whole API. Map a domain error to a response in one place, not with try and catch in handlers.
- Version the API from the first day. A breaking change goes into a new version. An additive change does not. Retire an old version when its use drops.
- Paginate each list. Allow-list the filters, the sort columns and the includes (the relations a caller may ask for), and reject an unknown parameter with `400`.
- Apply rate limits where abuse has consequences: sign-in, password reset, payments, public APIs. Key each limit per caller (the user id, or the address when no caller signs in), and layer windows (per minute, per day) under distinct counters. A limit of its own adds nothing where authentication, authorization or a cache already protects the endpoint. When legitimate users regularly reach a limit, adjust the limit or change the solution. `references/operations.md` holds the operations side: counters that count only chosen responses, and limits inside the application.

## Input types and validation

Validation happens once, at the boundary, and it fills a dedicated input type.

- One input type per validating handler. Build the name from verb plus resource (`StoreOrderItemInput`, `UpdateOrderItemInput`), as the app names it. When the app shows no name, the framework name applies.
- Never bind input directly to an entity. Validate into the input type, then copy the allowed fields. This prevents mass assignment.
- Normalization comes first: trim values, apply defaults. Checks across fields and against the database run after the field rules.
- A store type and its update type share one rule set. Never branch on the HTTP method to reuse rules.
- Each reusable custom rule stays one small unit with a single action.
- Write validated data only. Never the raw payload.
- Reject unknown keys when the API contract is strict.
- A bridge method returns the typed data object that the action accepts (`toDto()`).
- A closed-set rule names the enum type instead of copying its values, so the allowed list cannot drift from the cases.
- A rule that updates a record ignores that record itself in a uniqueness check, or every save fails against its own id.
- Give each message a text the user can act on: one message per field and per rule, in the vocabulary of the domain, with a human name for each attribute. Never show the raw rule string.
- Test the rules through the public entry point. Use one labeled case for each invalid payload.

## Actions

One business operation lives in one action.

- One class or one function, one operation, one public method. The name pairs a verb with a noun and takes the suffix that the app uses (`PlaceOrderAction`), or is a plain function (`PublishPost`).
- Input: a data object or typed parameters. Never a request type.
- Output: a domain object, a data object, or nothing. Never a response, a redirect, a view or a flash message.
- Wrap the writes to several records in one transaction. Keep calls to external APIs and the dispatch of jobs outside it, or dispatch after the commit.
- Side effects (email, notification, sync) go through events or jobs. Never inline.
- Compose larger actions from smaller actions and services. The dependencies arrive from outside.
- An action is context-free. A handler, a command, a job, a listener and a test call the same action.
- Never build an action whose whole body is a single query.

## Services

A service holds one reusable capability.

- A stateless class or a set of functions: calculations, formatters, a wrapper for a third-party API. A service can have several methods.
- The name states the capability: `TaxCalculator`, `PaymentGateway`, `ShippingClient`. A `Service` suffix is a decision of the team. Keep it consistent.
- Do not write a service that does everything for one concept (`UserService`). Do not write a handler that only forwards to such a service. Do not write a catch-all helper service.
- Put each third-party API behind a service. Its methods return your own data objects, never the raw response.
- A service that is hard to test does too much. Split it. A test needs no mock for a stateless service.
- A service never calls an action.
- A service that accepts a request type or returns a response does handler work. Move that part back to the boundary.
- Credentials come from configuration; the code never reads the environment for them directly.

Constructor injection fits a dependency that two or more methods share. When a single method needs it, take it as a method parameter. The main reason to inject is that a test can pass a fake.

Resolving a service from the container at run time (a locator call) hides the dependencies of a class from its constructor and from every test. Use it only where injection does not exist, and trace it.

## Data objects

Typed data travels between homes inside a data object. It crosses from handler to action, from service to service, or into a job payload.

- Build one only when data must cross a boundary.
- Fields are typed and the object stays immutable. Since it is pure data, construct it directly.
- The name follows the use case (`PlaceOrderData`). One object per use case, never per entity.
- Give every field a type: an enum stays an enum, nullability shows in the signature, a collection carries its item type.
- Nested data goes into nested objects. Do not flatten it.
- Each source gets its own named constructor: `fromRequest()`, `fromModel()`, `fromArray()`.
- They hold no business logic and run no queries. To change a value, call a `with...()` method, which returns a new instance.

## Read models

A read model assembles the data behind a single page or response.

- Use one when the preparation of a page takes more than two lines. When a page shows a single entity, hand over the entity itself.
- Each page owns one read model that takes the name of the page (`DashboardViewModel`, `OrderEditViewModel`).
- Put presentation logic (a status color, a formatted total) into a read model, an enum method or an output shape. Entities never carry it.
- Test a read model by constructing it and calling its methods. No HTTP needed.
- Templates run no queries and hold no business logic. Every output gets escaped.

Data that every page shows (the caller's name in a navigation bar, a global counter) is not page data. The app injects it once, through the mechanism the framework gives for it, and the read models stay out. A read model assembles only the data of its own page.

## Background work

A job pairs data with one handler. A listener answers an event that has already fired.

Slow work moves into a job so the caller sees a reply at once.

- Constructors accept data alone: ids, scalars, data objects. Dependencies enter through the handler.
- Pass only ids or small values. Do not pass a large collection, the contents of a file or a closure.
- At dispatch, copy every value that can change before the run: a rate, a flag, a commit.
- Make each job idempotent. Put a guard at the top of the handler (`if order.isPaid(): return`). Prefer `createOrUpdate()` to `create()`.
- Configure retries, backoff and timeout explicitly. Increase the delay on each attempt. Never use a fixed delay.
- A dispatch made inside a transaction waits for the commit.
- One task per job. Chain the ordered steps; batch the parallel ones.
- An action holds the business logic. A job only calls the action.
- Do not use mutable static state. A worker runs many jobs in one process.
- When a precondition is missing, release the job and try again later with a delay.
- Never swallow an error inside the handler. Let the job fail: it retries and appears in the failure list.
- Synchronous work that returns a value belongs to an action; asynchronous work that returns nothing belongs to a job.
- Where the framework lacks discovery, register every job, listener and workflow by hand.
- A scheduled callback stays thin: point the scheduler at a job or a plain function that a test calls directly.

A webhook receiver follows these rules:

1. Check the signature every time. No run skips it, not even a local one.
2. Discard irrelevant events as early as possible.
3. Answer at once; do the work in the background.
4. Senders retry, so the processing must stay idempotent.
5. The processing job routes each event to an action and carries no business logic of its own.

## Pipelines

A pipeline drives a series of ordered steps.

`patterns.md` compares the pipeline with the other construction patterns and says when each one fits.

- Use one when an operation consists of independent steps in a fixed order, such as onboarding, checkout or dynamic filters. Two or three steps need only sequential calls.
- Use the pipeline, middleware or pipes that the app already uses. When the app has none, use those of the framework. When the framework has none, use the composition construct of the language (pipe operator, iterator chain, stream) when siblings use it.
- Each step owns a single responsibility and gets its dependencies from outside.
- State travels in one dedicated object; loose maps never carry it. The passable holds the original input unchanged and collects the result of each step beside it, so no step reads the internals of its neighbors.
- A pipeline earns its keep when five or more steps run in a fixed order, when the steps change per context, when several operations reuse a step, or when a step needs its own test. Steps that never change stay sequential calls. Independent side effects go to events and jobs. Heavily branching logic splits into one action per branch.
- Decide the step list at runtime before the run starts. Assemble the list first, then start the pipeline.
- User input passes an allow-list before any filter or sort sees it.
- Test each step alone, with a prepared input and a no-op next step.

## Entities

An entity holds its data, its relationships and its data access; everything else makes its home elsewhere.

- Where a tighter type exists, take it over a string or an integer. That means an enum, a date, a boolean, a value object.
- An association that can be absent shows it in its type. Read it through the null check of the language, with a display fallback where the view needs one. Never stand in a fabricated default object that looks persisted but has no identity.
- Relationship definitions stay pure, free of conditions on runtime state. Every relationship carries a type.
- A derived value draws on the attributes of the entity alone. It runs no query, applies no business rule and makes no external call. To filter, sort or index such a value, keep it in a generated column.
- Each scope adds one constraint and reads like an adjective (`paid()`, `recent()`, `forUser(user)`). Past four or five scopes, the set moves into a query builder.
- A lifecycle hook keeps only data integrity: ids, slugs, defaults. An observer holds the side effects that a test can turn off. Neither holds business logic.
- Pick a single mass-assignment strategy for the project and stay with it. Validation at the boundary is the real defense.
- Validation, presentation helpers and output-shape overrides stay outside the entity.
- Mail, HTTP calls, file generation, cross-entity workflows, permission logic and display formatting never enter an entity.
- Every entity gets a factory whose expressive states serve tests. Name the states and build each row through one; a row inserted by hand misses required columns and goes stale.

Members of an entity go in this order:

1. Attributes and traits
2. Constants
3. Properties
4. Type conversions
5. Relationships
6. Derived values
7. Scopes
8. Lifecycle hooks
9. Small predicates (`isPaid()`, `canBeCancelled()`)

## Query builders and collections

- A builder method is real and typed, and it hands back the builder so calls can chain. Do not add methods that a string selects at runtime. Tools cannot see them, and a typo becomes a runtime error.
- A builder method takes its name from a domain concept (`pending()`, `highValue()`, `placedBetween(from, to)`), never from SQL (`whereStatusIs()`).
- Convenience methods assemble from the ones that exist (`needsAttention()` is `pending()` then `olderThan(2)`); avoid a method for each column.
- Test a builder against a real database. Check the records that come back, not the text of the SQL.
- Create a custom collection when operations on a set are complex or used again (`totalRevenue()`, `groupByStatus()`).
- Builder methods that several builders share move into one capability-named trait that each builder mixes in, so a change reaches all of them at once.
- Prefer one set-based write over a loop of single saves. A bulk statement skips the lifecycle hooks of the entity; when hooks or observers must run, process the records in chunks instead.
- For a computed value from a related table (a latest timestamp, a count), select a correlated subquery over a join: it avoids column name collisions, and sorting and filtering on the computed value loads no related records.
- Let the database filter, sort, count and aggregate. Never load a large set and then filter it in memory.
- Keep queries out of loops: eager load every relationship you show. When only the number matters, count instead of loading the relationship. Chunk a large data set.
- Read only the columns that you need. Never read a table without a limit. When you update while you read, chunk by key.
- Related writes share a transaction. A read that feeds a write takes a row lock.
- Do not build raw SQL with user input. Bind each parameter.

## Value objects, enums and states

The riskiest type in any application is a string. Use types in place of magic strings and loose primitives.

Enums:

- An enum or a sum type covers any closed set of values. Give it a singular name, with cases in the case style of the language. A list of constants is never the answer.
- Display text and small behavior sit on the enum itself (`label()`, `isFinal()`).
- Branch with the exhaustive construct of the language, never over a string.
- Simple transition rules (`canTransitionTo(next)`) can live on an enum. Begin there.
- An enum cannot block an invalid transition on its own, since code may set any value. State types stop it.

Value objects:

- A domain concept that carries rules becomes an immutable type: `Money`, `Address`, `DateRange`, `EmailAddress`.
- Construction validates the invariants: negative money throws, mismatched currencies throw, an end before a start throws.
- An operation always hands back a fresh instance (`price.add(tax)`); The type has no setters.
- Give the type `equals()` and a method that formats it.
- Keep money in integer minor units or in a decimal type, never in a floating point value.

States: pick the smallest tool that does the work.

| Need | Tool |
| ---- | ---- |
| A closed list of values without rules | Enum |
| Values that move through allowed transitions and behave simply | An enum that carries `canTransitionTo()` plus behavior methods |
| Side effects inside transitions, enforced transitions, per-state behavior that keeps growing | One state type per state |

State types:

- Each state gets one small type. Behavior methods answer `false` by default; overrides appear only in the states that allow them (`canBeEdited()`, `canBeCancelled()`).
- One place declares the default state together with every allowed transition.
- Side effects belong in the transition, not in the handler.
- An invalid transition throws (`InvalidStateTransition`).

## Authorization

Every entry point touching user-owned data, for reading or for changing, has to authorize its caller. Check generated code for this. It is the omission that occurs most often.

- Each entity gets one policy whose methods mirror the abilities: `view`, `create`, `update`, `delete`, plus domain abilities (`cancel`, `refund`).
- One override grants an administrator every ability. Declare it once, in front of all checks; every other ability keeps its own check.
- Store role-to-permission assignments as data: seeded, version-controlled, changed by a data update, never a deploy. A policy combines the ownership check with this data.
- A check with no entity attached goes through a gate or a plain ability function.
- Choose an `authorize()` call that throws and turns into `403` over a condition that aborts.
- The check on the server is the security boundary. A check in the UI only controls the display.
- Scope the queries to the caller, in addition to the authorization of one record.
- Check permissions, not roles, in application logic.
- Abilities constrain tokens; policies constrain users. Apply both. Give each token the least abilities it needs, set an expiry, revoke on logout and on compromise, and prune expired tokens on a schedule.
- When a tenant must never learn that a record exists, answer `404` rather than `403`.
- For every ability, cover the allowed case and the forbidden one in tests.
- `can()` and `cannot()` ask about the user. `should()` and `shouldNot()` ask about the state of the object.

## Migrations and schema

- Name each migration for what it does (`add_shipped_at_to_orders`); never a vague name (`update_orders`).
- Never change a migration that ran in a shared environment. Add a new migration.
- Agree on one policy for reverse migrations. No test runs a reverse migration, and it can remove newer data. Many teams write only forward migrations.
- When you change a column, restate each attribute that must stay.
- Foreign key constraints name their behavior: cascade, set null or restrict.
- Big backfills stay out of schema migrations; a job or a command runs them.
- Index the columns that filters, joins, sorts and groups use. Put equality columns first: an index on `(a, b)` serves a filter on `a` alone or on `a` and `b` together, but never on `b` alone, so the most selective column that stands alone goes first. A unique index, not validation alone, enforces uniqueness. Do not over-index.
- Column types stay precise. Keep enums in code, not in the database. A JSON column takes only schema-less data.
- Timestamps follow `{verb}_at`; booleans take `is_*` or `has_*`; foreign keys read `{entity}_id`.
- Under a zero-downtime deploy, each migration stays compatible with the code still running. A column arrives before the code reads it and leaves after the reading stops.

## Tests

Tests let you change clean code without risk to its behavior. Ship tests with each behavior change.

- Most tests start from the public entry point: an HTTP test or a command test. Write a unit test only for logic without side effects: value objects, enums, data objects and the collections that you build with `make()`.
- One behavior per test. The name reads as a specification: "refunds a payment after a paid order gets cancelled".
- Name a test that expects an error `{behavior}_throws()`, or `{behavior}_throws_{error_name}` when it expects one specific error: `rejects_an_unknown_rut_throws_invalid_rut`. Adapt the casing to the language.
- Name a test that holds only under a condition `{behavior}_{when|unless}_{condition}`: the assertions pass when the condition is met. Example: `caches_columns_when_called_more_than_once`.
- Structure each test as arrange, act, assert. It stands alone, needing neither other tests nor a particular order.
- Test the behavior, not the implementation. Assert on outcomes: stored state, responses, dispatched work. Not on the private methods that ran.
- Cover the edge cases and the failure paths: zero and negative values, a missing record, an unauthorized caller, a failing external call, an invalid transition.
- Assert on the fields the behavior under test touches, not on every field of the object. An unrelated column then never breaks an unrelated test.
- `assert` calls stay inside tests.

By home:

- Actions: construct a data object, invoke the action, then assert the returned object plus the stored state. Fake the side effects.
- Handlers: HTTP tests that check the status, the redirect, the response shape and the forbidden case.
- Input types: one labeled case per invalid payload.
- Entities: relationships, type conversions and scopes, checked at the data layer. Run the tests of a builder on a real database.
- Jobs: assert the dispatch first, then run the handler itself.
- Webhooks: a valid signature processes, an invalid signature is rejected, a filtered event stores nothing.
- Policies: the allowed case and the forbidden case.

Fakes and mocks:

- Prefer the fakes that the project already uses. Most frameworks ship them: HTTP, mail, events, queue, storage, clock.
- Mock only the boundaries of the project and the SDKs of third parties. Too many mocks couple the test to the implementation.
- Fake only the collaborators that the test needs. When a test fakes all collaborators, the real behavior stays hidden.

Organization and speed:

- The test tree mirrors the structure of the app. Group by feature.
- Data-driven cases handle a matrix of inputs.
- Keep the tests fast: fakes instead of real services, a minimum of data, an in-memory or dedicated test database, parallel runs in CI.
- Architecture tests convert conventions into failing checks: suffix rules, dependencies between layers, banned debug calls. Add them where the toolchain supports them.

## Calls to an external AI service

Treat every call to an AI service as a crossing into an external realm, and observe it.

- Log every call with its cost, owner, model, latency, outcome and prompt version. The outcome judges a call: a `200` response can still hold a failure. For a stream, record how long the first token takes to arrive; it is the number the caller feels.
- Budget enforcement fails open when the budget store itself is down. Only a budget decision may block a request, and the model and the provider never come from request input; they come from configuration.
- Tracking context attaches in the class that owns the call, never inside a transport handler. Calls that share a request or a job join one trace. Each call path uses one tracking mechanism.
- Store the records off the request path. Sample the bodies, delete the old ones and remove the sensitive data.
- Give each user, team and model budgets for cost and requests. Enforce a budget before the call goes out. Alert on the error rate, the latency, the cost and the volume.
- In tests, fake the tracker and the HTTP client, then assert that the important calls are tracked with the correct context.
- Skip the tracking when AI is one minor call in a secondary feature.
- Measure quality, not only cost. Attach a score to each call (user feedback, a judge model, a reviewer, a programmatic check). Compare two prompt versions by splitting live traffic and reading cost, latency, errors and scores per version. Run a prompt against a fixed set of test cases before it ships.

## Code quality and tooling

- Format with the formatter of the project. Never format by hand.
- Keep the static analyzer clean. Correct the type or the call. Do not suppress an error without an inline reason. Never add to a baseline to hide a new error.
- Adopt a static analyzer in steps: start it at a moderate level on the existing code, record what it already finds in a baseline, and wire it into CI only when a run comes back clean. A check that fails on every run gets ignored, so it protects nothing.
- Run an automated refactoring in preview first and read every change it makes. Treat the tool as a fast junior developer: the tests run after each pass, and a CI job in check mode fails while pending transformations remain.
- Run format, static analysis and tests as separate CI jobs. Run the tests in parallel and cache the dependencies. One script runs the same checks locally, so a local run and a CI run never drift.
- After each change: run the formatter, the static analyzer and the affected tests. Correct what they report. Then report the task as done.

Dependencies:

- A dependency is a long-term choice. Before adding one, ask: does the framework already do this? Does the package stay maintained? Does it support the version that the project runs? Read its source, and confirm a test suite exists. Check the upgrade path (a changelog, versioned releases, migration guides) and the bus factor (one maintainer or an organization).
- Build the capability yourself when the package covers far more than the need, when it forces its base classes or structure on the project, or when the feature carries the rules of the business itself, which a package update must never change.
- Never invent a package name. Confirm that the package exists.
- Audit the dependencies in CI. `references/operations.md` holds the hygiene: scheduled audits, one-at-a-time updates, pruning, and the constraints that production accepts.

Configuration and secrets:

- Read an environment variable only in the configuration code. For each new variable, add a safe placeholder to the example environment file, and add the variable to the configuration.
- A value that changes often (a default model, an API base address) belongs in the configuration, not in a signature or a literal, so a change is one edit.
- Keys in one configuration file share one casing style and stay flat and descriptive. Deep nesting asks for a new file.
- Never commit a secret. Rotate a secret that was committed. Deletion is not sufficient.
- Production disables debug output, uses HTTPS, keeps request forgery protection on, secures the session cookie, and keeps admin and observability dashboards behind an authorization check.

Deployment:

1. Tag the release with a semantic version.
2. Install the production dependencies.
3. Run the migrations.
4. Restart the workers on every deploy. A worker runs the old code until that restart.
5. Verify with a smoke test, the logs and the queue of jobs.

## Failure modes of generated code

- Outdated patterns. Read the manifest for the installed versions before you use a recent idiom.
- Too many small classes: for one action, the code has an interface, an abstract base class, one repository, a service and one factory. More classes are not cleaner.
- Defensive noise: try and catch that swallows an error, a null check after a binding that already guarantees a value, a comment that restates the code.
- Missing authorization.
- Packages and API calls that do not exist.
- Inconsistency across sessions. Written conventions fix it. When the same mistake appears twice, the fix is one line in the written rules, not a longer prompt.
