Repository: <owner>/<repo>, default branch <main>.

Run `/jstack:correct` on this repository with no argument. If that command does not run as a skill, read `skills/correct/SKILL.md` from https://github.com/jangsadanjjak/jstack and follow it, reading any skill it names from the same `skills/` folder.

Scope: mistakes agents repeated since the last run of this task (look back 7 days when you cannot tell). Fix only the most frequent class, at the highest level that works, one commit.

Work on a new branch named `jstack/correct-<YYYY-MM-DD>` and push it. Open a pull request ready for review. Never push to the default branch and never merge. If nothing repeated twice, change nothing and say so in one line.

Report in Korean, in plain words: the class, its evidence, the level you chose and why a higher level did not work, the branch and PR link. Label each claim 실측, 추론, or 추측.
