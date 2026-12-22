# jstack

Claude Code에서 쓰는 작업 방식 묶음(플러그인)입니다. 로렌 탄(Lauren Tan)이 Cursor용으로 만든 [pstack](https://github.com/cursor/plugins/tree/main/pstack)을 그대로 옮기고, Cursor에 매인 부분만 Claude Code의 것으로 바꿨습니다.

한 줄로 말하면 "빨리 가려면 먼저 깊이 가라"입니다. 코드를 많이 쓰게 하는 도구가 아니라, 적게 쓰되 검증된 코드를 쓰게 하는 도구입니다. 작업을 맡기면 Claude가 알맞은 작업 순서(플레이북)를 골라 단계마다 필요한 스킬을 부르고, 결과를 실제로 돌려 본 증거와 함께 보고합니다.

## 설치

Claude Code를 켜고 아래 두 줄을 차례로 입력합니다.

```text
/plugin marketplace add jangsadanjjak/jstack
/plugin install jstack@jstack
```

설치하면 모든 명령 앞에 `jstack:`이 붙습니다. 예: `/jstack:jstack-mode`.

다른 마켓플레이스(플러그인 목록)와 마찬가지로 자동 업데이트는 꺼져 있습니다. 새 판을 받으려면 터미널에서 `claude plugin update jstack@jstack`을 실행하거나, `/plugin` → **Marketplaces** 탭에서 `jstack`을 골라 자동 업데이트를 켭니다.

## 처음 두 단계

1. `/jstack:setup-jstack` — 역할마다 어떤 모델을 쓸지, 생각을 얼마나 깊게 할지(예산)를 고릅니다. 결과는 `~/.claude/rules/jstack-models.md`에 저장되고 새 세션부터 적용됩니다. 토큰이 걱정되면 여기서 `medium`이나 `small`을 고르세요.
2. `/jstack:jstack-mode <할 일>` — 꼼꼼해야 하는 일을 시킬 때마다 이것으로 시작합니다.

```text
/jstack:jstack-mode 내보내기 파일에서 마지막 줄이 빠진다. 먼저 재현하고 고쳐라. 6만 줄 예제 파일이 전부 나오면 끝. 고치기 전과 후의 줄 수를 보여 줘.
```

자세한 사용법은 [안내서](./docs/guide/README.md)에 있습니다. 어떤 스킬을 써야 할지 모르겠으면 `/jstack:jstack-help 질문`을 입력하세요.

## 플레이북 (작업 순서표)

`/jstack:jstack-mode`가 할 일을 보고 아래에서 하나를 고릅니다. 직접 고를 필요는 없습니다.

| 플레이북 | 언제 |
|---|---|
| [investigation](./skills/jstack-mode/playbooks/investigation.md) | 코드를 고치지 않고 알아보기만 할 때 (어떻게 돌아가나, 왜 이렇게 만들었나) |
| [bug fix](./skills/jstack-mode/playbooks/bug-fix.md) | 버그를 재현하고, 원인을 찾아, 실행 증거와 함께 고칠 때 |
| [perf issue](./skills/jstack-mode/playbooks/perf-issue.md) | 느린 곳을 측정하고 기준값과 비교하며 고칠 때 |
| [hillclimb](./skills/jstack-mode/playbooks/hillclimb.md) | 숫자 하나를 목표까지 꾸준히 끌어올릴 때 |
| [runtime forensics](./skills/jstack-mode/playbooks/runtime-forensics.md) | 메모리 누수, 쉬는데도 CPU를 쓰는 문제처럼 돌아가는 중에 생기는 증상을 진단할 때 |
| [trace forensics](./skills/jstack-mode/playbooks/trace-forensics.md) | 이미 떠 둔 프로파일·트레이스 파일을 분석할 때 |
| [feature](./skills/jstack-mode/playbooks/feature.md) | 새 기능이나 바뀐 동작을 만들 때 |
| [refactoring](./skills/jstack-mode/playbooks/refactoring.md) | 동작은 그대로 두고 구조만 바꿀 때 |
| [prototype](./skills/jstack-mode/playbooks/prototype.md) | 버릴 시안을 빨리 만들어 설계를 정할 때 |
| [visual parity](./skills/jstack-mode/playbooks/visual-parity.md) | 두 화면이 픽셀까지 같아야 할 때 |
| [authoring a skill](./skills/jstack-mode/playbooks/authoring-a-skill.md) | 스킬(SKILL.md)을 쓰거나 고칠 때 |
| [eval](./skills/jstack-mode/playbooks/eval.md) | 스킬이나 프롬프트를 바꾼 효과를 눈가림 시험으로 잴 때 |
| [babysit](./skills/jstack-mode/playbooks/babysit.md) | 풀 리퀘스트(PR)를 합칠 수 있는 상태까지 돌볼 때 (충돌, 리뷰 댓글, CI) |
| [shipping](./skills/jstack-mode/playbooks/shipping.md) | 쌓인 PR을 하나씩 따로 검증하고 아래부터 합칠 때 |
| [autonomous run](./skills/jstack-mode/playbooks/autonomous-run.md) | 긴 일을 멈추지 않고 끝까지 몰고 갈 때 |
| [autopilot-full](./skills/jstack-mode/playbooks/autopilot-full.md) | 서로 상관없는 PR 여러 개를 합치기까지 맡길 때. 코드를 쓰지 않은 검증자 무리가 따로 확인한 뒤에만 |
| [autopilot-stack](./skills/jstack-mode/playbooks/autopilot-stack.md) | autopilot-full과 같되 합치기는 사람이 할 때. 밤샘의 기본 |
| [session pickup](./skills/jstack-mode/playbooks/session-pickup.md) | 이전 세션이 하던 일을 이어받을 때 |
| [pause safely](./skills/jstack-mode/playbooks/pause-safely.md) | 하던 일을 깨끗하게 멈춰 두고 나중에 이을 때 |
| [multi-phase plan](./skills/jstack-mode/playbooks/multi-phase-plan.md) | 여러 단계나 여러 PR에 걸친 일의 계획만 세울 때 |
| [worktree cleanup](./skills/jstack-mode/playbooks/worktree-cleanup.md) | 다 쓴 작업 폴더(worktree)를 안전하게 지울 때 |
| [opening a PR](./skills/jstack-mode/playbooks/opening-a-pr.md) | PR을 열 때 (다른 모든 플레이북의 마지막 단계) |

## 자동 리뷰와 자동 시작

원본(Cursor용)에 있던 자동 리뷰 봇(Bugbot)과 자동 실행(Automations)은 Claude Code에 없어서, GitHub Actions 워크플로 본보기(`templates/github/`)와 Claude 예약 작업 프롬프트 본보기(`templates/scheduled/`)로 대신합니다. 켜는 법은 [안내서 9장](./docs/guide/09-auto-review-and-start.md)에 있습니다.

## 출처와 허가

- 원본: 로렌 탄(Lauren Tan, [poteto](https://github.com/poteto))의 pstack 0.15.51. 저장소 [cursor/plugins](https://github.com/cursor/plugins), 커밋 `6e5454d3122958dd6a90e7299668a37cf2440ec3`.
- 허가: MIT. 원본의 저작권 표시를 [LICENSE](./LICENSE)에 그대로 두었습니다.
- 무엇을 바꿨는지는 [UPSTREAM.md](./UPSTREAM.md), 옮기지 못한 것은 [docs/not-ported.md](./docs/not-ported.md)에 있습니다.
