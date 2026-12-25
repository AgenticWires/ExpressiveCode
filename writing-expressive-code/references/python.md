# Python

Python names follow PEP 8, PEP 257 and PEP 484. They outrank this file: trace `language: PEP 8`. A framework that owns a verb outranks both. When no file that you opened shows the form, use the forms below and trace `guide: language-shapes, Python`.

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
| Case | `snake_case` for functions, methods, variables, parameters and modules. `CapWords` for classes. `UPPER_SNAKE_CASE` for constants. A leading underscore marks an internal name | `is_connected`, `DatabaseBackup`, `MAX_RETRIES` |
| Predicate | `is_`, `has_`, `can_` or `should_` prefix, with a `bool` result | `is_connected` |
| Negation | Insert `not_` into the positive name | `is_not_connected`, `should_not_reboot`, `flag_as_not_extensive` |
| Constructor | `__init__`, or a `classmethod` that starts with `from_` | `from_num(number)` |
| Conversion | `from_x` to build from another value. `to_x` to return another value | `to_dict()` |
| Accessor | A property. No `get_x()` and `set_x()` methods | `article.path` |
| Options | A keyword-only argument (`*` in the signature) | `mark_as_removed(remover, reason, *, save=False)` |
| Failure | An exception class with an `Error` suffix | `UpdatingNonExistingResourceError` |
| Callable | `__call__` | `stream("Hello world!")` |
| Doc comment | A docstring with an imperative summary, then `Args:`, `Returns:` and `Raises:` | `"""Retrieve the users."""` |
| Test | A `test_` prefix and a name that states the behavior | `test_update_rejects_an_article_that_was_never_stored` |
| Reserved word | `_x` for an internal function. `x_` when a name equals a keyword | `_validate()`, `class_` |

`is` is a keyword of Python, so the method `is(other)` takes another name: `is_same(other)`. When the class must compare by record, implement `__eq__` instead.

## Ecosystem

- Manifest: `pyproject.toml`, with `uv.lock`, `poetry.lock` or `requirements.txt`. They name the framework and its version.
- Framework source: `.venv/lib/python3.X/site-packages/<package>/`. `python -m pydoc <package>.<module>` shows the docstrings.
- Format: `ruff format`. Analyze: `ruff check`, then `mypy` or `pyright` when the project has one. Test: `pytest`.

## Framework names for the homes

Django, FastAPI and Flask own the transport layer. Django ORM, SQLAlchemy and Pydantic own the verbs of data.

- Transport handler: a view function in Django (`views.py`), or a path operation function in a router of FastAPI.
- Input type: a `Form` or a `Serializer` in Django. A `BaseModel` in FastAPI and Pydantic.
- Entity: a `models.Model` subclass in Django, or a declarative model in SQLAlchemy.
- Action: a plain function in a module of the domain (`actions/billing.py`).
- Job: a task function in Celery (`@shared_task`), or a function that a worker calls by name.
- Policy: a function that takes the user and the subject, and returns a `bool`.

## Verbs

Idiomatic examples of each verb family live in `python-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language already owns

Use each verb as its owner intends. Trace the divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| `dict` | `d[key] = value` | Replaces the value at the key (put) |
| `dict` | `setdefault(key, value)` | Keeps the value at the key (add) |
| `dict` | `get(key, default)`, `update(other)` | The fallback form, and a merge |
| `list` | `append`, `extend`, `insert` | Adds at the end, or at an index |
| `set` | `add` | Adds, with no change when the value is there (add) |
| `json` | `loads`, `dumps` | Reads and writes JSON |
| `str`, `bytes`, `int`, `datetime` | `int(text)`, `from_bytes`, `fromisoformat` | Builds from a text or a number, and raises `ValueError` |
| Built-in | `isinstance`, `getattr(object, name, default)` | Asks the type, and reads an attribute with a fallback |
| `subprocess` | `run` | Runs a shell command |
| `copy` | `copy`, `deepcopy` | Returns a copy |
| `dataclasses` | `replace(obj, **changes)` | Returns a changed copy (the `with` form for a dataclass) |

## Doc comment

PEP 257 asks for an imperative summary, a blank line, and then the sections `Args:`, `Returns:` and `Raises:` (Google style). The docstring states the contract. It does not repeat a type that the signature shows.

```python
import json
from pathlib import Path


def users(directory: Path) -> list[User]:
    """Retrieve the users as instances from the directory.

    It reads one file for each user. It skips a file that is not valid JSON, so that one
    corrupt file does not hide the other users.

    Args:
        directory: The directory that holds one JSON file for each user.

    Returns:
        The users, in the order of the file names.

    Raises:
        OSError: When the directory cannot be read, or when a user file cannot be read.
    """
    users = []

    for path in sorted(directory.glob("*.json")):
        try:
            users.append(User.from_file(path))
        except json.JSONDecodeError:
            continue

    return users
```

The summary is one line. It says what the function does in context. The docstring of a class comes after the class statement.

## File organization

- Separate the tasks of a body with one blank line: PEP 8 asks for them between logical sections. Never write a body after the colon (`if paid: return`). A docstring sits directly on the first statement.
- A module is a file with a `snake_case` name. Name the module after the domain (`billing.py`, `articles.py`).
- In a class, put the class attributes first, then `__init__`, then the `classmethod` constructors, then the properties, then the public methods, then the private methods (`_name`).
- Group the imports in this order: the standard library, the third-party packages, then the local modules.
- Write a type hint on each function. Use `list[Article]`, not `list`.
- Do not create a `utils.py` or a `helpers.py` that holds unrelated code. Name the module after what it does (`dates.py`, `text.py`).
- Use a leading underscore for a name that only the module uses.

## Tests

```python
import pytest


def test_add_keeps_the_value_that_was_at_the_key() -> None:
    articles = List()

    articles.put("name", "Rooney")

    assert articles.add("name", "Van Persie") is False
    assert articles.get("name") == "Rooney"


@pytest.mark.parametrize(
    ("text", "message"),
    [
        ("", "has no verification digit"),
        ("abc-1", "is not a Rut"),
        ("12.345.678-4", "has a wrong verification digit"),
    ],
)
def test_parse_rejects_a_text_that_is_not_a_rut(text: str, message: str) -> None:
    with pytest.raises(InvalidRutError, match=message):
        Rut.parse(text)
```

- The name of a test is `test_` and a sentence that states the behavior.
- `assert` belongs here.
- Use `pytest.mark.parametrize` for a matrix of inputs.
- Use `pytest.raises` to assert an exception.
- Pass the dependencies as parameters. A fixture (`@pytest.fixture`) builds the fakes. Mock only a boundary that you own.
