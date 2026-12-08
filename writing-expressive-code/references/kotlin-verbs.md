# Kotlin verbs

Idiomatic Kotlin examples of each verb family of the dictionary in `SKILL.md`. `kotlin.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: kotlin-verbs, <section>`.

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

```kotlin
class Articles(private val store: ArticleStore) {
    /**
     * Builds an article in memory. It never stores the article.
     */
    fun make(path: String): Article = Article(path = path)

    /**
     * Stores a new article and returns it with its id.
     *
     * @throws StoreUnavailableException when the store is not available.
     */
    fun create(article: Article): Article {
        if (!store.isAvailable) {
            throw StoreUnavailableException("the article store is not available")
        }

        return store.insertArticle(article)
    }

    /**
     * Stores the changes of an article that is already stored. It never creates.
     *
     * @throws UpdatingNonExistingResourceException when the article was never stored.
     */
    fun update(article: Article) {
        if (article.id == 0L) {
            throw UpdatingNonExistingResourceException("the article ${article.path} was never stored")
        }

        store.updateArticle(article)
    }
}
```

A caller writes `articles.make("vacations.md")`, `articles.create(article)` and `articles.update(article)`.

## Build from a value

```kotlin
import kotlin.math.abs

/**
 * Holds a Rut: a number and its verification digit.
 *
 * @throws ValidationException when the digit does not match the number.
 */
data class Rut(val number: Int, val verificationDigit: String) {
    init {
        // The constructor checks the pair, so that no caller builds a Rut with a wrong digit.
        if (verificationDigit != verificationDigitOf(number)) {
            throw ValidationException("rut", "$number-$verificationDigit has a wrong verification digit")
        }
    }

    companion object {
        /**
         * Builds a Rut from a Rut, an Int or a String.
         *
         * @throws ValidationException when the value holds no Rut.
         */
        fun parse(value: Any): Rut = when (value) {
            is Rut -> value
            is Int -> fromNumber(value)
            is String -> fromString(value)
            else -> throw ValidationException("rut", "$value is not a Rut")
        }

        /**
         * Builds a Rut from its number, and calculates the verification digit.
         */
        fun fromNumber(number: Int): Rut = Rut(number, verificationDigitOf(number))

        private fun fromString(text: String): Rut {
            val number = text.replace(".", "").substringBefore("-").toIntOrNull()
                ?: throw ValidationException("rut", "$text is not a Rut")

            return Rut(number, text.substringAfter("-", "").uppercase())
        }

        private fun verificationDigitOf(number: Int): String {
            var total = 0
            var factor = 2

            for (digit in abs(number).toString().reversed()) {
                total += digit.digitToInt() * factor
                factor = if (factor == 7) 2 else factor + 1
            }

            return when (val remainder = 11 - (total % 11)) {
                11 -> "0"
                10 -> "K"
                else -> remainder.toString()
            }
        }
    }
}
```

The standard library of Kotlin has no JSON function. The JSON library of the project owns the verb: `Json.decodeFromString<Article>(text)` in kotlinx.serialization, or `readValue` in Jackson. Offer `fromJson(text)` as a thin named constructor only when siblings have one.

## Ask the state

```kotlin
class Server(
    private val connection: Connection?,
    private val status: Status,
) {
    /**
     * Returns whether the server has a connection.
     */
    val isConnected: Boolean
        get() = connection != null

    /**
     * Returns whether the server has no connection.
     */
    val isNotConnected: Boolean
        get() = !isConnected

    /**
     * Returns whether the state of the server asks for a reboot.
     */
    fun shouldReboot(): Boolean = status == Status.Idle

    /**
     * Returns whether the state of the server forbids a reboot.
     */
    fun shouldNotReboot(): Boolean = !shouldReboot()
}
```

```kotlin
class Article(val path: String) {
    // The other members are not shown.

    var id: Long = 0L

    /**
     * Returns whether the two articles are the same record.
     */
    fun isSame(other: Article): Boolean = id == other.id

    /**
     * Returns whether the article can be stored.
     */
    val isValid: Boolean
        get() = validationError() == null

    /**
     * Returns whether the article cannot be stored.
     */
    val isNotValid: Boolean
        get() = !isValid

    /**
     * Checks the article, and stops the flow when it breaks one rule.
     *
     * @throws ValidationException when the article breaks one rule.
     */
    fun validate() {
        val error = validationError()

        if (error != null) {
            throw ValidationException("path", error)
        }
    }

    private fun validationError(): String? {
        if (path.isBlank()) {
            return "the path is empty"
        }

        return null
    }
}
```

`isValid` and `validate` wrap the private `validationError`, so the two never disagree.

```kotlin
if (server.isNotConnected && server.shouldNotReboot()) {
    return
}
```

`can` and `cannot` ask about the user. `should` and `shouldNot` ask about the state of the object.

```kotlin
class User(val id: Long) {
    /**
     * Returns whether the user can update the post.
     */
    fun canUpdate(post: Post): Boolean = id == post.authorId

    /**
     * Returns whether the user cannot delete the post.
     */
    fun cannotDelete(post: Post): Boolean = id != post.authorId
}
```

```kotlin
if (user.canUpdate(post)) {
    store.save(post)
}

if (user.cannotDelete(post)) {
    throw ForbiddenException("user ${user.id} cannot delete the post ${post.id}")
}
```

## Collections and data

```kotlin
class Settings {
    private val values = mutableMapOf<String, String>()

    /**
     * Stores the value at the key, and replaces the value that was at the key.
     */
    fun put(key: String, value: String) {
        values[key] = value
    }

    /**
     * Stores the value at the key when the key has no value. Returns whether it stored the value.
     */
    fun add(key: String, value: String): Boolean {
        if (values.containsKey(key)) {
            return false
        }

        values[key] = value

        return true
    }
}
```

```kotlin
class Player(private var basicInformation: BasicInformation) {
    /**
     * Replaces the basic information of the player.
     */
    fun setBasicInformation(info: BasicInformation) {
        basicInformation = info
    }
}
```

```kotlin
class Article(val path: String) {
    // The other members are not shown.

    var isVisible: Boolean = false

    /**
     * Flips the visibility of the article, and returns the new value.
     */
    fun toggleVisible(): Boolean {
        isVisible = !isVisible

        return isVisible
    }
}
```

`with` configures, with no side effect.

```kotlin
val client = ClientBuilder("https://api.example.com")
    .withBasicAuth("user", "secret")
    .withTimeout(30)
    .build()

val request = ListRequest().withMetadata("created_at") // asks for related data to come back
```

The HTTP library owns the headers of a request: `header("X-ENV", "Testing")` in Ktor. Use `includeHeader(name, value)` only when nothing owns the headers.

## State and timestamps

```kotlin
import java.time.Clock
import java.time.Instant

class Article(
    val path: String,
    private val clock: Clock,
) {
    // The other members are not shown.

    var isExtensive: Boolean = false
    private val touchedAt = mutableMapOf<String, Instant>()
    private var removedAt: Instant? = null
    private var removedReason: String? = null
    private var removedById: Long? = null
    private var restoredAt: Instant? = null
    private var restoredReason: String? = null
    private var restoredById: Long? = null

    /**
     * Sets the time of the property, as the shell command does.
     */
    fun touch(property: String) {
        touchedAt[property] = clock.instant()
    }

    /**
     * Records that the article is extensive. It is safe to call it again.
     */
    fun flagAsExtensive() {
        isExtensive = true
    }

    /**
     * Removes the record that the article is extensive.
     */
    fun flagAsNotExtensive() {
        isExtensive = false
    }

    /**
     * Records who removed the article, when and why. It replaces the record of a restoration.
     */
    fun markAsRemoved(remover: User, reason: String, save: Boolean = true) {
        removedAt = clock.instant()
        removedReason = reason
        removedById = remover.id
        restoredAt = null
        restoredReason = null
        restoredById = null

        if (save) {
            save()
        }
    }

    /**
     * Records who restored the article, when and why. It replaces the record of the removal.
     */
    fun markAsNotRemoved(restorer: User, reason: String, save: Boolean = true) {
        removedAt = null
        removedReason = null
        removedById = null
        restoredAt = clock.instant()
        restoredReason = reason
        restoredById = restorer.id

        if (save) {
            save()
        }
    }
}
```

The constructor parameter `clock` is a `java.time.Clock`, so that a test controls the time. `touch` and the two flag functions change the object in memory only. A mark function stores in the same call, unless `save` is `false`. The caller stores once, at the end:

```kotlin
article.flagAsExtensive()
article.markAsRemoved(user, "Fake review written by AI", save = false)

article.save()
```

## Fallbacks and gates

```kotlin
class Disk {
    // The other members are not shown.

    /**
     * Returns the document at the path, or the result of the fallback when the disk has none.
     */
    fun retrieveOr(path: String, fallback: () -> Document): Document {
        val document = retrieve(path)

        return document ?: fallback()
    }
}
```

The standard library owns `getOrElse(key) { }`, `getOrPut(key) { }` and the operator `?:`. Use them as they are. The standard library owns `takeIf` and `takeUnless` for a condition on one value. A plain `if` is also the idiom. Do not coin a helper with the name `when`, because `when` is a keyword.

## Build, then execute

A constructor returns the builder. Each method returns the builder, so calls chain. The last method returns the result.

```kotlin
val output = Transcode(video)
    .quality("low")
    .withGeolocation()
    .to("/sample.mp4")
```

When a call needs two or three options, default parameters with named arguments are shorter: `Transcode(video, quality = "low", withGeolocation = true)`.

```kotlin
import java.io.File

class DatabaseBackup(
    private val database: Database,
    private val destination: File,
    private val options: Options,
) {
    /**
     * Starts the backup. It throws when the backup fails.
     */
    fun run() {
        try {
            handle(destination, options)
        } finally {
            database.clearTemp()
        }
    }

    // One step of the backup. The user does not control the arguments.
    private fun handle(destination: File, options: Options) {
        database.copyTo(destination, options)
    }
}
```

`run` is the entry point that the user calls. `handle` is a private step that receives arguments that the user does not control.

```kotlin
import actions.processPodcast

class ProcessPodcast(val podcastId: Long) {
    /**
     * Reads the podcast, and hands it to the action. The queue calls it.
     */
    suspend fun handle() {
        val podcast = store.findPodcast(podcastId)

        processPodcast(podcast)
    }
}
```

A queue calls `handle` when nothing owns the entry point. A framework that runs the job owns the name of the entry point. The Java standard library owns the verbs of a process: `ProcessBuilder("systemctl", "reboot").start()`. The Kotlin standard library owns the name `run` for a block of code, with `let`, `apply` and `also`. Call them as they are.

## Realms

`save` stores in the local realm, and `push` sends to the external realm.

```kotlin
class Document(
    val path: String,
    private val disk: Disk,
    private val remote: Remote,
) {
    // The other members are not shown.

    private val properties = mutableMapOf<String, String>()

    /**
     * Returns a new document that mirrors the source.
     */
    fun fresh(): Document = disk.find(path)

    /**
     * Restores the document from the source, in place.
     */
    fun refresh() {
        val fresh = fresh()

        properties.clear()
        properties.putAll(fresh.properties)
    }

    /**
     * Restores one property of the document from the source.
     */
    fun retrieve(property: String) {
        properties[property] = disk.readProperty(path, property)
    }

    /**
     * Stores the document in the local realm.
     */
    fun save() {
        disk.write(path, this)
    }

    /**
     * Sends the document to the external realm.
     */
    fun push() {
        remote.upload(path, this)
    }
}
```

## Callable single-action type

`operator fun invoke` is the idiom for one action.

```kotlin
class StreamResponse(private val api: Api) {
    /**
     * Sends the message through the API.
     */
    operator fun invoke(message: String) {
        api.send(message)
    }
}
```

A caller constructs the value, and calls it like a function.

```kotlin
val stream = StreamResponse(api)

stream("Hello world!")
```

## Errors

```kotlin
/**
 * Reports that a write went to a record that was never stored.
 */
class UpdatingNonExistingResourceException(message: String) : RuntimeException(message)

/**
 * Reports that a value broke one rule of the domain.
 */
class ValidationException(
    val field: String,
    message: String,
) : RuntimeException(message)
```

Name the error after the rule that was broken. When a function wraps an error, it passes the error to the parameter `cause`. The caller then sees the chain.
