# Language shapes

Every source above this guide outranks every row below. Use a row only when no file that you opened shows the form. Trace the row as `language: <style guide>` or `guide: language-shapes, <language>`. For a language that this file does not list, copy the shapes that siblings use. With no siblings, map by analogy from the language's official style guide, and trace `no source`.

Each language file listed at the end holds the forms of its language; its `-verbs` file holds the examples.

## Names

Negation inserts `Not` into the positive name and keeps the prefix. Each row shows the shape of the pair.

| Language | Predicate and negation | Negation of a flag or mark | Accessor | Deferral flag | Failure type | Callable | Doc comment |
| -------- | ---------------------- | -------------------------- | -------- | ------------- | ------------ | -------- | ----------- |
| Bash | `is_connected`, `is_not_connected` (exit status, no output) | `flag_as_not_extensive`, `mark_as_not_removed` | `get_name`, printed on stdout for `$(...)` | option `--no-save`, or a `save` local set before the call | message on stderr and a non-zero exit status; `fail` helper; `cmd \|\| fail "..."` | function name, or a command array `"${command[@]}"` | Google header comment `#####` with Globals, Arguments, Outputs, Returns |
| C# | `IsConnected`, `IsNotConnected` (property or method) | `FlagAsNotExtensive()`, `MarkAsNotRemoved()` | property `Name` | optional parameter `bool save = true`, call with `save: false` | `...Exception` (`UpdatingNonExistingResourceException`); `bool TryX(out value)` for a recoverable check | delegate or `Func<T, TResult>` | XML doc `/// <summary>` |
| Go | `IsConnected()`, `IsNotConnected()` | `FlagAsNotExtensive()`, `MarkAsNotRemoved()` | `Name()` (no `Get` prefix), or a plain field | no named parameters: change the struct, then call `Save` once; a functional option (`WithoutSave()`) when a method needs options | error value: sentinel `ErrNotFound`, type `...Error`; wrap with `%w` | function value | `//` comment that starts with the name |
| Kotlin | property `isConnected`, `isNotConnected` | `flagAsNotExtensive()`, `markAsNotRemoved()` | property `name` | default parameter `save: Boolean = true`, call with `save = false` | `...Exception`; `Result<T>` for a failure that the caller handles | `operator fun invoke()` | KDoc `/** */` |
| PHP | `isConnected()`, `isNotConnected()` | `flagAsNotExtensive()`, `markAsNotRemoved()` | `public readonly` property `$name`, or `getName()` where siblings use it | named argument `bool $save = true`, call with `save: false` | `...Exception` with a default message, and a marker interface for the package (`InvalidRutException implements RutException`); `?? throw` for an `OrFail` method | `__invoke()` | PHPDoc `/** */` |
| Python | property `is_connected`, `is_not_connected` | `flag_as_not_extensive()`, `mark_as_not_removed()` | property `name` | keyword-only argument `save=False` | `...Error` (`UpdatingNonExistingResourceError`) | `__call__` | docstring |
| Ruby | `connected?`, `not_connected?` | `flag_as_not_extensive`, `mark_as_not_removed` | `attr_reader :name` | keyword argument `save: false` | `...Error`; a raising method ends with `!` (`validate!`) | `call` | RDoc or YARD `#` comment |
| Rust | `is_connected()`, `is_not_connected()` | `flag_as_not_extensive()`, `mark_as_not_removed()` | `name()` (no `get_` prefix), or a public field | options struct with `impl Default`, or a builder setter (`save(false)`) | `Result<T, E>`; error type `...Error` in verb-object-error order | closure or `Fn` trait implementation | `///` with `# Errors` and `# Panics` |
| TypeScript, JavaScript | `isConnected()`, `isNotConnected()` | `flagAsNotExtensive()`, `markAsNotRemoved()` | property `name`, or `getName()` where siblings use it | options object `{ save: false }` | `...Error` (`UpdatingNonExistingResourceError`); a `Result` type where the project avoids exceptions | function value | TSDoc or JSDoc `/** */` |

## Ecosystem

The manifest names the framework and its version. The dependencies directory holds the framework source, where a verb that the framework owns is defined.

| Language | Manifest | Dependencies directory | Style authority | Format | Analyze | Test |
| -------- | -------- | ---------------------- | --------------- | ------ | ------- | ---- |
| Bash | shebang, plus `.tool-versions` or the CI image for the version | none: commands on `PATH` | Google Shell Style Guide | `shfmt -w` | `shellcheck` | `bats` |
| C# | `.csproj`, `Directory.Packages.props`, `packages.lock.json` | `~/.nuget/packages/` | .NET coding conventions and Framework Design Guidelines | `dotnet format` | `dotnet build` with analyzers | `dotnet test` |
| Go | `go.mod`, `go.sum` | module cache: `go env GOMODCACHE` | Effective Go, Go Code Review Comments | `gofmt -w .` or `goimports -w .` | `go vet ./...` | `go test ./...` |
| Kotlin | `build.gradle.kts`, `gradle/libs.versions.toml` | `~/.gradle/caches/` | Kotlin coding conventions | `ktfmt` or `ktlint --format`, or the `spotlessApply` task | Detekt or compiler warnings | `./gradlew test` |
| PHP | `composer.json`, `composer.lock` | `vendor/` | PER Coding Style, PSR-4 | `vendor/bin/php-cs-fixer fix`, `vendor/bin/pint` or `mago fmt` | `vendor/bin/phpstan analyse` or `vendor/bin/psalm`, or `mago lint` and `mago analyze` | `composer test`, `vendor/bin/phpunit` or `vendor/bin/pest` |
| Python | `pyproject.toml`, `uv.lock`, `poetry.lock` or `requirements.txt` | `.venv/lib/python3.X/site-packages/` | PEP 8, PEP 257, PEP 484 | `ruff format` | `ruff check`, then `mypy` or `pyright` | `pytest` |
| Ruby | `Gemfile`, `Gemfile.lock` | path from `bundle show <gem>` | The Ruby Style Guide (RuboCop) | `rubocop -A` | `srb tc` (Sorbet) or `steep check` | `rspec`, `minitest` or `rails test` |
| Rust | `Cargo.toml`, `Cargo.lock` | `~/.cargo/registry/src/` | Rust API Guidelines | `cargo fmt` | `cargo clippy` | `cargo test` |
| TypeScript, JavaScript | `package.json` and its lock file | `node_modules/` | Google TypeScript Style Guide, or the guide that the linter of the project encodes | the format script of the project | the lint script of the project, then `tsc --noEmit` | the test script of the project |

The scripts and the configuration of the project decide. When a project has no tool for a column, say so in the report.

## Language files

Each language file holds the naming forms, the ecosystem, the verbs that the language owns, the doc comment and the tests. Its `-verbs` file holds one idiomatic example section per verb family; read only the section that you need.

| Language | Forms | Verb examples |
| -------- | ----- | ------------- |
| Bash and shell scripts | `bash.md` | inside `bash.md` |
| C# | `csharp.md` | `csharp-verbs.md` |
| Go | `go.md` | `go-verbs.md` |
| Kotlin | `kotlin.md` | `kotlin-verbs.md` |
| PHP | `php.md` | `php-verbs.md` |
| Python | `python.md` | `python-verbs.md` |
| Ruby | `ruby.md` | `ruby-verbs.md` |
| Rust | `rust.md` | `rust-verbs.md` |
| TypeScript and JavaScript | `typescript.md` | `typescript-verbs.md` |
