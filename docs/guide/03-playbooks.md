# 3. 플레이북 고르기

> 원본: pstack 안내서 3장 `03-understand.md`, 4장 `04-design.md`, 5장 `05-build-and-clean.md`를 한 장으로 묶었습니다.

플레이북은 `/jstack:jstack-mode` 안에 든 작업 순서표입니다. 직접 고를 필요는 없고, 할 일을 말하면 알맞은 것이 골라집니다. 이 장은 일의 흐름(알아보기 → 설계 → 만들기 → 정리)에 따라 어떤 플레이북과 스킬이 쓰이는지 보여 줍니다. 전체 목록은 [README의 표](../../README.md#플레이북-작업-순서표)에 있습니다.

## 고치기 전에 알아보기

| 하고 싶은 것 | 쓰는 것 | 예 |
|---|---|---|
| 코드를 건드리지 않고 질문에 답 | Investigation 플레이북 | `/jstack:jstack-mode 아직 코드는 고치지 마. 주문 취소가 어디서 처리되는지 찾아 줘.` |
| 지금 어떻게 돌아가는지, 새 코드는 어디 둘지 | [`/jstack:how`](../../skills/how/SKILL.md) | `/jstack:how 결제 재시도는 어떻게 돌아가?` |
| 왜 이렇게 만들었는지, 숫자는 어디서 왔는지 | [`/jstack:why`](../../skills/why/SKILL.md) | `/jstack:why 타임아웃이 왜 3초야?` |
| 변경이나 부분을 쉽게 설명 | [`/jstack:teach`](../../skills/teach/SKILL.md) | `/jstack:teach 이번 주에 바뀐 정산 로직을 설명해 줘.` |
| 최근 내 작업 맥락을 다시 모으기 | [`/jstack:recall`](../../skills/recall/SKILL.md) | `/jstack:recall 지난주 발주서 작업` |
| 앞 세션이 하던 일을 이어받기 | Session pickup 플레이북 | `/jstack:jstack-mode 이 브랜치를 이어받아.` |

`how`는 무엇을 하는지, `why`는 그 까닭을 답합니다. `teach`는 둘을 돌려 쉬운 말로 엮습니다. `recall`은 Claude Code의 대화 기록(`~/.claude/projects/<폴더 이름>/`)과 git, PR, 이슈를 함께 봅니다.

## 코드 전에 설계하기

| 하고 싶은 것 | 쓰는 것 |
|---|---|
| 함수 경계를 넘는 코드의 타입과 모듈 모양을 먼저 정하기 | [`/jstack:architect`](../../skills/architect/SKILL.md) |
| 같은 일을 여러 번 시도시켜 가장 좋은 것을 바탕으로 합치기 | [`/jstack:arena`](../../skills/arena/SKILL.md) |
| 일을 조각으로 나눠 여러 작업자에게 동시에 맡기고 보고 하나로 받기 | [`/jstack:swarm`](../../skills/swarm/SKILL.md) |
| 여러 모델에게 변경을 깨 보게 하고, 실행으로 증명된 지적만 남기기 | [`/jstack:interrogate`](../../skills/interrogate/SKILL.md) |
| 말로 다투지 않고 버릴 시안으로 정하기 | Prototype 플레이북 |
| 여러 단계·여러 PR에 걸친 계획만 쓰기 | Multi-phase plan 플레이북 |

`arena`는 모두에게 같은 일을 주고 가장 좋은 것을 고릅니다. `swarm`은 일을 나누거나 경주시키고 결과를 모읍니다. `interrogate`는 변경 안을, [`/jstack:blast-radius`](../../skills/blast-radius/SKILL.md)는 변경 밖에서 깨질 곳을 봅니다.

설계에 얼마나 공을 들일지는 일의 크기에 맞춥니다. 함수 하나 고치는 데 arena는 과합니다. 앞선 예가 없는 결정이나 되돌리기 비싼 결정일수록 시안 두세 개를 만들어 비교합니다(원칙 Exhaust the Design Space).

Claude Code에는 계획 모드(`/plan`)가 있습니다. jstack에는 계획만 하는 스킬이 따로 없으니 함께 써도 됩니다.

## 만들기

기능(Feature), 버그(Bug fix), 리팩터링(Refactoring), 성능(Perf issue) 플레이북은 모두 "자료 모양을 먼저 정하고 → 하위 작업자에게 맡기고 → 바뀐 코드를 검토하고 → 실제로 돌려 확인"하는 흐름입니다. 요청에는 내가 아는 것을 담습니다.

```text
/jstack:jstack-mode 대량 보관 기능을 만들어. 선택한 주문을 한 번에 보관함으로 옮긴다. 보관한 주문은 목록에서 빠지고 보관함에서 보이면 끝. 화면 녹화로 보여 줘.
```

- **테스트 먼저:** 싼 로컬 테스트가 바로 보이는 버그이거나 직접 원할 때 [`/jstack:tdd`](../../skills/tdd/SKILL.md)를 씁니다. 실패하는 테스트를 먼저 보고 나서 고칩니다.
- **TypeScript 규칙:** `.ts` 작업에서 [`/jstack:typescript-best-practices`](../../skills/typescript-best-practices/SKILL.md)를 이름으로 불러 씁니다.

## 정리하기

| 때 | 쓰는 것 |
|---|---|
| 커밋 전, 바뀐 코드의 군더더기 정리 | Claude Code에 들어 있는 `/simplify` (원본의 `deslop` 자리) |
| 리뷰 전, 쓸데없는 주석 걷어 내기 | [`/jstack:no-comments`](../../skills/no-comments/SKILL.md) (주석을 싫어하는 검토자 `comment-sicko`를 부름) |
| 글에서 AI 티 빼기 | [`/jstack:unslop`](../../skills/unslop/SKILL.md) |
| 문서, PR 설명, 커밋 메시지를 기준에 맞춰 쓰기 | [`/jstack:technical-writing`](../../skills/technical-writing/SKILL.md) |

`/jstack:jstack-mode` 안에서는 이 정리 단계들이 저절로 돌아갑니다.

다음: [원칙 24개](./04-principles.md)
