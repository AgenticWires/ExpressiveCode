# Expressive Code

Two skills: naming and structure conventions (`writing-expressive-code/`) and convention inference (`inferring-conventions/`). These rules apply to the whole tree.

## Layout

- `writing-expressive-code/SKILL.md`, `inferring-conventions/SKILL.md`: the skill definitions, each with its own `references/` and `evals/`.
- `references/`: Git submodule of [AgenticWires/SkillsReferences](https://github.com/AgenticWires/SkillsReferences), required for development and tooling (`git clone --recurse-submodules`, or `git submodule update --init`). Start at `references/INDEX.md`; the audit checklist is `references/rules.md`. Not part of the skill: do not copy it when installing. Change it in its own repository, then bump the pointer here.

## Creating or modifying skills

Before you create or modify a skill, read `references/INDEX.md` and follow it to the relevant files. Make the result pass the checklist in `references/rules.md`.
