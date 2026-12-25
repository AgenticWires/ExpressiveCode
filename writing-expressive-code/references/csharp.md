# C#

C# names follow the .NET coding conventions and the Framework Design Guidelines. They outrank this file, so trace `language: .NET coding conventions`. The code of the app outranks all: when a file that you opened shows a form, use that form. Then a framework that owns a verb outranks the language guide and this file. When nothing shows a form, use the forms below and trace `guide: language-shapes, C#`.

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
| Case | PascalCase for types, methods, properties and public fields. camelCase for parameters and local variables. `_camelCase` for private fields | `DatabaseBackup`, `isConnected` |
| Predicate | `Is`, `Has`, `Can` or `Should` prefix, with a `bool` result | property `IsConnected` |
| Negation | Insert `Not` into the positive name | `IsNotConnected`, `ShouldNotReboot`, `FlagAsNotExtensive` |
| Constructor | The `new` keyword, or a `static` factory method | `new Article(path)`, `Article.FromNumber(number)` |
| Option | An optional parameter, set with a named argument. Or a `With` method on a builder | `timeout: TimeSpan.FromMinutes(1)` |
| Error value | An exception type with an `Exception` suffix. `bool TryX(out value)` for a recoverable check | `UpdatingNonExistingResourceException` |
| Accessor | A property | `Name` |
| Handler | A controller action method named for the operation | `Index`, `Show`, `Store`, `Update`, `Destroy` |
| Job | A class named as an action phrase, with one method that the runner calls | `ProcessPodcast` |
| Test | A method that reads as a sentence | `UsersCanCreateAPost` |
| Doc comment | XML documentation | `/// <summary>` |

`is` and `when` are keywords in C#, so a method cannot have those names. Use `IsSame` for the same-record check. Use an `if` statement for a condition.

C# has named, optional and default parameters. Use them for the deferral flag and for two or three options. Past that, choose by input and reason in `patterns.md`: options configured in steps suggest a builder, values that form one concept suggest a value object.

## Ecosystem

- Manifest: `.csproj`, `Directory.Packages.props` and `packages.lock.json`. They name the framework and its version.
- Framework source: `~/.nuget/packages/<package>/`. The XML documentation file holds the contract of each verb. The command Go to Definition shows the decompiled source.
- Format, Analyze and Test: `dotnet format`, `dotnet build` with the analyzers, then `dotnet test`.

## Framework names for the homes

ASP.NET Core is the common web framework. A project with no framework uses plain classes.

- Transport handler: a controller action such as `Show(int id)`, or a minimal API endpoint such as `MapGet`.
- Input type: a record bound from the request, checked by `ModelState` or by a validator.
- Entity: a plain class or record that the object-relational mapper maps.
- Action: a class with one public method, named verb plus noun: `PlaceOrder`.
- Job: a `BackgroundService` with `ExecuteAsync`, or a message handler named as an action phrase.
- Policy: an authorization policy with a requirement handler, or a class with methods such as `CanView(user, article)`.

## Verbs

Idiomatic examples of each verb family live in `csharp-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language already owns

Use each verb as its owner intends. Trace each divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| `List<T>` | `Add(item)`, `Insert(index, item)`, `Remove(item)` | `Add` puts the item at the end. `Remove` removes the first equal item. |
| `Dictionary<TKey, TValue>` | indexer `[key] = value`, `Add(key, value)`, `TryGetValue(key, out value)`, `Remove(key)` | The indexer replaces. `Add` throws `ArgumentException` when the key exists. `TryGetValue` is the recoverable check. |
| `int`, `Guid`, `DateTimeOffset` | `Parse(text)`, `TryParse(text, out value)` | `Parse` throws `FormatException`. `TryParse` returns a `bool`. |
| `System.Text.Json.JsonSerializer` | `Serialize`, `Deserialize<T>` | Converts between objects and JSON text. |
| `IEnumerable<T>` with LINQ | `Where`, `Select`, `FirstOrDefault`, `Any`, `All`, `Sum` | Filters and shapes a sequence. |
| `IDisposable` | `Dispose` | Releases a resource. A `using` statement calls it. |
| `Task`, `Task<T>` | `Run`, `WaitAll` | Runs work on the thread pool. `async` and `await` are keywords. |
| `System.Diagnostics.Process` | `Start`, `Kill` | Starts and stops an external process. |
| `System.TimeProvider` | `GetUtcNow` | A clock that a test can replace with a fake. |
| xUnit | `Assert.Equal`, `Assert.Throws`, `Assert.True` | A test fails with a message. |

## Doc comment

The comment states what the member does, the behavior that the signature does not show, and the return cases. It names each exception that the caller handles.

```csharp
public static class UserFiles
{
    /// <summary>Retrieves the users as instances from the directory.</summary>
    /// <param name="directory">The directory that holds one file for each user.</param>
    /// <returns>The users of the directory.</returns>
    /// <exception cref="DirectoryNotFoundException">When the path is not a directory.</exception>
    public static List<User> Users(string directory)
    {
        IEnumerable<string> files;

        try
        {
            files = Directory.EnumerateFiles(directory);
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException)
        {
            throw new DirectoryNotFoundException($"{directory} is not a directory", error);
        }

        var users = new List<User>();

        foreach (string file in files)
        {
            try
            {
                users.Add(User.FromFile(file));
            }
            catch (InvalidUserFileException)
            {
                // One bad file must not hide the other users.
                continue;
            }
        }

        return users;
    }
}
```

The comment does not repeat the name, a type or a value that the code shows.

## File organization

- Separate the tasks of a body with one blank line, and give each `{ }` body its own lines. Expression-bodied members (`=>`) and auto-properties (`{ get; set; }`) stay on one line.
- Put one type in one file, and name the file after the type: `Article.cs`.
- A folder is a namespace, and it takes the name of the domain. Do not create a `Helpers`, `Common` or `Utils` namespace.
- Order the members of a type: fields and constants, constructors, properties, public methods, private methods. Each private helper sits below the method that calls it.
- Put the `using` directives at the top of the file. Use a file-scoped namespace: `namespace Articles;`.
- A comment gives a reason that the code does not show. It does not narrate the code.

## Tests

The name of a test is a sentence that states the behavior. A test helper that stops the test is not needed in C#, because the assert throws.

```csharp
public class PostsTest
{
    private readonly Posts posts = new();
    private readonly PostStore store = new();

    [Fact]
    public void UsersCanCreateAPost()
    {
        var user = new User(38);
        Post post = Posts.Make("Hello World");

        posts.Create(user, post);

        Post stored = store.FindPost(post.Id);

        Assert.Equal(user.Id, stored.AuthorId);
    }
}
```

```csharp
public class RutTest
{
    [Theory]
    [InlineData("")]
    [InlineData("abc")]
    public void ParseRejectsInvalidValues(string value)
    {
        Assert.Throws<FormatException>(() => Rut.Parse(value));
    }
}
```
