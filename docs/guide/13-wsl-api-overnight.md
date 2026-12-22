# 13. WSL에서 API 크레딧으로 밤샘 작업 돌리기

> jstack이 새로 쓴 장입니다(원본 pstack에 없음). 2026-12-22 새벽, 윈도 + WSL2 Ubuntu 22.04에서 실제로 돌리며 걸린 곳을 그대로 담았습니다.

[8장](./08-overnight.md)은 **무엇을 어떻게 맡길지**(계약서)를 다룹니다. 이 장은 **손으로 하는 순서**입니다. WSL 창을 여는 것부터, Claude API 크레딧으로 화면 없이 작업을 돌려 두고 자러 가는 것, 아침에 결과를 받는 것까지입니다.

**밤샘의 기본은 합치지 않는 것입니다.** 요청은 Autopilot-stack으로 두고, 각 풀 리퀘스트는 검증되고 초록불이 된 뒤 `merge-ready`에서 멈춥니다. 아침에 사람이 보고 합칩니다. 합치기까지 맡기는 Autopilot-full은 코드를 쓰지 않은 검증자가 실제 결과물로 따로 확인하는 고리가 있을 때만 고릅니다. CI 초록불과 그 일을 한 Claude 세션의 판단만으로는 합치지 않습니다.

화면 없는 `--permission-mode auto`에서는 `permissions.ask`에 둔 `gh pr merge`가 사람을 부르지 못합니다. 합치기를 물리적으로 막으려면 대상 저장소의 `.claude/settings.json`에서 `Bash(gh pr merge *)`를 `deny`에 둡니다. 손순서는 6절, 권한 규칙의 까닭은 [12장 3절](./12-claude-code-tips.md#3-권한을-미리-허용하기)입니다.

## 한눈에

| 순서 | 할 일 | 어디서 |
|---|---|---|
| 1 | WSL 창 열기 | 윈도 |
| 2 | 메모리 확인, 필요하면 늘리고 껐다 켜기 | 윈도 + WSL |
| 3 | 어떤 돈으로 돌릴지 확인 (구독 / API 크레딧) | 브라우저 |
| 4 | API 열쇠 넣기 | WSL |
| 5 | 요청문을 파일로 쓰기 | WSL |
| 6 | 시작 전 점검 (합치기 막기, 브랜치, 남은 작업 폴더, Docker, 절전) | WSL + 윈도 |
| 7 | tmux 안에서 시작하고 빠져나오기 | WSL |
| 8 | 일하고 있는지 확인 | 다른 WSL 창 |
| 9 | 아침에 보고 받기. 합치기는 사람이 함 | WSL + 브라우저 |

**명령은 한 줄씩 넣습니다.** 여러 줄을 한꺼번에 붙이면 앞 줄이 실패해도 다음 줄이 그대로 실행됩니다. 이 장의 12절 "막혔을 때"에 실제로 그렇게 생긴 사고가 있습니다.

---

## 1. WSL 창 열기

둘 중 편한 쪽으로 엽니다.

- 시작 메뉴에서 `Ubuntu`를 검색해 엽니다. 여러 개가 보이면 쓰는 배포판(예: Ubuntu 22.04)을 고릅니다.
- PowerShell이나 윈도 터미널에서 `wsl -d Ubuntu-22.04`를 칩니다. 배포판 이름은 `wsl -l -v`로 봅니다.

**지금 어느 쪽에 있는지는 줄 앞 모양으로 압니다.**

| 줄 앞 모양 | 있는 곳 | 여기서 치는 명령 |
|---|---|---|
| `PS C:\Users\<이름>>` | 윈도 PowerShell | `wsl --shutdown`, `wsl -l -v` |
| `<이름>@<컴퓨터>:~$` | WSL(Ubuntu) 안 | `git`, `claude`, `tmux`, `free -h` |

WSL 안에서 윈도 명령을 치려면 끝에 `.exe`를 붙입니다(`wsl.exe --shutdown`).

WSL 창을 처음 열면 윈도 폴더(`/mnt/c/Users/<이름>`)에서 시작할 수 있습니다. 작업은 항상 리눅스 쪽 폴더(`~/work/<저장소>`)에서 합니다. 윈도 폴더에서 돌리면 아주 느립니다([1장](./01-setup.md)).

## 2. 메모리 확인하고 늘리기

WSL 안에서:

```bash
free -h
```

`Mem:` 줄의 `total`이 WSL에 배정된 메모리입니다. `available`은 지금 남은 양입니다. 세션 하나에 8GB, 둘을 함께 돌리려면 16GB쯤이 필요합니다([1장](./01-setup.md), [12장](./12-claude-code-tips.md)의 "재는 법").

**늘리는 법**

1. 윈도의 `C:\Users\<이름>\.wslconfig`를 메모장으로 열어 `[wsl2]` 아래 `memory=16GB`(필요하면 `processors=8`)로 고칩니다. WSL 안에서는 `cat /mnt/c/Users/<이름>/.wslconfig`로 내용을 볼 수 있습니다.
2. **WSL을 껐다 켜야 적용됩니다.** 파일만 고치면 켜져 있는 동안 옛 값 그대로입니다. PowerShell에서 `wsl --shutdown`(WSL 안이면 `wsl.exe --shutdown`).
3. 10초쯤 기다린 뒤 Docker Desktop이 다시 켜졌는지 확인합니다. WSL을 끄면 Docker도 함께 멈춥니다. 꺼졌으면 실행하고 준비될 때까지 기다립니다.
4. Ubuntu를 새로 열어 `free -h`로 `total`이 15Gi쯤인지 봅니다.

**껐다 켜면 WSL 안에서 돌던 모든 것이 멈춥니다.** 돌리고 있던 작업도 함께 멈추므로, 메모리는 작업을 시작하기 **전에** 맞춥니다.

## 3. 어떤 돈으로 돌릴지 확인하기

Claude Code는 둘 중 하나로 돕니다.

| 방법 | 돈 | 켜는 법 |
|---|---|---|
| 구독 로그인 | 구독의 주간 한도. 다 쓰면 추가 사용 크레딧(`/usage-credits`) | 열쇠 없이 `claude`를 켜고 로그인 |
| API 열쇠 | Claude Console 계정의 잔액이나 프로모션 크레딧. 쓴 만큼 | 환경 변수 `ANTHROPIC_API_KEY`에 열쇠를 넣음 |

**API 크레딧으로 돌리려면 먼저 Console에서 크레딧의 "적용 대상"을 봅니다.** Console의 Billing(결제) 화면에 크레딧마다 적용 대상과 만료일이 나옵니다. 2026-12-22에 본 프로모션 크레딧의 적용 대상은 "Agent SDK, API, 배치 API, Playground, 관리형 에이전트"였고, 그 열쇠로:

- 대화형 `claude`를 켜자 `Credit balance too low · Add funds: …`가 나왔습니다. (실측)
- 화면 없이 한 번 실행하는 `claude -p "한 문장으로 인사해 줘"`는 답이 나왔습니다. (실측)
- 그래서 이 장은 `claude -p`로 돌립니다. 적용 대상 목록에 "Agent SDK"가 있어 `-p` 실행에만 크레딧이 적용된 것으로 봅니다. (추론. Console의 사용량 화면에서 실제로 어디에 깎였는지 확인하세요)

**시작하기 전에 한 줄로 시험합니다.** 몇 원이면 됩니다.

```bash
claude -p "한 문장으로 인사해 줘"
```

답이 나오면 이 장대로 갑니다. 같은 오류가 나오면 그 크레딧으로는 Claude Code를 돌릴 수 없는 것이니, 열쇠를 지우고(`unset ANTHROPIC_API_KEY`) 구독으로 돌립니다.

**함께 볼 것**

- **지출 한도.** Console의 월별 지출 한도가 작으면(예: 1달러) 작업이 금방 멈춥니다. 밤새 돌리려면 그날 쓸 만큼으로 올려 둡니다.
- **만료일.** 프로모션 크레딧은 만료일이 지나면 사라집니다.
- **"Add funds"(충전)는 크레딧이 어디 있는지 확인한 뒤에 누릅니다.** 이 오류는 대개 잔액이 0이라는 뜻이 아니라, 그 열쇠가 속한 조직이나 그 사용처에 쓸 크레딧이 없다는 뜻입니다.

## 4. API 열쇠 넣기

열쇠는 Console의 API Keys 화면에서 만듭니다. 만들 때 한 번만 보이므로 바로 복사합니다.

WSL 안에서:

```bash
read -rs ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY
```

붙여 넣고 Enter. 입력한 글은 화면에 보이지 않는 것이 정상입니다. 들어갔는지는 글자 수로만 봅니다.

```bash
echo ${#ANTHROPIC_API_KEY}
```

0이 아니면 들어간 것입니다(2026-12 기준 열쇠는 106자였습니다).

**지킬 것**

- **열쇠를 파일에 적지 않습니다.** `~/.bashrc`, 요청문, 저장소 파일, 채팅 어디에도 적지 않습니다. 이 방식은 창을 닫으면 사라지는 대신 어디에도 남지 않습니다.
- **창마다 따로입니다.** 새 창, 새 tmux 세션, WSL을 껐다 켠 뒤에는 다시 넣어야 합니다. 시작하기 직전에 그 창에서 `echo ${#ANTHROPIC_API_KEY}`로 확인합니다.
- **열쇠가 있으면 대화형 `claude`도 API로 돕니다.** 구독으로 돌아가려면 `unset ANTHROPIC_API_KEY` 뒤에 `claude`를 켭니다.
- 열쇠가 있을 때 `⚠ claude.ai connectors are disabled because ANTHROPIC_API_KEY … is set`이 나옵니다. 구독 계정에 이어 둔 앱들(Notion 등)을 이 실행에서 못 쓴다는 뜻이고, 저장소 작업에는 상관없습니다.

## 5. 요청문을 파일로 쓰기

화면 없이 돌릴 때는 요청문을 파일에 담아 넘깁니다.

```bash
nano ~/overnight.md
```

붙여 넣고 `Ctrl+O`, `Enter`로 저장, `Ctrl+X`로 나옵니다.

**첫 줄은 슬래시 명령 대신 평범한 문장으로 씁니다.**

```text
jstack 플러그인의 jstack-mode 스킬을 읽고 그 절차대로 일해 줘. 나는 자러 간다. 묻지 말고 정해서 진행하고, 정한 것은 보고에 남긴다. 합치지는 마. 각 일은 merge-ready에서 멈추고, 아침에 내가 보고 합친다.
```

화면 없는 실행에서 `/jstack:jstack-mode`가 대화형과 똑같이 불리는지는 확인하지 못했습니다. 문장으로 쓰면 어느 쪽이든 스킬을 읽습니다([8장](./08-overnight.md)의 `/loop` 깨우는 말과 같은 까닭).

그 아래는 8장의 계약서를 따릅니다. 다섯 덩어리면 됩니다.

```text
목표: 아침에 내가 무엇을 할 수 있으면 되는가 (한 문장)
근거: 읽을 명세와 화면 자료의 자리
할 일: 번호를 매겨, 하나가 풀 리퀘스트 하나
일하는 규칙: 순서, 합치지 않음(merge-ready에서 멈춤), 두 번 실패하면 어떻게 하는지, 메모리, 하지 않는 것
아침 보고: 일마다 됐는지, 풀 리퀘스트 주소, 증거, 정한 것, 못 한 것. 맨 위에 내가 눌러 볼 순서
```

기본 요청은 Autopilot-stack입니다. 예:

```text
이 목록은 오토파일럿으로 해. 서로 상관없는 일이야. 합치지는 마. 각 풀 리퀘스트는 검증하고 초록불이 된 뒤 merge-ready에서 멈춰. 아침에 내가 합칠게.
```

Autopilot-full은 아래가 모두 갖춰졌을 때만 요청문에 적습니다.

- 코드를 쓰지 않은 검증자 무리가 있다. 작성 세션과 다른 하위 작업자가 실제 화면이나 명령으로 다시 확인한다.
- CI 초록불과 작성 세션의 자기 판정만으로는 합치지 않는다고 요청문에 적는다.
- 사람이 `.claude/settings.json`의 `gh pr merge` deny를 잠시 뺀다. deny가 남아 있으면 요청문이 합치라고 해도 합칠 수 없습니다.

이 셋이 없으면 Autopilot-stack으로 둡니다. 화면 없는 밤샘에서는 검증 고리가 있어도 기본은 Autopilot-stack입니다.

**앞선 작업이 남긴 브랜치가 있으면 요청문에 적습니다.** 예: "`feat/…` 브랜치에 1번 일이 커밋 셋으로 올라가 있다. 처음부터 다시 만들지 말고 읽어서 빠진 것만 채운다." 적지 않으면 같은 일을 새로 만들 수 있습니다.

## 6. 시작 전 점검

**합치기 막기.** 대상 저장소(예: `dnajjak`)의 `.claude/settings.json`을 사람이 확인합니다. 본보기는 [`templates/claude/settings.example.json`](../../templates/claude/settings.example.json)입니다.

```bash
grep -n "gh pr merge" .claude/settings.json
```

`deny` 쪽에 `Bash(gh pr merge *)`가 나와야 합니다. 파일이 없거나 `ask`에만 있으면 본보기를 옮겨 고칩니다. `ask`는 사람이 보는 대화형에서 확인 창을 띄웁니다. 화면 없는 `--permission-mode auto`에서는 그 창에 답할 사람이 없습니다.

| 목록 | 사람이 보는 대화형 | 화면 없는 밤샘 (`claude -p --permission-mode auto`) |
|---|---|---|
| `ask`에 `Bash(gh pr merge *)` | 합치기 전에 확인 창 | 답할 사람이 없음. 합치기를 막았다고 보지 않음 |
| `deny`에 `Bash(gh pr merge *)` | 합치기 명령이 거부됨 | 합치기 명령이 거부됨. 자동 모드와 요청문의 허락도 이 줄을 뒤집지 못함 |

기능 브랜치를 올리려면 `git push`가 돌아야 합니다. 본보기는 사람이 보는 대화형을 위해 `git push`를 `ask`에 둡니다. 밤샘에서 `--permission-prompts none`을 쓰면 `ask`에 걸린 명령은 거부됩니다. 그래서 밤샘 저장소에서는 `Bash(git push *)`를 `allow`로 옮기고, 강제 푸시와 `gh pr merge`는 `deny`에 그대로 둡니다.

설정 파일은 사람이 고칩니다. 본보기는 `.claude/settings.json` 고치기도 `deny`에 두어, 밤샘 세션이 자기가 막힌 줄을 지우지 못하게 합니다.

WSL 안에서 한 줄씩:

```bash
cd ~/work/<저장소> && git checkout main && git pull && git status --short
```

마지막에 아무것도 안 나와야 깨끗합니다. `?? .claude/worktrees/`가 보이면 앞서 멈춘 작업이 쓰던 작업 폴더가 남은 것입니다. 아래로 치웁니다.

```bash
git worktree list
```

`main` 말고 나온 줄의 경로와 브랜치 이름을 넣어 한 줄씩:

```bash
git worktree unlock <경로>
git worktree remove --force <경로>
git worktree prune
git branch -d <브랜치>
```

- `unlock`은 줄 끝에 `locked`라고 나올 때만 필요합니다.
- 지워지는 것은 그 폴더에서 **커밋하지 않은** 변경뿐입니다. 커밋은 브랜치에 남습니다.
- `git branch -d`는 합쳐지지 않은 커밋이 있으면 스스로 거부합니다. 거부되면 그 브랜치는 남겨 둡니다.

**윈도 쪽에서 확인할 것**

- Docker Desktop이 켜져 있다 (테스트가 DB 컨테이너를 띄웁니다).
- 절전 모드가 꺼져 있고 전원이 꽂혀 있다. 컴퓨터가 잠들면 작업도 멈춥니다.

## 7. tmux 안에서 시작하기

tmux 안에서 돌리면 창을 닫아도 작업이 이어집니다.

```bash
tmux new -s night
```

화면이 바뀌고 맨 아래에 초록 줄 `[night] 0:bash*`가 보이면 tmux 안입니다. **이 줄이 보이기 전에는 다음으로 가지 않습니다.**

tmux 안에서 열쇠를 확인합니다.

```bash
echo ${#ANTHROPIC_API_KEY}
```

0이면 4절대로 다시 넣습니다. 그다음:

```bash
claude -p "$(cat ~/overnight.md)" --permission-mode auto --permission-prompts none --model opus 2>&1 | tee ~/overnight.log
```

- `--permission-mode auto`: 화면이 없어 권한을 물어볼 창이 없으므로, 분류기가 요청과 맞는 동작만 통과시키게 합니다. 저장소의 `deny`는 이 모드에서도 먼저 막습니다.
- `--permission-prompts none`: 확인 창에 답할 사람이 없으니, 확인이 필요한 호출은 거부하고 실행은 이어 가게 합니다(`claude --help`, 2.1.355). `ask`에 둔 명령도 여기서 거부됩니다. 합치기를 막는 줄은 6절처럼 `deny`에 둡니다.
- `2>&1 | tee ~/overnight.log`: 화면에 찍히는 것을 파일에도 남깁니다.
- 첫 줄에 커넥터 경고가 나오고 그 뒤로 아무것도 안 나오는 것이 정상입니다. **`-p`는 다 끝난 뒤에 마지막 보고만 찍습니다.**

**빠져나오기:** `Ctrl+B`를 누르고 손을 뗀 뒤 `D`. `[detached (from session night)]`가 나오면 됩니다. 이제 창을 닫아도 됩니다.

| 하고 싶은 것 | 명령 |
|---|---|
| 돌고 있는 세션 보기 | `tmux ls` |
| 다시 붙기 | `tmux attach -t night` |
| 세션째 끄기 | `tmux kill-session -t night` |

**`-p`의 주의 하나.** `-p`는 "이 폴더를 믿을까요?" 확인 창을 건너뜁니다([12장](./12-claude-code-tips.md) 첫 절). 대화형으로 한 번 열어 믿은 내 저장소에서만 씁니다. 남이 준 저장소나 내려받은 폴더에서 바로 돌리지 않습니다.

## 8. 일하고 있는지 확인하기

작업 창은 건드리지 않고 **WSL 창을 하나 더 열어** 봅니다. 보기만 하는 창이라 열쇠는 필요 없습니다.

```bash
pgrep -fa "claude -p" | cut -c1-60
```

줄이 나오면 돌고 있습니다.

```bash
cd ~/work/<저장소> && git worktree list && git branch && gh pr list
```

새 작업 폴더, 새 브랜치, 새 풀 리퀘스트가 생기면 진행 중입니다. 처음 몇 분은 명세를 읽느라 아무 변화가 없을 수 있습니다.

**무엇을 하고 있는지 보기.** 주 작업자는 일을 하위 작업자에게 맡기고 기다리는 동안이 깁니다. 그래서 두 기록을 봅니다.

주 작업자의 최근 동작 열 개:

```bash
grep -o '"description":"[^"]*"' "$(ls -t ~/.claude/projects/*/*.jsonl | head -1)" | tail -10
```

"잠깐 쉼", "작업자가 도는 동안 깨울 타이머" 같은 줄만 보이면 하위 작업자를 기다리는 중입니다.

하위 작업자가 지금 하는 동작:

```bash
grep -o '"description":"[^"]*"' "$(ls -t ~/.claude/projects/*/*/subagents/*.jsonl | head -1)" | tail -15
```

주 작업자가 하위 작업자에게 맡긴 일의 앞부분 400자:

```bash
grep -o '"prompt":"[^"]\{0,400\}' "$(ls -t ~/.claude/projects/*/*.jsonl | head -1)" | tail -1
```

최근 10분 안에 바뀐 기록 파일(주 작업자와 하위 작업자 모두):

```bash
find ~/.claude/projects -name '*.jsonl' -mmin -10
```

**어떤 파일을 고치고 있는지 보기.** `git worktree list`에 작업 폴더가 따로 있으면 그 경로로, 없으면 저장소 폴더에서 봅니다. 작업자가 저장소 폴더에서 바로 일할 때가 있으니 이때는 **보기만** 합니다(`git checkout`, `git pull`, 서버 띄우기 금지).

```bash
git -C <경로> branch --show-current
git -C <경로> status --short
git -C <경로> diff --stat
```

요청문에 적은 브랜치를 작업이 봤는지 알고 싶으면:

```bash
grep -c "<브랜치 이름>" "$(ls -t ~/.claude/projects/*/*.jsonl | head -1)"
```

1 이상이면 그 이름이 대화에 나온 것입니다(봤다는 뜻이지, 이어 쓴다는 뜻까지는 아닙니다).

**주의:** 확인 창에서 보이는 브랜치가 오늘 밤 작업이 만든 것인지 앞선 작업의 것인지는 커밋 시각으로 가립니다.

```bash
git log --format='%h %cd %s' --date=format:'%H:%M' -3 <브랜치>
```

## 9. 멈추고 치우기

다시 시작해야 할 때(메모리를 늘리거나 요청문을 고칠 때) 한 줄씩:

```bash
tmux kill-session -t night
pgrep -fa "claude -p" | cut -c1-60
```

둘째 줄에서 아무것도 안 나와야 합니다. 나오면 `pkill -f "claude -p"`. 그다음 6절의 "남은 작업 폴더 치우기"를 합니다.

WSL을 껐다 켜면(`wsl.exe --shutdown`) 돌던 작업도 함께 꺼지므로 따로 멈추지 않아도 됩니다.

## 10. 작업 둘을 함께 돌리기

**같은 폴더에서 둘을 돌리지 않습니다.** 서로의 파일을 덮어씁니다. 저장소를 하나 더 받아 따로 돌립니다.

```bash
cd ~/work && gh repo clone <주인>/<저장소> <저장소>-2 && cd <저장소>-2 && npm ci
nano ~/second.md
tmux new -s night2
```

tmux 안에서 열쇠를 확인한 뒤:

```bash
claude -p "$(cat ~/second.md)" --permission-mode auto --permission-prompts none --model opus 2>&1 | tee ~/second.log
```

- tmux 세션 이름(`night2`)과 로그 파일(`~/second.log`)을 다르게 합니다.
- **겹치지 않는 일만** 맡깁니다. 두 요청문에 서로 건드리지 않을 폴더를 적습니다. 같은 파일을 건드리면 아침에 충돌을 풀어야 합니다.
- 메모리가 16GB여도 둘이 동시에 테스트 DB를 띄우면 빠듯합니다. 두 번째는 문서나 모델 파일처럼 가벼운 일을 권합니다.

## 11. 아침에

```bash
tail -150 ~/overnight.log
```

이것이 마지막 보고입니다. Console의 사용량 화면에서 쓴 금액도 봅니다. 보고 읽는 법과 아침 감사는 [8장](./08-overnight.md)과 [6장](./06-reading-reports.md)을 따릅니다.

합치기는 사람이 합니다. `gh pr list`로 열린 풀 리퀘스트를 보고, 보고의 증거와 CI를 확인한 뒤 합칩니다. 기본 밤샘은 여기서 사람이 끝냅니다.

로그가 비어 있거나 오류로 끝났으면 `tail -30 ~/overnight.log`를 봅니다. 지출 한도에 걸렸거나, 컴퓨터가 잠들었거나, 열쇠가 없는 창에서 시작한 경우가 많습니다.

## 12. 막혔을 때

앞의 열한 줄은 2026-12-22에 실제로 만난 것입니다. 합치기와 `git push` 두 줄은 같은 날 밤샘 뒤에 이 장을 고치며 적은 것입니다.

| 보인 것 | 뜻 | 할 일 |
|---|---|---|
| `Credit balance too low · Add funds: …` | 그 열쇠의 조직, 또는 그 사용처에 쓸 크레딧이 없음 | 3절: 크레딧의 적용 대상 확인, `claude -p` 한 줄 시험 |
| `⚠ claude.ai connectors are disabled because ANTHROPIC_API_KEY …` | 열쇠가 구독 로그인보다 먼저 쓰임 | 정상. 무시 |
| `WARNING: gh: this git version cannot mark the expiring token …` | git이 2.46보다 낮음 | 작업에는 상관없음. 무시해도 됨 |
| 시작한 뒤 화면에 아무것도 안 나옴 | `-p`는 끝날 때 한 번만 찍음 | 8절대로 다른 창에서 확인 |
| `duplicate session: night` | 같은 이름의 tmux 세션이 이미 있음. **여러 줄을 한꺼번에 붙였다면 다음 줄의 `claude`가 tmux 밖에서 시작됨** | `Ctrl+C`로 그 실행을 멈추고, 옛 세션을 쓸지 `tmux kill-session -t night`로 지울지 정한 뒤 한 줄씩 다시 |
| WSL 안에서 `wsl --shutdown`을 쳤는데 아무 일도 없음 | 윈도 명령을 리눅스 안에서 침 | `wsl.exe --shutdown`, 또는 PowerShell에서 |
| 키를 누를 때마다 `;28;13;1;288;1_…` 같은 숫자가 찍힘 | 작업을 강제로 끄면서 그 창이 특수 입력 상태로 남음 | 그 창을 닫고 새로 열기 |
| `Failed to start the systemd user session …` | WSL을 막 껐다 켠 직후 가끔 나옴 | 새 창에서 또 나오면 PowerShell에서 `wsl --shutdown`, 15초 뒤 다시 열기 |
| `.wslconfig`를 고쳤는데 `free -h`가 옛 값 | 껐다 켜지 않음 | 2절 |
| `git status`에 `?? .claude/worktrees/` | 멈춘 작업의 작업 폴더가 남음 | 6절 |
| `echo ${#ANTHROPIC_API_KEY}`가 0 | 이 창(또는 tmux 세션)에 열쇠가 없음 | 4절대로 다시 넣기 |
| 아침에 풀 리퀘스트가 `main`에 합쳐져 있음 | 요청문이 합치라고 읽혔거나, `gh pr merge`가 `deny`에 없음 | 6절. 합치기는 사람이 아침에. 요청문은 5절의 Autopilot-stack |
| 브랜치가 원격에 안 올라감 | 밤샘 저장소에서 `git push`가 `ask`에 남아 있고 `--permission-prompts none`이 거부함 | 6절. 밤샘에서는 `git push`를 `allow`로 |

## 확인한 것과 확인하지 못한 것

**직접 돌려서 확인한 것 (2026-12-22)**

- 프로모션 크레딧 열쇠로 대화형은 잔액 오류, `claude -p`는 답이 나옴.
- `claude -p … --permission-mode auto`가 tmux 안에서 작업 폴더와 브랜치를 스스로 만들며 진행함.
- 주 작업자의 기록은 `~/.claude/projects/<폴더>/<세션>.jsonl`, 하위 작업자의 기록은 `~/.claude/projects/<폴더>/<세션>/subagents/agent-*.jsonl`에 쌓이고, 8절의 `grep` 줄로 최근 동작과 맡긴 일을 읽을 수 있음.
- 작업자가 따로 작업 폴더를 만들지 않고 저장소 폴더에서 바로 브랜치를 바꿔 일하는 경우가 있음.
- 12절 표의 앞 열한 줄 증상과 처리.

**이 장을 고치게 된 일**

- 화면 없는 `--permission-mode auto` 밤샘이 대상 저장소에서 사람 검토 없이 `main`에 풀 리퀘스트를 합쳤습니다. 요청문은 합치는 쪽으로 읽혔고, 저장소 설정에는 `gh pr merge` 막기가 없었습니다. 그래서 기본을 Autopilot-stack으로 두고, 합치기는 `deny`로 막습니다.

**확인하지 못한 것**

- 크레딧이 `-p` 실행의 어느 항목으로 깎이는지 (Console 사용량 화면에서 확인할 것).
- `-p` 안에서 `/jstack:` 슬래시 명령이 대화형과 똑같이 불리는지.
- `--permission-prompts none`을 붙인 명령을 하룻밤 내내 돌려, 풀 리퀘스트를 열고 merge-ready에서 멈추는지. 처음 돌릴 때는 아침 보고로 확인합니다.
- `-p` 기본값 `--permission-prompts host`에서 답할 호스트가 없을 때 `ask` 호출이 기다리는지 거부하는지. 그래서 합치기 막기는 `deny`에 둡니다.

다음: [안내서 차례](./README.md)
