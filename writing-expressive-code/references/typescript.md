# TypeScript and JavaScript

TypeScript names follow the TypeScript Handbook and the Google TypeScript Style Guide. They outrank this file: trace `language: Google TypeScript Style Guide`. A framework that owns a verb outranks both. When no file that you opened shows the form, use the forms below and trace `guide: language-shapes, TypeScript and JavaScript`.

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
| Case | `camelCase` for functions, methods, variables, parameters and properties. `PascalCase` for classes, interfaces, types, enums and type parameters. `UPPER_SNAKE_CASE` for a module-level constant | `isConnected()`, `DatabaseBackup`, `MAX_RETRIES` |
| File | The case that siblings use: `kebab-case` or `camelCase`. A file of a component takes the name of the component | `article-store.ts`, `ArticleCard.tsx` |
| Predicate | `is`, `has`, `can` or `should` prefix, with a `boolean` result. A type guard returns `value is T` | `isConnected(): boolean` |
| Negation | Insert `Not` into the positive name | `isNotConnected()`, `shouldNotReboot()`, `flagAsNotExtensive()` |
| Constructor | `new`, or a static method that starts with `from` | `static fromJson(text: string): Article` |
| Conversion | `toX()` to return another value. `asX()` to narrow a type | `toObject()`, `asReadonly()` |
| Accessor | A property, or a `get` accessor when the value is computed. No `getX()` methods | `article.path` |
| Options | An options object as the last parameter | `markAsRemoved(remover, reason, { save: false })` |
| Failure | An `Error` subclass with an `Error` suffix, and the `name` property set | `UpdatingNonExistingResourceError` |
| Callable | A function value | `stream('Hello world!')` |
| Doc comment | TSDoc or JSDoc `/** */` with `@param`, `@returns` and `@throws` | |
| Test | A sentence that states the behavior | `it('keeps the value that was at a key')` |
| Async | An `async` function that returns a `Promise`. No `Async` suffix | `create(): Promise<Article>` |
| Boolean | A boolean reads as a question | `isVisible`, `hasDiscount` |
| Internal | A member without `export`, or the modifier `private` | `#errors()` |

`is` is not a keyword, so a method can take the name: `is(other)`. The operator `instanceof` and a type guard are the forms for a value of an unknown type.

## Ecosystem

- Manifest: `package.json` and its lock file. They name the framework and its version.
- Framework source: `node_modules/<package>/`. `npx <package>` often shows the docs of the package. The type declarations sit next to the code.
- Format: the format script of the project (Prettier, Biome or oxfmt). Analyze: the lint script of the project (ESLint, Biome or oxlint), then `tsc --noEmit`. Test: the test script of the project (Vitest, Jest or the test runner of Node.js).

## Framework names for the homes

NestJS, Express, Fastify and Next.js own the transport layer. Prisma, Drizzle and TypeORM own the verbs of storage.

- Transport handler: a method of a `@Controller()` in NestJS, or a route callback in Express and Fastify.
- Input type: a class with decorators for `class-validator`, or a schema in Zod.
- Entity: a class with `@Entity()` in TypeORM, or a model function in Prisma and Drizzle.
- Action: a provider of NestJS (`@Injectable()`), or a plain function in a module of the domain.
- Job: a processor class of BullMQ (`@Processor()`), with a method for each job.
- Policy: a guard in NestJS (`canActivate`), or a function that takes the user and the subject.

## Verbs

Idiomatic examples of each verb family live in `typescript-verbs.md`, one section per family: Build and persist, Build from a value, Ask the state, Collections and data, State and timestamps, Fallbacks and gates, Build, then execute, Realms, Callable single-action type, Errors. Read only the section that you need, and only when no file that you opened shows the form.

## Verbs that the language already owns

Use each verb as its owner intends. Trace the divergence.

| Owner | Verb | Semantics |
| ----- | ---- | --------- |
| `Map` | `set(key, value)` | Replaces the value at the key (put) |
| `Map` | `has(key)`, `get(key)` | The check of a key, and a read with `undefined` on a miss |
| `Set` | `add(value)` | Adds, with no change when the value is there (add) |
| `Array` | `push`, `concat`, `splice` | Adds at the end, or at an index |
| `Object` | `assign`, `freeze`, `keys`, `entries` | A merge, and the keys and the entries |
| `JSON` | `parse`, `stringify` | Reads and writes JSON. `parse` returns `unknown` |
| `Promise` | `then`, `catch`, `finally` | The chain of an asynchronous result |
| `child_process` | `execFileSync`, `spawn` | Runs a shell command |
| Operators | `??`, `?.`, `\|\|` | The fallback form, and a read of a nullable chain |

## Doc comment

A TSDoc comment has a summary, a blank line, then `@param` for a parameter whose meaning the name does not show, `@returns` for the return cases, and `@throws` for each error that the caller handles.

```ts
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Retrieves the users as instances from the directory.
 *
 * It reads one file for each user. It skips a file that is not valid JSON, so that one
 * corrupt file does not hide the other users.
 *
 * @param directory The directory that holds one JSON file for each user.
 * @returns The users, in the order of the file names.
 * @throws When the directory cannot be read, or when a user file cannot be read.
 */
export async function users(directory: string): Promise<User[]> {
  const users: User[] = [];

  for (const name of (await readdir(directory)).sort()) {
    try {
      users.push(await User.fromFile(join(directory, name)));
    } catch (error) {
      if (error instanceof CorruptUserFileError) {
        continue;
      }

      throw error;
    }
  }

  return users;
}
```

The comment does not repeat a type that the signature shows. The summary says what the function does in context.

## File organization

- Separate the tasks of a body with one blank line, and give each `{ }` body its own lines. An arrow function of one expression and a guard without braces (`if (!plan) return;`) stay on one line, unless the linter asks for braces (`curly`).
- One module is one file. Name the file after the domain, with the case that siblings use.
- Export each public member with `export`. Use one default export for a page or a route, as the framework asks.
- Order the members of a file: the types, the constants, the main class or function, then the helpers.
- Use `import type` for a type. Sort the imports as the linter of the project asks.
- Do not create a `utils.ts` or a `helpers.ts` that holds unrelated code. Name the file after what it does (`dates.ts`, `text.ts`).
- Prefer a `const` object or a union of string literals to an `enum`, as the linter of the project asks.

## Tests

```ts
import { describe, expect, it } from 'vitest';

describe('List', () => {
  it('keeps the value that was at a key', () => {
    const articles = new List();

    articles.put('name', 'Rooney');

    expect(articles.add('name', 'Van Persie')).toBe(false);
    expect(articles.get('name')).toBe('Rooney');
  });
});

it.each([
  ['', 'has no verification digit'],
  ['abc-1', 'is not a Rut'],
  ['12.345.678-4', 'has a wrong verification digit'],
])('parse rejects %j', (text: string, message: string) => {
  expect(() => Rut.parse(text)).toThrow(message);
});
```

- The name of a test is a sentence that states the behavior.
- `expect` and `assert` belong here.
- Use `it.each` for a matrix of inputs.
- Use `vi.fn()` or a fake object for a boundary that you own. Never mock a module of the framework that the test must prove.
