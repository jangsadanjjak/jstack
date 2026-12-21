# 4. 원칙 24개

> 원본: pstack 안내서 8장 `08-principles.md` (Steer with principle names).

원칙은 규칙 하나짜리 스킬입니다. `/jstack:jstack-mode`가 일하면서 읽고, 보고에서 "어떤 원칙이 어떤 결정을 바꿨는지" 밝힙니다. 직접 부를 일은 드뭅니다. 대신 일이 엇나갈 때 이름을 불러 방향을 바꿉니다.

```text
prove it works를 적용해. 진짜 출력을 보여 줘.
```

이름은 원본과 맞대어 볼 수 있게 영어 그대로 둡니다. `/jstack:principle-<이름>`으로 하나씩 불러 읽을 수도 있습니다.

## 핵심 (얼마나 만들지, 언제 다시 생각할지)

| 원칙 | 한 줄 뜻 |
|---|---|
| [Laziness Protocol](../../skills/principle-laziness-protocol/SKILL.md) | 지우는 쪽, 문제를 푸는 가장 작은 변경 쪽으로 기운다 |
| [Foundational Thinking](../../skills/principle-foundational-thinking/SKILL.md) | 로직을 쓰기 전에 핵심 자료 구조부터 고른다 |
| [Redesign from First Principles](../../skills/principle-redesign-from-first-principles/SKILL.md) | 새 요구를 처음부터 있었던 것처럼 설계에 녹인다 |
| [Attack the Premise](../../skills/principle-attack-the-premise/SKILL.md) | 같은 전제를 둔 수정이 두 번 실패하면, 다음 수정 전에 그 전제부터 직접 시험한다 |
| [Subtract Before You Add](../../skills/principle-subtract-before-you-add/SKILL.md) | 더하기 전에 죽은 것부터 걷어 낸다 |
| [Minimize Reader Load](../../skills/principle-minimize-reader-load/SKILL.md) | 읽는 사람이 머리에 담아야 할 층과 숨은 상태를 줄인다 |
| [Outcome-Oriented Execution](../../skills/principle-outcome-oriented-execution/SKILL.md) | 큰 개편은 중간 호환 상태를 지키지 말고 목표 설계로 곧장 간다 |
| [Experience First](../../skills/principle-experience-first/SKILL.md) | 만들기 편한 쪽보다 쓰는 사람이 좋은 쪽을 고른다 |
| [Exhaust the Design Space](../../skills/principle-exhaust-the-design-space/SKILL.md) | 앞선 예가 없으면 경쟁 시안 두세 개를 만들어 비교한다 |
| [Build the Lever](../../skills/principle-build-the-lever/SKILL.md) | 손으로 하지 말고, 일을 하거나 증명하는 도구(스크립트)를 만든다 |

## 구조 (상태, 검사, 호환을 어디에 둘지)

| 원칙 | 한 줄 뜻 |
|---|---|
| [Model the Domain](../../skills/principle-model-the-domain/SKILL.md) | 흩어진 if 대신 한 구조(상태 기계, 표, 타입)에 규칙을 담는다 |
| [Boundary Discipline](../../skills/principle-boundary-discipline/SKILL.md) | 검사는 시스템 경계에서 하고, 안쪽 타입은 믿는다 |
| [Type System Discipline](../../skills/principle-type-system-discipline/SKILL.md) | 잘못된 상태는 아예 표현할 수 없게 타입을 짠다 |
| [Make Operations Idempotent](../../skills/principle-make-operations-idempotent/SKILL.md) | 여러 번 돌아도, 중간에 죽었다 다시 돌아도 같은 결과가 되게 한다 |
| [Migrate Callers Then Delete Legacy APIs](../../skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | 새 API를 들이면 옛 호출을 옮기고 옛 API를 같은 차례에 지운다 |
| [Separate Before Serializing Shared State](../../skills/principle-separate-before-serializing-shared-state/SKILL.md) | 여럿이 같은 것을 쓰면, 순서를 맞추기 전에 나눠 쓰게 한다 |

## 검증 (무엇이 증거인가)

| 원칙 | 한 줄 뜻 |
|---|---|
| [Prove It Works](../../skills/principle-prove-it-works/SKILL.md) | "빌드됐다"가 아니라 실제 결과물로 확인한다 |
| [Fix Root Causes](../../skills/principle-fix-root-causes/SKILL.md) | 증상을 거슬러 처음 잘못된 곳을 찾아 거기서 고친다 |
| [Sequence Work into Verifiable Units](../../skills/principle-sequence-verifiable-units/SKILL.md) | 일을 작은 단위로 나누고, 단위마다 확인한 뒤 다음으로 간다 |
| [Test Behavior, Not Implementation](../../skills/principle-test-behavior-not-implementation/SKILL.md) | 쓰는 사람이 보는 동작을 시험해, 속만 바뀌면 테스트가 계속 통과하게 한다 |
| [Explain the Number](../../skills/principle-explain-the-number/SKILL.md) | 잰 숫자를 믿기 전에 무엇이 그 숫자를 막는지, 엉뚱한 것을 잰 건 아닌지 밝힌다 |

## 위임 (여럿이 일할 때)

| 원칙 | 한 줄 뜻 |
|---|---|
| [Guard the Context Window](../../skills/principle-guard-the-context-window/SKILL.md) | 많이 읽는 일은 하위 작업자에게 보내고, 본 대화에는 요약만 둔다 |
| [Never Block on the Human](../../skills/principle-never-block-on-the-human/SKILL.md) | 되돌릴 수 있는 일은 묻지 말고 하고, 결과를 보여 준다 |

## 메타

| 원칙 | 한 줄 뜻 |
|---|---|
| [Encode Lessons in Structure](../../skills/principle-encode-lessons-in-structure/SKILL.md) | 같은 말을 두 번 하게 되면 글 대신 린트, 검사, 스크립트로 만든다 |

외우지 마세요. 지금은 훑어보고, 에이전트가 이름 하나로 막을 수 있었던 일을 할 때 다시 오세요. 그렇게 낱말이 손에 붙습니다.

다음: [검증](./05-verification.md)
