# Build, refactor, review

The procedure for each kind of task. Read a procedure with the workflow and the verb dictionary of `SKILL.md`.

## Build a feature

1. Find the entry point, and give each piece its home from the table of homes in `architecture.md`.
2. Validate and authorize at the boundary, then pass the validated data to the action as a typed object.
3. Give the action typed input, and return a domain object or a data object from it. Wrap writes that touch several records in a transaction, and keep external calls outside it.
4. Keep the entry point to receive, delegate, return.
5. Write the tests first, or beside the code: the happy path, invalid input, the forbidden case, the edge cases, and side effects through fakes. Tests before implementation make the behavior reviewable before the code exists.
6. Keep the task small enough that its diff stays reviewable in one sitting. Split it when it grows.
7. Then verify, as `SKILL.md` says.

## Refactor

1. Confirm that tests cover the behavior as it stands now. Where they do not, write characterization tests before anything else.
2. Move in small steps: pull inline validation back to the boundary, business logic into an action, repeated queries into a scope or a builder, magic strings into an enum, presentation code into a read model, and side effects into events or jobs.
3. Behavior stays identical. Run the tests between steps.
4. Code that the task does not name keeps its name and its place.

## Review a diff

1. Compare the code against the file itself, its siblings, the project rules, then the framework, then the language, then the guide.
2. Report every finding with file and line, the problem, the reason that it matters, and a fix that is concrete. Group the findings by severity:
   - **Must fix**: defects of security and correctness. Authorization that is missing, unvalidated input that reaches storage, money held as a floating point value, a job that is not idempotent, a query without a limit, a swallowed error.
   - **Should fix**: structure. Business logic in a handler, an entity or a job. Untyped data that crosses layers. Magic strings. A query inside a loop. A method body with four indentation levels, or with three levels more than once. Tests that are missing.
   - **Consider**: naming, readability, consistency.
3. Give each finding its source: `app <path>`, `mismatch with sibling <file>`, `project rule <file>`, `framework <path>`, `language <guide>` or `guide: <section>`.
4. When the code around a finding consistently follows another convention, add only a note; that is not a defect. Never invent a finding just to fill the list. When the same finding repeats across reviews, propose one line in the written rules so it cannot return.
