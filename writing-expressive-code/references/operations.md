# Operations: the running system

The rules for the system after the code ships. Structure rules live in `architecture.md`; the rules here govern what the deployed thing does: queues, limits, delivery, releases and dependency hygiene. Read a section when you configure or operate that part.

Authority stays the same: the app first, then the framework, then the language, then this file.

## Contents

- Queues in operation
- Webhooks you send
- The delivery pipeline
- Releases
- Dependency hygiene
- Keep the rules honest

## Queues in operation

A worker is a long-running process that holds one job at a time. It needs care that ordinary code does not.

- A worker runs under a process supervisor that restarts it when it dies. A terminal session is not production.
- The stop grace period of the supervisor exceeds the timeout of the longest job. A shorter one kills jobs mid-run and leaves half-finished state behind.
- Bound the memory of a worker: cap the jobs per process or its run time, and force a clean restart at the cap. Long-running processes leak through listeners, static state and cached relations. Set a memory ceiling as the safety net.
- The reserve timeout of the queue exceeds the execution timeout of each job. A job that still runs when it becomes visible again runs a second time on another worker.
- Payments and other critical jobs run on a queue of their own, mail and imports on another, each with separate workers, so a flood of cheap jobs never delays the critical one.
- Size the workers from observation: capacity tracks the dispatch rate times the average job duration. Each worker costs tens of megabytes of memory; CPU-bound jobs do not exceed the core count, I/O-bound jobs can. Scale from the observed wait times, not from hope.
- Watch queue health: wait time, throughput, failed count. A growing backlog must be visible, or jobs fall behind in silence.

At dispatch:

- Keep one instance per unique key on the queue and discard duplicates in silence (reports, exports). Collapse a burst of "sync the latest" dispatches into one run after a quiet period, with a cap on the wait.
- Skip a job whose purpose expired between dispatch and run (the caller unsubscribed, the flag went off). The check sits before the work, not inside it.
- Capture at dispatch what the run needs; this stays in `architecture.md`.

At run:

- Keep one instance of a logical job at a time with a lock per resource (one sync per user), an expiry on the lock, and keys shared across the job types that guard the same resource. A lock prevents concurrent runs; idempotency only guards reruns after a completed run.
- Fail at once when the error is permanent (denied authorization, bad credentials). Retry only transient errors. When one external service fails repeatedly, throttle the retries that follow with a cooldown shared by every job that calls it.
- Retry against a deadline, not only a count, when a job releases often: keep trying for 30 minutes rather than a fixed number of attempts, because every release spends an attempt.
- Extract a guard repeated at the top of several handlers (subscription still active, no overlapping run) into one reusable piece.
- When the retries of a job run out, run its final handler: mark the record failed and notify someone. The failure list alone informs no one.

Around the queue:

- When many workers call one external API, share one limit or concurrency cap across them, keyed so that job types calling the same API share the budget, and matched to the limit the provider states.
- Rate-limit in application code the expensive side effects: notifications, email, external calls.
- Mark the parent record done only when every job of a batch succeeded. Wire the three outcomes separately: all succeeded, first failure, finished regardless.

## Webhooks you send

The receiving rules live in `architecture.md`. Sending adds:

- Sign each outgoing payload. The receiver checks the signature with the key that the two of you share.
- Deliver through the queue, with retries and backoff, so a receiver that is down for a moment still gets the event.
- Watch delivery per subscriber. Alert on failures; after permanent failure, stop the deliveries to that subscriber.
- Prune the stored deliveries after a window.

## The delivery pipeline

- Audit the dependencies once per pull request and again on a schedule, because a new advisory hits an unchanged lock file. Audit the lock file, not the installed packages. An abandoned package fails the audit. Ignore one advisory only with a written reason next to it, and never disable the audit.
- A failed audit blocks the deploy. The audit job is a required gate, so no deploy ships over a known vulnerability.
- Report each scheduled check as one tracked issue: one open issue per check, marked so unchanged findings do not post again, one comment per change, closed when the check passes.
- Automate updates: scheduled update proposals for every ecosystem, CI actions included, and immediate proposals for security updates. Small frequent updates replace rare large jumps.
- Pin every third-party pipeline action to a full commit SHA. A movable tag can be re-pointed at hostile code, and every workflow that uses it then runs that code with its secrets.
- Default the permissions of a pipeline to read-only, and grant write scopes to the one job that needs them.
- Never interpolate untrusted input (titles, branch names) into a pipeline script. Pass it through an environment variable.
- Scan for secrets and block pushes that carry one. Deploy credentials live in an environment that one branch reaches and an approval opens.

## Releases

- Build each release in its own directory. Keep the persistent files (environment, storage) in one shared place, linked into each release. Switch with one atomic link swap that points `current` at the new release. A failed build then serves nothing half-updated, and a rollback is one swap back.
- Give each release an annotated tag that carries a semantic version, and let the tag push trigger the deploy. Merging and deploying stay separate, and every tag is a rollback target.
- Build the frontend from the lock file with a clean install, never one that can drift the lock.
- Around a destructive migration, pause the workers before and restart them after. The compatibility rule itself lives in `architecture.md`.

## Dependency hygiene

- Check for outdated packages on a schedule.
- Update a single package per change and run the suite before the next one.
- Remove the packages nothing uses.
- Pin stable ranged constraints. Production never depends on a moving branch or on any version.

## Keep the rules honest

- Rules are code: committed, reviewed in pull requests, deleted when they stop applying.
- A rule that contradicts the code misleads more than no rule. Align them.
- Make each rule checkable (a count, a list), positive (state what to do), anchored to one example, and short.
- When the same mistake appears twice, add one line to the rules.
