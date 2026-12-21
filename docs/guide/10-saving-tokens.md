# 10. 토큰 아끼기

> 원본: pstack 안내서 1장 `01-setup.md`의 "Keep the cost in check" 절과 `poteto-help` 스킬의 비용 문단.

jstack은 하위 작업자와 검토 패널에 토큰을 더 씁니다. 꼼꼼함의 값이지만, 줄일 곳은 많습니다. 효과가 큰 순서로 적었습니다.

## ★ 1. 예산을 낮춘다

```text
/jstack:setup-jstack
```

예산을 묻는 단계에서 고릅니다.

| 예산 | 효과 |
|---|---|
| `large` (기본) | 코드·판단은 `opus xhigh`, 패널은 `high` |
| `medium` | 모든 역할을 한 단계 낮춤. 코드·판단 `opus high`, 패널 `medium` |
| `small` | 두 단계 낮춤. 코드·판단 `opus medium`, 패널 `low` |

처음에는 `medium`을 권합니다. 결과가 아쉬운 일에서만 그 역할을 올리면 됩니다. 설정 뒤에는 **새 세션**을 열어야 적용됩니다.

파일을 직접 고쳐도 됩니다. `~/.claude/rules/jstack-models.md`에서 줄 하나가 역할 하나입니다.

```text
feature, refactoring: opus high
swarm workers: sonnet medium
arena runners: opus high, sonnet high
```

## 2. 역할을 더 싼 모델로

- 단순한 일을 하는 역할(`swarm workers`)은 `sonnet`이나 `haiku`로 내려도 됩니다.
- 값을 `inherit-parent`로 두면 그 역할은 지금 세션의 모델을 씁니다. 세션을 `/model`로 싼 모델에 두면 같이 싸집니다.

## 3. 패널을 줄인다

패널(`arena runners`, `interrogate reviewers`)은 목록 하나에 하위 작업자 하나가 돕니다. 셋을 둘로 줄이면 그만큼 줄어듭니다. 최소 둘은 남겨 두세요. 서로 다른 모델이 봐야 패널의 뜻이 있습니다.

```text
interrogate reviewers: opus high, sonnet high
```

## 4. jstack-mode는 꼼꼼해야 할 때만

오타 한 줄 고치기에 `/jstack:jstack-mode`는 과합니다. 그냥 말로 시키세요. 질문만 있으면 `/jstack:jstack-help`가 일을 시작하지 않고 답만 줍니다.

## 5. 평소에 드는 몫을 확인한다

jstack 스킬 대부분(59개 가운데 58개)은 `disable-model-invocation`이 켜져 있습니다. Claude Code 공식 문서는 이 값이면 스킬 설명이 문맥에 실리지 않고, 내가 부르거나 파일을 읽을 때만 실린다고 설명합니다(원칙 Guard the Context Window를 지키려는 원본의 뜻). 실제로 매 세션 얼마가 더해지는지는 터미널에서 봅니다.

```bash
claude plugin details jstack
```

`Always-on` 줄이 매 세션 더해지는 토큰 수의 추정값입니다. jstack 0.1.0을 옮긴 환경(Claude Code 2.1.353)에서는 약 3,500 토큰으로 나왔습니다. 이 추정값이 위 문서 설명과 어떻게 맞물리는지는 확인하지 못했습니다. 숫자가 부담되면 안 쓰는 동안 `/plugin`에서 jstack을 꺼 둘 수 있습니다(터미널에서는 `claude plugin disable jstack`, 다시 켤 때는 `claude plugin enable jstack`).

## 6. 쓰는 양을 본다

| 명령 | 보여 주는 것 |
|---|---|
| `/usage` | 이 세션 비용, 요금제 한도 |
| `/context` | 지금 문맥을 무엇이 채우고 있는지 |
| `/compact` | 긴 대화를 요약해 자리를 비움 |

## 7. 자동 작업의 상한을 둔다

GitHub Actions 본보기에는 `--max-turns`(최대 턴 수)와 `timeout-minutes`(최대 시간)가 들어 있습니다. 줄이면 한 번 실행의 최대 비용이 줄어듭니다. 자동 리뷰는 초안 PR을 건너뛰고, 같은 PR에 새 커밋이 오면 앞선 실행을 취소합니다. 구독 토큰(`CLAUDE_CODE_OAUTH_TOKEN`)을 쓰면 API 요금 대신 구독 사용량에서 차감됩니다.

## 8. `/usage`의 쓰임새 내역 읽기

> 이 절부터 10절까지는 [12장](./12-claude-code-tips.md)을 쓰며 더했습니다. Claude Code 2.1.353, 공식 문서 Costs 기준(2026-12-22 확인).

구독 요금제에서 `/usage`를 열면 사용량 막대 밑에 무엇이 사용량을 먹었는지가 나옵니다.

- **주간 막대**: 모든 모델을 합친 것과 모델별 막대가 따로 있습니다. 다시 차는 날짜가 옆에 적힙니다.
- **추천 줄**(`60%  Start fresh when you switch tasks · run /clear` 같은 줄): 앞의 퍼센트는 **그 줄이 해당하는 사용량의 몫**이지, 고치면 아낄 양이 아닙니다. 요청 하나가 여러 줄에 함께 세지므로 다 더하면 100%를 넘을 수 있습니다("shares overlap"의 뜻).
- **스킬 · 하위 작업자 · 플러그인 줄**: 최근 사용량 가운데 그것이 끼어 있던 몫입니다. jstack을 쓰면 `jstack` 플러그인과 `jstack:jstack-agent` 하위 작업자가 크게 나오는 것이 정상입니다. 줄이려면 1~3절(예산, 역할 모델, 패널 수)을 봅니다.
- **이 컴퓨터만**: 이 컴퓨터의 세션 기록으로 어림한 값입니다. 다른 기기나 웹에서 쓴 것은 빠집니다. `d`·`w`로 최근 하루와 이레를 바꿔 봅니다.
- 아래에 `f to fix`가 보이면 `f`를 눌러 고칠 수 있는 추천을 Claude가 하나씩 보여 주고 고치게 할 수 있습니다. 바꾸기 전에 보여 주니 읽고 고릅니다.

## 9. 일을 바꾸면 새로 시작한다

긴 대화는 요청마다 지난 대화 전체를 다시 보냅니다. 하루 종일 연 세션에서는 한 줄 질문도 비쌉니다.

- 다른 일로 넘어가면 `/clear`(비용 없음). `/clear <이름>`으로 떠나는 대화에 이름을 붙이면 `/resume`으로 돌아올 수 있습니다.
- 같은 일인데 길어졌으면 `/compact <남길 것>`. 요약하느라 큰 요청이 하나 듭니다.
- 틀린 길로 갔으면 고쳐 말하지 말고 `/rewind`(또는 `Esc` 두 번)로 되감습니다.
- 오래 쉬었다 돌아오면 첫 요청이 캐시를 못 써 비쌉니다. 이어 할 일이 아니면 새로 시작합니다.

## 10. 안 쓰는 플러그인·스킬·MCP를 끈다, 대화 모델을 고른다

| 할 일 | 명령 |
|---|---|
| 플러그인 끄기·켜기 | `claude plugin disable <이름>` / `claude plugin enable <이름>`, 세션 안에서는 `/plugin` |
| 플러그인이 매 세션 더하는 토큰 보기 | `claude plugin details <이름>` |
| 스킬 목록을 토큰 수로 정렬, 보이기·숨기기 | `/skills`에서 `t`로 정렬, `Space`로 바꾸기(플러그인 스킬은 여기서 못 바꿈) |
| 안 쓰는 MCP 서버 끄기 | `/mcp` |
| 대화 모델 바꾸기 | `/model` (고른 값이 기본값으로 저장됨. 이 세션만 바꾸려면 고를 때 `s`) |
| 생각 깊이 낮추기 | `/effort medium` 등 |

모델을 세션 중간에 바꾸면 그 모델의 캐시가 없어 다음 요청 한 번은 대화 전체를 새로 읽습니다. 바꿀 거면 새 일을 시작할 때 바꿉니다. 가벼운 일은 Sonnet, 여러 단계의 어려운 일은 Opus가 공식 문서의 권장입니다.

세션을 여럿 함께 돌리는 법, 권한 질문 줄이기, 대화 다루는 요령은 [12장](./12-claude-code-tips.md)에 있습니다.

다음: [자주 걸리는 곳](./11-pitfalls.md)
