# Go

Go names follow Effective Go and Go Code Review Comments. They outrank this file: trace `language: Effective Go`. A framework that owns a verb outranks both. When no file that you opened shows a form, use the forms below and trace `guide: language-shapes, Go`.

## Contents

- Naming forms
- Ecosystem
- Framework names for the homes
- Verbs
- Verbs that the language already owns
- Doc comment
- File organization
- Tests

## Naming forms

| Form | Shape | Example |
| ---- | ----- | ------- |
| Case | MixedCaps with no underscore. An exported name starts with a capital letter | `DatabaseBackup`, `isConnected` |
| Predicate | `Is`, `Has`, `Can` or `Should` prefix, with a `bool` result | `IsConnected() bool` |
| Negation | Insert `Not` into the positive name | `IsNotConnected()`, `ShouldNotReboot()`, `FlagAsNotExtensive()` |
| Constructor | `New` plus the name of the package. `New` alone inside the package of the type | `schedule.New()`, `New()` in package `tests` |
| Option | `With` prefix on a functional option | `WithTimeout(time.Minute)` |
| Error value | A sentinel error `Err` plus the condition, or an error type with an `Error` suffix | `ErrNotFound`, `ValidationError` |
| Accessor | The noun with no `Get` prefix, or an exported field | `user.Name`, `post.ID` |
| Handler | A function named for the action | `Index`, `Show`, `Store`, `Update`, `Destroy` |
| Job | A struct with exported data, and a `Handle(ctx)` method | `ProcessPodcast{PodcastID: 42}` |
| Test | `Test` plus a sentence that states the behavior | `TestUsersCanCreateAPost` |
| Doc comment | A sentence that starts with the name | `// IsConnected reports whether ...` |

The name of a package supplies the noun. Inside the package `articles`, write `Make` and `Create`, not `MakeArticle` and `CreateArticle`. A reader then writes `articles.Make(...)`, and the call does not stutter.

Go has no named, optional or default parameters. A flag method changes a struct in memory, and the caller stores the struct once, at the end. A mark method changes the struct and also stores it in the same call. A method that needs options takes functional options, or an `Options` struct when siblings use one.

## Ecosystem

- Manifest: `go.mod` and `go.sum`. They name the framework and its version.
- Framework source: run `go env GOMODCACHE`, then open the directory of the module. `go doc <package>.<Name>` shows the doc comment of a verb.
- Format: `gofmt -w .`, or `goimports -w .` when the project has it. Analyze: `go vet ./...`, then `staticcheck ./...` when the project has it. Test: `go test ./...`.

## Framework names for the homes

Go has no dominant framework, so the standard library and the project decide.

- Transport handler: `func (w http.ResponseWriter, r *http.Request)` or `http.Handler` in the standard library. A function that takes the request and returns the response in a web framework.
- Input type: a struct with tags, validated by the validation package of the project.
- Entity: a plain struct with `db` and `json` tags.
- Action: plain functions in an `actions` package, with `context.Context` as the first parameter.
- Job: a struct with a `Handle(ctx context.Context) error` method.
- Policy: a function that takes the user and the subject, and returns an `error`.

### Laravel Go

Laravel Go (module `go.laravel.com`, skeleton `laravel/go`) owns these verbs and homes, and outranks the list above. Goravel is another framework with its own names.

- Handler: a package per resource under `handlers/`, with package-level functions `Index`, `Show`, `Create`, `Store`, `Edit`, `Update` and `Destroy` of the form `func Show(r *web.Request) *web.Response`. A route refers to them as `welcome.Show`. An operation outside those seven becomes a new sub-resource package (`publishedposts` with `Store` and `Destroy`), not a custom verb. Package names are lowercase with no underscore.
- Constructors and predicates follow the language: `New...`, and `Is`, `Has`, `Can` or `Should` for a `bool`.
- Model: a struct in `models/` with `json` tags; `CurrentUser(ctx)` lives there too. A policy (`auth.Ability`) stays in the model file unless the project has `policies/`.
- Actions: plain functions grouped by domain in `actions/posts.go`. Services are built in `services.New` and read with `services.From(ctx)`.
- Reusable middleware lives in the package of its feature, never in a `middleware` package, which collides with `go.laravel.com/middleware`.
- Console commands, jobs, events and listeners live in `commands/`, `jobs/`, `events/` and `listeners/`; a few small events or listeners share one file.
- Run commands with `laravel <command>` or `go run . <command>`; the framework docs ship inside the module, so open them before naming anything (`.agents/skills/writing-laravel-go-apps/`). The framework is pre-1.0; read the version in `go.mod`.

## Verbs

Idiomatic examples of each verb family live in `go-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language already owns

Use each verb as its owner intends. Trace the divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| Built-in | `append(slice, item)` | Adds an item at the end of a slice |
| Built-in | `delete(map, key)` | Removes the value at the key |
| `sync.Map` | `Store`, `Load`, `LoadOrStore`, `Delete` | A concurrent map with a put, a get and a fallback pair |
| `context` | `WithTimeout`, `WithValue`, `WithCancel` | Options that return a new context |
| `exec.Cmd` | `Run`, `Output` | Runs a shell command |
| `http.Handler` | `ServeHTTP` | The entry point of a transport handler |
| `io` | `Read`, `Write`, `Close` | The verbs of a stream |
| `testing` | `Fatal`, `Error`, `Run` | A test fails with a message |

## Doc comment

A doc comment starts with the name. It states the contract: what the function does, the behavior that the signature does not show, and each error that the caller handles.

```go
// Users retrieves the users as instances from the directory.
//
// It reads one file for each user. It skips a file that fails to parse,
// so that one corrupt file does not hide the other users.
//
// It returns an error that wraps ErrNotDirectory when directory is not a directory.
func Users(ctx context.Context, directory string) ([]User, error) {
	entries, err := fs.ReadDir(os.DirFS(directory), ".")
	if err != nil {
		return nil, fmt.Errorf("read users directory %q: %w", directory, err)
	}

	users := make([]User, 0, len(entries))

	for _, entry := range entries {
		user, err := parseUser(ctx, directory, entry.Name())
		if errors.Is(err, ErrCorruptUserFile) {
			continue
		}

		if err != nil {
			return nil, err
		}

		users = append(users, user)
	}

	return users, nil
}
```

The comment does not repeat the parameter types. It states the return case and the error. A function that returns an error states it only when the error has a meaning that the caller handles.

## File organization

- Put a high-level function first, then the private helpers that it calls, so that the file reads top-down.
- Separate the tasks of a body with one blank line, and give each `{ }` body its own lines, although `gofmt` accepts a one-line function. The check of an error sits directly under the call that returns it: both are one task. A blank line follows its closing brace.
- Keep a type with its enums and its policies in the same file. Go does not need one type for each file.
- Do not create a `helpers`, `common` or `utils` package. Name the package after the domain.
- Use a comment for a reason that the code does not show. Do not narrate the code.

## Tests

The name of a test is a sentence that states the behavior. Go 1.24 and later provide `t.Context()`.

```go
func TestUsersCanCreateAPost(t *testing.T) {
	ctx := t.Context()
	user := testUser(t)

	post, err := posts.Create(ctx, user, posts.NewPost{Title: "Hello World"})
	if err != nil {
		t.Fatalf("create post: %v", err)
	}

	stored, err := store.FindPost(ctx, post.ID)
	if err != nil {
		t.Fatalf("find post: %v", err)
	}

	if stored.UserID != user.ID {
		t.Errorf("stored.UserID = %d, want %d", stored.UserID, user.ID)
	}
}
```

Use a table-driven test with `t.Run` for a matrix of inputs. Use `errors.Is` to assert an error.

```go
func TestParseRejectsInvalidValues(t *testing.T) {
	tests := []struct {
		name  string
		value string
	}{
		{name: "empty", value: ""},
		{name: "letters", value: "abc"},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			_, err := rut.Parse(test.value)
			if !errors.Is(err, rut.ErrInvalid) {
				t.Errorf("rut.Parse(%q) error = %v, want ErrInvalid", test.value, err)
			}
		})
	}
}
```

A helper that stops the test calls `t.Helper()` first, so that the report points to the caller.
