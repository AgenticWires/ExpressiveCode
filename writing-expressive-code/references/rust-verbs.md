# Rust verbs

Idiomatic Rust examples of each verb family of the dictionary in `SKILL.md`. `rust.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: rust-verbs, <section>`.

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

```rust
use std::collections::HashMap;
use std::time::SystemTime;

/// An article of the blog.
#[derive(Debug, Clone)]
pub struct Article {
    /// The ID that the store gave to the article. It is `None` before the first store write.
    pub id: Option<i64>,
    /// The ID of the user who wrote the article.
    pub author_id: i64,
    /// The path of the file that holds the article.
    pub path: String,
    /// Whether readers can see the article.
    pub is_visible: bool,
    /// Whether the article has more than 500 words.
    pub is_extensive: bool,
    /// The time of each access that a reader made.
    pub touched_at: HashMap<String, SystemTime>,
    /// The latest removal, with its time, its author and its reason.
    pub removal: Option<Record>,
    /// The latest restoration, with its time, its author and its reason.
    pub restoration: Option<Record>,
}

impl Article {
    /// Builds an article in memory. It never stores the article.
    pub fn new(author_id: i64, path: impl Into<String>) -> Self {
        Self {
            id: None,
            author_id,
            path: path.into(),
            is_visible: false,
            is_extensive: false,
            touched_at: HashMap::new(),
            removal: None,
            restoration: None,
        }
    }

    /// Stores the new article and returns it with its ID.
    ///
    /// # Errors
    ///
    /// Returns an error when the store is not available.
    pub async fn create(self, store: &Store) -> Result<Self> {
        let id = store.insert_article(&self).await?;

        Ok(Self {
            id: Some(id),
            ..self
        })
    }

    /// Stores the changes of an article that is already stored.
    ///
    /// # Errors
    ///
    /// Returns [`Error::UpdatingNonExistingResource`] when the article has no ID. Returns an
    /// error when the store is not available.
    pub async fn update(&self, store: &Store) -> Result<()> {
        let Some(id) = self.id else {
            return Err(Error::UpdatingNonExistingResource);
        };

        store.update_article(id, self).await
    }
}
```

A caller writes `Article::new(38, "vacations.md")`, then `article.create(&store).await?`.

SeaORM owns `save` with the semantics of an upsert. A query builder owns `on_conflict`. When nothing owns the upsert, write `create_or_update`.

## Build from a value

```rust
use std::str::FromStr;

/// A Chilean tax number, with its verification digit.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Rut {
    number: i64,
    verification_digit: char,
}

impl Rut {
    /// Builds a Rut from its number, and calculates the verification digit.
    pub fn from_num(number: i64) -> Self {
        Self {
            number,
            verification_digit: verification_digit_of(number),
        }
    }
}

/// Builds a Rut from a text such as `12.345.678-5`. The method `parse` calls it.
impl FromStr for Rut {
    type Err = ParseRutError;

    fn from_str(text: &str) -> Result<Self, Self::Err> {
        let text = text.replace('.', "");

        let (number, digit) = text
            .rsplit_once('-')
            .ok_or(ParseRutError::MissingVerificationDigit)?;

        let number: i64 = number.parse().map_err(|_| ParseRutError::NotANumber)?;

        let rut = Self::from_num(number);

        match digit.chars().next() {
            Some(digit) if digit == rut.verification_digit => Ok(rut),
            _ => Err(ParseRutError::WrongVerificationDigit),
        }
    }
}

/// Calculates the verification digit of a Rut number.
fn verification_digit_of(number: i64) -> char {
    let mut sum = 0;
    let mut factor = 2;

    for digit in number.to_string().chars().rev() {
        sum += i64::from(digit.to_digit(10).unwrap_or_default()) * factor;
        factor = if factor == 7 { 2 } else { factor + 1 };
    }

    match 11 - sum % 11 {
        11 => '0',
        10 => 'K',
        digit => char::from_digit(u32::try_from(digit).unwrap_or_default(), 10).unwrap_or_default(),
    }
}

/// Reports why a text is not a Rut.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ParseRutError {
    /// The text has no dash with a verification digit.
    MissingVerificationDigit,
    /// The part before the dash is not a number.
    NotANumber,
    /// The verification digit does not match the number.
    WrongVerificationDigit,
}
```

```rust
let rut = "12.345.678-5".parse::<Rut>()?; // parse: tries, and returns an error when it cannot
let rut = Rut::from_num(12_345_678); // a typed value: an error can only come from the type
```

The standard library owns `parse`: a caller writes `"12.345.678-5".parse::<Rut>()?`, and the `FromStr` implementation does the work. `From<i64>` gives `Rut::from(number)`. `TryFrom` gives the conversion that can fail.

Serde owns the forms from JSON and from a map: `serde_json::from_str::<Article>(&json)?` and `serde_json::from_value::<Vec<Article>>(value)?`. Implement `Deserialize` on the type. Do not coin `from_json` when the project uses serde.

## Ask the state

```rust
/// The state of a server between two commands.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Status {
    /// The server waits for a command.
    Idle,
    /// The server runs a command.
    Busy,
}

/// A server that receives shell commands.
#[derive(Debug)]
pub struct Server {
    connection: Option<Connection>,
    status: Status,
}

impl Server {
    /// Returns whether the server has a connection.
    pub fn is_connected(&self) -> bool {
        self.connection.is_some()
    }

    /// Returns whether the server has no connection.
    pub fn is_not_connected(&self) -> bool {
        !self.is_connected()
    }

    /// Returns whether the server should reboot now.
    pub fn should_reboot(&self) -> bool {
        self.status == Status::Idle
    }

    /// Returns whether the server should not reboot now.
    pub fn should_not_reboot(&self) -> bool {
        !self.should_reboot()
    }
}
```

```rust
if server.is_not_connected() && server.should_not_reboot() {
    return Ok(());
}
```

```rust
/// A user of the application.
#[derive(Debug, Clone)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub nickname: Option<String>,
}

impl Article {
    /// Returns whether the two articles are the same record.
    pub fn is(&self, other: &Self) -> bool {
        self.id.is_some() && self.id == other.id
    }

    /// Returns whether the article can be stored.
    pub fn is_valid(&self) -> bool {
        self.validate().is_ok()
    }

    /// Returns whether the article cannot be stored.
    pub fn is_not_valid(&self) -> bool {
        !self.is_valid()
    }

    /// Checks that the article can be stored.
    ///
    /// # Errors
    ///
    /// Returns [`Error::Validation`] when the path is empty.
    pub fn validate(&self) -> Result<()> {
        if self.path.trim().is_empty() {
            return Err(Error::Validation(ValidationError::new(
                "path",
                "The path is empty.",
            )));
        }

        Ok(())
    }
}

impl User {
    /// Returns whether the user may update the article.
    pub fn can_update(&self, article: &Article) -> bool {
        self.id == article.author_id
    }

    /// Returns whether the user may not update the article.
    pub fn cannot_update(&self, article: &Article) -> bool {
        !self.can_update(article)
    }
}
```

```rust
if user.cannot_update(&article) {
    return Err(Error::Forbidden);
}

article.validate()?;
```

`can_` and `cannot_` ask about the user. `should_` and `should_not_` ask about the state of the object. A private method does the work, and `is_valid` and `validate` wrap it, so the two never disagree.

`assert!` and `assert_eq!` belong to tests. Code out of a test returns an `Error`. It uses `debug_assert!` only for a check that a broken invariant needs.

## Collections and data

```rust
use std::collections::HashMap;
use std::collections::hash_map::Entry;

/// A list that keeps one value for each key.
#[derive(Debug, Default)]
pub struct List {
    items: HashMap<String, String>,
}

impl List {
    /// Stores the value at the key, and replaces the value that was at the key.
    pub fn put(&mut self, key: impl Into<String>, value: impl Into<String>) {
        self.items.insert(key.into(), value.into());
    }

    /// Stores the value at the key when the key has no value.
    /// Returns whether it stored the value.
    pub fn add(&mut self, key: impl Into<String>, value: impl Into<String>) -> bool {
        match self.items.entry(key.into()) {
            Entry::Vacant(entry) => {
                entry.insert(value.into());
                true
            }
            Entry::Occupied(_) => false,
        }
    }

    /// Returns the value at the key.
    pub fn get(&self, key: &str) -> Option<&str> {
        self.items.get(key).map(String::as_str)
    }
}
```

```rust
let mut list = List::default();

list.put("name", "Rooney");
list.add("name", "Van Persie"); // keeps "Rooney", because the key has a value

let name = list.get("name"); // Some("Rooney")
```

The standard library owns these forms. `HashMap::insert` replaces (put). `Entry::or_insert` keeps (add). `Vec::push` adds at the end. `HashSet::insert` returns whether the value was new. Use them as they are, and coin `put` and `add` only on a type of the project.

```rust
/// The name and the position of a player.
#[derive(Debug, Clone, Default)]
pub struct BasicInformation {
    pub name: String,
    pub position: String,
}

/// A player of the squad.
#[derive(Debug, Default)]
pub struct Player {
    basic_information: BasicInformation,
}

impl Player {
    /// Replaces the basic information of the player.
    pub fn set_basic_information(&mut self, basic_information: BasicInformation) {
        self.basic_information = basic_information;
    }
}

impl Article {
    /// Flips the visibility of the article. Returns the new value.
    pub fn toggle_visible(&mut self) -> bool {
        self.is_visible = !self.is_visible;

        self.is_visible
    }
}
```

A setter of a builder takes `mut self` and returns `Self`, so calls chain:

```rust
/// A request to the API that was not sent yet.
#[derive(Debug)]
pub struct PendingRequest {
    url: String,
    basic_auth: Option<(String, String)>,
    geolocation: bool,
}

impl PendingRequest {
    /// Creates a request for the URL.
    pub fn new(url: impl Into<String>) -> Self {
        Self {
            url: url.into(),
            basic_auth: None,
            geolocation: true,
        }
    }

    /// Adds the basic authentication to the request.
    pub fn with_basic_auth(mut self, user: impl Into<String>, secret: impl Into<String>) -> Self {
        self.basic_auth = Some((user.into(), secret.into()));

        self
    }

    /// Removes the geolocation data from the request.
    pub fn without_geolocation(mut self) -> Self {
        self.geolocation = false;

        self
    }
}
```

```rust
let request = PendingRequest::new("https://api.example.com/articles")
    .with_basic_auth("user", "secret")
    .without_geolocation();
```

On a query, `with` asks for related data to come back: `Article::query().with("comments").get().await?`. The `http` crate owns the headers of a request: `request.headers_mut().insert("X-ENV", "Testing".parse()?)`. Write `include_header` only when nothing owns the headers.

## State and timestamps

```rust
use std::time::SystemTime;

/// The evidence of one state change: when it happened, who did it, and why.
#[derive(Debug, Clone)]
pub struct Record {
    pub at: SystemTime,
    pub by: i64,
    pub reason: String,
}

/// The options of a mark.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[non_exhaustive]
pub struct MarkOptions {
    /// Stores the article in the same call.
    pub save: bool,
}

impl Default for MarkOptions {
    fn default() -> Self {
        Self { save: true }
    }
}

impl Article {
    /// Sets the time of the property.
    pub fn touch(&mut self, property: impl Into<String>, now: SystemTime) {
        self.touched_at.insert(property.into(), now);
    }

    /// Records that the article is extensive. It is safe to call again.
    pub fn flag_as_extensive(&mut self) {
        self.is_extensive = true;
    }

    /// Removes the record that the article is extensive.
    pub fn flag_as_not_extensive(&mut self) {
        self.is_extensive = false;
    }

    /// Records who removed the article, when and why. It replaces the record of a restoration.
    ///
    /// Stores the article in the same call when `options.save` is `true`.
    ///
    /// # Errors
    ///
    /// Returns [`Error::UpdatingNonExistingResource`] when the article has no ID. Returns an
    /// error when the store is not available.
    pub async fn mark_as_removed(
        &mut self,
        store: &Store,
        remover: &User,
        reason: impl Into<String>,
        now: SystemTime,
        options: MarkOptions,
    ) -> Result<()> {
        self.removal = Some(Record {
            at: now,
            by: remover.id,
            reason: reason.into(),
        });

        self.restoration = None;

        if options.save {
            self.update(store).await?;
        }

        Ok(())
    }

    /// Records who restored the article, when and why. It replaces the record of the removal.
    pub async fn mark_as_not_removed(
        &mut self,
        store: &Store,
        restorer: &User,
        reason: impl Into<String>,
        now: SystemTime,
        options: MarkOptions,
    ) -> Result<()> {
        self.restoration = Some(Record {
            at: now,
            by: restorer.id,
            reason: reason.into(),
        });

        self.removal = None;

        if options.save {
            self.update(store).await?;
        }

        Ok(())
    }
}
```

`now` is a parameter, so that a test controls the clock. `MarkOptions { save: false, ..Default::default() }` defers the store write:

```rust
let mut article = Article::new(38, "vacations.md");

article.flag_as_extensive();
article
    .mark_as_removed(
        &store,
        &user,
        "Fake review written by AI",
        now,
        MarkOptions {
            save: false,
            ..Default::default()
        },
    )
    .await?;

article.save(&store).await?; // one write for all the changes
```

## Fallbacks and gates

The standard library owns the fallback pair. Use it as it is:

```rust
use std::collections::HashMap;

let nickname = user.nickname.clone().unwrap_or_else(|| user.name.clone());

let mut visits: HashMap<String, u32> = HashMap::new();
let home_visits = visits.entry("home".to_owned()).or_insert(0);
```

`unwrap` and `expect` panic. Keep them in tests. In the other code, return the error with `?`, or use `unwrap_or_else`.

`unwrap_or` cannot `await`. For that reason a fetch that returns an error takes the suffix `_or_fail`:

```rust
/// A query of articles that did not run yet.
#[derive(Debug, Clone, Copy, Default)]
pub struct ArticleQuery {
    published_only: bool,
    limit: Option<u64>,
}

impl ArticleQuery {
    /// Creates a query of all the articles.
    pub fn new() -> Self {
        Self::default()
    }

    /// Keeps only the published articles.
    pub fn published_only(mut self) -> Self {
        self.published_only = true;

        self
    }

    /// Returns at most `limit` articles.
    pub fn limit(mut self, limit: u64) -> Self {
        self.limit = Some(limit);

        self
    }

    /// Applies `clauses` when `condition` holds.
    pub fn when(self, condition: bool, clauses: impl FnOnce(Self) -> Self) -> Self {
        if condition {
            clauses(self)
        } else {
            self
        }
    }

    /// Applies `clauses` when `condition` does not hold.
    pub fn unless(self, condition: bool, clauses: impl FnOnce(Self) -> Self) -> Self {
        self.when(!condition, clauses)
    }

    /// Runs the query.
    ///
    /// # Errors
    ///
    /// Returns an error when the store is not available.
    pub async fn get(self, store: &Store) -> Result<Vec<Article>> {
        store.filter_articles(self.published_only, self.limit).await
    }
}

impl Article {
    /// Returns the article with the ID.
    ///
    /// # Errors
    ///
    /// Returns [`Error::NotFound`] when no article has the ID. Returns an error when the store
    /// is not available.
    pub async fn find_or_fail(id: i64, store: &Store) -> Result<Self> {
        store.find_article(id).await?.ok_or(Error::NotFound)
    }
}
```

`when` and `unless` take `self`, a condition, and a closure. Each returns `Self`, so the gate chains with the other methods of the builder:

```rust
let published_only = true;
let with_drafts = false;

let articles = ArticleQuery::new()
    .when(published_only, |query| query.published_only())
    .unless(with_drafts, |query| query.limit(10))
    .get(&store)
    .await?;
```

`if` is a keyword of the language, so it is not a method name. For a value, the standard library owns the gate: `condition.then_some(value)`. `bool::then` and `Option::filter` need no coinage.

## Build, then execute

A setter of the builder takes `mut self` and returns `Self`. The last verb consumes `self` and returns a `Result`:

```rust
/// The quality of a transcoded video.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Quality {
    Low,
    Medium,
    High,
}

/// A transcode of a video that did not start yet.
#[derive(Debug, Clone)]
pub struct Transcode {
    video: Video,
    quality: Quality,
    geolocation: bool,
}

impl Transcode {
    /// Creates a transcode of the video, with the medium quality and no geolocation.
    pub fn video(video: Video) -> Self {
        Self {
            video,
            quality: Quality::Medium,
            geolocation: false,
        }
    }

    /// Sets the quality of the output.
    pub fn quality(mut self, quality: Quality) -> Self {
        self.quality = quality;

        self
    }

    /// Adds the geolocation data of the video to the output.
    pub fn with_geolocation(mut self) -> Self {
        self.geolocation = true;

        self
    }

    /// Writes the transcoded video to `path`.
    ///
    /// # Errors
    ///
    /// Returns an error when the video cannot be read, or when the output cannot be written.
    pub async fn to(self, path: impl Into<String>) -> Result<Output> {
        ffmpeg::transcode(&self.video, self.quality, self.geolocation, &path.into()).await
    }
}
```

```rust
// Before: placeholders hide the meaning of the third and the fifth argument.
let result = video
    .transcode("/sample.mp4", Quality::Low, None, None, true)
    .await?;

// After: each method states one option, in any order.
let result = Transcode::video(video)
    .quality(Quality::Low)
    .with_geolocation()
    .to("/sample.mp4")
    .await?;
```

When a step is required, a typestate builder makes the compiler reject a call that skips it. Write that builder only when a skipped step breaks a call site in production.

`run` is the method that the user calls. `handle` is a private step, or the method of a trait that a worker calls. A worker calls `handle` for each attempt:

```rust
use std::future::Future;

/// A unit of work that a worker runs in the background.
pub trait Job: Send + 'static {
    /// Runs the job. Only the worker calls it.
    ///
    /// # Errors
    ///
    /// An error fails the attempt. The worker retries the job, or marks the job as failed.
    fn handle(self) -> impl Future<Output = Result<()>> + Send;
}

/// A backup of one database.
#[derive(Debug, Clone)]
pub struct DatabaseBackup {
    database: Database,
    destination: Destination,
    options: BackupOptions,
}

impl DatabaseBackup {
    /// Starts the backup.
    ///
    /// # Errors
    ///
    /// Returns an error when the backup file cannot be created, or when the database cannot
    /// be read.
    pub async fn run(&self) -> Result<()> {
        let file = self.destination.create().await?;

        let result = self.database.handle(&file, &self.options).await;

        self.database.clear_temp().await;

        result
    }
}

impl Database {
    /// Performs one step of a backup. Only the backup calls it.
    async fn handle(&self, file: &File, options: &BackupOptions) -> Result<()> {
        self.copy_to(file, options).await
    }
}
```

The user dispatches a job. The worker calls `handle`. The standard library owns the verbs of a shell command: `Command::new("systemctl").arg("reboot").status()`. Call them as they are.

## Realms

```rust
/// A property of an article that the store holds.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ArticleProperty {
    Path,
    IsVisible,
}

impl Article {
    /// Returns a new article that mirrors the stored record.
    ///
    /// # Errors
    ///
    /// Returns an error when the article has no ID, when no article has the ID, or when the
    /// store is not available.
    pub async fn fresh(&self, store: &Store) -> Result<Self> {
        let id = self.id.ok_or(Error::UpdatingNonExistingResource)?;

        Self::find_or_fail(id, store).await
    }

    /// Restores the article from the stored record.
    ///
    /// # Errors
    ///
    /// Returns the errors of [`fresh`](Self::fresh).
    pub async fn refresh(&mut self, store: &Store) -> Result<()> {
        *self = self.fresh(store).await?;

        Ok(())
    }

    /// Restores one property of the article from the stored record.
    ///
    /// # Errors
    ///
    /// Returns the errors of [`fresh`](Self::fresh).
    pub async fn retrieve(&mut self, store: &Store, property: ArticleProperty) -> Result<()> {
        let fresh = self.fresh(store).await?;

        match property {
            ArticleProperty::Path => self.path = fresh.path,
            ArticleProperty::IsVisible => self.is_visible = fresh.is_visible,
        }

        Ok(())
    }

    /// Stores the article in the local realm.
    ///
    /// # Errors
    ///
    /// Returns the errors of [`update`](Self::update).
    pub async fn save(&self, store: &Store) -> Result<()> {
        self.update(store).await
    }

    /// Sends the article to the external realm.
    ///
    /// # Errors
    ///
    /// Returns an error when the remote realm rejects the article, or when it is not available.
    pub async fn push(&self, remote: &Remote) -> Result<()> {
        remote.upload_article(self).await
    }
}
```

## Callable single-action type

A function type is the idiom for one action. A constructor returns a closure that holds the state:

```rust
/// Sends one message of a stream to the API.
pub type StreamResponse<'api> = Box<dyn Fn(&str) -> Result<()> + Send + 'api>;

/// Returns a stream response that sends through the API.
pub fn stream_response(api: &Api) -> StreamResponse<'_> {
    Box::new(move |message| api.send(message))
}

/// Sends one message through a stream response.
pub fn greet(api: &Api) -> Result<()> {
    let stream = stream_response(api);

    stream("Hello world!")
}
```

The implementation of the `Fn` traits by hand is unstable. A struct that needs named methods exposes `call(&self, message)` instead.

## Errors

```rust
use std::fmt;
use std::path::PathBuf;

/// A `Result` with the error of the crate as the default error.
pub type Result<T, E = Error> = std::result::Result<T, E>;

/// Reports why a request failed. Each variant names the rule that was broken.
#[derive(Debug)]
pub enum Error {
    /// An update targeted a record that was never stored.
    UpdatingNonExistingResource,
    /// No record has the given ID.
    NotFound,
    /// The user may not do the action.
    Forbidden,
    /// The store is not available.
    StoreUnavailable,
    /// The file system is not available.
    Io(std::io::Error),
    /// A file of a user is not valid JSON.
    CorruptUserFile(PathBuf),
    /// A value broke one validation rule.
    Validation(ValidationError),
    /// A text is not a Rut.
    ParseRut(ParseRutError),
}

/// Lets `?` convert an error of the file system.
impl From<std::io::Error> for Error {
    fn from(error: std::io::Error) -> Self {
        Self::Io(error)
    }
}

/// Lets `?` convert a validation error.
impl From<ValidationError> for Error {
    fn from(error: ValidationError) -> Self {
        Self::Validation(error)
    }
}

/// Lets `?` convert the error of a Rut text.
impl From<ParseRutError> for Error {
    fn from(error: ParseRutError) -> Self {
        Self::ParseRut(error)
    }
}

impl fmt::Display for Error {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::UpdatingNonExistingResource => formatter.write_str("the record was never stored"),
            Self::NotFound => formatter.write_str("the record was not found"),
            Self::Forbidden => formatter.write_str("the user may not do this"),
            Self::StoreUnavailable => formatter.write_str("the store is not available"),
            Self::Io(error) => write!(formatter, "the file system is not available: {error}"),
            Self::CorruptUserFile(path) => write!(
                formatter,
                "the user file {} is not valid JSON",
                path.display()
            ),
            Self::Validation(error) => write!(formatter, "invalid input: {error}"),
            Self::ParseRut(error) => write!(formatter, "invalid Rut: {error}"),
        }
    }
}

impl std::error::Error for Error {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        match self {
            Self::Io(error) => Some(error),
            Self::Validation(error) => Some(error),
            Self::ParseRut(error) => Some(error),
            _ => None,
        }
    }
}

/// Reports that a value broke one validation rule.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ValidationError {
    /// The name of the field that broke the rule.
    pub field: String,
    /// The message that explains the rule.
    pub message: String,
}

impl ValidationError {
    /// Creates an error for the field with the message.
    pub fn new(field: impl Into<String>, message: impl Into<String>) -> Self {
        Self {
            field: field.into(),
            message: message.into(),
        }
    }
}

impl fmt::Display for ValidationError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{}: {}", self.field, self.message)
    }
}

impl std::error::Error for ValidationError {}

impl fmt::Display for ParseRutError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        let message = match self {
            Self::MissingVerificationDigit => "the text has no dash with a verification digit",
            Self::NotANumber => "the part before the dash is not a number",
            Self::WrongVerificationDigit => "the verification digit does not match the number",
        };

        formatter.write_str(message)
    }
}

impl std::error::Error for ParseRutError {}
```

The crate `thiserror` writes the two `Display` implementations with attributes:

```rust
#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("the record was never stored")]
    UpdatingNonExistingResource,
}
```

Name an error after the rule that was broken, and add the `Error` suffix. The `?` operator converts an error with the `From` implementation, so a function that returns the alias of the crate needs no `map_err` for a variant that has one.
