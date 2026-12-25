# Bash

Shell names and layout follow the Google Shell Style Guide, and ShellCheck decides what is correct. Both outrank this file: trace `language: Google Shell Style Guide` or `language: ShellCheck SC2086`. When no file that you opened shows a form, use the forms below and trace `guide: language-shapes, Bash`.

## Contents

- When Bash is the wrong language
- Naming forms
- Ecosystem
- Script layout
- Verbs
- Gotchas
- Doc comment
- File organization
- Tests

## When Bash is the wrong language

Bash glues commands together. Move the script to the main language of the project when it grows past about 100 lines, needs data structures beyond flat arrays, does arithmetic on money or dates, or parses structured data that a tool such as `jq` does not already handle. Say so in the trace when you keep a long script as it is.

## Naming forms

| Form | Shape | Example |
| ---- | ----- | ------- |
| Function | `snake_case`, verb first | `create_backup`, `push_release` |
| Library function | `package::function` when the file is sourced by others and siblings use it | `backup::create` |
| Predicate | `is_`, `has_`, `can_` or `should_` prefix; returns exit status 0 for yes, 1 for no, and prints nothing | `is_connected` |
| Negation | Insert `not` into the positive name | `is_not_connected`, `should_not_reboot` |
| Local variable | `snake_case`, declared `local` | `local backup_path` |
| Constant, exported or environment variable | `UPPER_SNAKE_CASE`, `readonly` when it never changes | `readonly BACKUP_DIR` |
| Getter | `get_` prefix, prints the value on standard output | `latest_tag="$(get_latest_tag)"` |
| Failure | Message on standard error, non-zero exit status | `fail "No backup at ${path}"` |
| Script file | `kebab-case` without extension when installed on `PATH`; `.sh` for a sourced library | `create-backup`, `lib/backup.sh` |

## Ecosystem

- Manifest: none. The shebang names the interpreter: `#!/usr/bin/env bash`. A `.tool-versions`, a container image or the CI image names the Bash version. macOS ships Bash 3.2, which lacks `mapfile`, associative arrays and `${var,,}`: check the target before you use them.
- Style authority: Google Shell Style Guide.
- Format: `shfmt -w` with the flags of the project (`.editorconfig` holds them). Analyze: `shellcheck`, with `-o all` when the project enables the optional checks. Test: `bats`.

## Script layout

Every script that runs on its own has the same skeleton, top to bottom:

1. Shebang, then one comment line that states what the script does.
2. `set -Eeuo pipefail`, so a failed command, an unset variable or a failed stage of a pipe stops the run, and `shopt -s inherit_errexit` (Bash 4.4+), so a failure inside `$(...)` stops it too.
3. `readonly` constants, then the functions, with `usage` and `fail` first.
4. A `main` function that parses the arguments, checks the preconditions with guard clauses, and calls the steps by name.
5. `main "$@"` as the last line.

```bash
#!/usr/bin/env bash
# Create a compressed backup of the database and push it to the bucket.
set -Eeuo pipefail
shopt -s inherit_errexit

readonly BACKUP_DIR="/var/backups/db"

usage() {
  printf 'Usage: %s [--dry-run] DATABASE\n' "${0##*/}"
}

fail() {
  printf '%s\n' "$*" >&2

  exit 1
}

main() {
  local dry_run=false

  while (($#)); do
    case "$1" in
      --dry-run) dry_run=true ;;
      -h | --help)
        usage

        return 0
        ;;
      -*) fail "Unknown option: $1" ;;
      *) break ;;
    esac

    shift
  done

  if (($# != 1)); then
    usage >&2

    exit 2
  fi

  local database="$1"

  is_disk_full && fail "No space left in ${BACKUP_DIR}"

  local backup_path
  backup_path="$(create_backup "${database}")"

  [[ "${dry_run}" == true ]] && return 0

  push_backup "${backup_path}"
}

main "$@"
```

`main` reads like the summary of the script. Each step is one named function, so the body stays at one or two indentation levels.

Separate the tasks of a body with one blank line, and give each `{ }`, `then` and `do` body its own lines. `then` and `do` stay on the line of their keyword. A `local` sits directly on the assignment that fills it. One short step after `&&` or `||` stays on one line, and so does a short `case` arm; two steps after `||` become an `if`.

## Verbs

The dictionary of `SKILL.md` holds. In Bash the object is usually a file, a directory, a process or a remote resource.

| Verb | Bash form |
| ---- | --------- |
| `make` | Build a value or a temporary file and print its path. Never touches the final destination |
| `create` | Create the file, directory or resource at its final place |
| `update` | Change a file or resource that exists; `fail` when it does not |
| `is...` / `is_not...` | A function whose last command is a test; the negation is `! is_connected "$@"` |
| `validate` | Check the arguments and `fail` on the first broken rule |
| `is_valid` | The same check, returning 1 instead of exiting |
| `get...` | Print one value on standard output for `$(...)` |
| `save` | Write to the local disk atomically: write a temporary file beside the target, then `mv` it over the target |
| `push` | Send to a remote realm (`curl`, `rsync`, `scp`, a registry) |
| `execute` | Run an external command whose line you assembled in an array: `"${command[@]}"` |
| `{verb}_or_fail` | `fetch_release "${tag}" \|\| fail "Release ${tag} not found"` |
| `when` / `unless` | `[[ condition ]] && step` only for one short step; otherwise a guard clause with `return` |

```bash
is_connected() {
  ping -c 1 -W 1 "${HOST}" >/dev/null 2>&1
}

is_not_connected() {
  ! is_connected "$@"
}

save_config() {
  local target="$1" contents="$2" temporary
  temporary="$(mktemp "${target}.XXXXXX")"

  printf '%s\n' "${contents}" >"${temporary}"
  mv -- "${temporary}" "${target}"
}
```

## Gotchas

| Drifts | Expressive and correct |
| ------ | ---------------------- |
| `rm -rf $dir/` | `rm -rf -- "${dir:?}/"`: quote every expansion; `:?` stops on an empty value |
| `files=$(ls *.log)` then `for f in $files` | `for log_file in ./*.log; do` with a guard `[[ -e "${log_file}" ]] \|\| continue` |
| `cmd="rsync -a $src $dst"; $cmd` | `local command=(rsync -a -- "${src}" "${dst}")`, then `"${command[@]}"` |
| `local out=$(fetch)` | `local out` then `out="$(fetch)"`: one line masks the exit status of `fetch` |
| `` `cmd` `` and `[ ]` | `$(cmd)` and `[[ ]]` |
| `echo "$value"` for data | `printf '%s\n' "${value}"` |
| `cat file \| grep x` | `grep x file` |
| `while read line` | `while IFS= read -r line` |
| `if [ $? -ne 0 ]` after a command | `if ! command; then` |
| Relying on `set -e` inside a function called from `if`, `\|\|`, `&&` or `$(...)` | Bash disables errexit there (ShellCheck SC2310, SC2311): end each failing step inside such a function with `\|\| return` |
| Nested `if` blocks in `main` | Guard clauses: `is_disk_full && fail "..."` then the main path |
| A cleanup line at the end of the script | `trap cleanup EXIT` right after the temporary resource exists |
| Flags parsed inline across the script | One `while`/`case` loop in `main`, then plain variables |

## Doc comment

A file starts with one comment line that states its purpose. A function that is not both short and obvious gets a header comment in the Google form. Leave out a section that has nothing to say.

```bash
#######################################
# Create a compressed dump of one database in BACKUP_DIR.
# Globals:
#   BACKUP_DIR
# Arguments:
#   Name of the database.
# Outputs:
#   Writes the path of the dump to stdout.
# Returns:
#   0 on success, non-zero when the dump fails.
#######################################
create_backup() {
```

## File organization

- One script, one job. Shared functions move to `lib/<domain>.sh`, sourced with a path relative to the script: `source "$(dirname "${BASH_SOURCE[0]}")/lib/backup.sh"`.
- A sourced library defines functions only: no `set`, no top-level commands, no `exit`.
- Scripts live in `bin/` or `scripts/`, following the siblings.

## Tests

Name a `bats` test for the behavior. Fake external commands with a stub earlier on `PATH`.

```bash
@test "backup fails when the disk is full" {
  run create-backup --dry-run orders
  [ "${status}" -eq 1 ]
  [[ "${output}" == *"No space left"* ]]
}
```
