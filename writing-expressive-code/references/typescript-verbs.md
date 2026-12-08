# TypeScript verbs

Idiomatic TypeScript examples of each verb family of the dictionary in `SKILL.md`. `typescript.md` holds the naming forms that these examples follow; read it first. Read only the section of the family that you write, and only when no file that you opened shows the form. Trace a form taken from here as `guide: typescript-verbs, <section>`.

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

```ts
export interface ArticleStore {
  insertArticle(article: Article): Promise<number>;
  updateArticle(id: number, article: Article): Promise<void>;
}

export class Article {
  id: number | null = null;
  isVisible = false;
  isExtensive = false;
  touchedAt = new Map<string, Date>();
  removedAt: Date | null = null;
  removedReason: string | null = null;
  removedById: number | null = null;

  readonly authorId: number;
  path: string;

  constructor(authorId: number, path: string) {
    this.authorId = authorId;
    this.path = path;
  }

  /** Builds an article in memory. It never stores the article. */
  static make(authorId: number, path: string): Article {
    return new Article(authorId, path);
  }

  /** Stores the new article and returns it with its ID. */
  async create(store: ArticleStore): Promise<Article> {
    this.id = await store.insertArticle(this);

    return this;
  }

  /**
   * Stores the changes of an article that is already stored.
   *
   * @throws UpdatingNonExistingResourceError When the article has no ID.
   */
  async update(store: ArticleStore): Promise<void> {
    if (this.id === null) {
      throw new UpdatingNonExistingResourceError('the article was never stored');
    }

    await store.updateArticle(this.id, this);
  }
}
```

A caller writes `Article.make(38, 'vacations.md')`, then `await article.create(store)`. Prisma owns `upsert`. Drizzle owns `insert().values().onConflictDoUpdate()`. When nothing owns the upsert, write `createOrUpdate`.

## Build from a value

```ts
export class Rut {
  readonly number: number;
  readonly verificationDigit: string;

  private constructor(number: number, verificationDigit: string) {
    this.number = number;
    this.verificationDigit = verificationDigit;
  }

  /** Builds a Rut from its number, and calculates the verification digit. */
  static fromNum(number: number): Rut {
    return new Rut(number, verificationDigitOf(number));
  }

  /** Builds a Rut from a string, a number or a Rut. */
  static parse(value: string | number | Rut): Rut {
    if (value instanceof Rut) return value;
    if (typeof value === 'number') return Rut.fromNum(value);

    return Rut.fromString(value);
  }

  private static fromString(text: string): Rut {
    const [number = '', digit] = text.replaceAll('.', '').split('-');
    const parsed = Number(number);

    if (number === '' || Number.isNaN(parsed)) {
      throw new InvalidRutError(`${text} is not a Rut`);
    }

    const rut = Rut.fromNum(parsed);

    if (digit === undefined) {
      throw new InvalidRutError(`${text} has no verification digit`);
    }

    if (digit.toUpperCase() === rut.verificationDigit) {
      return rut;
    }

    throw new InvalidRutError(`${text} has a wrong verification digit`);
  }
}

function verificationDigitOf(number: number): string {
  let total = 0;
  let factor = 2;

  for (const digit of Math.abs(number).toString().split('').reverse().join('')) {
    total += Number(digit) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }

  const remainder = 11 - (total % 11);

  if (remainder === 11) return '0';
  if (remainder === 10) return 'K';

  return String(remainder);
}
```

```ts
const rut = Rut.parse('12.345.678-5'); // parse: tries, and throws when it cannot
const fromNumber = Rut.fromNum(12_345_678); // a typed value: an error can only come from the type
```

The language owns `JSON.parse`. It returns `unknown`, so the result needs a validation before a cast. A validator owns the verb: Zod owns `ArticleSchema.parse(text)` (throws) and `ArticleSchema.safeParse(text)` (returns a result with a `success` boolean).

## Ask the state

```ts
export enum Status {
  Idle = 'IDLE',
  Busy = 'BUSY',
}

export class Server {
  private connection: Connection | null;
  private status: Status;

  constructor(connection: Connection | null = null, status: Status = Status.Idle) {
    this.connection = connection;
    this.status = status;
  }

  isConnected(): boolean {
    return this.connection !== null;
  }

  isNotConnected(): boolean {
    return !this.isConnected();
  }

  shouldReboot(): boolean {
    return this.status === Status.Idle;
  }

  shouldNotReboot(): boolean {
    return !this.shouldReboot();
  }
}
```

```ts
if (server.isNotConnected() && server.shouldNotReboot()) {
  return;
}
```

```ts
export class User {
  readonly id: number;

  constructor(id: number) {
    this.id = id;
  }

  canUpdate(article: Article): boolean {
    return this.id === article.authorId;
  }

  cannotUpdate(article: Article): boolean {
    return !this.canUpdate(article);
  }
}

export class Article {
  // The other members are not shown.

  /** Returns whether the two articles are the same record. */
  is(other: Article): boolean {
    return this.id !== null && this.id === other.id;
  }

  isValid(): boolean {
    return this.errors().length === 0;
  }

  isNotValid(): boolean {
    return !this.isValid();
  }

  /** @throws ValidationError When the path is empty. */
  validate(): void {
    const errors = this.errors();

    if (errors.length > 0) {
      throw new ValidationError(errors);
    }
  }

  private errors(): string[] {
    return this.path.trim() === '' ? ['The path is empty.'] : [];
  }
}
```

```ts
if (user.cannotUpdate(article)) {
  throw new ForbiddenError('only the author can update the article');
}

article.validate();
```

`can` and `cannot` ask about the user. `should` and `shouldNot` ask about the state of the object. A private method does the work, and `isValid` and `validate` wrap it, so the two never disagree.

`assert` belongs to tests. A function with the return type `asserts value is T` is the form of an assertion in a test. Code out of a test throws an error.

## Collections and data

```ts
export class List {
  private readonly items = new Map<string, string>();

  /** Stores the value at the key, and replaces the value that was at the key. */
  put(key: string, value: string): void {
    this.items.set(key, value);
  }

  /** Stores the value at the key when the key has no value. Returns whether it stored the value. */
  add(key: string, value: string): boolean {
    if (this.items.has(key)) {
      return false;
    }

    this.items.set(key, value);

    return true;
  }

  /** Returns the value at the key. */
  get(key: string): string | undefined {
    return this.items.get(key);
  }
}
```

```ts
const articles = new List();

articles.put('name', 'Rooney');
articles.add('name', 'Van Persie'); // keeps 'Rooney', because the key has a value

articles.get('name'); // 'Rooney'
```

The language owns these forms. `Map.set` replaces (put). `Map.has` with `Map.set` keeps (add). `Array.push` adds at the end. `Set.add` keeps. The spread returns a changed copy: `{ ...article, path: 'draft.md' }`. Use them as they are.

```ts
export interface BasicInformation {
  name: string;
  position: string;
}

export class Player {
  private basicInformation: BasicInformation;

  constructor(basicInformation: BasicInformation) {
    this.basicInformation = basicInformation;
  }

  get name(): string {
    return this.basicInformation.name;
  }

  /** Replaces the basic information of the player. */
  setBasicInformation(basicInformation: BasicInformation): void {
    this.basicInformation = basicInformation;
  }
}

export class Article {
  // The other members are not shown.

  /** Flips the visibility of the article. Returns the new value. */
  toggleVisible(): boolean {
    this.isVisible = !this.isVisible;

    return this.isVisible;
  }
}
```

A setter of a builder returns `this`, so calls chain:

```ts
export class PendingRequest {
  readonly url: string;
  basicAuth: { user: string; secret: string } | null = null;
  geolocation = true;

  constructor(url: string) {
    this.url = url;
  }

  /** Adds the basic authentication to the request. Returns the request. */
  withBasicAuth(user: string, secret: string): this {
    this.basicAuth = { user, secret };

    return this;
  }

  /** Removes the geolocation data from the request. Returns the request. */
  withoutGeolocation(): this {
    this.geolocation = false;

    return this;
  }
}
```

```ts
const request = new PendingRequest('https://api.example.com/articles')
  .withBasicAuth('user', 'secret')
  .withoutGeolocation();
```

On a query, `with` asks for related data to come back. Prisma owns `include` and `select` with that meaning. The runtime owns the headers of a request: `request.headers.set('X-ENV', 'Testing')`.

## State and timestamps

```ts
/** The options of a mark. */
export interface MarkOptions {
  /** The time of the mark. The default is the clock of the system. */
  now?: Date;
  /** Stores the article in the same call. The default is `true`. */
  save?: boolean;
}

export class Article {
  // The other members are not shown.

  /** Sets the time of the property. */
  touch(property: string, now: Date = new Date()): void {
    this.touchedAt.set(property, now);
  }

  /** Records that the article is extensive. It is safe to call it again. */
  flagAsExtensive(): void {
    this.isExtensive = true;
  }

  /** Removes the record that the article is extensive. */
  flagAsNotExtensive(): void {
    this.isExtensive = false;
  }

  /** Records who removed the article, when and why. Stores the article in the same call when `save` is `true`. */
  async markAsRemoved(
    remover: User,
    reason: string,
    store: ArticleStore,
    { now = new Date(), save = true }: MarkOptions = {},
  ): Promise<void> {
    this.removedAt = now;
    this.removedReason = reason;
    this.removedById = remover.id;

    if (save) {
      await this.update(store);
    }
  }
}
```

Pass `now` in the options when a test must control the clock. `{ save: false }` defers the store write:

```ts
article.flagAsExtensive();
await article.markAsRemoved(user, 'Fake review written by AI', store, { save: false });

await article.save(store); // one write for all the changes
```

## Fallbacks and gates

The language owns the fallback forms. Use them as they are:

```ts
const nickname = user.nickname ?? user.name;
const homeVisits = visits.get('home') ?? 0;
```

A library can own the `Or` pair: Neverthrow owns `unwrapOr`, `unwrapOrElse` and `orElse` on a `Result`. When nothing owns the verb for a fetch that can fail, the suffix `Or` is the default of the guide:

```ts
export class Disk {
  // The other members are not shown.

  /** Returns the document from the disk, or the result of the fallback when no document has the path. */
  async retrieveOr(path: string, fallback: () => Promise<Document>): Promise<Document> {
    try {
      return await this.retrieve(path);
    } catch (error) {
      if (error instanceof DocumentNotFoundError) {
        return fallback();
      }

      throw error;
    }
  }
}
```

The language has no `when` or `unless` helper. Use `if`, the conditional expression `? :`, or `&&`. Do not coin one unless siblings have it.

## Build, then execute

```ts
export enum Quality {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

export class Transcode {
  private readonly video: Video;
  private outputQuality: Quality = Quality.Medium;
  private geolocation = false;

  private constructor(video: Video) {
    this.video = video;
  }

  /** Creates a transcode of the video, with the medium quality and no geolocation. */
  static video(video: Video): Transcode {
    return new Transcode(video);
  }

  /** Sets the quality of the output. Returns the builder. */
  quality(quality: Quality): this {
    this.outputQuality = quality;

    return this;
  }

  /** Adds the geolocation data of the video to the output. Returns the builder. */
  withGeolocation(): this {
    this.geolocation = true;

    return this;
  }

  /** Writes the transcoded video to the path. */
  async to(path: string): Promise<Output> {
    return ffmpeg.transcode(this.video, this.outputQuality, this.geolocation, path);
  }
}
```

```ts
// Before: the placeholders hide the meaning of the arguments.
const before = await video.transcode('/sample.mp4', 'low', null, null, true);

// After: each method states one option, in any order.
const after = await Transcode.video(video).quality(Quality.Low).withGeolocation().to('/sample.mp4');
```

A generic typestate builder makes the compiler reject a call that skips a required step. Write it only when a skipped step breaks a call site in production.

`run` is the method that the user calls. `handle` is a private step, or the method that a dispatcher calls:

```ts
export class DatabaseBackup {
  private readonly database: Database;
  private readonly destination: Destination;
  private readonly options: BackupOptions;

  constructor(database: Database, destination: Destination, options: BackupOptions) {
    this.database = database;
    this.destination = destination;
    this.options = options;
  }

  /** Starts the backup. */
  async run(): Promise<void> {
    const file = await this.destination.create();

    try {
      await this.handle(file);
    } finally {
      this.database.clearTemp();
    }
  }

  /** Performs one step of the backup. Only the backup calls it. */
  private async handle(file: File): Promise<void> {
    await this.database.copyTo(file, this.options);
  }
}
```

A dispatcher calls the method that its interface names. BullMQ calls `handle(job)` on a processor. The user adds the job to the queue, and never calls `handle`. The runtime owns the verbs of a shell command: `execFileSync('systemctl', ['reboot'])` in Node.js.

## Realms

```ts
export enum ArticleProperty {
  Path = 'PATH',
  IsVisible = 'IS_VISIBLE',
}

export class Article {
  // The other members are not shown.

  /** Returns the article with the ID, or throws when no article has the ID. The argument replaces the message of the error. */
  static async findOrFail(id: number, store: ArticleStore, message?: string): Promise<Article> {
    const article = await store.findArticle(id);

    if (article === null) {
      throw new NotFoundError(message ?? `no article has the ID ${id}`);
    }

    return article;
  }

  /** Returns a new article that mirrors the stored record. */
  async fresh(store: ArticleStore): Promise<Article> {
    if (this.id === null) {
      throw new UpdatingNonExistingResourceError('the article was never stored');
    }

    return Article.findOrFail(this.id, store);
  }

  /** Restores the article from the stored record. */
  async refresh(store: ArticleStore): Promise<void> {
    const stored = await this.fresh(store);

    this.path = stored.path;
    this.isVisible = stored.isVisible;
  }

  /** Restores some properties of the article from the stored record. */
  async retrieve(store: ArticleStore, ...properties: ArticleProperty[]): Promise<void> {
    const stored = await this.fresh(store);

    for (const property of properties) {
      switch (property) {
        case ArticleProperty.Path:
          this.path = stored.path;
          break;
        case ArticleProperty.IsVisible:
          this.isVisible = stored.isVisible;
          break;
      }
    }
  }

  /** Stores the article in the local realm. */
  save(store: ArticleStore): Promise<void> {
    return this.update(store);
  }

  /** Sends the article to the external realm. */
  push(remote: Remote): Promise<void> {
    return remote.uploadArticle(this);
  }
}
```

`retrieve` takes an enum and a `switch`, not the name of a property. A lookup of a property by a string is reflection, and the guide forbids it for a decision.

## Callable single-action type

A function type is the idiom for one action:

```ts
export type StreamResponse = (message: string) => Promise<void>;

/** Returns a stream response that sends through the API. */
export function newStreamResponse(api: Api): StreamResponse {
  return (message) => api.send(message);
}
```

```ts
const stream = newStreamResponse(api);

await stream('Hello world!');
```

## Errors

```ts
export class StoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StoreError';
  }
}

export class UpdatingNonExistingResourceError extends StoreError {
  constructor(message = 'The record was never stored, so there is nothing to update.') {
    super(message);
    this.name = 'UpdatingNonExistingResourceError';
  }
}

export class ValidationError extends StoreError {
  readonly errors: string[];

  constructor(errors: string[]) {
    super(errors.join('; '));
    this.name = 'ValidationError';
    this.errors = errors;
  }
}
```

Name an error after the rule that was broken, and add the `Error` suffix. Set `name` in the constructor, so that the log shows the class of the error. Check the class with `instanceof`. Never throw a string, and never an `Error` of the base class for a rule of the domain.
