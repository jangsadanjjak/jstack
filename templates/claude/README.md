# Claude Code 권한 설정 본보기

[`settings.example.json`](./settings.example.json)은 자주 쓰는 안전한 명령을 미리 허용하고, 비밀 값 파일 읽기와 되돌리기 어려운 명령을 막는 **본보기**입니다. 그대로 쓰지 말고 내 저장소에 맞게 고릅니다. 까닭과 규칙은 [안내서 12장 3절](../../docs/guide/12-claude-code-tips.md#3-권한을-미리-허용하기)에 있습니다.

## 옮겨 적는 곳

| 넣을 곳 | 무엇을 |
|---|---|
| 저장소의 `.claude/settings.json` (커밋) | 이 본보기의 `permissions`에서 내 저장소에 맞는 줄만. `npm` 명령은 그 저장소의 실제 스크립트 이름으로 바꿉니다 |
| 저장소의 `.claude/settings.local.json` (커밋 안 함) | 나만 쓰는 허용. 권한 질문에서 "다시 묻지 않기"를 고르면 Claude Code가 여기에 적습니다 |
| `~/.claude/settings.json` (내 컴퓨터 전체) | 모든 저장소에 걸 막기(`Read(~/.ssh/**)` 등) |

세 파일의 목록은 서로 합쳐집니다. 막기(`deny`)가 늘 먼저입니다.

## 이 본보기가 하는 일

- `allow`: git 상태·차이·기록 보기, 테스트·린트·타입 검사 실행, `gh pr view`·`diff`·`checks`.
- `ask`: `git push`는 사람이 보는 대화형에서 묻습니다.
- `deny`: `.env`, `secrets/`, 키 파일(`*.pem`, `*.key`), `~/.ssh`, `~/.aws` 읽기. 강제 푸시, `git reset --hard`, `rm -rf`. 풀 리퀘스트 합치기(`gh pr merge`). 이 설정 파일 고치기.
  - `Read(./.env.*)`는 `.env.example`도 막습니다. 필요하면 그 줄을 빼고 파일을 하나씩 적습니다.
  - Bash 막기는 **명령 글자 모양**만 봅니다. 다른 모양으로 쓴 같은 명령(`git push origin main --force`, `sh -c '…'`, `gh api …/merge`)은 못 막습니다. 꼭 막아야 하면 샌드박스(`/sandbox`)나 훅을 함께 씁니다.

## 합치기: `ask`와 `deny`

사람이 키보드 앞에 있는 대화형에서는 `ask`가 합치기 전에 확인 창을 띄웁니다. 자동 모드(`--permission-mode auto`)에서도 확인 창은 그대로 뜹니다. 분류기는 `ask`에 걸린 명령을 대신 승인하지 못합니다.

화면 없는 `claude -p --permission-mode auto`에서는 그 확인 창에 답할 사람이 없습니다. `--permission-prompts none`이면 확인이 필요한 호출은 거부되고 실행은 이어집니다. 기본값 `host`에서 답할 호스트가 없을 때 기다리는지 거부하는지는 안내서에서 따로 돌리지 않았습니다. **밤샘에서 합치기를 막았다고 보려면 `Bash(gh pr merge *)`를 `deny`에 둡니다.**

밤샘의 기본은 합치지 않고 `merge-ready`에서 멈추는 것입니다([안내서 8장](../../docs/guide/08-overnight.md), [13장](../../docs/guide/13-wsl-api-overnight.md)). 합치기까지 맡기는 고급 선택(autopilot-full)을 사람이 고른 뒤에만, 사람이 이 `deny` 줄을 잠시 뺍니다. 줄이 남아 있으면 요청문이 합치라고 해도 합칠 수 없습니다.

화면 없는 밤샘에서 기능 브랜치를 올리려면 `git push`가 돌아야 합니다. 본보기의 `ask`에 있는 `git push`는 사람이 보는 대화형용입니다. 밤샘 저장소에서는 `Bash(git push *)`를 `allow`로 옮기고, 강제 푸시와 `gh pr merge`는 `deny`에 그대로 둡니다.

## 사람이 고친다

훅과 설정 파일(`.claude/settings.json`, `.claude/settings.local.json`, `~/.claude/settings.json`)은 **사람이 고칩니다**. Claude에게 고치게 하면 자기를 막는 장치를 자기가 고치는 셈입니다. 본보기는 그래서 이 파일들의 `Edit`도 `deny`에 둡니다. `/fewer-permission-prompts`처럼 설정 파일에 줄을 더하는 명령을 썼으면, 커밋 전에 diff를 읽습니다.

## 확인

- JSON이 올바른지: `node -e 'JSON.parse(require("fs").readFileSync(".claude/settings.json","utf8"))'`
- 합치기 막기가 실렸는지: `grep -n "gh pr merge" .claude/settings.json` (`deny` 쪽)
- 무엇이 실렸는지: 세션 안에서 `/status`의 `Setting sources` 줄
- 거부된 줄이 있는지: `claude doctor`
- 저장소의 `allow`는 그 폴더를 믿는다고 한 뒤에만 적용됩니다. `deny`와 `ask`는 바로 적용됩니다.
