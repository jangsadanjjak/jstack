Repository: <owner>/<repo>, default branch <main>.

Run `/jstack:maintain-verification-skill`. If that command does not run as a skill, read `skills/maintain-verification-skill/SKILL.md` from https://github.com/jangsadanjjak/jstack and follow it, reading any skill it names from the same `skills/` folder.

The run ends in exactly one outcome: `clean`, `changed`, or `blocked`. On `changed`, push one branch named `jstack/verify-maintenance-<YYYY-MM-DD>` that touches only the verification skill's own folder, and open a pull request ready for review. Never edit product code, never push to the default branch, and never merge. A product regression the live pass catches is reported, not hidden with a doc edit.

Report in Korean, in plain words: the outcome, what changed and the PR link, or what blocked it. Label each claim 실측, 추론, or 추측.
