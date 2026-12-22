# 1. 설치와 설정

> 원본: pstack 안내서 1장 `01-setup.md` (Set up pstack).

이 장에서는 플러그인을 깔고, 역할마다 쓸 모델을 고르고, 첫 작업을 돌릴 준비를 합니다.

## 새 컴퓨터에서 한 번에 준비하기

새 컴퓨터(Ubuntu 22.04나 24.04. 윈도우의 WSL2 또는 서버의 VM)에서는 스크립트 하나로 같은 환경을 만듭니다. 이미 Claude Code를 쓰고 있다면 이 절은 건너뛰고 「플러그인 깔기」로 가세요.

```bash
cd ~
curl -fsSLO https://raw.githubusercontent.com/jangsadanjjak/jstack/main/scripts/bootstrap.sh
bash bootstrap.sh <GitHub 계정/저장소>
```

예: `bash bootstrap.sh jangsadanjjak/dnajjak`. 저장소를 적지 않으면 도구만 깝니다.

**스크립트가 하는 일** (여러 번 돌려도 됩니다. 이미 깔린 것은 건너뜁니다)

| 차례 | 하는 일 |
|---|---|
| 1 | 기본 도구: git, curl, 빌드 도구, 한글 글꼴, tmux |
| 2 | GitHub 도구 `gh` (GitHub의 공식 저장소에서) |
| 3 | Docker. WSL에서는 윈도우의 Docker Desktop이 붙어 있는지만 보고, 서버의 VM에서는 직접 깝니다 |
| 4 | Node 22 (nvm으로) |
| 5 | bun |
| 6 | Claude Code와 jstack 플러그인 |
| 7 | GitHub 로그인. 브라우저가 열리면 승인합니다 |
| 8 | 저장소를 `~/work/` 아래에 받고, 꾸러미와 화면 검증용 브라우저를 깝니다 |

**스크립트가 하지 않는 일** (비밀 값이 걸려 있어 사람이 직접 합니다)

1. 새 터미널을 열고 저장소 폴더에서 `npm run gate`를 돌려 봅니다. 통과하면 실행 환경은 다 된 것입니다.
2. `claude`를 켜고 구독 계정으로 로그인합니다.
3. Claude Code 안에서 `/jstack:setup-jstack`으로 모델과 예산을 고릅니다(아래 「모델 고르기」).
4. 자동 리뷰를 쓰는 저장소라면 비밀 값은 저장소에 이미 들어 있으니 다시 넣지 않아도 됩니다([9장](./09-auto-review-and-start.md)).
5. 대상 저장소에 [`templates/claude/settings.example.json`](../../templates/claude/settings.example.json)을 옮겨 `.claude/settings.json`을 만듭니다. 밤샘을 돌릴 저장소는 `Bash(gh pr merge *)`가 `deny`에 있는지 봅니다([13장](./13-wsl-api-overnight.md)).

스크립트는 끝날 때 남은 일을 그 컴퓨터에 맞춰 다시 알려 줍니다.

**윈도우(WSL2)에서 먼저 할 것**

- Docker Desktop을 깔아 켜고, Settings → Resources → WSL integration에서 쓰는 Ubuntu를 켭니다.
- 스크립트는 리눅스 쪽 홈(`~`)에서 돌립니다. 윈도우 폴더(`/mnt/c/...`)에서는 매우 느려서 스크립트가 멈추고 알려 줍니다.
- WSL이 쓰는 메모리는 윈도우의 `C:\Users\<이름>\.wslconfig`에서 정합니다. 세션 하나에 8GB, 둘을 함께 돌리려면 16GB쯤이 필요합니다. 고친 뒤 PowerShell에서 `wsl --shutdown`을 칩니다.

  ```ini
  [wsl2]
  memory=16GB
  processors=8
  networkingMode=mirrored
  ```

**서버의 VM에서 알아 둘 것**

- 스크립트가 Docker를 깔고 사용자를 docker 그룹에 넣습니다. 그룹은 다시 로그인해야 적용됩니다.
- 접속이 끊겨도 작업이 이어지게 하려면 `tmux` 안에서 `claude`를 켭니다. `tmux new -s work`로 열고, 다시 붙을 때는 `tmux attach -t work`입니다.
- 이 VM에는 운영 서버에 닿는 값(운영 DB 주소, 운영 키)을 두지 않습니다.

**확인한 것과 확인하지 못한 것**: 스크립트의 문법과, 플러그인을 까는 두 명령(`claude plugin marketplace add`, `claude plugin install`)이 있는 것은 확인했습니다. 새 컴퓨터에서 처음부터 끝까지 돌려 본 것은 아닙니다. 중간에 멈추면 화면의 마지막 글을 보고 그 단계만 손으로 한 뒤 다시 돌리면 됩니다.

## 플러그인 깔기

터미널에서 `claude`로 Claude Code를 켜고 입력합니다.

```text
/plugin marketplace add jangsadanjjak/jstack
/plugin install jstack@jstack
```

첫 줄은 이 저장소를 "플러그인 목록(마켓플레이스)"으로 등록하고, 둘째 줄은 그 목록에서 jstack을 깝니다. 설치가 끝나면 `/`를 눌러 `/jstack:`으로 시작하는 명령이 보이는지 확인하세요. 안 보이면 `/reload-plugins`를 입력합니다.

Claude Code는 플러그인 명령 앞에 플러그인 이름을 붙입니다. 그래서 이 안내서의 명령은 모두 `/jstack:이름` 꼴입니다.

터미널 명령으로 깔 수도 있습니다.

```bash
claude plugin marketplace add jangsadanjjak/jstack
claude plugin install jstack@jstack
```

업데이트는 자동으로 되지 않습니다. 새 판은 `claude plugin update jstack@jstack`으로 받거나, `/plugin` → **Marketplaces** 탭 → `jstack` → 자동 업데이트 켜기로 받습니다.

## 모델 고르기

```text
/jstack:setup-jstack
```

[`setup-jstack`](../../skills/setup-jstack/SKILL.md)은 이 세션에서 쓸 수 있는 모델을 찾고, 예산(생각을 얼마나 깊게 할지)을 묻고, 역할마다 어떤 모델을 쓸지 보여 준 뒤 확인을 받습니다. 결과는 `~/.claude/rules/jstack-models.md`라는 작은 파일에 적힙니다. Claude Code는 `~/.claude/rules/` 안의 파일을 새 세션마다 읽기 때문에, 이 파일이 모든 jstack 스킬에 적용됩니다.

Claude Code의 하위 작업자(서브에이전트)는 모델로 `opus`, `sonnet`, `haiku`, `fable` 넷만 받고, 생각의 깊이(effort)를 `low`, `medium`, `high`, `xhigh` 가운데서 받습니다. 그래서 파일 속 값은 `opus xhigh`처럼 "모델 깊이" 꼴입니다.

기본값(`large` 예산)은 이렇습니다.

| 역할 | 기본값 |
|---|---|
| 코드 위임(기능, 리팩터링, 버그, 성능, hillclimb), 글, 판단 | `opus xhigh` |
| 단순 반복 작업, 검증, swarm 작업자 | `opus high` |
| 여러 모델이 함께 보는 패널(arena, interrogate) | `fable high`, `opus high`, `sonnet high` |
| arena 심사 | `opus high`, `sonnet high` |

원본은 패널에 다른 회사 모델(Gemini)을 한 자리 넣었습니다. Claude Code에서는 다른 회사 모델을 쓸 수 없어서 그 자리를 `sonnet high`로 채웠습니다. 같은 모델끼리만 서로 검토하지 않도록 서로 다른 Claude 모델 셋을 씁니다.

Fable은 패널 밖에서는 사용자가 이름을 대거나, 같은 일을 Opus로 두 번 했는데 둘 다 검사를 통과하지 못했을 때만 씁니다.

바꾸고 싶은 역할만 바꾸면 됩니다. 파일에서 한 줄을 지우면 그 역할은 기본값으로 돌아갑니다. 값으로 `inherit-parent`나 `auto`를 적으면 그 역할은 지금 세션의 모델을 그대로 씁니다.

## 검증 스킬 제안 받기

설정 끝에 `setup-jstack`이 프로젝트에 "앱을 실제로 돌려 보는 방법"이 있는지 봅니다. 없으면 한 번 [`create-verification-skill`](../../skills/create-verification-skill/SKILL.md)로 만들어 주겠다고 합니다. 처음이라면 "예"를 고르세요. 스스로 결과를 확인할 수 있는 에이전트는 확인이 통과할 때까지 계속 일하고, 그렇지 못한 에이전트는 모든 결과를 사람에게 넘겨 확인하게 합니다. 이 안내서 전체에서 가장 값어치가 큰 것이 검증 스킬입니다. 자세한 내용은 [5장](./05-verification.md)에 있습니다.

이어서 "형식 검증 스킬"(모든 경우에 성질이 지켜지는지 증명하는 스킬)도 한 번 제안합니다. 동시에 도는 작업, 재시도, 상태 기계, 파서처럼 버그가 비싸고 테스트가 잘 닿지 않는 코드가 있으면 "예", 아니면 "아니오"를 고르세요.

설정이 끝나면 **새 세션을 여세요.** 모델 설정은 새 세션부터 적용됩니다.

## 비용

jstack은 하위 작업자와 검토 패널에 토큰을 더 씁니다. 꼼꼼함의 값입니다. 줄이는 법은 [10장 토큰 아끼기](./10-saving-tokens.md)에 모아 두었습니다. 가장 쉬운 방법은 `/jstack:setup-jstack`을 다시 돌려 예산을 `medium`이나 `small`로 고르는 것입니다.

## 첫 작업

작지만 진짜인 일을 동료에게 말하듯 적습니다.

```text
/jstack:jstack-mode 이 명령에 --json 옵션을 붙여 줘. 글로 나오는 출력은 한 글자도 바뀌면 안 돼. 둘 다 검증해.
```

할 일 목록을 보세요. 첫 항목들이 골라진 플레이북(여기서는 기능 만들기, Feature)의 단계를 그대로 옮긴 것입니다.

원본(Cursor)에 있던 "Custom Mode"(모드를 대화 내내 켜 두는 기능)는 Claude Code에 없습니다. 새 일을 시작할 때마다 `/jstack:jstack-mode`로 시작하세요. 같은 일을 이어 가는 짧은 후속 요청("계속", "끝까지 해")은 붙이지 않아도 됩니다.

다음: [첫 작업 해 보기](./02-first-task.md)
