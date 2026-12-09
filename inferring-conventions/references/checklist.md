# Detection checklist

Groups: A validation · B transport · C authorization · D data access · E architecture · F frontend · G database · H testing · I responses · J idioms.

Each line is a genuine fork: the stack offers several valid approaches, the choice changes what the next agent writes, and no active tool picks for you. Formatting, linter-owned forms and framework defaults are left out on purpose. After the dash: where to look. Translate generic terms to the stack with [ecosystems.md](ecosystems.md). Skip a group the project has no layer for (a CLI has no F; a library may have no B, C or I). (arch) marks the highest-signal rows: record presence and deliberate absence. Run one batched search per group.

## A. Validation and input

1. Validation entry point: inline in the handler vs request or form classes vs a schema library (Form Requests, DRF serializers, strong params, Pydantic, Zod or class-validator, Bean Validation, FluentValidation, Ecto changesets) — request, form, schema or DTO folders; validation calls inside handlers.
2. Custom rules: reusable rule classes vs inline closures vs rules registered at boot — a rules or validators folder; registration in boot code.
3. Input access: typed accessors or bound objects vs raw request maps (`params[...]`, `request.data[...]`, `req.body.x`) — handler bodies.
4. Error messages: central translation files vs messages beside each rule — locale folder; message overrides in validators.

## B. Transport layer and routing

5. Handler shape: single-action vs resource-style vs free-form multi-method — single-method handler classes; resource vs verb route declarations.
6. Logic location (arch): in handlers vs delegated to actions, services, use cases or jobs — a few handler bodies; logic folders.
7. Route declaration: closures vs handler classes vs decorators or attributes vs a central route file — route files; route decorators.
8. Middleware assignment: per route or group vs on the handler class vs global — middleware, filters, guards, interceptors, `before_action`.
9. Record lookup: framework binding of path parameters vs manual find-or-fail — typed record parameters vs lookups at the top of handlers.
10. Rate limiting: named limiters vs inline limits per route — limiter definitions in boot code.

## C. Authorization

11. Authorization home: policy classes vs ad hoc checks vs a central permission map or role library — policies or permissions folder.
12. Call site: handler body vs route middleware or guards vs decorators (`@PreAuthorize`, `[Authorize]`, `permission_classes`) vs the view layer — authorize, can, permission, guard.

## D. Data access and models

13. Field exposure: allow-list vs block-list vs explicit mapping — model or serializer declarations.
14. Derived attributes: getter methods vs computed properties vs decorators; record a legacy hold a tool would rewrite — accessor styles in models.
15. Primary keys: auto-increment vs UUID vs ULID or other sortable IDs — migration key columns; ID mixins on models.
16. Value casting: cast or converter classes vs inline conversion vs built-in casts — casts or converters folder.
17. Query layer (arch): ORM in handlers vs repositories vs query objects vs raw SQL or a query builder — repository or query folders; where non-trivial queries are built.
18. Reusable query fragments: scopes or managers on the model vs builder or specification classes — model scopes; builder folders.
19. Lifecycle reactions: observers or signal receivers vs model hooks vs domain events — observers, signals, subscribers; model hooks.
20. Eager loading: per-query includes vs model-level defaults; a lazy-loading guard is separate — include, join-fetch, preload calls.

## E. Architecture and organization

21. Action or service structure (arch): one-method action classes vs multi-method services vs neither; record the entry method — the source tree; the entry method in the folder found.
22. Data carriers (arch): DTOs or value objects (data library, records, dataclasses, readonly classes, structs) vs maps or arrays — data or DTO folders.
23. Dependency acquisition: injection vs container lookups, service locator or global singletons — constructors vs global access.
24. Decoupling: events or messages with listeners vs direct calls — events, listeners; dispatch, publish, emit.
25. Framework access: global helpers vs facades or static accessors vs injected objects — config, auth and logging call forms.
26. Namespace layout (arch): default skeleton vs domain, module, feature or bounded-context folders — the source tree.
27. Enumerations: native enums vs constants vs string literals; backing type; case naming; location — enums folder.
28. Error signaling: exceptions vs result or error values vs codes; domain error types vs generic — error folders; thrown vs returned errors.

## F. Frontend and views

29. Stack: server templates vs server-driven components (Livewire, Hotwire, LiveView, HTMX, Blazor Server) vs a client framework inside the app or as a separate SPA — manifests; views and client entry folders.
30. View composition: component classes vs template-only components vs partials — component folders; include directives.
31. Component format: the variants the installed major version allows (single vs split files, class vs function, options vs composition API, server vs client components) — a few components of each kind.
32. Localization keys: short dotted keys vs full-sentence keys — locale folder; call sites.
33. Styling: utility classes vs scoped or module styles vs CSS-in-JS vs component-library props — style config; a few components.

## G. Database and migrations

34. Foreign keys: helper shorthand vs explicit constraints vs none — migration folder.
35. Reversibility: real reverse steps vs one-way migrations — reverse or `down` steps against the migration count.
36. Enum storage: database enums vs strings with an app enum vs lookup tables — migrations; model casts.
37. Transactions: closure or block helper vs manual begin and commit vs decorator (`@Transactional`, `atomic`) — each form.
38. Idempotent writes: upsert or create-or-update helpers vs find-then-save — each form.

## H. Testing

39. Runner and style where the stack offers several (Pest vs PHPUnit, RSpec vs Minitest, pytest vs unittest, Jest vs Vitest vs node:test, JUnit vs Kotest, xUnit vs NUnit, table-driven Go tests vs one function per case) — test config; a few tests.
40. Database reset: rollback vs truncation vs fresh schema — test setup.
41. Fixtures: factories vs fixture files vs manual inserts vs app services; seeded reference data is separate — factory, fixture and insert calls in tests.
42. Isolation: mocks of the app's own classes vs real integration vs hand-written fakes; framework fakes for mail, queues or HTTP are a default — mocking library use.
43. Endpoint assertions: whole body vs fragments vs fluent or snapshot — endpoint tests.
44. Test location and naming: beside the code vs a separate tree; file and test name pattern — test paths vs source paths.

## I. Responses and APIs

45. Response shape: serializer or resource classes vs ad hoc maps vs returning models — resource, serializer or presenter folders; handler returns.
46. Conditional relations: included only when loaded vs always accessed; plain fields are not rivals — relation fields in serializers.
47. Pagination: offset with totals vs simple vs cursor; record only a stable policy per endpoint group, never a project-wide majority — each form grouped by endpoint type.
48. Error format: a standard (problem details, JSON:API) vs a house envelope vs the framework default — the error handler.
49. URL generation: named routes vs literal paths vs handler references — handlers and views.

## J. Language idioms

50. Iteration: collection or stream pipelines vs comprehensions vs loops.
51. Strings: fluent helpers vs static helpers vs native functions.
52. Dates: framework helpers vs the date library vs native types; mutable vs immutable policy checked separately.
53. Absence: nullable types vs option types vs sentinels vs null objects.
54. Async: async/await vs callbacks vs promise or future chains vs reactive streams vs blocking calls in workers.
55. Logging: structured fields vs interpolated messages; injected vs global logger.
