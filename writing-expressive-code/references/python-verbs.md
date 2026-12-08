# Python verbs

Idiomatic Python examples of each verb family of the dictionary in `SKILL.md`. `python.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: python-verbs, <section>`.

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

```python
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Article:
    """An article of the blog."""

    author_id: int
    path: str
    is_visible: bool = False
    is_extensive: bool = False
    id: int | None = None
    touched_at: dict[str, datetime] = field(default_factory=dict)
    removed_at: datetime | None = None
    removed_reason: str | None = None
    removed_by_id: int | None = None

    @classmethod
    def make(cls, author_id: int, path: str) -> Article:
        """Build an article in memory. It never stores the article."""
        return cls(author_id=author_id, path=path)

    async def create(self, store: ArticleStore) -> Article:
        """Store the new article and return the article with its ID.

        Raises:
            StoreUnavailableError: When the store is not available.
        """
        self.id = await store.insert_article(self)

        return self

    async def update(self, store: ArticleStore) -> None:
        """Store the changes of an article that is already stored.

        Raises:
            UpdatingNonExistingResourceError: When the article has no ID.
            StoreUnavailableError: When the store is not available.
        """
        if self.id is None:
            raise UpdatingNonExistingResourceError("the article was never stored")

        await store.update_article(self.id, self)
```

A caller writes `Article.make(38, "vacations.md")`, then `await article.create(store)`. Plain construction is correct when no default is needed: `Article(author_id=38, path="vacations.md")`.

Django owns `update_or_create` and `get_or_create`. SQLAlchemy owns `merge`. When nothing owns the upsert, write `create_or_update`.

## Build from a value

```python
class Rut:
    """A Chilean tax number, with its verification digit."""

    def __init__(self, number: int, verification_digit: str) -> None:
        self.number = number
        self.verification_digit = verification_digit

    @classmethod
    def from_num(cls, number: int) -> Rut:
        """Build a Rut from its number, and calculate the verification digit."""
        return cls(number, verification_digit_of(number))

    @classmethod
    def parse(cls, value: object) -> Rut:
        """Build a Rut from a string, a number or a Rut.

        Raises:
            InvalidRutError: When the value is not a Rut.
        """
        match value:
            case Rut():
                return value
            case int():
                return cls.from_num(value)
            case str():
                return cls._from_string(value)
            case _:
                raise InvalidRutError(f"a {type(value).__name__} is not a Rut")

    @classmethod
    def _from_string(cls, text: str) -> Rut:
        number, dash, digit = text.replace(".", "").rpartition("-")

        if not dash:
            raise InvalidRutError(f"{text!r} has no verification digit")

        try:
            rut = cls.from_num(int(number))
        except ValueError as error:
            raise InvalidRutError(f"{text!r} is not a Rut") from error

        if digit.upper() == rut.verification_digit:
            return rut

        raise InvalidRutError(f"{text!r} has a wrong verification digit")


def verification_digit_of(number: int) -> str:
    """Calculate the verification digit of a Rut number."""
    total = 0
    factor = 2

    for digit in reversed(str(abs(number))):
        total += int(digit) * factor
        factor = 2 if factor == 7 else factor + 1

    remainder = 11 - total % 11

    if remainder == 11:
        return "0"

    if remainder == 10:
        return "K"

    return str(remainder)
```

```python
rut = Rut.parse("12.345.678-5")  # parse: tries, and raises when it cannot
rut = Rut.from_num(
    12_345_678
)  # a typed value: an error can only come from the type
```

The standard library owns `json.loads` and `json.dumps`. Pydantic owns `model_validate` (raises `ValidationError`) and `model_validate_json`. Add named constructors on the type when siblings have them. `...` marks the members that the example leaves out:

```python
import json


class Article:
    ...

    @classmethod
    def from_json(cls, text: str) -> Article:
        """Build an article from JSON text."""
        return cls(**json.loads(text))

    @classmethod
    def from_array(cls, items: list[dict[str, object]]) -> list[Article]:
        """Build the articles from a list of mappings."""
        return [cls(**item) for item in items]
```

## Ask the state

```python
from enum import Enum, auto


class Status(Enum):
    """The state of a server between two commands."""

    IDLE = auto()
    BUSY = auto()


class Server:
    """A server that receives shell commands."""

    def __init__(
        self, connection: Connection | None = None, status: Status = Status.IDLE
    ) -> None:
        self._connection = connection
        self._status = status

    @property
    def is_connected(self) -> bool:
        """Whether the server has a connection."""
        return self._connection is not None

    @property
    def is_not_connected(self) -> bool:
        """Whether the server has no connection."""
        return not self.is_connected

    @property
    def should_reboot(self) -> bool:
        """Whether the server should reboot now."""
        return self._status is Status.IDLE

    @property
    def should_not_reboot(self) -> bool:
        """Whether the server should not reboot now."""
        return not self.should_reboot
```

A property that derives its value from the attributes, with no I/O, is the form of a state predicate. A method is the form of a check that does work.

```python
if server.is_not_connected and server.should_not_reboot:
    return
```

```python
from dataclasses import dataclass


@dataclass
class User:
    """A user of the application."""

    id: int
    name: str
    nickname: str | None = None

    def can_update(self, article: Article) -> bool:
        """Whether the user may update the article."""
        return self.id == article.author_id

    def cannot_update(self, article: Article) -> bool:
        """Whether the user may not update the article."""
        return not self.can_update(article)


class Article:
    ...

    def is_same(self, other: Article) -> bool:
        """Whether the two articles are the same record."""
        return self.id is not None and self.id == other.id

    def is_valid(self) -> bool:
        """Whether the article can be stored."""
        return not _validation_errors(self)

    def is_not_valid(self) -> bool:
        """Whether the article cannot be stored."""
        return not self.is_valid()

    def validate(self) -> None:
        """Check that the article can be stored.

        Raises:
            ValidationError: When the path is empty.
        """
        errors = _validation_errors(self)

        if errors:
            raise ValidationError(errors)


def _validation_errors(article: Article) -> list[str]:
    """Return the message of each rule that the article broke."""
    return [] if article.path.strip() else ["The path is empty."]
```

```python
if user.cannot_update(article):
    raise ForbiddenError("only the author can update the article")

article.validate()
```

`can_` and `cannot_` ask about the user. `should_` and `should_not_` ask about the state of the object. A private function does the work, and `is_valid` and `validate` wrap it, so the two never disagree.

`assert` belongs to tests. The `-O` flag of Python removes each `assert`, so an `assert` never guards production code. Raise an exception instead.

## Collections and data

```python
class List:
    """A list that keeps one value for each key."""

    def __init__(self) -> None:
        self._items: dict[str, str] = {}

    def put(self, key: str, value: str) -> None:
        """Store the value at the key, and replace the value that was at the key."""
        self._items[key] = value

    def add(self, key: str, value: str) -> bool:
        """Store the value at the key when the key has no value.

        Returns:
            Whether the method stored the value.
        """
        if key in self._items:
            return False

        self._items[key] = value

        return True

    def get(self, key: str) -> str | None:
        """Return the value at the key."""
        return self._items.get(key)
```

```python
articles = List()

articles.put("name", "Rooney")
articles.add("name", "Van Persie")  # keeps "Rooney", because the key has a value

name = articles.get("name")  # "Rooney"
```

The standard library owns these forms. `dict[key] = value` replaces (put). `dict.setdefault(key, value)` keeps (add). `list.append` adds at the end. `set.add` keeps. Use them as they are, and coin `put` and `add` only on a class of the project.

```python
from dataclasses import dataclass


@dataclass
class BasicInformation:
    """The name and the position of a player."""

    name: str
    position: str


class Player:
    """A player of the squad."""

    def __init__(self, basic_information: BasicInformation) -> None:
        self._basic_information = basic_information

    @property
    def name(self) -> str:
        """The name of the player."""
        return self._basic_information.name

    def set_basic_information(self, basic_information: BasicInformation) -> None:
        """Replace the basic information of the player."""
        self._basic_information = basic_information


class Article:
    ...

    def toggle_visible(self) -> bool:
        """Flip the visibility of the article.

        Returns:
            The new value.
        """
        self.is_visible = not self.is_visible

        return self.is_visible
```

A setter of a builder returns `self`, so calls chain:

```python
class PendingRequest:
    """A request to the API that was not sent yet."""

    def __init__(self, url: str) -> None:
        self.url = url
        self.basic_auth: tuple[str, str] | None = None
        self.geolocation = True

    def with_basic_auth(self, user: str, secret: str) -> PendingRequest:
        """Add the basic authentication to the request. Return the request."""
        self.basic_auth = (user, secret)

        return self

    def without_geolocation(self) -> PendingRequest:
        """Remove the geolocation data from the request. Return the request."""
        self.geolocation = False

        return self
```

```python
request = (
    PendingRequest("https://api.example.com/articles")
    .with_basic_auth("user", "secret")
    .without_geolocation()
)
```

On a query, `with_` asks for related data to come back. A framework owns the name: Django uses `select_related` and `prefetch_related`, and SQLAlchemy uses `selectinload`. The HTTP library owns the headers of a request: `request.headers["X-ENV"] = "Testing"`.

## State and timestamps

```python
from datetime import UTC, datetime


class Article:
    ...

    def touch(self, name: str, now: datetime | None = None) -> None:
        """Set the time of the property."""
        self.touched_at[name] = now or datetime.now(UTC)

    def flag_as_extensive(self) -> None:
        """Record that the article is extensive. It is safe to call it again."""
        self.is_extensive = True

    def flag_as_not_extensive(self) -> None:
        """Remove the record that the article is extensive."""
        self.is_extensive = False

    async def mark_as_removed(
        self,
        remover: User,
        reason: str,
        *,
        store: ArticleStore,
        now: datetime | None = None,
        save: bool = True,
    ) -> None:
        """Record who removed the article, when and why.

        Args:
            remover: The user who removed the article.
            reason: The reason of the removal.
            store: The local realm of the article.
            now: The time of the removal. The default is the clock of the system.
            save: Whether to store the article in the same call.

        Raises:
            UpdatingNonExistingResourceError: When the article has no ID and `save` is true.
        """
        self.removed_at = now or datetime.now(UTC)
        self.removed_reason = reason
        self.removed_by_id = remover.id

        if save:
            await self.update(store)
```

Pass `now` from the caller when a test must control the clock. `save=False` defers the store write:

```python
article.flag_as_extensive()
await article.mark_as_removed(
    user, "Fake review written by AI", store=store, save=False
)

await article.save(store)  # one write for all the changes
```

## Fallbacks and gates

The standard library owns the fallback forms. Use them as they are:

```python
nickname = user.nickname or user.name
home_visits = visits.get("home", 0)
visits.setdefault("home", 0)
```

For a fetch that raises, the suffix `_or` is the default of the guide when no form owns it:

```python
from collections.abc import Awaitable, Callable


class Disk:
    ...

    async def retrieve_or(
        self, path: str, fallback: Callable[[], Awaitable[Document]]
    ) -> Document:
        """Return the document from the disk, or the result of the fallback.

        The method calls the fallback when no document has the path.

        Args:
            path: The path of the document.
            fallback: The function that returns the document to use instead.
        """
        try:
            return await self.retrieve(path)
        except DocumentNotFoundError:
            return await fallback()
```

Python has no `when` or `unless` helper. Use `if`, the conditional expression, or a comprehension. Do not coin one unless siblings have it.

## Build, then execute

```python
from enum import Enum


class Quality(Enum):
    """The quality of a transcoded video."""

    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Transcode:
    """A transcode of a video that did not start yet."""

    def __init__(self, video: Video) -> None:
        self._video = video
        self._quality = Quality.MEDIUM
        self._geolocation = False

    @classmethod
    def video(cls, video: Video) -> Transcode:
        """Create a transcode of the video."""
        return cls(video)

    def quality(self, quality: Quality) -> Transcode:
        """Set the quality of the output. Return the builder."""
        self._quality = quality

        return self

    def with_geolocation(self) -> Transcode:
        """Add the geolocation data of the video to the output. Return the builder."""
        self._geolocation = True

        return self

    async def to(self, path: str) -> Output:
        """Write the transcoded video to the path."""
        return await ffmpeg.transcode(
            self._video, self._quality, self._geolocation, path
        )
```

```python
# Before: the placeholders hide the meaning of the arguments.
result = await video.transcode("/sample.mp4", "low", None, None, True)

# After: each method states one option, in any order.
result = (
    await Transcode.video(video)
    .quality(Quality.LOW)
    .with_geolocation()
    .to("/sample.mp4")
)
```

`run` is the method that the user calls. `handle` is the method that a worker calls. A private `_handle` is a step that only the class calls:

```python
class DatabaseBackup:
    """A backup of one database."""

    def __init__(
        self, database: Database, destination: Destination, options: BackupOptions
    ) -> None:
        self._database = database
        self._destination = destination
        self._options = options

    async def run(self) -> None:
        """Start the backup.

        Raises:
            BackupError: When the backup fails.
        """
        file = await self._destination.create()

        try:
            await self._handle(file)
        finally:
            self._database.clear_temp()

    async def _handle(self, file: File) -> None:
        """Perform one step of the backup. Only the backup calls it."""
        await self._database.copy_to(file, self._options)


class ProcessPodcast(Job):
    """A job that processes one podcast."""

    def __init__(self, podcast_id: int) -> None:
        self.podcast_id = podcast_id

    async def handle(self) -> None:
        """Run the job. Only the worker calls it."""
        podcast = await store.find_podcast(self.podcast_id)

        await actions.process_podcast(podcast)
```

The user sends the job to the queue. The worker calls `handle`. The standard library owns the verbs of a shell command: `subprocess.run(["systemctl", "reboot"], check=True)`.

## Realms

```python
from enum import Enum, auto


class ArticleProperty(Enum):
    """A property of an article that the store holds."""

    PATH = auto()
    IS_VISIBLE = auto()


class Article:
    ...

    async def fresh(self, store: ArticleStore) -> Article:
        """Return a new article that mirrors the stored record."""
        if self.id is None:
            raise UpdatingNonExistingResourceError("the article was never stored")

        return await store.find_or_fail(self.id)

    async def refresh(self, store: ArticleStore) -> None:
        """Restore the article from the stored record."""
        stored = await self.fresh(store)

        self.path = stored.path
        self.is_visible = stored.is_visible

    async def retrieve(self, store: ArticleStore, *properties: ArticleProperty) -> None:
        """Restore some properties of the article from the stored record."""
        stored = await self.fresh(store)

        for property in properties:
            match property:
                case ArticleProperty.PATH:
                    self.path = stored.path
                case ArticleProperty.IS_VISIBLE:
                    self.is_visible = stored.is_visible

    async def save(self, store: ArticleStore) -> None:
        """Store the article in the local realm."""
        await self.update(store)

    async def push(self, remote: Remote) -> None:
        """Send the article to the external realm."""
        await remote.upload_article(self)
```

`retrieve` takes an `Enum` and a `match` statement, not the name of an attribute. A lookup of an attribute by a string is reflection, and the guide forbids it for a decision.

## Callable single-action type

```python
class StreamResponse:
    """Send one message of a stream to the API."""

    def __init__(self, api: Api) -> None:
        self._api = api

    def __call__(self, message: str) -> None:
        """Send the message through the API."""
        self._api.send(message)


stream = StreamResponse(api)
stream("Hello world!")
```

A function is the other form. Use it when the action needs no state: `stream = api.send`.

## Errors

```python
class StoreError(Exception):
    """The base error of the store module."""


class UpdatingNonExistingResourceError(StoreError):
    """An update targeted a record that was never stored."""


class DocumentNotFoundError(StoreError):
    """No document has the path."""


class ValidationError(StoreError):
    """A value broke one validation rule."""

    def __init__(self, errors: list[str]) -> None:
        super().__init__("; ".join(errors))
        self.errors = errors
```

Name an error after the rule that was broken, and add the `Error` suffix. Raise the specific class with a message. Never raise `Exception`. Catch the specific class. A bare `except:` hides a bug.
