# PHP verbs

Idiomatic PHP examples of each verb family of the dictionary in `SKILL.md`. The examples use plain PHP 8.3; a note after each one names the verbs that the common frameworks own. `php.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: php-verbs, <section>`.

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

```php
class ArticleRepository
{
    // The other methods are not shown.

    /**
     * Create a new ArticleRepository instance.
     */
    public function __construct(protected ArticleStore $store)
    {
        //
    }

    /**
     * Build an article in memory. It never stores the article.
     */
    public function make(string $path): Article
    {
        return new Article($path, visible: true);
    }

    /**
     * Store a new article and return it with its id.
     *
     * @throws \App\Articles\Exceptions\StoreUnavailableException
     */
    public function create(Article $article): Article
    {
        $article->id = $this->store->insert($article);

        return $article;
    }

    /**
     * Store the changes of an article that is already stored. It never creates.
     *
     * @throws \App\Articles\Exceptions\UpdatingNonExistingResourceException
     */
    public function update(Article $article): Article
    {
        if ($article->id === null || $this->store->missing($article->id)) {
            throw new UpdatingNonExistingResourceException('The article was never stored.');
        }

        $this->store->replace($article->id, $article);

        return $article;
    }
}
```

A caller writes `$articles->make('vacations.md')`, then `$articles->create($article)`, and then `$articles->update($article)`.

The ORM owns these verbs when the project has one. Laravel's Eloquent owns `make()`, `create()`, `update()` and `updateOrCreate()`. Symfony's Doctrine owns `persist()` and `flush()`. Use their names, without an alias.

## Build from a value

```php
class Rut implements Stringable
{
    // The other methods are not shown.

    /**
     * Create a new Rut instance.
     */
    final public function __construct(public readonly int $num, public readonly string $vd)
    {
        //
    }

    /**
     * Build a Rut from a Rut, an integer or a string.
     *
     * @throws \App\Rut\Exceptions\EmptyRutException when the value has too few characters
     */
    public static function parse(self|string|int $rut): static
    {
        // A Rut needs no parsing, only a copy.
        return $rut instanceof self
            ? new static($rut->num, $rut->vd)
            : new static(...static::split($rut));
    }

    /**
     * Build a Rut from its number and calculate the verification digit.
     */
    public static function fromNum(int $num): static
    {
        return new static($num, static::verificationDigitOf($num));
    }
}
```

A data object builds from an array:

```php
final class IssuerData
{
    /**
     * Create a new IssuerData instance.
     */
    public function __construct(
        public readonly Rut $rut,
        public readonly string $name,
    ) {
        //
    }

    /**
     * Build the issuer from the validated input of a request.
     *
     * @param  array{rut: string, name: string}  $data
     */
    public static function fromArray(array $data): static
    {
        return new static(Rut::parse($data['rut']), $data['name']);
    }
}
```

A backed enum owns `from()` and `tryFrom()`. The language owns `json_decode()`. Offer `fromJson()` as a thin named constructor only when siblings have one.

## Ask the state

```php
class Payment
{
    // The other methods are not shown.

    /**
     * Check if the payment was marked as successful or failed.
     */
    public function isSettled(): bool
    {
        return $this->successfulAt !== null || $this->failedAt !== null;
    }

    /**
     * Check if the payment was not marked as successful or failed.
     */
    public function isNotSettled(): bool
    {
        return ! $this->isSettled();
    }

    /**
     * Check if the payment is still waiting for the customer.
     */
    public function isOpen(): bool
    {
        return $this->isNotSettled() && $this->isNotExpired();
    }
}
```

The predicate reads a stored timestamp, so it costs no computation on each call.

```php
class Rut
{
    // The other methods are not shown.

    /**
     * Check if the RUT is valid.
     */
    public function isValid(): bool
    {
        return static::verificationDigitOf($this->num) === $this->vd;
    }

    /**
     * Check if the RUT is not valid.
     */
    public function isNotValid(): bool
    {
        return ! $this->isValid();
    }

    /**
     * Check the RUT and stop the flow when it is not valid.
     *
     * @return $this
     *
     * @throws \App\Rut\Exceptions\InvalidRutException
     */
    public function validate(): static
    {
        return $this->isValid() ? $this : throw new InvalidRutException();
    }

    /**
     * Check if both values are the same RUT.
     */
    public function is(self|string|int $rut): bool
    {
        return $this->num === static::parse($rut)->num;
    }
}
```

`validate()` wraps `isValid()`, so the two never disagree. A sibling that names the negation `isInvalid()` wins; keep it and trace the divergence.

```php
if ($server->isNotConnected() && $server->shouldNotReboot()) {
    return;
}
```

`can()` and `cannot()` ask about the user. `should()` and `shouldNot()` ask about the state of the object.

```php
class User
{
    // The other methods are not shown.

    /**
     * Check if the user may store changes of the post.
     */
    public function canUpdate(Post $post): bool
    {
        return $post->authorId === $this->id;
    }

    /**
     * Check if the user may not delete the post.
     */
    public function cannotDelete(Post $post): bool
    {
        return ! $this->canDelete($post);
    }
}
```

```php
if ($user->cannotDelete($post)) {
    throw new AccessDeniedException("User $user->id cannot delete the post $post->id.");
}
```

The framework owns the authorization check where it has one: a Laravel policy behind `$user->can('update', $post)`, a Symfony voter behind `$this->isGranted('POST_EDIT', $post)`.

## Collections and data

```php
class Settings
{
    // The other methods are not shown.

    /**
     * The values of the settings, by key.
     *
     * @var array<string, mixed>
     */
    protected array $values = [];

    /**
     * Store the value at the key and replace the value that was at the key.
     */
    public function put(string $key, mixed $value): void
    {
        $this->values[$key] = $value;
    }

    /**
     * Store the value at the key when the key has no value.
     *
     * Returns false when the key has a value, so the old value stays.
     */
    public function add(string $key, mixed $value): bool
    {
        if (array_key_exists($key, $this->values)) {
            return false;
        }

        $this->values[$key] = $value;

        return true;
    }
}
```

```php
class Player
{
    // The other methods are not shown.

    /**
     * Replace the basic information of the player.
     */
    public function setBasicInformation(BasicInformation $information): void
    {
        $this->basicInformation = $information;
    }

    /**
     * Flip the visibility of the player and return the new value.
     */
    public function toggleVisible(): bool
    {
        return $this->visible = ! $this->visible;
    }
}
```

`with()` configures, with no side effect. Each method returns `$this`:

```php
$client = ClientBuilder::make('https://api.example.com')
    ->withBasicAuth('user', 'secret')
    ->withTimeout(30)
    ->build();

$request = ListRequest::make()->withMetadata('created_at'); // asks for related data to come back
```

The collection classes of the frameworks own `put()`, `add()`, `push()` and `set()` (see `php.md`). An ORM may own `with()` on a query to load relations, as Eloquent does; Doctrine loads them with `addSelect()` on its query builder. The HTTP client owns the headers of a request. Use `includeHeader($name, $value)` only when nothing owns the headers.

## State and timestamps

```php
class Article
{
    // The other methods are not shown.

    /**
     * Create a new Article instance with the clock that the caller passes.
     */
    public function __construct(
        public readonly string $path,
        protected ClockInterface $clock,
    ) {
        //
    }

    /**
     * Set the time of the property, as the shell command does.
     */
    public function touch(string $property): void
    {
        $this->touchedAt[$property] = $this->clock->now();
    }

    /**
     * Record that the article is extensive. It is safe to call it again.
     */
    public function flagAsExtensive(): void
    {
        $this->extensive = true;
    }

    /**
     * Remove the record that the article is extensive.
     */
    public function flagAsNotExtensive(): void
    {
        $this->extensive = false;
    }

    /**
     * Record who removed the article, when and why. It replaces the record of a restoration.
     *
     * It is not safe to call it twice with the same result. It stores the article when $save is true.
     */
    public function markAsRemoved(User $remover, string $reason, bool $save = true): void
    {
        $this->removedAt = $this->clock->now();
        $this->removedReason = $reason;
        $this->removedById = $remover->id;
        $this->restoredAt = null;
        $this->restoredReason = null;
        $this->restoredById = null;

        if ($save) {
            $this->save();
        }
    }

    /**
     * Record who restored the article, when and why. It replaces the record of the removal.
     *
     * It stores the article when $save is true.
     */
    public function markAsNotRemoved(User $restorer, string $reason, bool $save = true): void
    {
        $this->removedAt = null;
        $this->removedReason = null;
        $this->removedById = null;
        $this->restoredAt = $this->clock->now();
        $this->restoredReason = $reason;
        $this->restoredById = $restorer->id;

        if ($save) {
            $this->save();
        }
    }
}
```

The constructor takes a PSR-20 `ClockInterface`, so a test controls the time. `touch()` and the flag methods change the object in memory only. A mark method stores in the same call, unless `save: false`. The caller stores once, at the end:

```php
$article->flagAsExtensive();
$article->markAsRemoved($user, 'Fake review written by AI', save: false);

$article->save(); // one write for all the changes
```

A mark method may dispatch its event after the save, so listeners see the stored state. Eloquent owns `touch()`, and it saves at once, so on an Eloquent model the in-memory version takes another name; a Doctrine entity owns no `touch()`. A notification package that owns `markAsRead()` keeps its own form; call it as it is.

## Fallbacks and gates

```php
class TokenRepository
{
    // The other methods are not shown.

    /**
     * Find the token, or return null when the token does not exist.
     */
    public function find(string $id): ?Token
    {
        return $this->tokens[$id] ?? null;
    }

    /**
     * Find the token, or throw when the token does not exist.
     *
     * @throws \App\Tokens\Exceptions\TokenNotFoundException
     */
    public function findOrFail(string $id): Token
    {
        return $this->find($id) ?? throw new TokenNotFoundException($id);
    }

    /**
     * Find the token, or return the fallback. A closure fallback runs only on a miss.
     *
     * @template TDefault
     *
     * @param  (\Closure():TDefault)|TDefault  $default
     * @return \App\Tokens\Token|TDefault
     */
    public function findOr(string $id, mixed $default): mixed
    {
        return $this->find($id) ?? ($default instanceof Closure ? $default() : $default);
    }
}
```

The `?? throw` expression keeps an `OrFail` method on one line. Eloquent owns `findOrFail()`, `findOr()`, `firstOrFail()` and `firstOr()`; a Doctrine repository returns `null` from `find()`, so it takes the `OrFail` wrapper above.

PHP has no `when()` method. An early `return` or `throw` is the idiom:

```php
if ($order->isPaid()) {
    throw new OrderAlreadyPaidException($order->id);
}
```

Laravel adds `when()` and `unless()` through its `Conditionable` trait, and `throw_if()` as a helper; Symfony has no equivalent. Use them where siblings do.

## Build, then execute

Each method of the builder returns `$this`, so calls chain, and the last method returns the result:

```php
$output = Transcode::make($video)->quality('low')->withGeolocation()->to('/sample.mp4');
```

When a call needs two or three options, named arguments are shorter: `Transcode::make($video, quality: 'low', withGeolocation: true)`.

```php
class DatabaseBackup
{
    // The other methods are not shown.

    /**
     * Start the backup of the database.
     *
     * @throws \App\Backups\Exceptions\BackupFailedException
     */
    public function run(): void
    {
        $this->handle($this->destination, $this->options);
    }

    /**
     * Perform one step of the backup. Only the backup calls it.
     *
     * @param  array<string, mixed>  $options
     *
     * @throws \App\Backups\Exceptions\BackupFailedException
     */
    protected function handle(Destination $destination, array $options): void
    {
        $destination->write($this->filename(), $this->database->dump($options));
    }
}
```

`run()` is the entry point that the user calls. `handle()` is a step that receives arguments that the user does not control.

```php
final class ProcessPodcast
{
    /**
     * Create a new ProcessPodcast job for the podcast with this id.
     */
    public function __construct(public readonly int $podcastId)
    {
        //
    }

    /**
     * Process one podcast. The queue worker calls it.
     */
    public function handle(PodcastRepository $podcasts, TranscodePodcast $transcode): void
    {
        $transcode->handle($podcasts->findOrFail($this->podcastId));
    }
}
```

The job never catches an exception to hide it: it logs, then throws again, so the queue retries. The framework that runs the job owns the name of the entry point: `handle()` on a Laravel job, `__invoke()` on a Symfony Messenger handler.

The Process component owns the verbs of a shell command: `run()` and `mustRun()` in Symfony, `Process::run()` in Laravel. Call them as they are.

## Realms

```php
class Document
{
    // The other methods are not shown.

    /**
     * Return a new document that mirrors the source.
     */
    public function fresh(): static
    {
        return $this->disk->retrieve($this->path);
    }

    /**
     * Restore the document from the source in place.
     *
     * @return $this
     */
    public function refresh(): static
    {
        $stored = $this->fresh();

        $this->content = $stored->content;
        $this->metadata = $stored->metadata;

        return $this;
    }

    /**
     * Restore one property of the document from the source.
     *
     * @return $this
     */
    public function retrieve(string $property): static
    {
        $stored = $this->fresh();

        match ($property) {
            'content' => $this->content = $stored->content,
            'metadata' => $this->metadata = $stored->metadata,
        };

        return $this;
    }

    /**
     * Store the document in the local realm.
     */
    public function save(): void
    {
        $this->disk->write($this->path, $this->content);
    }

    /**
     * Send the document to the external realm.
     *
     * @throws \App\Documents\Exceptions\UploadFailedException
     */
    public function push(): void
    {
        $this->remote->upload($this->path, $this->content);
    }
}
```

Eloquent owns `fresh()`, `refresh()`, `save()` and `push()` on a model, and its `push()` saves the loaded relations to the database. On such a model, name the external send after the realm: `pushToGateway()`. A Doctrine entity owns none of these verbs, so the guide's verbs apply.

## Callable single-action type

`__invoke()` is the idiom for one action:

```php
final class StreamResponse
{
    /**
     * Create a new StreamResponse instance.
     */
    public function __construct(protected Api $api)
    {
        //
    }

    /**
     * Send the message through the API.
     */
    public function __invoke(string $message): void
    {
        $this->api->send($message);
    }
}
```

A caller receives it through injection and calls the object:

```php
($this->stream)('Hello world!');
```

An action class uses `handle()` instead where siblings do.

## Errors

```php
interface RutException extends Throwable
{
    //
}

class InvalidRutException extends LogicException implements RutException
{
    /**
     * Create a new InvalidRutException instance.
     */
    public function __construct(
        string $message = 'The given RUT is invalid.',
        int $code = 0,
        ?Throwable $previous = null,
    ) {
        parent::__construct($message, $code, $previous);
    }
}
```

Name the exception after the rule that was broken. The constructor holds the default message, so `throw new InvalidRutException()` needs no text and the caller may replace it. The marker interface lets a caller catch each exception of the package at once. Pass the cause as `previous:`, so the caller sees the chain:

```php
throw new IssuerNotResolvedException('There is no issuer to resolve.', previous: $e);
```

An exception that maps to an HTTP status may extend the HTTP exception of the framework, such as Symfony's `NotFoundHttpException`, which Laravel also renders, so the status needs no handler.
