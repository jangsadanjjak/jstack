# Scheduled task prompts

Prompts to paste into a Claude scheduled task: a cloud scheduled task at claude.ai/code/routines (or `/schedule` in Claude Code), or a Desktop scheduled task. Each prompt stands alone, because every run starts a fresh session.

Each prompt first tries the `/jstack:` command. A run that has no jstack plugin, or where the command reaches Claude as plain text, reads the skill file from the jstack repository and follows it instead.

| File | Job | Suggested schedule |
|---|---|---|
| [nightly-correct.md](./nightly-correct.md) | Find repeated agent mistakes and make the most frequent class impossible | Nightly |
| [maintain-verification-skill.md](./maintain-verification-skill.md) | Keep the project's verification skill and feature map honest | Daily |
| [issue-triage.md](./issue-triage.md) | Triage new GitHub issues, reproduce confirmed bugs, prepare a small draft fix | Hourly or a few times a day |

docs/guide/09-auto-review-and-start.md explains how to set them up.
