# 원본과의 관계

## 가져온 것

| 항목 | 값 |
|---|---|
| 원본 | pstack, 로렌 탄(Lauren Tan) |
| 저장소 | https://github.com/cursor/plugins |
| 커밋 | `6e5454d3122958dd6a90e7299668a37cf2440ec3` |
| 판 | 0.15.51 |
| 출발점 | `harness/pstack/claude-code/` (원본이 만들어 둔 Claude Code용 사본). `pstack/automations/`, `pstack/assets/`는 원본 `pstack/`에서 읽음 |
| 허가 | MIT ([LICENSE](./LICENSE)) |

## 바꾼 것

작업 방식, 원칙, 플레이북, 보고 방식, 검수 방식의 뜻은 바꾸지 않았습니다. 스킬·원칙·플레이북 본문은 영어 그대로이고, 아래에 해당하는 곳만 고쳤습니다.

### A. Claude Code에 직접 맞춤

- 스킬마다 있던 "맞춤 표를 먼저 읽어라" 줄(22곳)과 맞춤 표 `docs/harness/claude-code.md`를 없애고, 표의 내용을 본문에 직접 썼습니다.
  - 도구: `Task` → `Agent`, `AskQuestion` → `AskUserQuestion`, 할 일 목록 → `TaskCreate`/`TaskUpdate`(또는 `TodoWrite`).
  - 하위 작업자: `generalPurpose` → `general-purpose`, `readonly: true` → `Explore`(파일을 고치지 말라고 적고 `git status`로 확인), `environment: "cloud"` → `isolation: "worktree"`, `run_in_background` → 생략(기본이 백그라운드), `cloud_base_branch` → 브리프에 체크아웃할 브랜치를 적음, 플러그인 에이전트는 `jstack:jstack-agent`, `jstack:comment-sicko`.
  - 모델: Cursor 모델 이름 → `<model> <effort>` (예: `opus xhigh`), `Agent` 호출의 `model`과 `effort`로 넘김. `-fast` 없앰.
  - 경로: `.cursor/skills/` → `.claude/skills/`, `.cursor/rules/` → `.claude/rules/`, `~/.cursor/rules/pstack-models.mdc` → `~/.claude/rules/jstack-models.md`, 대화 기록 `~/.cursor/projects/<slug>/agent-transcripts/` → `~/.claude/projects/<slug>/<session>.jsonl`, worktree `.cursor/worktrees/` → `.claude/worktrees/`.
- `jstack-agent`의 머리말(frontmatter)을 Claude Code 에이전트 형식으로 고쳤습니다: `is_background` → `background`, `model: opus`, `effort: xhigh`.
- 스킬과 에이전트 본문에서 Claude Code가 `${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_SKILL_DIR}`를 실제 경로로 바꿔 주는 것을 공식 문서에서 확인하고, `jstack-mode`와 `jstack-agent`가 자기 파일 위치를 찾는 데 썼습니다. 다른 스킬을 파일 경로로 읽어 따르는 원본 방식(`../<name>/SKILL.md`)은 그대로입니다.
- `disable-model-invocation: true`는 원본대로 59개 가운데 58개 스킬에 남겼습니다. Claude Code 공식 문서상 이 값이면 설명이 매 세션 문맥에 실리지 않아, 원본이 노린 문맥 아끼기(원칙 guard-the-context-window)와 같은 효과입니다. 다만 `claude plugin details jstack`의 추정값은 매 세션 약 3,500 토큰(Always-on)으로 나와, 문서 설명과 어떻게 맞물리는지는 확인하지 못했습니다. 대신 `Skill` 도구가 이 스킬들을 부르지 못하므로, "다른 jstack 스킬은 SKILL.md를 읽어 따른다"는 한 줄을 `jstack-mode`와 `setup-jstack`이 쓰는 규칙 파일에 넣었습니다.
- `jstack-mode` 머리말의 Cursor 전용 칸(`icon`, `color`)을 지웠습니다.

### B. 이름

- `poteto-mode` → `jstack-mode`, `poteto-help` → `jstack-help`, `setup-pstack` → `setup-jstack`, 에이전트 `poteto-agent` → `jstack-agent`.
- 참고 파일 `references/bugbot-triage.md` → `references/review-bot-triage.md`.
- 본문의 `pstack` → `jstack`. 사람(저자)을 가리키던 "poteto"는 중립으로 바꿨습니다(예: `poteto's agent style` → `jstack's agent style`).
- 그 밖의 스킬·원칙·플레이북 이름은 원본 그대로입니다.

### C. 말

- 본문은 영어 그대로입니다.
- `jstack-mode`와 `show-me-your-work`에 "보고와 질문은 사용자의 말로, 쉬운 말로. 한국어면 실측 / 추론 / 추측으로 표시"하는 줄을 넣었습니다.

### D. 모델

- 기본값: 코드 위임·글·판단 `opus xhigh`, 단순 작업·검증 `opus high`, 패널 `fable high`, `opus high`, `sonnet high`, arena 심사 `opus high`, `sonnet high`.
- 원본의 Gemini 자리는 `sonnet high`로 채웠습니다. "다른 회사 모델" 규칙(arena 심사, 결정 기록 검토, 두 번째 의견)은 "다른 모델 계열"로 바꿨습니다. Claude Code가 Claude 모델만 받기 때문입니다.

### E. Cursor에만 있던 기능

[docs/not-ported.md](./docs/not-ported.md)에 표로 정리했습니다. 요약:

- PR 열기: `gh pr create`, 막히면 `gh api repos/<owner>/<repo>/pulls`.
- Bugbot → GitHub Actions 자동 리뷰 본보기. `watch-pr` 스크립트의 Bugbot 판별(`isBugbot`, 작성자 `cursor`, `CURSOR_AUTOMATION_ID`)을 "작성자가 봇인 리뷰 댓글"(GraphQL `__typename == "Bot"` 또는 로그인에 `bot`) 판별(`isAutomatedReview`)로 고쳤습니다. 진행 중인 자동 리뷰 검사 이름 목록의 `bugbot`은 `claude`, `code review`로 바꿨습니다.
- Automations → `templates/github/*.yml`, `templates/scheduled/*.md`.
- `cursor-team-kit`의 `/deslop`, `control-ui`, `control-cli` → Claude Code 내장 `/simplify`, 프로젝트 검증 스킬 또는 내장 `/verify`.

### F. 문서

`README.md`, `docs/guide/`(12장), `docs/not-ported.md`, 이 파일, `CLAUDE.md`는 jstack에서 새로 썼습니다.

## 참고한 다른 자료

### 보리스 체르니 팁 모음 (0.1.2)

| 항목 | 값 |
|---|---|
| 저장소 | https://github.com/SKZL-AI/boris-cherny-claude-code-playbook |
| 커밋 | `14fac4d` (2026-12-21) |
| 허가 | MIT, Copyright (c) 2026 SAKIZLI.AI (Furkan Sakizli) |
| 성격 | 보리스 체르니의 공개 발언을 제3자가 모아 정리한 것. 본인의 글이 아니고, AI가 날마다 자동으로 고침 |

- **가져온 것**: `TIPS.md`의 팁 가운데 29개를 골라 뜻을 우리말로 다시 써서 [안내서 12장](./docs/guide/12-claude-code-tips.md)에 넣었습니다(여러 세션, worktree, 계획 모드, 권한, 훅, 대화 다루기, `/effort`, 검증). 토큰 이야기는 [10장](./docs/guide/10-saving-tokens.md) 8~10절에 더했습니다. 기능마다 Claude Code 2.1.353의 `--help`와 공식 문서로 있는지 확인했습니다. 권한 본보기 [`templates/claude/settings.example.json`](./templates/claude/settings.example.json)은 공식 문서의 형식으로 새로 썼습니다.
- **가져오지 않은 것**: 자동 설정 방식(`IMPLEMENTATION-GUIDE.md`를 `claude -p`로 통째로 실행), `.claude/`·`routines/`의 명령·에이전트 본보기, 팀·비용 이야기, 특정 모델 판에 매인 말, 확인하지 못한 기능. jstack 방식과 부딪히는 팁(틀릴 때마다 `CLAUDE.md`에 적기 등)은 12장 "따르지 않는 것"에 까닭과 함께 적었습니다.
- 스킬·원칙·플레이북 본문은 바꾸지 않았습니다. 그 저장소의 글을 그대로 옮긴 것이 없어 `LICENSE`는 바꾸지 않았습니다.

## 점검 결과 (옮긴 시점)

- `node scripts/check.mjs`: 실패 0.
- `claude plugin validate .` (Claude Code 2.1.353): 통과. 이 환경에서 로컬 마켓플레이스로 `claude plugin install jstack@jstack`도 성공(스킬 59, 에이전트 2). 경고는 저장소 바로 아래 `CLAUDE.md`가 플러그인 문맥에 실리지 않는다는 것(이 파일은 저장소에서 일하는 Claude용이라 의도한 것)과, 플러그인 목록 제출용 아이콘이 없다는 것.
- `watch-pr` 테스트(`bun test watch-pr`): 55개 통과. 타입 검사 통과.
- `statechart` 테스트(`npm test`): 491개 가운데 401 통과, 88 건너뜀(TLA+ 검사기 `tla2tools.jar`와 Lean이 없어서), 2 실패. 실패 2개(`lean-cli.test.ts`의 SIGINT·SIGTERM 정리 시험)는 손대지 않은 원본에서도 이 환경에서 똑같이 실패해, 옮기면서 생긴 문제가 아닙니다.

## 원본이 바뀌었을 때 따라가기

1. 원본을 받습니다: `git clone https://github.com/cursor/plugins.git` (이미 있으면 `git pull`).
2. 마지막으로 가져온 커밋(위 표)과 새 커밋 사이에서 `pstack/`만 봅니다.

   ```bash
   git -C plugins diff 6e5454d3122958dd6a90e7299668a37cf2440ec3 <새 커밋> -- pstack/
   ```

3. 바뀐 파일마다 jstack의 같은 파일에 옮깁니다. 이름이 바뀐 파일은 B의 표로 찾습니다(`poteto-mode/` → `jstack-mode/` 등).
4. 옮긴 글에 위 A~E 규칙을 다시 적용합니다. Cursor 이름이 남으면 `node scripts/check.mjs`가 잡습니다.
5. `pstack/automations/`나 Cursor 전용 기능에 새로 생긴 것은 `docs/not-ported.md`에 적거나 `templates/`로 옮깁니다.
6. 이 파일의 커밋과 판을 새 값으로 바꾸고, `.claude-plugin/plugin.json`의 `version`을 올립니다.
