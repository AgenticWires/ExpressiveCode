# Testable design

The rules that keep a unit easy to test and easy to fake.

Testability governs this file. Each rule below gives way when code must stay easy to test and easy to fake.

- A collaborator or an effect (clock, file system, network, database, randomness) enters from outside the unit. Hand it in through a constructor or a parameter. Type it as an interface, a trait, a protocol or a function type.
- Services arrive by injection. Construct data objects and value objects directly.
- The effect verbs `save`, `push`, `execute`, `run` and `refresh` mark the seams that a test fakes. `make()` and `is...()` perform no I/O, so a test can build and assert without setup.
- When you rename a member, update its tests and its mock call sites in the same change. Leave the assertions alone.
- Behavior must not depend on reflection or runtime introspection (member lookup through a name that the runtime builds). The need for it points to a class with several responsibilities, and it defeats mocking. Route the branches through interfaces, polymorphism or an explicit dispatch table, then split the class. Writing declarative metadata that a framework reads (attributes, annotations, decorators) is fine. Call only the public API of a framework, and keep out of its internals.
- If a rule would hide a seam that a test double needs (a sealed or private member, a hidden dependency), keep the seam and record that in the trace.
