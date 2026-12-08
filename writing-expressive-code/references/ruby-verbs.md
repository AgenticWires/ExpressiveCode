# Ruby verbs

Idiomatic Ruby examples of each verb family of the dictionary in `SKILL.md`. `ruby.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: ruby-verbs, <section>`.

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

```ruby
class Articles
  # The other methods are not shown.

  # Creates the object with an empty store.
  def initialize
    @store = {}
  end

  # Builds an article in memory. It never stores the article.
  def self.make(path:)
    Article.new(path: path)
  end

  # Stores a new article, gives it its id and returns it.
  # Raises StoreUnavailableError when the store is not available.
  def create(article)
    raise StoreUnavailableError, "The store is not available." unless available?

    article.id = next_id
    @store[article.id] = article

    article
  end

  # Stores the changes of an article that is already stored. It never creates.
  # Raises UpdatingNonExistingResourceError when the article was never stored.
  def update(article)
    raise UpdatingNonExistingResourceError, "The article was never stored." if article.id.nil?

    @store[article.id] = article

    article
  end
end
```

A caller writes `Articles.make(path: "vacations.md")`, then `articles.create(article)`, and then `articles.update(article)`.

## Build from a value

```ruby
class Rut
  # The other methods are not shown.

  attr_reader :number, :verification_digit

  private_class_method :new

  # Creates the Rut from its number and its verification digit.
  def initialize(number, verification_digit)
    @number = number
    @verification_digit = verification_digit
  end

  # Builds a Rut from a Rut, an Integer or a String.
  # Raises ValidationError for each other class of value.
  def self.parse(value)
    case value
    when Rut then value
    when Integer then from_number(value)
    when String then from_string(value)
    else raise ValidationError.new(field: :rut, message: "#{value.inspect} is not a Rut")
    end
  end

  # Builds a Rut from its number and calculates the verification digit.
  def self.from_number(number)
    new(number, verification_digit_of(number))
  end
end
```

The standard library owns the verb: `JSON.parse(text)` comes from the library `json`. Offer `from_json(text)` as a thin named constructor only when siblings have one.

## Ask the state

```ruby
class Server
  # The other methods are not shown.

  # Answers whether the server holds a connection.
  def connected?
    !@connection.nil?
  end

  # Negates connected?, so the pair stays explicit.
  def not_connected?
    !connected?
  end

  # Answers whether the server needs a reboot in its current state.
  def should_reboot?
    @status == :idle
  end

  # Negates should_reboot?, so the pair stays explicit.
  def should_not_reboot?
    !should_reboot?
  end
end
```

```ruby
class Article
  # The other methods are not shown.

  # Answers whether the two articles are the same record.
  def ==(other)
    other.is_a?(Article) && id == other.id
  end

  # Answers whether the article can be stored.
  def valid?
    validation_error.nil?
  end

  # Negates valid?, so the pair stays explicit.
  def not_valid?
    !valid?
  end

  # Checks the article and stops the flow when it is not valid.
  # Raises ValidationError with the first rule that the article broke.
  def validate!
    error = validation_error

    raise error if error
  end

  private

  # Returns the first rule that the article broke, or nil when the article is valid.
  def validation_error
    return ValidationError.new(field: :path, message: "The path is empty.") if path.strip.empty?

    nil
  end
end
```

`valid?` and `validate!` wrap `validation_error`, so the two never disagree.

```ruby
return if server.not_connected? && server.should_not_reboot?
```

`can?` and `cannot?` ask about the user. `should?` and `should_not?` ask about the state of the object.

```ruby
class User
  # The other methods are not shown.

  # Answers whether the user may store changes of the post.
  def can_update?(post)
    post.author_id == id
  end

  # Negates can_delete?, so the pair stays explicit.
  def cannot_delete?(post)
    !can_delete?(post)
  end
end
```

```ruby
store.save(post) if user.can_update?(post)

raise ForbiddenError, "User #{user.id} cannot delete the post #{post.id}." if user.cannot_delete?(post)
```

## Collections and data

```ruby
class Settings
  # The other methods are not shown.

  # Creates an empty set of settings.
  def initialize
    @values = {}
  end

  # Stores the value at the key and replaces the value that was at the key.
  def put(key, value)
    @values[key] = value
  end

  # Stores the value at the key when the key has no value.
  # Returns false when the key has a value, so the old value stays.
  def add(key, value)
    return false if @values.key?(key)

    @values[key] = value

    true
  end
end
```

```ruby
class Player
  # The other methods are not shown.

  # Replaces the basic information of the player.
  def set_basic_information(info)
    @basic_information = info
  end
end
```

```ruby
class Article
  # The other methods are not shown.

  # Flips the visibility of the article and returns the new value.
  def toggle_visible
    @visible = !@visible

    @visible
  end
end
```

`with` configures, with no side effect.

```ruby
client = ClientBuilder.new("https://api.example.com")
  .with_basic_auth("user", "secret")
  .with_timeout(30)
  .build

request = ListRequest.new.with_metadata("created_at") # asks for related data to come back
```

The HTTP library owns the headers of a request: `request["X-ENV"] = "Testing"` on a request of the library `net/http`. Use `include_header(name, value)` only when nothing owns the headers.

## State and timestamps

```ruby
class Article
  # The other methods are not shown.

  # Creates the article with the path and the clock that the caller passes.
  def initialize(path:, clock: -> { Time.now })
    @path = path
    @clock = clock
    @touched_at = {}
  end

  # Sets the time of the property, as the shell command does.
  def touch(property)
    @touched_at[property] = @clock.call
  end

  # Records that the article is extensive. It is safe to call it again.
  def flag_as_extensive
    @extensive = true
  end

  # Removes the record that the article is extensive.
  def flag_as_not_extensive
    @extensive = false
  end

  # Records who removed the article, when and why. It replaces the record of a restoration.
  # It is not safe to call it twice with the same result.
  # Stores the article when save is true.
  def mark_as_removed(remover:, reason:, save: true)
    @removed_at = @clock.call
    @removed_reason = reason
    @removed_by_id = remover.id
    @restored_at = nil
    @restored_reason = nil
    @restored_by_id = nil

    self.save if save
  end

  # Records who restored the article, when and why. It replaces the record of the removal.
  # Stores the article when save is true.
  def mark_as_not_removed(restorer:, reason:, save: true)
    @removed_at = nil
    @removed_reason = nil
    @removed_by_id = nil
    @restored_at = @clock.call
    @restored_reason = reason
    @restored_by_id = restorer.id

    self.save if save
  end
end
```

The initializer sets the clock, so that a test controls the time. `touch` and the two flag methods change the object in memory only. A mark method stores in the same call, unless `save: false`. The caller stores once, at the end:

```ruby
article.flag_as_extensive
article.mark_as_removed(remover: user, reason: "Fake review written by AI", save: false)

article.save # one write for all the changes
```

## Fallbacks and gates

```ruby
class Disk
  # The other methods are not shown.

  # Returns the document from the disk, or the result of the fallback.
  def retrieve_or(path, &fallback)
    retrieve(path) || fallback.call
  end
end
```

The standard library owns `Hash#fetch(key) { }` and `Hash#dig`. Use them as they are.

Ruby has no method `when`, because `when` is a keyword. The modifiers `if` and `unless` are the idiom: `return unless server.connected?`.

## Build, then execute

The initializer returns the builder, each method returns the builder, so calls chain, and the last method returns the result.

```ruby
output = Transcode.new(video).quality("low").with_geolocation.to("/sample.mp4")
```

When a call needs two or three options, keyword arguments are shorter: `Transcode.new(video, quality: "low", with_geolocation: true)`.

```ruby
class DatabaseBackup
  # The other methods are not shown.

  # Starts the backup of the database.
  # Raises BackupFailedError when the backup fails.
  def run
    handle(@destination, @options)
  end

  private

  # Performs one step of the backup. Only the backup calls it.
  # Raises BackupFailedError when the copy of the data fails.
  def handle(destination, options)
    data = @database.dump(options)

    destination.write(data)
  end
end
```

`run` is the entry point that the user calls. `handle` is a private step that receives arguments that the user does not control.

```ruby
class ProcessPodcast
  # Creates the job for the podcast with this id.
  def initialize(podcast_id)
    @podcast_id = podcast_id
  end

  # Processes one podcast. The queue calls it.
  def handle
    podcast = Podcasts.find(@podcast_id)

    Actions::ProcessPodcast.call(podcast: podcast)
  end
end
```

A queue calls `handle` when nothing owns the entry point. A framework that runs the job owns the name of the entry point (`perform` in the job framework of Rails).

The standard library owns the verbs of a shell command: backticks, `system("systemctl reboot")` and `Open3.capture2`. Call them as they are.

## Realms

```ruby
class Document
  # The other methods are not shown.

  # Returns a new document that mirrors the source.
  def fresh
    @disk.retrieve(@path)
  end

  # Restores the document from the source in place.
  def refresh
    stored = fresh

    @path = stored.path
    @content = stored.content
  end

  # Restores one property of the document from the source.
  def retrieve(property)
    stored = fresh

    case property
    when :path then @path = stored.path
    when :content then @content = stored.content
    end
  end

  # Stores the document in the local realm.
  def save
    @disk.store(@path, self)
  end

  # Sends the document to the external realm.
  def push
    @remote.upload(@path, self)
  end
end
```

## Callable single-action type

A method `call` is the idiom for one action.

```ruby
class StreamResponse
  # Creates the response that sends through this API.
  def initialize(api:)
    @api = api
  end

  # Sends the message through the API.
  def call(message)
    @api.send(message)
  end
end
```

A caller calls the object:

```ruby
stream = StreamResponse.new(api: api)

stream.call("Hello world!")
```

## Errors

```ruby
class UpdatingNonExistingResourceError < StandardError
end

class ValidationError < StandardError
  attr_reader :field

  # Creates the error for the value that broke the rule of the field.
  def initialize(field:, message:)
    super(message)

    @field = field
  end
end
```

Name the error after the rule that was broken. Set the cause with `cause:`, so that the caller sees the chain.
