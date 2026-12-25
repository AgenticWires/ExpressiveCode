# PHP

PHP names follow PER Coding Style (the successor of PSR-12) and PSR-4 autoloading. They outrank this file: trace `language: PER Coding Style`. A framework that owns a verb, such as Laravel, Symfony or Laminas, outranks both. The code of the app outranks all: when a file that you opened shows a form, use that form. When nothing shows a form, use the forms below and trace `guide: language-shapes, PHP`.

## Contents

- Naming forms
- Ecosystem
- Framework names for the homes
- Verbs
- Verbs that the language and the frameworks already own
- Doc comment
- File organization
- Tests

## Naming forms

| Form | Shape | Example |
| ---- | ----- | ------- |
| Case | StudlyCase for classes, interfaces, traits and enums. camelCase for methods, properties and variables. SCREAMING_SNAKE_CASE for constants. StudlyCase for enum cases | `DatabaseBackup`, `isVisible()`, `Rut::MAX`, `OrderStatus::Accepted` |
| Predicate | A method that starts with `is`, `has`, `can` or `should` and returns `bool` | `isExpired()`, `isPerson()` |
| Negation | `Not` after the prefix | `isNotExpired()`, `isNotSettled()`, `shouldNotReboot()`, `flagAsNotExtensive()` |
| Constructor | `new`, a static `make()` with defaults, or a named constructor `from...()` that returns `static` | `new Rut($num, $vd)`, `Token::make($value, $expiresAt)`, `Rut::fromNum(12345678)` |
| Option | A parameter with a default value, called with a named argument | `int $tries = 1`, `save: false` |
| Error value | A class below an SPL exception with an `Exception` suffix and a default message in its constructor. A marker interface groups the exceptions of one package | `InvalidRutException extends LogicException implements RutException` |
| Accessor | A `public readonly` property on a value object. `get...()` and `set...()` where siblings use them, or the accessor form of the ORM | `$rut->num`, `getIntent()` |
| Handler | A controller method named for the operation, or `__invoke()` on a single-action controller | `index`, `show`, `store`, `update`, `destroy` |
| Job | A class named as an action phrase, with the method that the queue calls | `ProcessPodcast` |
| Contract | An interface named for the capability. Laravel puts it in a `Contracts` namespace with no suffix; Symfony adds the suffix `Interface`. Copy the siblings | `Contracts\Authenticatable`, `UserProviderInterface` |
| Trait | A capability name: `Has...`, `InteractsWith...`, `Handles...`, or an adjective. A `Concerns` namespace where siblings use one | `HasRut`, `InteractsWithCache`, `Macroable` |
| Event | The past tense for after the fact, the progressive for before it | `PaymentCreated`, `PaymentCreating` |
| Test | A test method that states the behavior: `test_` in snake_case, or `test` in camelCase, or the `#[Test]` attribute. A Pest `it()` string | `test_generates_one()`, `it('generates one rut')` |
| Doc comment | A PHPDoc `/** */` block above the member | `/** Check if the RUT is valid. */` |

PHP has no `when()` or `unless()`. Laravel adds them through its `Conditionable` trait; Symfony and plain PHP use an early `return`.

PHP 8 has named arguments and default values. Use them for the deferral flag and for two or three options. Past that, choose by input and reason in `patterns.md`: options configured in steps suggest a fluent builder that returns `static`, values that form one concept suggest a value object with `readonly` properties.

## Ecosystem

- Manifest: `composer.json` and `composer.lock`. The key `require` names the framework (`laravel/framework`, the `symfony/*` components, `laminas/*`) and its version, and the PHP version (`"php": "^8.3"`). An idiom that the PHP version does not support, such as typed class constants before 8.3, never enters the code.
- Framework source: `vendor/<vendor>/<package>/src/`. Open the file of the verb there.
- Format: `vendor/bin/php-cs-fixer fix`, `vendor/bin/pint`, or `mago format`, as the configuration file of the project shows (`.php-cs-fixer.php`, `pint.json`, `mago.toml`).
- Analyze: `vendor/bin/phpstan analyse` or `vendor/bin/psalm`, with the extension of the framework when the project has one, or `mago lint` and `mago analyze`. A baseline file holds known errors; never add a new error to it without a written reason.
- Test: `composer test`, or `vendor/bin/phpunit` or `vendor/bin/pest`. A package tests against a framework through its test kit.

## Framework names for the homes

Laravel and Symfony are the common web frameworks; Laminas, Slim and CakePHP use similar homes. Laravel ships Eloquent as its ORM; Symfony uses Doctrine. A project with no framework uses plain classes with the same names.

- Transport handler: a controller class with one method for each operation, or a single-action controller with `__invoke()`. A middleware, or a Symfony event subscriber on the kernel, names what it enforces: `EnsureEmailIsVerified`.
- Input type: a Laravel `FormRequest` with `rules()`, read through `validated()`. A Symfony form type, or a request DTO with `#[Assert\...]` constraints mapped through `#[MapRequestPayload]`. Never pass the raw request to a write.
- Entity: an Eloquent `Model`, or a Doctrine entity with a repository class. Value conversion lives in a cast (Eloquent) or a custom type (Doctrine).
- Output shape: a Laravel `JsonResource`, or a Symfony normalizer or serialization groups. A raw entity never leaves an API.
- Action: a class in an `Actions` namespace, named verb plus noun, with its services injected through the constructor and one public method, `handle()` or `__invoke()`, as siblings do: `PlaceOrder`. The container builds it.
- Service: a class named for its capability, bound in the container: a service provider in Laravel, `services.yaml` or autowiring in Symfony.
- Data object: a class with `readonly` promoted properties and `fromArray()`, in a `Data` or `Dto` namespace.
- Job: a Laravel job that implements `ShouldQueue` and has `handle()`, or a Symfony Messenger message with a handler class that has `__invoke()`.
- Event and listener: an event class, and a listener or subscriber named for what it does (`SendOrderConfirmation`).
- Policy: a Laravel policy with one `bool` method for each ability (`update(User $user, Post $post)`), or a Symfony voter. Callers ask `$user->can('update', $post)` or `$this->isGranted('POST_EDIT', $post)`.
- Static proxy: a static access point to a service, such as a facade, suits routes, views and tests. Domain code receives the service through injection.

## Verbs

Idiomatic examples of each verb family live in `php-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language and the frameworks already own

Use each verb as its owner intends, and trace each divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| ORM: Eloquent (Laravel), Doctrine (Symfony) | `make`, `create`, `save`, `update`; `persist`, `flush`, `remove` | Eloquent `make` builds in memory, `create` builds and saves, `save` creates or updates, and `update` returns `false` for a model that does not exist. Doctrine `persist` only schedules a write; `flush` writes all scheduled changes at once |
| ORM: Eloquent, Doctrine | `updateOrCreate`, `firstOrCreate`, `upsert`; none | Where the ORM owns the create-or-update verb, use its name without an alias. Doctrine has none, so its repository takes `createOrUpdate()` |
| ORM: Eloquent, Doctrine | `push`, `touch`; none | Eloquent `push` saves the model and its loaded relations to the database, and `touch` sets `updated_at` and saves at once. They differ from the `push` and `touch` of this guide. A Doctrine entity owns neither |
| ORM: Eloquent, Doctrine | `fresh`, `refresh`, `is`, `isNot`; `EntityManager::refresh` | Same semantics as this guide |
| ORM: Eloquent, Doctrine | `findOrFail`, `findOr`, `firstOrFail`, `sole`; `find`, `findOneBy` | Eloquent owns the fallback pairs. Doctrine returns `null`, so an `OrFail` wrapper in the repository throws |
| Laravel `Collection`, `Arr`; Doctrine `ArrayCollection` | `push`, `put`, `add`, `set` | `Collection::push` and `add` append. `put` and `set` replace at a key. `Arr::add` keeps the existing item at a key |
| Laravel `Cache`; Symfony Cache | `put`, `add`, `remember`; `get($key, $callback)` | Laravel `add` stores only when the key is missing, as in this guide. Symfony `get` computes and stores on a miss |
| Validator | `validate` | Laravel `validate` throws `ValidationException`. Symfony `ValidatorInterface::validate` returns a list of violations and never throws |
| Authorization | `can`, `cannot`, `authorize`; `isGranted`, `denyAccessUnlessGranted` | `authorize` and `denyAccessUnlessGranted` throw |
| Framework helpers | `when`, `unless`, `tap`, `throw_if`, `rescue`, `retry` | Laravel ships them as the `Conditionable` and `Tappable` traits and global helpers; Symfony ships none, so its code uses an early `return`. Use them where siblings do. `retry` owns the retry verb |
| Process component | `run`, `mustRun`, `start` | Laravel `Process::run` and Symfony `Process::run` run a shell command; Symfony `mustRun` throws on failure. The guide's `execute()` yields to them |
| HTTP client | `withHeaders`; `request($method, $url, ['headers' => ...])` | Laravel `Http::withHeaders` and Symfony `HttpClientInterface::request` own the headers of a request. Use `include...()` only when nothing owns them |
| Backed `enum` | `from`, `tryFrom`, `cases` | `from` throws `ValueError` for an unknown value. `tryFrom` returns `null` |
| Language | `json_decode`, `json_encode`, `__invoke`, `__toString` | Call `json_decode` with `JSON_THROW_ON_ERROR`. `__invoke` makes an object callable |
| PHPUnit | `assertSame`, `assertTrue`, `expectException` | A test fails with a message |

## Doc comment

The comment states the contract: what the method does, the behavior that the signature does not show, the return cases, and each exception that the caller handles. It does not repeat a native type. PHPDoc tags carry only the types that PHP cannot declare: generics, array shapes, closures and `$this`.

```php
/**
 * Retrieve the users as instances from the directory.
 *
 * It reads one file for each user. It skips a file that fails to parse,
 * so that one bad file does not hide the other users.
 *
 * @return list<\App\Users\User> the users, in the order of the file names
 *
 * @throws \UnexpectedValueException when the path is not a directory
 */
public function users(string $directory): array
{
    $users = [];

    foreach (new FilesystemIterator($directory, FilesystemIterator::SKIP_DOTS) as $file) {
        try {
            $users[$file->getFilename()] = User::fromFile($file->getPathname());
        } catch (CorruptUserFileException) {
            continue;
        }
    }

    ksort($users);

    return array_values($users);
}
```

A fluent method documents `@return $this`. A promoted constructor states once: `Create a new <Class> instance.` A property or a constant states why it exists, with an `@see` link when an outside rule sets its value.

## File organization

- Separate the tasks of a body with one blank line, and give each `{ }` body its own lines. An arrow function (`fn`), a `match` arm and the empty body of a promoted constructor (`{}`) stay on one line.
- Put one class, interface, trait or enum in one file, named after it, under the PSR-4 path of its namespace (`src/Exceptions/InvalidRutException.php`).
- The files of one domain sit in one namespace, with sub-namespaces by role where siblings use them: `Contracts`, `Concerns`, `Enums`, `Events`, `Exceptions`, `Http`, `Models` or `Entity`, `Rules`. No `Helpers.php`, `Utils.php` or `Common` namespace.
- Order in a class: traits, constants, static properties, properties, constructor, public methods, then protected and private methods below the method that calls them.
- Import functions as well as classes (`use function sprintf;`) and add `declare(strict_types=1);` where siblings do.
- Mark a class `final` or `readonly` where siblings do. A library class that an app may extend stays open and uses `static` instead of `self`.
- Use constructor property promotion.
- A comment gives a reason that the code does not show. It does not narrate the code.

## Tests

The name of a test states the behavior. Copy the form of the siblings: PHPUnit `test_` methods in snake_case with `static::assert...()`, `test` in camelCase, or Pest `it()` strings.

```php
public function test_stores_a_post_with_the_id_of_its_user(): void
{
    $user = new User(id: 38);
    $post = new Post(title: 'Hello World', author: $user);

    $this->posts->create($post);

    static::assertSame($user->id, $this->posts->find($post->id)->authorId);
}
```

```php
#[DataProvider('invalidRuts')]
public function test_rejects_an_invalid_rut(string $value): void
{
    $this->expectException(RutException::class); // the marker interface catches each RUT exception

    Rut::parse($value)->validate();
}

public static function invalidRuts(): array
{
    return [['12.345.678-0'], ['abc']];
}
```

Fake the services that reach out of the process with the test kit of the framework: Laravel `Queue::fake()`, `Http::fake()` and `Storage::fake()`; Symfony `MockHttpClient` and the `in-memory://` Messenger transport. Freeze the clock through PSR-20 (`ClockInterface`, with `MockClock` from `symfony/clock`) or with Laravel `$this->travelTo()`.
