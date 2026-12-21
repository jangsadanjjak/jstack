---
name: setup-jstack
description: Configure which models jstack uses per role and at what reasoning budget. Detects your available models and writes an always-applied rule that overrides the skill defaults. Use for /setup-jstack, "configure jstack models", "jstack budget", or changing jstack's model choices.
---

# Setup jstack

Write `~/.claude/rules/jstack-models.md`, a rule that sets jstack's model per role. Claude Code loads every `.md` file in `~/.claude/rules/` into each new session, so the rule is always applied.

## Steps

### 1. Detect available models

Enumerate the `model` values that the `Agent` tool schema lists in this session (`opus`, `sonnet`, `haiku`, `fable`), each with the `effort` values its schema lists. That is the dependable source. A real value is `<model> <effort>`, such as `opus xhigh`, and the effort is its last token. If you cannot detect any, ask the user which models their plan offers. Never write a real value you have not confirmed is available. The aliases `inherit-parent` and `auto` are always valid even though they are not detected values.

### 2. Load current state

The default role-to-model mapping is the rule shape shown in step 5 below. If `~/.claude/rules/jstack-models.md` already exists, read it and treat its `# budget` line and its role values as the current choices. Otherwise start from those defaults. A line whose role is not in step 5, such as `hardest tasks`, `architect runners`, `reflect tooling`, or `why investigators`, is from a retired role. Drop it.

A rule without the `# defaults: 3` line did not come from this skill. Keep its role lines that hold a valid value, replace each other value with the role's step 5 default, and a `# budget: unlimited` line becomes `large`, because no role runs above `xhigh`.

Every other value is the user's choice and stays, including every `inherit-parent` or `auto` value. Tell the user which values you replaced.

### 3. Budget, map, and confirm

**(a) Ask for a budget.** Prefer AskUserQuestion over free text. Offer these three options with these exact labels, and name the current budget when the rule records one. With no rule, say that `large` matches the skill defaults.

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Build the working table from the skill defaults, and on a re-run keep any role you changed by family, list, or alias (`inherit-parent`, `auto`). Families are the `model` values, as Phase A of the **arena** skill defines, so Fable is its own family. Each role has a target effort, which is its default's effort moved by the budget. `large` keeps it, `medium` lowers it one step, and `small` lowers it two steps, on the ladder `xhigh` > `high` > `medium` > `low`. No role runs above `xhigh`, and a target at the bottom of the ladder stays there. Most defaults are at `xhigh`, and each budget label names where those land. Set the effort token of every real value in the role, panel entries included, to the role's target. The effort token is the last token. If the result is not a detected value, use the same model's detected value with the highest effort at or below the target, else mark the role as needing a choice. `inherit-parent` and `auto` do not change. So `medium` turns `opus xhigh` into `opus high` and `opus high` into `opus medium`, and `small` turns them into `opus medium` and `opus low`. Panel seats start at `high`, so `medium` writes `fable medium`, `opus medium`, and `sonnet medium`.

**(c) Show the roles and confirm.** Show every role with its model, marking any real value not in the detected set as needing a choice. Also list each line step 2 dropped. Ask whether to accept as-is or change specific roles, offering the detected models at `xhigh` or below plus `inherit-parent` and `auto` (both mean: this role runs on the parent chat model) as the options. Prefer AskUserQuestion over free text. For panel roles (arena runners, interrogate reviewers) the value is a list, and one subagent runs per entry, alias entries included, so the list length sets the count. `arena cross-judge pool` is also a list, but Arena runs one judge. It tries only values on a model family other than the parent's, in list order, so order it by preference. Claude Code runs only Claude models, so the family stands in for the vendor. An `inherit-parent` or `auto` value never judges. `swarm workers` is the default model for every worker unless a race or comparison assigns another model per arm.

### 4. Validate

Every real value written must be in the detected set and at `xhigh` or below. `inherit-parent` and `auto` always pass. If a chosen real value is not available, stop and ask again.

### 5. Write the rule

Write `~/.claude/rules/jstack-models.md` with no frontmatter, then the comment lines, the `# defaults: 3` line, a `# budget` line with the chosen label and the effort that label names, and one line per role, using the same labels jstack-mode uses. Overwrite the whole file so re-runs stay idempotent. Never put the role lines in `CLAUDE.md` or `AGENTS.md`. Shape:

```
# jstack model configuration (overrides skill defaults). One line per role. Delete a line to fall back to the skill default.
# `inherit-parent` or `auto` as a value: the role runs on the parent chat model (omit `Agent` `model` and spawn `general-purpose`). Alias entries in a panel list still count toward its fan-out.
# A value `<model> <effort>` is passed as the `Agent` call's `model` and `effort`.
# To run another jstack skill, Read ../<name>/SKILL.md beside the skill you are in and follow it. The Skill tool refuses jstack skills. The user types /jstack:<name>.
# defaults: 3
# budget: large (xhigh)
feature, refactoring: opus xhigh
bug-fix: opus xhigh
perf-issue: opus xhigh
hillclimb: opus xhigh
judgment and prose: opus xhigh
arena runners: fable high, opus high, sonnet high
arena cross-judge pool: opus high, sonnet high
swarm workers: opus high
interrogate reviewers: fable high, opus high, sonnet high
```

### 6. Confirm

Tell the user the rule was written and that it applies to new sessions. Re-running this skill updates it.

### 7. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with /jstack:create-verification-skill." On yes, read the **create-verification-skill** skill beside this one and follow it. On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with /jstack:create-formal-verification-skill." On yes, read the **create-formal-verification-skill** skill beside this one and follow it. On no, move on without pushing.
