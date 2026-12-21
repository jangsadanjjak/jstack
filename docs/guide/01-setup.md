# 1. 설치와 설정

> 원본: pstack 안내서 1장 `01-setup.md` (Set up pstack).

이 장에서는 플러그인을 깔고, 역할마다 쓸 모델을 고르고, 첫 작업을 돌릴 준비를 합니다.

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
claude plugin install jstack --marketplace jangsadanjjak/jstack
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
