# 5. 검증

> 원본: pstack 안내서 6장 `06-verify-and-ship.md` (Verify the result and open a PR).

jstack에서 "끝났다"는 "실제로 돌려 봤다"입니다. "빌드됐다", "테스트가 초록색이다"는 끝이 아닙니다(원칙 Prove It Works).

## 완료 조건은 처음 요청에

```text
/jstack:jstack-mode 이 명령에 JSON 출력을 붙여. 글 출력은 한 글자도 안 바뀌고, JSON은 파싱되고, 둘 다 예제 프로젝트에서 돌아가면 끝. 증거를 보여 줘.
```

이제 에이전트에게는 기분이 아니라 돌려 볼 수 있는 확인 세 개가 있습니다. 답에는 실제 명령과 출력이 붙어 와야 합니다. 확인을 못 돌렸으면 좋은 답은 "확인 못 함(inconclusive)"이라고 말합니다. 증거 없이 자신만만한 답은 경고 신호입니다.

바뀐 것에 맞춰 확인합니다.

- 명령줄 도구가 바뀌면 진짜 명령을 돌린다.
- 화면이 바뀌면 돌아가는 앱에서 그 흐름을 직접 밟는다. 픽셀까지 같아야 하면 Visual parity 플레이북이 기준 화면과 스크린숏을 비교한다.
- 파서나 데이터 옮기기는 저장해 둔 입력을 다시 넣어 본다.
- 성능은 고치기 전과 후 프로파일을 비교한다.
- 저장이 바뀌면 써 넣은 값을 다시 읽어 본다.

작은 변경인데 믿음이 덜 가면 [`/jstack:blast-radius`](../../skills/blast-radius/SKILL.md)가 다른 곳에서 깨질 데를 찾고, "이 변경이 안전한 이유" 하나를 코드를 돌려 증명합니다.

## 잰 숫자는 믿기 전에 점검

빨라졌다, 느려졌다 같은 숫자는 [`/jstack:benchmark-checklist`](../../skills/benchmark-checklist/SKILL.md)로 먼저 점검합니다. 캐시가 데워져 있었거나, 일을 건너뛴 경로를 쟀으면 가짜로 빨라 보입니다(원칙 Explain the Number).

## 검증 스킬 만들기

에이전트가 앱을 직접 돌려 보려면 정해진 방법이 있어야 합니다. 없으면 만듭니다.

```text
/jstack:create-verification-skill
```

[`create-verification-skill`](../../skills/create-verification-skill/SKILL.md)은 사람보다 저장소를 인터뷰합니다. 사용자가 무엇을 만지는지, 앱을 어떻게 켜는지, 무엇으로 조작할 수 있는지(기존 테스트 도구, 브라우저, 터미널, HTTP), 무엇이 증거인지 알아내고, 코드로 답할 수 없는 것만 묻습니다.

결과는 프로젝트 안의 `.claude/skills/verify-<앱 이름>/`입니다. 켜기(Launch), 점검(Doctor), 조작(Drive), 증거(Evidence), 정리(Cleanup) 절차와, 앱 기능마다 "무엇을 보면 된다고 할 수 있는지" 적은 기능 지도(`features/`)가 들어 있습니다. 넘겨주기 전에 한 번 끝까지 돌려 증명합니다. 그 증명이 실패하면 결과물을 쓰지 마세요.

그다음부터는 "앱에서 확인해"가 어느 에이전트나 할 수 있는 한 단계가 됩니다.

```text
/jstack:jstack-mode 대량 보관 기능을 만들어. /verify-<앱 이름>으로 확인하고 화면 녹화와 스크린숏을 증거로 보여 줘.
```

검증 스킬은 한 번 쓰고 버리는 것이 아니라 기반 시설입니다. 커밋해서 모든 에이전트가 같은 방식으로 앱을 돌리게 하세요. Claude Code에 들어 있는 `/verify`도 비슷한 일을 하지만, 프로젝트에 맞춘 검증 스킬이 있으면 jstack의 플레이북은 그것을 먼저 씁니다.

## 검증 스킬을 최신으로 유지

앱은 바뀌고 기능 지도는 낡습니다. 하루 한 번쯤, 되도록 예약 작업으로 돌리세요([9장](./09-auto-review-and-start.md)의 `templates/scheduled/maintain-verification-skill.md`).

```text
/jstack:maintain-verification-skill
```

결과는 셋 중 하나입니다. `clean`(고칠 것 없음), `changed`(검증 스킬 폴더 안만 고친 PR 하나), `blocked`(막힌 까닭). 제품 코드는 고치지 않고, 실제 앱에서 기능이 깨진 것을 찾으면 문서를 고쳐 숨기지 않고 보고합니다.

## 상태 그림, TLA+, 무작위 값 테스트는 언제 쓰나

검증 스킬은 사람이 밟는 길을 증명합니다. 어떤 버그는 아무도 밟지 않는 길에 삽니다. 재시도 두 번이 겹칠 때, 잠금이 쓰는 도중 풀릴 때, 상태 변화가 순서가 뒤바뀌어 올 때. 이런 코드라면 형식 검증 스킬을 만듭니다.

```text
/jstack:create-formal-verification-skill 작업 대여와 재시도 로직. 같은 작업이 동시에 두 번 돌면 안 된다.
```

[`create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md)은 질문에 따라 도구를 고릅니다.

| 질문 | 맞는 도구 |
|---|---|
| 일이 나쁜 순서로 일어날 수 있나 (동시 실행, 재시도, 상태 기계) | **TLA+** 모델 검사(설계를 작게 본뜬 모델에서 모든 순서를 다 따져 봄). 언어와 상관없이 기본 |
| 코드가 모든 입력에 대해 맞게 도나 | 코드에서 직접 도는 검증기. 그 언어에 없으면 **무작위 값 테스트**(입력을 자동으로 많이 만들어 진짜 코드에 넣어 보는 테스트) |
| 크기와 상관없이 늘 성립해야 하나 | 증명(Lean 4 같은 증명 도구) |

성질 하나를 검증하고, 일부러 망가뜨린 코드에서 그 검사가 실패하는 것까지 보여 줍니다. 실패하는 것을 본 적 없는 검사는 아무것도 증명하지 못하기 때문입니다. 코드가 이미 성질을 어기면 "몇 단계 만에 어떻게 깨지는지"를 내 코드의 말로 보여 줍니다.

코드가 바뀐 뒤에는 [`/jstack:maintain-formal-verification-skill`](../../skills/maintain-formal-verification-skill/SKILL.md)로 검증을 코드에 다시 맞춥니다. 실패가 검증 쪽이 낡은 것인지 코드 버그인지도 가려 줍니다.

**상태 그림:** 기획자나 디자이너에게 보여 줄 때는 [`/jstack:statechart`](../../skills/statechart/SKILL.md)를 씁니다. TLA+ 모델에서 화면 상태 그림(Mermaid)을 만들고, 규칙("오프라인일 때 '저장됨'이 보이면 안 된다")을 어기는 상태와 거기까지 가는 가장 짧은 길을 읽는 사람의 말로 보여 줍니다. Lean 4 증명은 보조 정리 관계도로 그려 줍니다.

> 원본의 statechart 스크립트는 Java(TLA+ 검사기)와 Lean이 있어야 일부 기능이 돕니다. jstack은 파일을 그대로 옮겼습니다. 테스트 결과는 UPSTREAM.md에 적었습니다.

## PR 열기

```text
/jstack:jstack-mode PR 열어. 작은 커밋 순서대로, 설명에 증거.
```

[Opening a PR 플레이북](../../skills/jstack-mode/playbooks/opening-a-pr.md)은 worktree에서 일하고, 커밋을 작게 정리하고, `/simplify`로 군더더기를 걷고, 1분 브리핑 꼴의 본문(Why, What changed, Scope, Tradeoffs, Blast Radius, Verification)을 써서 바로 리뷰받을 수 있는 PR을 엽니다.

`gh pr create`는 GitHub의 GraphQL을 씁니다. 저장소나 환경에 따라 이 길이 막히면 REST 길로 엽니다.

```bash
gh api repos/<owner>/<repo>/pulls --method POST -f title="..." -f head="<브랜치>" -f base="main" -F body=@pr-body.md
```

## 합칠 수 있을 때까지 돌보기 (Babysit)

```text
/jstack:jstack-mode 이 PR 돌봐 줘. 초록불까지.
```

[Babysit 플레이북](../../skills/jstack-mode/playbooks/babysit.md)은 충돌 → 리뷰 댓글 → CI 순으로 막힌 것을 풉니다. rebase나 강제 push는 하지 않고, 충돌이 나면 어느 브랜치를 rebase해야 하는지 말하고 멈춥니다. 자동 리뷰 댓글은 누가 달았든(9장의 자동 리뷰 포함) 같은 리뷰 스레드로 보고 하나씩 따집니다. 진짜 지적은 고치고, 잡음은 반증을 달아 닫고, 결제·데이터·인증·보안은 사람에게 올립니다. 기준은 [자동 리뷰 댓글 분류표](../../skills/jstack-mode/references/review-bot-triage.md)에 있습니다.

Babysit은 합칠 수 있는 상태에서 멈춥니다. 합치기는 다른 결정이라 절대 하지 않습니다.

## 쌓인 PR 합치기 (Shipping)

```text
/jstack:jstack-mode 스택 합쳐.
```

[Shipping 플레이북](../../skills/jstack-mode/playbooks/shipping.md)은 PR마다 그 코드를 쓰지 않은 새 하위 작업자(따로 된 worktree)가 실제로 돌려 보고 `PASS`/`FAIL`을 남긴 뒤에만, 아래에서부터 이어진 통과 구간을 하나씩 합칩니다. CI 초록불이나 봇의 승인은 판정이 아닙니다. 둘 다 사용자처럼 돌려 보지 않았기 때문입니다.

다음: [보고 읽는 법](./06-reading-reports.md)
