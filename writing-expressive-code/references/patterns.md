# Construction patterns: recognize the need, then choose

A pattern answers a need, not a name. This file states, for each pattern, the input that the code shows and the reason that makes the pattern fit. You choose the pattern; the tables only list the candidates and their trade-offs. The body of each pattern is the writer's job: shape it after the app, then the framework, then the language. This file gives the decision and the call-site shape.

## Contents

- Decide first
- Input and reasoning to candidates
- Catalogue: purpose, pros and cons
- The patterns
- Patterns to avoid by default

## Decide first

1. Does a plain function, a sequence of calls, a named argument or an existing helper solve it? Then no pattern. Most code needs none.
2. Does the app already use a pattern for this need? Copy it: its names, its folder, its registration.
3. Does the framework ship one (a manager, a pipeline, a middleware stack, a query builder, an event bus)? Extend that one. Never build a second copy beside it.
4. Otherwise, reason it out:
   1. **Input.** State what the code shows, in one line: the call site, the signature, the branches, the repeated lines.
   2. **Because.** State the need behind it, in one line: what the code must do that the plain form does badly.
   3. **Candidates.** Find the rows below whose input and reason both match. The same input with a different reason points to a different pattern: many arguments because something is configured in steps is a builder; many arguments because they form one concept is a value object.
   4. **Choose.** Weigh the pros and cons of each candidate against the code in front of you, and take the one that adds the least structure for the callers that exist today. When no candidate is clearly better, take the simpler one.
5. Build the fewest drivers, steps and options that today's callers need, but never cut the parts a pattern lists under **Always**: without them it is not that pattern, and the next caller has to rebuild it.

Introduce a pattern when its input is present in the code, not when it might appear. Trace the choice with its input and reason: `many optional parts + configured in steps -> builder <- guide: patterns`, or `mail transports -> manager <- framework: Mail/MailManager.php`.

## Input and reasoning to candidates

| Input: the code shows... | Because: it needs to... | Candidates | Not when |
| ------------------------ | ----------------------- | ---------- | -------- |
| Many arguments, mostly optional or unrelated; call sites pass `null` or placeholders; a fourth parameter needs the signature to read | Configure one thing across steps (conditional parts, a configured instance reused, validation before one effect), then act once | Builder | Two or three arguments; or every option is known at the one call: named arguments or an options object, per the language |
| Many arguments that always travel together and share rules (`lat`, `lng`; `amount`, `currency`) | Treat them as one concept | Value object (`architecture.md` § Value objects, enums and states) | The values are unrelated |
| One type created from input in several forms, or with defaults to fill | Translate each input form into one valid instance | Named constructors | One plain constructor with no defaults suffices |
| A concrete class picked from a runtime value at several call sites | Keep callers ignorant of the concrete class | Factory function, or a registry when the set grows | One call site, or the set is closed: an exhaustive `match` |
| One capability with interchangeable backends, picked by configuration or by name, and swapped in tests | Let the environment decide the backend | Manager over adapters | Only one backend exists, and tests do not swap it |
| One computation whose rule changes per call with the data (`carrier`, `tier`, `country`) | Pick the rule from the data | Strategy, or a function per rule in a table | The rule never changes at runtime |
| Five or more ordered steps over one object, steps that vary by context, or steps reused across operations | Run a process as a list of independent steps | Pipeline or middleware chain | Two or three fixed steps: call them in sequence |
| The same extra behavior (cache, retry, log, metrics, rate limit, lazy load) around calls to a contract | Add behavior without touching the implementation or its callers | Decorator (a proxy when it controls access or loading) | One call site needs it: write it inline |
| Vendor SDK types, names or errors reach domain code | Make the domain speak its own language | Adapter (gateway) behind a domain contract | The SDK is already the project's contract |
| A key (string, enum, event name, command) selects a handler, and the set keeps growing | Add a case without editing a central switch | Registry, or dispatch table | The set is closed and small: an exhaustive `match` on an enum |
| Several handlers, where the first one that accepts the input wins and order matters | Let the input decide which handler applies | Chain of handlers | One handler always applies |
| `if` branches on a status field spread across methods; some transitions must be refused | Give an object a lifecycle with allowed transitions | State (`architecture.md` § Value objects, enums and states) | Two states and one flag |
| Side effects after an operation that the caller does not wait for, or several parties that react to it | Decouple the trigger from the reactions | Events and listeners (`architecture.md` § Background work) | The caller needs the result, or one reaction exists and stays in the same transaction |
| An operation that must be queued, retried, logged, scheduled or undone | Turn a request into an object that outlives the call | Command, or a job | The operation runs once, now, in the call |
| A tree where a part and a whole answer the same question (bundle price, nested menu, permission groups) | Treat one item and a group of items alike | Composite | The structure is flat |
| Repeated `null` checks for an optional collaborator | Give absence a safe neutral behavior | Null object (`GuestUser`, `NullLogger`) | Absence is an error: throw instead |
| Query conditions that combine per request | Compose a filter from parts | The query builder or scopes of the framework (`architecture.md` § Query builders and collections) | |
| The same business rule checked in memory at several places, and combined with `and`, `or`, `not` | Name a rule once and combine it | Specification | One place checks it: a method such as `isOverdue()` |
| Callers repeat the same sequence of calls across several subsystems to do one thing | Give one entry point to the choreography | An action (`architecture.md` § Actions), or a facade over a library | One subsystem is involved |

## Catalogue: purpose, pros and cons

| Pattern | What it accomplishes | Pros | Cons |
| ------- | -------------------- | ---- | ---- |
| Named constructors | One readable entry per input form | Call sites read as intent; invariants sit in one place | One method per form; a plain constructor is simpler when one form exists |
| Builder | Configure in steps, act once in a terminal verb | No `null` placeholders; options read as English; validation at one point | More code than a signature; a half-built object can exist until the terminal verb |
| Value object | Bundle values that form one concept, with their rules | Fewer arguments; rules travel with the data; equality by value | One more type; overkill for unrelated values |
| Factory | Create the right concrete type from a value | Callers stay ignorant of concrete classes | Indirection; for a closed set an exhaustive `match` is clearer |
| Manager | Pick a backend by configuration or name, built on first use | Swap backends and test doubles by configuration; one contract | The most structure of all: contract, registration, default, test driver |
| Strategy | Swap one rule per call | Each rule is small, named and tested alone | Indirection for a rule that never changes; a selector to maintain |
| Pipeline or middleware | Run ordered, independent steps over one object | Steps reorder, reuse and test alone | Flow is harder to follow; overkill for a few fixed steps |
| Decorator or proxy | Add cross-cutting behavior around a contract | The implementation stays focused; wrappers stack | Stack order matters and hides in the composition root |
| Adapter | Translate a vendor API into a domain contract | The vendor can change; vendor errors become domain errors | One more layer; a contract that copies the SDK adds nothing |
| Registry or dispatch table | Map keys to handlers in an open set | A new case needs no central edit | No exhaustiveness check; a missing key fails at runtime |
| Chain of handlers | Let the first handler that accepts the input act | Handlers stay independent; order is explicit in a list | The handler that acted is not obvious; order bugs are silent |
| State | Encode allowed transitions per state | Illegal transitions become impossible or loud | More types than a flag; overkill for two states |
| Events and listeners | Decouple an operation from its side effects | Reactions add without touching the trigger; they can run in the background | Flow is implicit; ordering and failures need care |
| Command or job | Make an operation an object that can be queued, retried or undone | Retries, scheduling, audit | Serialization and idempotency to design |
| Composite | Treat a part and a whole through one contract | Recursion disappears from callers | A forced common contract for parts that differ |
| Null object | Replace absence with a neutral behavior | No `null` checks at call sites | Hides absence where absence is a bug |
| Specification | Name a business rule and combine it | Rules read as domain language and reuse | Heavy for one rule in one place |
| Facade | One entry point over a set of calls | Callers stay short | Grows into a grab bag without one responsibility |

## The patterns

### Named constructors

- Shape: `Money::fromCents(1500)`, `Rut::parse(input)`, `Article::make(path)`. The verbs keep their dictionary contracts.
- One constructor per input form. The private constructor holds the invariants; the named ones only translate.

### Builder

- Shape: `Transcode.video(video).quality("low").withGeolocation().to("/sample.mp4")`. The entry names the subject, each `with...()` or noun method configures, and one terminal verb acts.
- The terminal verb carries the effect and the dictionary contract: `run()`, `send()`, `get()`, `save()`, `push()`, or a preposition that reads as English (`to(path)`). Nothing touches I/O before it.
- Validate in the terminal verb, so a half-configured builder fails with the name of the missing part.
- `with...()` configures what comes back or how it runs; `include...()` sets data that travels out. A negative option takes `without...()`.
- Follow the idiom of the language: return a copy where values are immutable (and siblings do that), the same mutable instance otherwise. Never mix the two in one builder.
- Leave existing long signatures alone unless the task asks to change them.

### Manager (driver manager)

- Shape: `storage.driver("s3").put(path, contents)`, and `storage.put(...)` for the default driver. A custom backend registers through `storage.extend("dropbox", factory)`.
- **Always**, even with a single caller:
  1. One contract that every driver implements, named for the capability (`Filesystem`, `MailTransport`). Callers type against the contract, never against a driver.
  2. The default driver name read from the configuration.
  3. Each driver built on first use and kept, never all of them at boot.
  4. `extend(name, factory)` to register a driver the manager does not ship.
  5. An in-memory or log driver (`array`, `log`) shipped in the source tree beside the real drivers, and a valid configuration value like them. Tests, local development and continuous integration switch the default to it through the configuration, and tests assert on what it recorded. A fake registered through `extend()` inside one test file does not replace it: the next suite and every developer machine need it too.
  6. An unknown driver name throws at once with the name in the message (`UnsupportedDriver`).
- The manager does those jobs and forwards calls to the default driver. Business logic stays out.
- Name the drivers by their backend (`s3`, `smtp`, `log`, `array`).
- Choose a manager when the backend comes from configuration or from a name; choose a strategy when it comes from the data of each call.

### Strategy

- Shape: `shipping.costFor(order)`, where a selector picks the strategy from the order (`carrier`, `tier`, `country`) through an enum match or a dispatch table.
- Name each strategy by its rule (`FlatRateShipping`, `WeightBasedShipping`), and the contract by what it computes (`ShippingCost`).
- In a language with function values, a function per rule in a table is enough. Introduce a type only when a strategy needs state or dependencies.

### Pipeline or middleware

- Shape: `pipeline.send(order).through(steps).then(complete)`, or the middleware stack of the framework.
- `architecture.md` § Pipelines owns the rules: one passable object, steps that get their dependencies from outside, the step list decided before the run, each step tested alone.

### Decorator

- Shape: the caller still sees the contract. `CachingTaxCalculator` wraps a `TaxCalculator` and is one too. The composition root stacks the wrappers.
- Name the decorator by what it adds plus the contract (`RetryingPaymentGateway`, `LoggingMailer`).
- One concern per decorator. The decorated object never knows it is wrapped.

### Adapter (gateway)

- Shape: `payments.charge(customer, amount)` on a `PaymentGateway`, with `StripePaymentGateway` as the adapter. Vendor types never leave the adapter. With one vendor, the adapter class is the domain contract; extract an interface at the second vendor, or when a test must swap it.
- The adapter translates vendor errors into domain errors named for the broken rule (`CardDeclined`, not `StripeException`).
- With several vendors, the adapters become the drivers of a manager.

### Registry or dispatch table

- Shape: `handlers[event.type].handle(event)`, or `registry.for(command).run()`.
- Registration happens in one place: the composition root, a configuration file, or the discovery of the framework. A missing key throws with the key in the message.
- A closed enum with a handful of cases needs no registry: an exhaustive match lets the compiler point at the new case.

### Chain of handlers

- Shape: `parsers.first(parser => parser.supports(file)).parse(file)`, or `guards.authenticate(request)`.
- Each handler answers one predicate (`supports(input)`, `accepts(request)`) and does one job. Order lives in the list, never inside a handler.
- When no handler accepts, throw an error that names the input, unless the app defines a fallback.

### Null object

- Shape: `user.subscription().isActive()` works for a guest because the guest's subscription is a `NoSubscription` that answers `false`.
- Use it only where absence has a safe neutral behavior. Where absence is a bug, throw at the boundary instead.

### Factory

- Shape: `Notification::for(channel)` or `exporterFor(format)`, which returns an instance that implements one contract.
- Selection lives in one place: an exhaustive `match` for a closed set, a registry for an open one. An unknown value throws with the value in the message.

### Command or job

- Shape: `queue.dispatch(SendInvoice.make(invoice))`. The command holds the data of the request; a handler or its own `run()` performs it.
- Name it by the action phrase (`SendInvoice`). Keep its data serializable, and make the handler idempotent so that a retry is safe.

### Composite

- Shape: `bundle.price()` sums `item.price()` of each child, where a child is an item or another bundle.
- Parts and wholes implement one contract named for the question they answer (`Priced`). Callers never check which one they hold.

### Specification

- Shape: `overdue.and(highValue.not()).isSatisfiedBy(invoice)`, each rule a named object or function.
- Name each rule as an adjective of the domain (`Overdue`, `HighValue`). When the same rule must also filter a query, keep one source and translate it into a scope.

## Patterns to avoid by default

| Pattern | Why | Prefer |
| ------- | --- | ------ |
| Singleton or global static state | Hides a dependency, breaks tests and long-running workers | A single instance managed by the container or the composition root |
| Service locator inside domain code | Hides what a unit needs | Constructor injection |
| Template method through inheritance | Couples every subclass to the base order of steps | Strategy or pipeline |
| An abstract factory, interface or base class with one implementation | Structure with no second caller | The concrete type; extract the contract when the second implementation arrives, or when a test must swap it |
| A "manager" or "processor" that only groups unrelated functions | A generic name over mixed responsibilities | Split by responsibility and name each piece by its domain concept |

The word `Manager` is reserved for the driver manager above. A class that only holds miscellaneous logic gets the name of the thing it manages instead.
