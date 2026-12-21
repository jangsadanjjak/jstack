# 옮기지 않은 것

원본 pstack(커밋 `6e5454d3122958dd6a90e7299668a37cf2440ec3`, 0.15.51)에서 jstack으로 옮기지 않았거나, 다른 것으로 바꾼 것입니다. 조용히 빼지 않으려고 모두 여기에 적습니다. 무엇을 바꿨는지 전체 요약은 [UPSTREAM.md](../UPSTREAM.md)에 있습니다.

## 옮기지 않은 것

| 원본 | 까닭 | Claude 쪽에서 가장 가까운 것 |
|---|---|---|
| 스킬 `make-bot-ui` | Cursor 제품 자체를 다루는 스킬입니다. Cursor Automations의 웹훅 루틴을 `update_state`로 만들고, Cursor 화면에서 웹훅 주소와 보내는 쪽 열쇠를 복사하고(`api2.cursor.sh/automations/webhook/<id>`), Cursor의 `SendToUser` 비밀 값 요청 카드로 열쇠를 받고, Grok Bot을 깨웁니다. Claude Code에는 이 도구들이 하나도 없습니다. | 클라우드 예약 작업의 API 트리거(토큰으로 `/fire`를 부르면 작업이 시작됨). 연구 미리보기(research preview) 단계라 옮기지 않았습니다. |
| `automations/benny/` 자동화 묶음 전체 (`FOR_AGENTS.md`, `README.md`, `templates/`, 스킬 `setup-benny`, `triage-issue-reports`, `reproduce-and-fix-issues`와 그 `references/`) | Slack 신고를 Cursor Automations로 받아 처리하는 묶음입니다. Cursor의 Slack 동작(`prefer_cursor_actions`), Cursor 자동화 편집기, `.cursor/automations/` 설치에 매여 있습니다. | 같은 일(신고 분류 → 확인된 버그 재현 → 작은 초안 수정, 단계마다 줄을 멈출 수 있음)을 GitHub 이슈 기준으로 `templates/github/jstack-issue-label.yml`과 `templates/scheduled/issue-triage.md`로 옮겼습니다. Slack 쪽은 옮기지 않았습니다. |
| `assets/logo.png` | 원본 `plugin.json`의 `logo` 칸에 쓰던 그림입니다. Claude Code의 `plugin.json`에는 `logo`가 없고, `icon`은 Anthropic 플러그인 목록에 올릴 때만 읽습니다. | 없음 (필요 없음) |
| 안내서 그림 6장 (`docs/guide/images/*.jpg`) | 안내서를 한국어로 새로 쓰면서 그림 설명과 맞지 않게 되었습니다. | 없음 |
| `docs/harness/claude-code.md` (Cursor 이름 → Claude Code 이름 맞춤 표)와 스킬마다 붙은 "맞춤 표를 먼저 읽어라" 줄 | jstack은 스킬 본문을 직접 Claude Code 이름으로 고쳐 써서, 맞춤 표를 거칠 일이 없습니다. | 스킬 본문 자체 |
| `.cursor-plugin/plugin.json` | Cursor용 설명서입니다. | `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` |

## 다른 것으로 바꾼 것 (원본 기능이 Cursor나 Cursor용 다른 플러그인에 있던 곳)

| 원본 | jstack | 까닭 |
|---|---|---|
| `cursor-team-kit` 플러그인의 `/deslop` (커밋 전 군더더기 정리) | Claude Code에 들어 있는 `/simplify` | `cursor-team-kit`은 pstack 밖의 Cursor 플러그인이라 jstack에 없습니다. `/simplify`는 바뀐 코드의 군더더기를 정리하는, Claude Code 공식 문서에 있는 내장 스킬입니다. |
| `cursor-team-kit`의 `control-ui`, `control-cli` (앱을 사용자처럼 조작) | 프로젝트의 검증 스킬(`create-verification-skill`로 만든 것), 없으면 Claude Code에 들어 있는 `/verify` | 같은 까닭 |
| Cursor 내장 `create-skill` (스킬 쓰기) | Claude Code 스킬 형식(폴더 안 `SKILL.md`, `name`·`description`)을 공식 문서대로 직접 씀 | Claude Code에 같은 이름의 내장 스킬이 없습니다. |
| Cursor 내장 babysit 스킬과 겹칠 때의 안내 | `/loop`의 내장 관리 프롬프트와 겹칠 때의 안내 | Claude Code에서 같은 일을 하려 드는 것이 `/loop` 기본 프롬프트입니다. |
| Bugbot (자동 리뷰 봇) | GitHub Actions에서 Claude가 `/jstack:interrogate`로 PR을 자동 리뷰 (`templates/github/jstack-review.yml`). Babysit과 `watch-pr`은 "누가 달았든 자동 리뷰 댓글"을 리뷰 스레드로 분류 | Claude Code에 Bugbot이 없습니다. |
| Cursor Automations (정해진 시각·사건으로 자동 시작) | GitHub Actions 워크플로 본보기와 Claude 예약 작업 프롬프트 본보기 (`templates/`) | Claude Code에 Automations가 없습니다. |
| Cursor 클라우드 하위 작업자 (`environment: "cloud"`, `cloud_base_branch`) | `isolation: "worktree"` 하위 작업자, 브리프에 체크아웃할 브랜치를 적음 | 원본의 맞춤 표 그대로입니다. 작업자가 내 컴퓨터 밖의 따로 된 기계를 받지는 못합니다. |
| Cursor Custom Mode (모드를 대화 내내 켜 둠) | 새 작업마다 `/jstack:jstack-mode`로 시작 | Claude Code에 없습니다. |
| Cursor Projects (조정자 하나가 클라우드 작업자를 계속 부림) | agent-team 팀원, 클라우드 예약 작업, worktree 하위 작업자로 나눠 대신 | Claude Code에 그대로 맞는 기능이 없습니다. |
| Gemini 자리 (다른 회사 모델) | `sonnet high` | Claude Code의 하위 작업자는 Claude 모델만 받습니다. arena 심사와 trail 검토의 "다른 회사 모델" 규칙은 "다른 모델 계열(opus/sonnet/fable/haiku)"로 바꿨습니다. |
| `setup-pstack`의 옛 기본값 바꾸기 규칙 (Gemini, Grok, `-fast` 이름) | 지움 | jstack 규칙 파일에는 그런 값이 들어간 적이 없습니다. |
| `worktree-cleanup` 플레이북의 Cursor 앱 데이터 정리 항목 (`~/Library/Application Support/Cursor`) | 지움 | Cursor 앱 자료라 Claude Code와 상관없습니다. |
