# 9. 자동 리뷰와 자동 시작 켜기

> 원본: pstack 안내서 7장 `07-overnight.md`의 "Let loops start themselves" 절, 6장의 Babysit 절, `automations/benny/`. 원본은 Cursor의 자동 리뷰 봇(Bugbot)과 자동 실행(Automations)을 썼고, jstack은 아래 두 길로 대신합니다.

| 하고 싶은 것 | 길 ① GitHub Actions | 길 ② Claude 예약 작업 |
|---|---|---|
| PR이 열리면 자동 리뷰 | `templates/github/jstack-review.yml` | — |
| 댓글로 `@claude` 부르면 시작 | `templates/github/jstack-mention.yml` | — |
| 이슈에 라벨을 붙이면 분류·재현·수정 초안 | `templates/github/jstack-issue-label.yml` | `templates/scheduled/issue-triage.md` (정해진 시각마다 새 이슈를 훑음) |
| 밤마다 `/jstack:correct` | `templates/github/jstack-nightly.yml` | `templates/scheduled/nightly-correct.md` |
| 검증 스킬 유지보수 | — | `templates/scheduled/maintain-verification-skill.md` |

두 길의 차이:

- **GitHub Actions**는 GitHub 서버에서 돕니다. 컴퓨터를 꺼도 되고, PR·이슈·댓글 같은 사건에 바로 반응합니다. 저장소마다 워크플로 파일과 비밀 값을 넣어야 합니다.
- **Claude 예약 작업**은 Claude 계정에 묶여 Anthropic 클라우드(또는 내 컴퓨터의 데스크톱 앱)에서 돕니다. 파일을 저장소에 넣지 않고, 화면에서 프롬프트를 붙여 넣어 만듭니다. 클라우드 예약 작업은 가장 짧은 간격이 1시간입니다.

두 길 모두 판단 원칙은 원본과 같습니다. **단계마다 줄을 멈출 수 있고**(분류에서 "정상 동작"이라 멈추기, 재현이 안 돼 멈추기, 수정이 위험해 멈추기), **단계마다 증거를 넘깁니다**(재현 화면, 고치기 전과 후). 어떤 것도 스스로 합치지(merge) 않습니다.

## 길 ①: GitHub Actions

### 1. Claude GitHub 앱 설치

서비스 저장소(리뷰받을 저장소)에 [Claude GitHub 앱](https://github.com/apps/claude)을 설치합니다. 가장 쉬운 방법은 그 저장소에서 Claude Code를 켜고 `/install-github-app`을 입력하는 것입니다. 이 명령은 앱 설치, 비밀 값 저장, 기본 워크플로 PR까지 해 줍니다. 기본 워크플로 대신 jstack 본보기를 쓰려면 워크플로 고르기에서 건너뛰고 비밀 값만 저장하세요.

### 2. 비밀 값 넣기

비밀 값(로그인 열쇠)은 파일에 절대 적지 않습니다. GitHub 저장소 **Settings → Secrets and variables → Actions → New repository secret**에 넣습니다. 둘 중 하나면 됩니다.

| 이름 | 무엇 | 어디서 만드나 | 요금 |
|---|---|---|---|
| `CLAUDE_CODE_OAUTH_TOKEN` | Claude 구독(Pro, Max 등)으로 인증하는 장기 토큰 | 내 컴퓨터 터미널에서 `claude setup-token` | 구독 사용량에서 차감 |
| `ANTHROPIC_API_KEY` | Claude API 열쇠 | [Claude Console](https://platform.claude.com) | API 사용량만큼 별도 청구 |

본보기는 `CLAUDE_CODE_OAUTH_TOKEN`을 쓰도록 적혀 있습니다. API 키를 쓰려면 각 파일의 `claude_code_oauth_token: ...` 줄을 `anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}`로 바꿉니다. 이 내용은 Claude Code 공식 문서(GitHub Actions)에서 확인했습니다.

### 3. 워크플로 파일 넣기

이 저장소의 `templates/github/`에서 원하는 파일을 서비스 저장소의 `.github/workflows/`로 복사해 커밋합니다.

```bash
mkdir -p .github/workflows
cp <jstack 폴더>/templates/github/jstack-review.yml .github/workflows/
```

| 파일 | 언제 돌아가나 | 하는 일 |
|---|---|---|
| `jstack-review.yml` | PR이 열리거나 새 커밋이 올라올 때 (초안 PR 제외) | `/jstack:interrogate`로 변경을 깨 보고, 실행으로 증명된 지적만 줄 단위 댓글로 남김 |
| `jstack-mention.yml` | 이슈·PR 댓글에 `@claude`가 있을 때 | jstack-mode 방식으로 요청을 처리하고 댓글로 진행을 알림 |
| `jstack-issue-label.yml` | 이슈에 `jstack` 라벨이 붙을 때 | 분류 → 재현 → 작고 안전하면 초안 PR, 아니면 멈춘 까닭을 댓글로 |
| `jstack-nightly.yml` | 매일 한국 시각 새벽 3시 13분 (GitHub 기준 UTC 18:13), 또는 Actions 화면에서 직접 | `/jstack:correct`를 돌려 새 브랜치에 push |

자동 리뷰가 남긴 댓글은 Babysit 플레이북이 다른 리뷰 댓글과 똑같이 하나씩 따져 처리합니다(진짜면 고치고, 잡음이면 반증을 달고, 결제·데이터·인증·보안이면 사람에게).

### 확인이 필요한 것

- **jstack 저장소가 비공개(private)입니다.** Actions가 `plugin_marketplaces`로 비공개 저장소를 받아 올 수 있는지는 공식 문서에서 확인하지 못했습니다. 첫 실행 기록(Actions 탭)에서 플러그인 설치가 실패하면, jstack 저장소를 공개로 바꾸거나 다른 방법을 정해야 합니다.
- `@claude` 댓글 안에 `/jstack:이름`을 적었을 때 스킬로 바로 실행되는지는 확인하지 못했습니다. 그래서 `jstack-mention.yml`과 `jstack-issue-label.yml`은 시스템 지시(`--append-system-prompt`)로 "jstack-mode 스킬 파일을 읽고 따르라"고 따로 알려 둡니다.
- 자동 모드(`prompt`가 있는 워크플로)에서 Claude가 PR을 직접 열 수 있는지는 확인하지 못했습니다. `jstack-nightly.yml`은 브랜치 push까지만 약속하고, 끝에 브랜치 이름을 실행 기록에 남깁니다.

## 길 ②: Claude 예약 작업

### 클라우드 예약 작업 (컴퓨터를 꺼도 돔)

1. [claude.ai/code/routines](https://claude.ai/code/routines)를 열거나, Claude Code에서 `/schedule`을 입력합니다.
2. 저장소로 **서비스 저장소와 `jangsadanjjak/jstack`을 함께** 고릅니다. jstack이 비공개라서, 같이 붙여야 실행 중에 스킬 파일을 읽을 수 있습니다.
3. 프롬프트 칸에 `templates/scheduled/`의 파일 내용을 붙여 넣고 `<owner>/<repo>`와 `<main>`을 바꿉니다.
4. 시각을 정합니다(한 시간보다 짧게는 안 됨). 사용량은 구독에서 차감됩니다.

클라우드 예약 작업은 매번 저장소를 새로 받아 시작하고, 변경은 `claude/`로 시작하는 브랜치에 올리는 것이 기본입니다. 프롬프트가 다른 브랜치 이름을 정하면 그것을 씁니다.

### 데스크톱 예약 작업 (내 컴퓨터에서 돎)

Claude 데스크톱 앱의 예약 작업에도 같은 프롬프트를 쓸 수 있습니다. 컴퓨터가 켜져 있어야 하고, 내 컴퓨터에 깐 jstack 플러그인과 파일을 그대로 씁니다.

### `/loop`와의 차이

`/loop`는 켜 둔 세션 안에서만 돌고, `disable-model-invocation`이 켜진 스킬(jstack 스킬 대부분)은 반복 실행 때 스킬로 돌지 않고 글로만 전달됩니다. 오래 맡길 일은 위 두 길을 쓰세요.

다음: [토큰 아끼기](./10-saving-tokens.md)
