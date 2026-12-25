# Ruby

Ruby names follow The Ruby Style Guide (RuboCop). They outrank this file, so trace `language: The Ruby Style Guide`. The code of the app outranks all: when a file that you opened shows a form, use that form. A framework that owns a verb outranks the language guide and this file. When nothing shows a form, use the forms below and trace `guide: language-shapes, Ruby`.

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
| Case | CamelCase for classes and modules. snake_case for methods, variables and file names. SCREAMING_SNAKE_CASE for constants | `DatabaseBackup`, `is_visible` |
| Predicate | A method that ends with `?` and returns `true` or `false` | `connected?` |
| Negation | `not_` before the positive name of a `?` method. Or `not` after the prefix of a flag or a mark | `not_connected?`, `should_not_reboot?`, `flag_as_not_extensive` |
| Constructor | `new`, or a class method that builds | `Article.new(path:)`, `Article.from_number(number)` |
| Option | A keyword argument with a default value | `timeout_seconds: 30`, `save: false` |
| Error value | A class below `StandardError` with an `Error` suffix. A method that raises ends with `!` | `UpdatingNonExistingResourceError`, `validate!` |
| Accessor | `attr_reader` | `attr_reader :id` |
| Handler | A controller instance method named for the operation | `index`, `show`, `create`, `update`, `destroy` |
| Job | A class named as an action phrase, with the method that the runner calls | `ProcessPodcast` |
| Test | An example string that states the behavior | `it "creates a post"` |
| Doc comment | An RDoc or YARD comment with `#` above the method | `# Builds an article in memory.` |

`when`, `if` and `unless` are keywords, so a method cannot have those names. Use the modifiers `if` and `unless` for a condition.

Ruby has keyword arguments and default values. Use them for the deferral flag and for two or three options. Past that, choose by input and reason in `patterns.md`: options configured in steps suggest a builder, values that form one concept suggest a value object.

## Ecosystem

- Manifest: `Gemfile` and `Gemfile.lock`. They name the framework and its version.
- Framework source: the path from the command `bundle show <gem>`. Open the file of the verb there.
- Format, Analyze and Test: `rubocop -A`; `srb tc` with Sorbet, or `steep check`; `rspec`, `minitest` or the test command of the framework.

## Framework names for the homes

Rails is the common web framework. A project with no framework uses plain classes.

- Transport handler: a controller action such as `ArticlesController` with the method `show`, or a Rack application with `call`.
- Input type: a plain object with `valid?` and `errors`, or an object that includes the model behavior of the framework.
- Entity: a class below the object-relational mapper base class of the framework, or a plain class.
- Action: a plain object with `call` and keyword arguments, in the module `Actions`: `PlaceOrder`.
- Job: a class with `perform`, queued by the job framework of the application.
- Policy: a plain object with one `?` method for each ability: `update?`.

## Verbs

Idiomatic examples of each verb family live in `ruby-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language already owns

Use each verb as its owner intends, and trace each divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| `Array` | `push`, `<<`, `append`, `insert`, `delete` | `push` adds at the end of an array. It is not the `push` of this guide |
| `Hash` | `store(key, value)`, `fetch(key) { }`, `dig` | `store` replaces the value at a key. `fetch` takes a fallback block |
| `String`, `Integer` | `to_i`, `Integer(text)` | `to_i` returns `0` for bad input. `Integer` raises `ArgumentError` |
| `Kernel` | `raise`, `system`, backticks, `require` | `raise` raises. `system` and backticks run a shell command |
| `Process` | `spawn`, `kill` | Starts and stops an external process |
| `Object` | `==`, `eql?`, `respond_to?` | `==` is the owner of the same-record check |
| `Object` | `send`, `public_send` | Calls a method by a name that is built at runtime. Avoid it. Branch through a dispatch table instead |
| `JSON` | `parse`, `generate` | Converts between objects and JSON text. It is in the standard library `json` |
| `Enumerable` | `sort_by`, `group_by`, `sum`, `each_with_object` | Filters and shapes a collection |
| RSpec | `expect`, `eq`, `raise_error` | A test fails with a message |

## Doc comment

The comment states the contract: what the method does, the behavior that the signature does not show, the return cases, and each error that the caller handles. It does not repeat a name, a type or a value that the code shows.

```ruby
# Retrieves the users as instances from the directory.
#
# It reads one file for each user. It skips a file that fails to parse,
# so that one bad file does not hide the other users.
#
# @param directory [String] the path of the directory with one file for each user
# @return [Array<User>] the users, in the order of the file names
# @raise [Errno::ENOTDIR] when the path is not a directory
def users(directory)
  users = []

  Dir.children(directory).sort.each do |name|
    users << User.from_file(File.join(directory, name))
  rescue CorruptUserFileError
    next
  end

  users
end
```

The prose of the comment does not repeat the signature. The YARD tags hold the types, because the tools of YARD read them.

## File organization

- Separate the tasks of a body with one blank line. A modifier guard (`return if paid?`) is one line; an `if`, `def` or `do` that opens a body closes with `end` on its own line, never `if paid? then return end`.
- Put one class or module in one file, with the snake_case name of the class (`article.rb`).
- The files of one domain sit in one directory, named after the domain. No file `helpers.rb`, `utils.rb` or `common.rb`.
- Public methods come first. Private methods come after `private`, below the method that calls them.
- Use braces for a block of one line, and `do` with `end` for a block of more lines.
- A comment gives a reason that the code does not show. It does not narrate the code.

## Tests

The name of a test is an example string that states the behavior. The runner prints the string when the example fails.

```ruby
it "stores a post and gives it the id of its user" do
  user = User.new(id: 38)
  post = Post.new(title: "Hello World", author: user)

  store.create(post)

  stored = store.find(post.id)

  expect(stored.author_id).to eq(user.id)
end
```

```ruby
["", "abc"].each do |value|
  it "rejects the value #{value.inspect}" do
    expect { Rut.parse(value) }.to raise_error(ValidationError, /Rut/)
  end
end
```
