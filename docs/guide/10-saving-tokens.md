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

`Always-on` 줄이 매 세션 더해지는 토큰 수의 추정값입니다. jstack 0.1.0을 옮긴 환경(Claude Code 2.1.353)에서는 약 3,500 토큰으로 나왔습니다. 이 추정값이 위 문서 설명과 어떻게 맞물리는지는 확인하지 못했습니다. 숫자가 부담되면 안 쓰는 동안 `/plugin`에서 jstack을 꺼 둘 수 있습니다.

## 6. 쓰는 양을 본다

| 명령 | 보여 주는 것 |
|---|---|
| `/usage` | 이 세션 비용, 요금제 한도 |
| `/context` | 지금 문맥을 무엇이 채우고 있는지 |
| `/compact` | 긴 대화를 요약해 자리를 비움 |

## 7. 자동 작업의 상한을 둔다

GitHub Actions 본보기에는 `--max-turns`(최대 턴 수)와 `timeout-minutes`(최대 시간)가 들어 있습니다. 줄이면 한 번 실행의 최대 비용이 줄어듭니다. 자동 리뷰는 초안 PR을 건너뛰고, 같은 PR에 새 커밋이 오면 앞선 실행을 취소합니다. 구독 토큰(`CLAUDE_CODE_OAUTH_TOKEN`)을 쓰면 API 요금 대신 구독 사용량에서 차감됩니다.

다음: [자주 걸리는 곳](./11-pitfalls.md)
