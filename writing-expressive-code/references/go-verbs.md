# Go verbs

Idiomatic Go examples of each verb family of the dictionary in `SKILL.md`. `go.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: go-verbs, <section>`.

## Contents

- Build and persist
- Build from a value
- Ask the state
- Collections and data
- State and timestamps
- Fallbacks and gates
- Build, then execute
- Realms
- Callable single-action type
- Errors

## Build and persist

```go
package articles

// Make builds an article in memory. It never stores the article.
func Make(path string) Article {
	return Article{Path: path}
}

// Create stores a new article and returns it with its ID.
// It returns an error when the store is not available.
func Create(ctx context.Context, article Article) (Article, error) {
	return store.InsertArticle(ctx, article)
}

// Update stores the changes of an article that is already stored.
// It returns ErrNotStored when the article has no ID.
func Update(ctx context.Context, article Article) error {
	if article.ID == 0 {
		return ErrNotStored
	}

	return store.UpdateArticle(ctx, article)
}
```

A caller writes `articles.Make("vacations.md")`, `articles.Create(ctx, article)` and `articles.Update(ctx, article)`.

## Build from a value

```go
package rut

// Parse builds a Rut from a string, a number or a Rut.
// It returns ErrInvalid when it cannot.
func Parse(value any) (Rut, error) {
	switch value := value.(type) {
	case Rut:
		return value, nil
	case int:
		return FromNum(value), nil
	case string:
		return fromString(value)
	default:
		return Rut{}, ErrInvalid
	}
}

// FromNum builds a Rut from its number.
func FromNum(num int) Rut {
	return Rut{num: num, vd: vdOf(num)}
}
```

For JSON, the standard library owns the verb: implement `UnmarshalJSON` on the type, or call `json.Unmarshal`. Offer `FromJSON(data []byte) (Article, error)` as a thin named constructor only when siblings have one.

## Ask the state

```go
func (s *Server) IsConnected() bool {
	return s.conn != nil
}

func (s *Server) IsNotConnected() bool {
	return !s.IsConnected()
}

func (s *Server) ShouldReboot() bool {
	return s.status == StatusIdle
}

func (s *Server) ShouldNotReboot() bool {
	return !s.ShouldReboot()
}

// Is reports whether the two articles are the same record.
func (a Article) Is(other Article) bool {
	return a.ID == other.ID
}

// IsValid reports whether the article can be stored.
func (a Article) IsValid() bool {
	return a.validate() == nil
}

// Validate returns ErrInvalidArticle when the article cannot be stored.
func (a Article) Validate() error {
	return a.validate()
}

func (a Article) validate() error {
	if strings.TrimSpace(a.Path) == "" {
		return fmt.Errorf("%w: path is empty", ErrInvalidArticle)
	}

	return nil
}
```

The private `validate` does the work. `IsValid` and `Validate` wrap it, so the two never disagree.

```go
if server.IsNotConnected() && server.ShouldNotReboot() {
	return
}
```

`Can` and `Cannot` ask about the user. `Should` and `ShouldNot` ask about the state of the object.

```go
if user.CanUpdate(post) {
	if err := store.Save(ctx, &post); err != nil {
		return err
	}
}

if user.CannotDelete(post) {
	return ErrForbidden
}
```

## Collections and data

```go
// Put stores the value at the key and replaces the value that was at the key.
func (l *List) Put(key, value string) {
	l.items[key] = value
}

// Add stores the value at the key when the key has no value.
// It reports whether it stored the value.
func (l *List) Add(key, value string) bool {
	if _, exists := l.items[key]; exists {
		return false
	}

	l.items[key] = value

	return true
}

// SetBasicInformation replaces the basic information of the player.
func (p *Player) SetBasicInformation(info BasicInformation) {
	p.information = info
}

// ToggleVisible flips the visibility of the article and returns the new value.
func (a *Article) ToggleVisible() bool {
	a.IsVisible = !a.IsVisible

	return a.IsVisible
}
```

`With` configures, with no side effect. A functional option carries it:

```go
client := NewClient("https://api.example.com",
	WithBasicAuth("user", "secret"),
	WithTimeout(30*time.Second),
)

request := NewListRequest().WithMetadata("created_at") // asks for related data to come back
```

The standard library owns the headers of a request: `request.Header.Set("X-ENV", "Testing")`. Use `IncludeHeader(name, value)` only when nothing owns the headers.

## State and timestamps

```go
// Touch sets the time of the property.
func (a *Article) Touch(property string) {
	a.touched[property] = a.now()
}

// FlagAsExtensive records that the article is extensive. It is safe to call again.
func (a *Article) FlagAsExtensive()    { a.IsExtensive = true }
func (a *Article) FlagAsNotExtensive() { a.IsExtensive = false }

// MarkAsRemoved records who removed the article, when and why.
// It stores the article in the same call.
// It returns an error when the store is not available.
func (a *Article) MarkAsRemoved(ctx context.Context, remover User, reason string) error {
	removedAt := a.now()

	a.RemovedAt = &removedAt
	a.RemovedReason = reason
	a.RemovedByID = remover.ID

	return store.Save(ctx, a)
}
```

`now` is a function field of the struct. The constructor sets it, so that a test controls the clock.

A flag method changes the struct in memory, and a mark method also stores the article in the same call:

```go
article.FlagAsExtensive()

if err := article.MarkAsRemoved(ctx, user, "Fake review written by AI"); err != nil {
	return err
}
```

## Fallbacks and gates

```go
// RetrieveOr returns the document from the disk.
// When the document is not found, it returns the result of fallback.
func (d *Disk) RetrieveOr(ctx context.Context, path string, fallback func() (Document, error)) (Document, error) {
	document, err := d.Retrieve(ctx, path)
	if errors.Is(err, ErrDocumentNotFound) {
		return fallback()
	}

	return document, err
}
```

The standard library owns `LoadOrStore` on `sync.Map`. Use it as it is.

Go has no `When` or `Unless` helper in the standard library. An `if` statement is the idiom. Do not coin one unless siblings have it.

## Build, then execute

A constructor returns the builder. Each method returns the builder, so calls chain. The last method takes `ctx` and returns the result with an error.

```go
result, err := NewTranscode(video).
	Quality("low").
	WithGeolocation().
	To(ctx, "/sample.mp4")
```

When a call needs two or three options, functional options are shorter: `NewTranscode(video, WithQuality("low"), WithGeolocation())`.

```go
// Run starts the backup. It returns an error when the backup fails.
func (b DatabaseBackup) Run(ctx context.Context) error {
	file, err := b.destination.Create(ctx)
	if err != nil {
		return fmt.Errorf("create backup file: %w", err)
	}

	defer b.database.clearTemp()

	if err := b.database.handle(ctx, file, b.options); err != nil {
		return fmt.Errorf("backup database: %w", err)
	}

	return nil
}
```

`Run` is the entry point that the user calls. `handle` is a private step that receives arguments the user does not control. A framework that runs a job calls its exported `Handle`:

```go
// Handle processes the podcast. The queue calls it.
func (j ProcessPodcast) Handle(ctx context.Context) error {
	podcast, err := store.FindPodcast(ctx, j.PodcastID)
	if err != nil {
		return err
	}

	return actions.ProcessPodcast(ctx, &podcast)
}
```

The standard library owns the verbs of a shell command: `exec.CommandContext(ctx, "systemctl", "reboot").Run()`. Call them as they are.

## Realms

```go
// Fresh returns a new document that mirrors the source.
func (d Document) Fresh(ctx context.Context) (Document, error) {
	return d.disk.Retrieve(ctx, d.path)
}

// Refresh restores the document from the source.
func (d *Document) Refresh(ctx context.Context) error {
	fresh, err := d.disk.Retrieve(ctx, d.path)
	if err != nil {
		return err
	}

	*d = fresh

	return nil
}

// Retrieve restores one property of the document from the source.
func (d *Document) Retrieve(ctx context.Context, property string) error {
	value, err := d.disk.RetrieveProperty(ctx, d.path, property)
	if err != nil {
		return err
	}

	d.properties[property] = value

	return nil
}

// Save stores the document in the local realm.
func (d *Document) Save(ctx context.Context) error {
	return d.disk.Store(ctx, d.path, *d)
}

// Push sends the document to the external realm.
func (d *Document) Push(ctx context.Context) error {
	return d.remote.Upload(ctx, d.path, *d)
}
```

## Callable single-action type

A function type is the idiom for one action:

```go
type StreamResponse func(message string) error

// NewStreamResponse returns a stream response that sends through the API.
func NewStreamResponse(api *Api) StreamResponse {
	return func(message string) error {
		return api.Send(message)
	}
}
```

A caller calls the value:

```go
stream := NewStreamResponse(api)

err := stream("Hello world!")
```

## Errors

```go
var ErrDocumentNotFound = errors.New("document not found")

// ValidationError reports that a value broke one rule.
type ValidationError struct {
	Field   string
	Message string
}

func (e ValidationError) Error() string {
	return e.Field + ": " + e.Message
}
```

Name the error after the rule that was broken. Wrap an error that you return with `%w`, so that the caller can use `errors.Is` and `errors.As`.
