# C# verbs

Idiomatic C# examples of each verb family of the dictionary in `SKILL.md`. `csharp.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: csharp-verbs, <section>`.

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

```csharp
public sealed class Articles
{
    private readonly ArticleStore _store;

    /// <summary>Creates the object with the store that holds the articles.</summary>
    public Articles(ArticleStore store)
    {
        _store = store;
    }

    /// <summary>Builds an article in memory from the path. It never stores the article.</summary>
    public static Article Make(string path)
    {
        return new Article(path);
    }

    /// <summary>Stores a new article and returns it with its ID.</summary>
    /// <exception cref="StoreUnavailableException">When the store is not available.</exception>
    public Article Create(Article article)
    {
        article.Id = _store.Insert(article);

        return article;
    }

    /// <summary>Stores the changes of an article that is already stored.</summary>
    /// <exception cref="UpdatingNonExistingResourceException">When the article was never stored.</exception>
    public void Update(Article article)
    {
        if (article.Id == 0)
        {
            throw new UpdatingNonExistingResourceException("the article was never stored");
        }

        _store.Update(article);
    }
}
```

A caller writes `Articles.Make("vacations.md")`, then `articles.Create(article)` and `articles.Update(article)`.

## Build from a value

```csharp
public sealed class Rut
{
    private Rut(int number, char verificationDigit)
    {
        Number = number;
        VerificationDigit = verificationDigit;
    }

    /// <summary>The number of the Rut.</summary>
    public int Number { get; }

    /// <summary>The verification digit of the Rut.</summary>
    public char VerificationDigit { get; }

    /// <summary>Builds a Rut from a Rut, a number or a text.</summary>
    /// <exception cref="FormatException">When the value is of another type, or the text is not a Rut.</exception>
    public static Rut Parse(object? value)
    {
        return value switch
        {
            Rut rut => rut,
            int number => FromNumber(number),
            string text => FromText(text),
            _ => throw new FormatException($"{value} is not a Rut"),
        };
    }

    /// <summary>Builds a Rut from its number. It calculates the verification digit.</summary>
    public static Rut FromNumber(int number)
    {
        return new Rut(number, VerificationDigitOf(number));
    }

    private static Rut FromText(string text)
    {
        string[] parts = text.Replace(".", string.Empty).Split('-');

        if (parts.Length != 2 || !int.TryParse(parts[0], out int number))
        {
            throw new FormatException($"{text} is not a Rut");
        }

        Rut rut = FromNumber(number);

        if (parts[1].ToUpperInvariant() != rut.VerificationDigit.ToString())
        {
            throw new FormatException($"{text} has a wrong verification digit");
        }

        return rut;
    }

    private static char VerificationDigitOf(int number)
    {
        int total = 0;
        int factor = 2;

        foreach (char digit in Math.Abs(number).ToString().Reverse())
        {
            total += (digit - '0') * factor;
            factor = factor == 7 ? 2 : factor + 1;
        }

        int remainder = 11 - (total % 11);

        return remainder switch
        {
            11 => '0',
            10 => 'K',
            _ => (char)('0' + remainder),
        };
    }
}
```

For JSON, the class library owns the verb: `JsonSerializer.Deserialize<Article>(json)` builds the article from the text. Offer `FromJson(string json)` as a thin named constructor only when siblings have one.

## Ask the state

```csharp
public class Server
{
    private readonly Connection? _connection;

    private ServerStatus _status;

    // The other members are not shown.

    /// <summary>Answers whether the server has a connection.</summary>
    public bool IsConnected => _connection is not null;

    /// <summary>Answers whether the server has no connection.</summary>
    public bool IsNotConnected => !IsConnected;

    /// <summary>Decides from the state whether the server needs a reboot.</summary>
    public bool ShouldReboot => _status == ServerStatus.Idle;

    /// <summary>Decides from the state whether the server must stay up.</summary>
    public bool ShouldNotReboot => !ShouldReboot;
}
```

```csharp
public class Article
{
    // The other members are not shown.

    /// <summary>Answers whether the two articles are the same record.</summary>
    public bool IsSame(Article other)
    {
        return Id != 0 && Id == other.Id;
    }

    /// <summary>Answers whether the article can be stored.</summary>
    public bool IsValid => ValidateCore() is null;

    /// <summary>Answers whether the article cannot be stored.</summary>
    public bool IsNotValid => !IsValid;

    /// <summary>Checks the rules of the article, and throws when a rule is broken.</summary>
    /// <exception cref="ValidationException">When the article breaks one rule.</exception>
    public void Validate()
    {
        string? error = ValidateCore();

        if (error is not null)
        {
            throw new ValidationException("path", error);
        }
    }

    private string? ValidateCore()
    {
        return string.IsNullOrWhiteSpace(Path) ? "the path is empty" : null;
    }
}
```

`IsValid` and `Validate` wrap `ValidateCore`, so the two never disagree.

```csharp
if (server.IsNotConnected && server.ShouldNotReboot)
{
    return;
}
```

`Can` and `Cannot` ask about the user. `Should` and `ShouldNot` ask about the state of the object.

```csharp
public class User
{
    // The other members are not shown.

    /// <summary>Answers whether the user may update the post.</summary>
    public bool CanUpdate(Post post)
    {
        return Id == post.AuthorId;
    }

    /// <summary>Answers whether the user may not delete the post.</summary>
    public bool CannotDelete(Post post)
    {
        return !CanDelete(post);
    }
}
```

`CanUpdate` guards the write, and `CannotDelete` leads to the throw:

```csharp
if (user.CanUpdate(post))
{
    store.Save(post);
}

if (user.CannotDelete(post))
{
    throw new ForbiddenException($"user {user.Id} may not delete post {post.Id}");
}
```

## Collections and data

`Put` replaces the value at the key. `Add` keeps the value that was at the key:

```csharp
public class Settings
{
    private readonly Dictionary<string, string> _items = new();

    /// <summary>Stores the value at the key, and replaces the value that was at the key.</summary>
    public void Put(string key, string value)
    {
        _items[key] = value;
    }

    /// <summary>Stores the value at the key when the key has no value.</summary>
    /// <returns>Whether it stored the value.</returns>
    public bool Add(string key, string value)
    {
        if (_items.ContainsKey(key))
        {
            return false;
        }

        _items[key] = value;

        return true;
    }
}
```

```csharp
public class Player
{
    // The other members are not shown.

    /// <summary>Replaces the basic information of the player.</summary>
    public void SetBasicInformation(BasicInformation info)
    {
        BasicInformation = info;
    }
}
```

```csharp
public class Article
{
    // The other members are not shown.

    /// <summary>Flips the visibility of the article, and returns the new value.</summary>
    public bool ToggleVisible()
    {
        IsVisible = !IsVisible;

        return IsVisible;
    }
}
```

`With` configures, with no side effect:

```csharp
var client = new ClientBuilder("https://api.example.com")
    .WithBasicAuth("user", "secret")
    .WithTimeout(TimeSpan.FromSeconds(30))
    .Build();

var request = new ListRequest().WithMetadata("created_at"); // asks for related data to come back
```

The class library owns the headers of a request: `request.Headers.Add("X-ENV", "Testing")` sets one. Use `IncludeHeader(name, value)` only when nothing owns the headers.

## State and timestamps

```csharp
public class Article
{
    private readonly TimeProvider _clock;

    private readonly ArticleStore _store;

    private readonly Dictionary<string, DateTimeOffset> _touchedAt = new();

    // The other members are not shown.

    /// <summary>Creates the article with the clock and the store.</summary>
    public Article(TimeProvider clock, ArticleStore store)
    {
        _clock = clock;
        _store = store;
    }

    /// <summary>Sets the time of the property, as the shell command does.</summary>
    public void Touch(string property)
    {
        _touchedAt[property] = _clock.GetUtcNow();
    }

    /// <summary>Records that the article is extensive. It is safe to call it again.</summary>
    public void FlagAsExtensive()
    {
        IsExtensive = true;
    }

    /// <summary>Removes the record that the article is extensive.</summary>
    public void FlagAsNotExtensive()
    {
        IsExtensive = false;
    }

    /// <summary>Records who removed the article, when and why. It replaces the record of a restoration.</summary>
    public void MarkAsRemoved(User remover, string reason, bool save = true)
    {
        RemovedAt = _clock.GetUtcNow();
        RemovedById = remover.Id;
        RemovedReason = reason;
        RestoredAt = null;
        RestoredById = null;
        RestoredReason = null;

        if (save)
        {
            Save();
        }
    }

    /// <summary>Records who restored the article, when and why. It replaces the record of the removal.</summary>
    public void MarkAsNotRemoved(User restorer, string reason, bool save = true)
    {
        RemovedAt = null;
        RemovedById = null;
        RemovedReason = null;
        RestoredAt = _clock.GetUtcNow();
        RestoredById = restorer.Id;
        RestoredReason = reason;

        if (save)
        {
            Save();
        }
    }
}
```

The constructor sets the clock, so that a test controls time. `Touch` and the two flag methods change the object in memory only. A mark method stores in the same call, unless `save` is `false`. The caller stores once, at the end:

```csharp
article.FlagAsExtensive();
article.MarkAsRemoved(user, "Fake review written by AI", save: false);

article.Save();
```

## Fallbacks and gates

```csharp
public class Disk
{
    // The other members are not shown.

    /// <summary>Returns the document that the path names.</summary>
    /// <returns>The document, or the result of the fallback when no file has the path.</returns>
    public Document RetrieveOr(string path, Func<Document> fallback)
    {
        if (!File.Exists(path))
        {
            return fallback();
        }

        return Document.FromFile(path);
    }
}
```

The class library owns `TryGetValue(key, out value)` and `GetValueOrDefault(key)` on `Dictionary<TKey, TValue>`. Use them as they are.

The class library has no `When` or `Unless` helper for one value. An `if` statement is the idiom. For a sequence, `Where` in LINQ is the owner. Do not coin a helper unless siblings have it.

## Build, then execute

A constructor returns the builder. Each method returns the builder, so calls chain. The last method returns the result:

```csharp
Output output = Transcode.Video(video)
    .Quality("low")
    .WithGeolocation()
    .To("/sample.mp4");
```

When a call needs two or three options, optional parameters are shorter: `new Transcode(video, quality: "low", withGeolocation: true)`.

```csharp
public class DatabaseBackup
{
    private readonly Database _database;

    private readonly Destination _destination;

    private readonly BackupOptions _options;

    // The other members are not shown.

    /// <summary>Starts the backup of the database.</summary>
    /// <exception cref="BackupFailedException">When the copy of the database fails.</exception>
    public void Run()
    {
        try
        {
            Handle(_destination.CreateFile(), _options);
        }
        finally
        {
            _database.ClearTemp();
        }
    }

    // Performs one step of the backup. Only Run calls it.
    private void Handle(BackupFile destination, BackupOptions options)
    {
        _database.CopyTo(destination, options);
    }
}
```

`Run` is the entry point that the user calls. `Handle` is a private step that receives arguments that the user does not control.

```csharp
public class ProcessPodcast
{
    private readonly Actions _actions;

    // The other members are not shown.

    /// <summary>Processes one podcast. The queue calls this method.</summary>
    public void Handle(Podcast podcast, CancellationToken cancellationToken)
    {
        _actions.ProcessPodcast(podcast, cancellationToken);
    }
}
```

A queue calls `Handle` when nothing owns the entry point. A framework that runs the job owns the name of the entry point: `ExecuteAsync` on `BackgroundService`.

The class library owns the verbs of a process: `Process.Start("systemctl", "reboot")` runs the command. Call them as they are.

## Realms

```csharp
public class Document
{
    private readonly Disk _disk;

    private readonly Remote _remote;

    private readonly Dictionary<string, string> _properties = new();

    // The other members are not shown.

    /// <summary>Returns a new document that mirrors the source.</summary>
    public Document Fresh()
    {
        return _disk.Retrieve(Path);
    }

    /// <summary>Restores the document from the source, in place.</summary>
    public void Refresh()
    {
        Document fresh = Fresh();

        Content = fresh.Content;
    }

    /// <summary>Restores one property of the document from the source.</summary>
    public void Retrieve(string property)
    {
        _properties[property] = _disk.RetrieveProperty(Path, property);
    }

    /// <summary>Stores the document in the local realm.</summary>
    public void Save()
    {
        _disk.Store(this);
    }

    /// <summary>Sends the document to the external realm.</summary>
    public void Push()
    {
        _remote.Upload(this);
    }
}
```

## Callable single-action type

A delegate is the type for one action:

```csharp
public delegate void StreamResponse(string message);

public static class StreamResponses
{
    /// <summary>Returns a stream response that sends through the API.</summary>
    public static StreamResponse NewStreamResponse(Api api)
    {
        return message => api.Send(message);
    }
}
```

A caller invokes the value:

```csharp
var stream = StreamResponses.NewStreamResponse(api);

stream("Hello world!");
```

## Errors

```csharp
public sealed class UpdatingNonExistingResourceException : Exception
{
    /// <summary>Creates the exception with a default message.</summary>
    public UpdatingNonExistingResourceException()
    {
    }

    /// <summary>Creates the exception with a message.</summary>
    public UpdatingNonExistingResourceException(string message)
        : base(message)
    {
    }

    /// <summary>Creates the exception with a message and the cause.</summary>
    public UpdatingNonExistingResourceException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}

public sealed class ValidationException : Exception
{
    /// <summary>The field that broke the rule.</summary>
    public string Field { get; }

    /// <summary>Creates the exception with the field and a message.</summary>
    public ValidationException(string field, string message)
        : base(message)
    {
        Field = field;
    }

    /// <summary>Creates the exception with the field, a message and the cause.</summary>
    public ValidationException(string field, string message, Exception innerException)
        : base(message, innerException)
    {
        Field = field;
    }
}
```

Name the error after the rule that was broken. Pass the cause to the parameter `innerException`, so that the caller sees the chain.
