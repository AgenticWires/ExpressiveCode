# Rust

Rust names follow the Rust API Guidelines. They outrank this file: trace `language: Rust API Guidelines`. A framework that owns a verb outranks both. When no file that you opened shows the form, use the forms below and trace `guide: language-shapes, Rust`.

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
| Case | `snake_case` for functions, methods, variables, modules and crates. `UpperCamelCase` for types, traits and enum variants. `SCREAMING_SNAKE_CASE` for constants and statics | `is_connected()`, `ArticleError`, `MAX_RETRIES` |
| Predicate | `is_`, `has_`, `can_` or `should_` prefix, a `&self` receiver, and a `bool` result | `is_connected(&self) -> bool` |
| Negation | Insert `not_` into the positive name | `is_not_connected()`, `should_not_reboot()`, `flag_as_not_extensive()` |
| Constructor | `new`, or `with_` for a variant that has one more detail. `Default` for the value with no detail | `new(path)`, `with_timeout(timeout)` |
| Fallible call | The `try_` prefix, or a `Result` | `try_create()` |
| Conversion | `from_` to build from another type. `try_from_` when it can fail. `to_` for an owned value. `as_` for a borrowed value. `into_` when it consumes the receiver | `from_num(number)`, `to_sql()`, `as_str()` |
| Mutator | A method that changes the receiver takes `&mut self`. A builder setter takes `mut self` and returns `Self` | `flag_as_extensive(&mut self)`, `quality(mut self, ..) -> Self` |
| Accessor | The noun that returns a reference, with no `get_` prefix, or a public field | `path(&self) -> &str`, `article.path` |
| Options | A struct that implements `Default` | `MarkOptions { save: false, ..Default::default() }` |
| Error | An enum or a struct with an `Error` suffix, in the order verb, object, error. A crate alias `Result<T, E = Error>` | `ParseRutError`, `pub type Result<T, E = Error>` |
| Callable | A closure, or a `Fn` trait object | `Box<dyn Fn(&str) -> Result<()>>` |
| Doc comment | `///` with `# Errors` and `# Panics` sections. The summary is in the third person | `/// Returns the first article that matches.` |
| Test | `#[test]` on a function with a snake_case name that states the behavior | `add_keeps_the_value_that_was_at_the_key` |

A constructor cannot be `async`. For that reason `new` and `from_` never do I/O, and they never store anything. `create` is a method or a free function, and it returns a `Result`.

Clippy checks the forms. `clippy::wrong_self_convention` requires a `&self` receiver and a `bool` result for an `is_` method, and a `Self` result for `new`.

## Ecosystem

- Manifest: `Cargo.toml` and `Cargo.lock`. They name the crates, the framework and the versions.
- Framework source: `~/.cargo/registry/src/<index>/<crate>-<version>/src/`. `cargo doc --open` shows the doc comments of the dependencies.
- Format: `cargo fmt`. Analyze: `cargo clippy`, then `cargo clippy -- -D warnings` when the project denies warnings. Test: `cargo test`.

## Framework names for the homes

Axum, Actix Web and Rocket own the trait of a transport handler. SQLx, SeaORM and Diesel own the verbs of storage. A web framework owns the middleware and the extractors.

- Transport handler: an `async fn` that takes extractors and returns a response or a `Result`, as `pub async fn show(post: Post) -> Page`.
- Input type: a struct that derives `Deserialize` and `Validate`. A `Valid<T>` extractor carries the validated input to the handler.
- Entity: a plain struct, or a struct that an attribute macro of the ORM marks.
- Action: a struct with one public method, or a free function in the module of the domain. A command bus names the method `Handler::handle`.
- Job: a struct that derives the trait of the queue, with an async `handle(self)` method.
- Policy: a trait or a module whose method returns a `bool` for an ability.

### Laravel Rust

Laravel Rust (crate `laravel-rust`, skeleton `laravel/rust`) owns these verbs and homes, and outranks the list above.

- Handler: a free `async fn` in a module per resource under `src/http/handlers/`, named for the CRUD action: `index`, `show`, `create`, `store`, `edit`, `update`, `destroy`, as `pub async fn show() -> Page`. A route refers to it as `welcome::show`. An operation outside those seven becomes a new sub-resource module, not a custom verb.
- Routes: `pub fn routes(route: &mut Router)` in `src/routes/{web,api,channels}.rs`.
- Model: a struct in `src/models/` marked `#[model]`; its factory (`#[factory(User)]`) and policy (`#[policy]`) stay in the same file. Input is a `Valid<T>` or `Query<T>` extractor.
- Console command: an `async fn` with `#[command("name")]` in `src/console/`. Events and listeners live in `src/events/` and `src/listeners/`.
- The skeleton has no facades; calls go through the `laravel::` crate and its macros (`create!`, `props!`, `schema!`).
- Test: `#[laravel::test] async fn the_welcome_page_renders(app: Application)`, in `tests/`.
- Run commands with `laravel <command>` or `cargo run -- <command>`; format with `cargo fmt`, lint with `cargo clippy --all-targets`. The framework docs ship with the crate (`.agents/skills/writing-laravel-rust-apps/`). The framework is pre-1.0; read the version in `Cargo.toml`.

## Verbs

Idiomatic examples of each verb family live in `rust-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language already owns

Use each verb as its owner intends. Trace the divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| `Option`, `Result` | `unwrap_or`, `unwrap_or_else`, `unwrap_or_default`, `ok_or`, `ok_or_else`, `or_else` | The fallback pair |
| `Option`, `Result` | `unwrap`, `expect` | Panics on `None` or `Err`. Tests only |
| `HashMap`, `BTreeMap` | `insert` | Replaces the value at the key, and returns the old value (put) |
| `Entry` | `or_insert`, `or_insert_with`, `or_default`, `and_modify` | Keeps the value at the key (add) |
| `Vec` | `push`, `append`, `extend` | Adds at the end |
| `HashSet`, `BTreeSet` | `insert` | Adds, and returns whether the value was new (add) |
| `str` | `parse` | Builds from a text through `FromStr` |
| `bool` | `then`, `then_some` | The gate of the language |
| `From`, `TryFrom`, `FromStr`, `Into`, `TryInto`, `AsRef` | `from`, `try_from` | Builds or converts from a value |
| `Default` | `default` | The value with no detail |
| `Command` | `status`, `output`, `spawn` | Runs a shell command |

## Doc comment

A doc comment is in the third person. Its summary says what the function returns or does. Then it states the behavior that the signature does not show. A function that returns `Result` has an `# Errors` section. A function that panics has a `# Panics` section.

```rust
use std::path::Path;

/// Retrieves the users as instances from the directory.
///
/// It reads one file for each user. It skips a file that is not valid JSON, so that one
/// corrupt file does not hide the other users.
///
/// # Errors
///
/// Returns an error when the directory cannot be read. Returns an error when a user file
/// cannot be read.
pub fn users(directory: &Path) -> Result<Vec<User>> {
    let mut users = Vec::new();

    for entry in std::fs::read_dir(directory)? {
        let entry = entry?;

        match User::from_file(&entry.path()) {
            Ok(user) => users.push(user),
            Err(Error::CorruptUserFile(_)) => continue,
            Err(error) => return Err(error),
        }
    }

    Ok(users)
}
```

The comment does not repeat the parameter types. It links a type with square brackets, as [`Error::NotFound`](Error::NotFound). Clippy reports a function that returns `Result` with no `# Errors` section.

## File organization

- Separate the tasks of a body with one blank line, the tail expression included, and give each `{ }` body its own lines. `cargo fmt` keeps blank lines but never adds them. Where it joins a short `let ... else { return }` or an `if` expression on one line, its output wins.
- A module is a file, or a directory with `mod.rs`. Name the module after the domain.
- In one file, put the type first, then its `impl` block. In the block, put the constructor first, then the public methods, then the private methods.
- Write each setter of a builder before the verb that ends the chain, so that the file reads in the order of a call.
- Group the `use` lines in this order: the standard library, the external crates, then the crate.
- Do not create a `helpers` or `utils` module. A private function lives in the module that calls it.
- Put the tests of a module in a `#[cfg(test)] mod tests` block in the same file.

## Tests

A test name is a sentence in snake_case. Each test arranges the data, does one action, and asserts on the result.

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_rut_with_a_wrong_verification_digit_is_invalid() {
        let result = "12.345.678-4".parse::<Rut>();

        assert_eq!(result, Err(ParseRutError::WrongVerificationDigit));
    }

    #[test]
    fn add_keeps_the_value_that_was_at_the_key() {
        let mut list = List::default();

        list.put("name", "Rooney");
        let added = list.add("name", "Van Persie");

        assert!(!added);
        assert_eq!(list.get("name"), Some("Rooney"));
    }
}
```

- `assert_eq!` and `assert!` belong here.
- `unwrap` and `expect` are correct in a test.
- Pass the dependencies as parameters, so that a test passes a value instead of a mock. A trait is the seam, when a test needs a fake.
- Run the affected tests with `cargo test <name>`.
