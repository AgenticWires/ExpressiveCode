# Kotlin

Kotlin names follow the Kotlin coding conventions. They outrank this file, so trace `language: Kotlin coding conventions`. The code of the app outranks all: when a file that you opened shows a form, use that form. A framework that owns a verb outranks the language guide and this file. When nothing shows a form, use the forms below and trace `guide: language-shapes, Kotlin`.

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
| Case | `PascalCase` for types. `camelCase` for functions, properties and parameters. `UPPER_SNAKE_CASE` for constants. Lowercase for packages | `Article`, `isConnected` |
| Predicate | An `is`, `has`, `can` or `should` prefix, as a property or as a function, with a `Boolean` result | `isConnected`, `shouldReboot()` |
| Negation | Insert `Not` into the positive name, and keep the prefix | `isNotConnected`, `shouldNotReboot()`, `flagAsNotExtensive()` |
| Constructor | The type name with its arguments, or a factory function in a companion object | `Article(path)`, `Article.fromNumber(number)` |
| Option | A parameter with a default value, set with a named argument | `timeoutSeconds = 30`, `save = false` |
| Error value | A class with an `Exception` suffix. `Result<T>` for a failure that the caller handles | `UpdatingNonExistingResourceException` |
| Accessor | A property | `article.id` |
| Handler | A function named for the operation | `index`, `show`, `store`, `update`, `destroy` |
| Job | A class named as an action phrase. The constructor holds the data | `ProcessPodcast(podcastId = 42)` |
| Test | A function name in backticks that states the behavior | `` `users can create a post` `` |
| Doc comment | KDoc in `/** */`, with `@throws` for each exception | `/** Builds an article in memory. */` |

The words `is` and `when` are keywords in Kotlin, so a function cannot take those names. Use `isSame` for the same-record check. Use `takeIf`, `takeUnless` or an `if` expression for a condition.

Kotlin has named arguments and default parameter values. Use them for the deferral flag, and for two or three options. Past that, choose by input and reason in `patterns.md`: options configured in steps suggest a builder, values that form one concept suggest a value object.

## Ecosystem

- Manifest: `build.gradle.kts` and `gradle/libs.versions.toml`. They name the framework and its version.
- Framework source: the directory of the artifact in `~/.gradle/caches/modules-2/files-2.1/`, and its sources jar.
- Format, Analyze and Test: `ktfmt`, or `ktlint --format`, or the task `spotlessApply`; Detekt or the compiler warnings; `./gradlew test`.

## Framework names for the homes

Kotlin has no dominant server framework. Ktor and Spring are common. A project with no framework uses plain classes.

- Transport handler: a Ktor route function `get`, or a Spring controller method.
- Input type: a data class that validates in its `init` block, or that the validation library of the project checks.
- Entity: a class or a data class that the object-relational mapper maps.
- Action: a class with `operator fun invoke`, in the package `actions`: `PlaceOrder`.
- Job: a class with a `suspend` function `handle`, started by a coroutine scope or by the scheduler of the framework.
- Policy: an object or a class with a function for each ability: `canUpdate(user, post)`.

## Verbs

Idiomatic examples of each verb family live in `kotlin-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language already owns

Use each verb as its owner intends, and trace each divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| `MutableList<E>` | `add(element)`, `remove(element)`, `removeAt(index)` | `add` puts the element at the end |
| `MutableMap<K, V>` | `put(key, value)`, `getOrPut(key) { }`, `remove(key)` | `put` replaces and returns the old value. `getOrPut` computes a value that is missing |
| `Map<K, V>`, `List<E>` | `getOrElse(key) { }`, `getOrNull(index)` | A read with a fallback |
| `Any?` | `takeIf`, `takeUnless` | Returns the object when the condition holds, or `null` |
| `Iterable<T>` | `filter`, `map`, `firstOrNull`, `any`, `none`, `all`, `groupBy`, `sumOf` | Filters and shapes a collection |
| `Result<T>` | `getOrNull`, `getOrThrow`, `getOrElse`, `onSuccess`, `onFailure` | A value or a failure, with the fallback pairs |
| Scope functions | `run`, `let`, `apply`, `also`, `with` | `run` and `with` run a block with a receiver. `apply` and `also` return the receiver |
| `String` | `toInt()`, `toIntOrNull()` | `toInt` throws `NumberFormatException`. `toIntOrNull` returns `null` |
| `java.lang.ProcessBuilder` | `start` | Starts an external process |
| `Thread` | `start`, `join` | Starts a thread and waits for its end |
| kotlin.test | `assertEquals`, `assertFailsWith`, `assertTrue` | A test fails with a message |

## Doc comment

The comment states the contract: what the function does, and the behavior that the signature does not show. It states the return cases, and each exception that the caller handles. It does not repeat a name, a type or a value that the code shows.

```kotlin
import java.io.File
import java.io.FileNotFoundException

/**
 * Retrieves the users as instances from the directory.
 *
 * It reads one file for each user. It skips a file that fails to parse, so that
 * one bad file does not hide the other users.
 *
 * @param directory The directory that holds one file for each user.
 * @return The users, in the order of the file names.
 * @throws FileNotFoundException When the path is not a directory.
 */
fun users(directory: String): List<User> {
    val folder = File(directory)

    if (!folder.isDirectory) {
        throw FileNotFoundException("$directory is not a directory")
    }

    val users = mutableListOf<User>()

    for (file in folder.listFiles().orEmpty()) {
        try {
            users.add(User.parse(file.readText()))
        } catch (ignored: ValidationException) {
            // One bad file must not hide the other users.
        }
    }

    return users
}
```

The comment does not repeat the types that the signature shows.

## File organization

- Separate the tasks of a body with one blank line, and give each `{ }` body its own lines. A lambda of one expression (`{ it.email }`) and an `if` used as an expression without braces stay on one line.
- A file has the name of its main type (`Article.kt`), or the name of its content when it holds top-level functions (`Users.kt`).
- A package is named after the domain, in lowercase. No `util`, `utils`, `common` or `helpers` package.
- A high-level function comes first. The private functions that it calls come below it.
- One blank line between declarations. Use an expression body for a function of one expression, and a block body for the others.
- A comment gives a reason that the code does not show. It does not narrate the code.

## Tests

The name of a test is a sentence in backticks that states the behavior. `assert` belongs to tests: kotlin.test owns `assertEquals`, `assertFailsWith` and `assertTrue`.

```kotlin
import kotlin.test.Test
import kotlin.test.assertEquals

class PostsTest {
    @Test
    fun `users can create a post`() {
        val user = testUser()

        val post = posts.create(user, title = "Hello world")

        val stored = store.findPost(post.id)

        assertEquals(user.id, stored.userId)
    }
}
```

```kotlin
import kotlin.test.Test
import kotlin.test.assertFailsWith
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.ValueSource

class RutTest {
    @ParameterizedTest
    @ValueSource(strings = ["", "abc"])
    fun `parse rejects invalid values`(value: String) {
        assertFailsWith<ValidationException> {
            Rut.parse(value)
        }
    }
}
```
