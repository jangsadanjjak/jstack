# 7. 실수를 검사로 옮기기

> 원본: pstack 안내서 9장 `09-make-it-yours.md` (Make it yours).

같은 실수를 채팅으로 고쳐 주면 그 한 번만 낫습니다. jstack은 실수를 저장소의 구조나 검사로 옮겨 다시는 못 하게 만듭니다(원칙 Encode Lessons in Structure).

## 되풀이되는 실수 → `/jstack:correct`

```text
/jstack:correct 에이전트들이 저장소 계층을 거치지 않고 DB 클라이언트를 직접 부른다
```

[`correct`](../../skills/correct/SKILL.md)는 최근 커밋, 되돌린 커밋, 리뷰 댓글, 우회를 설명하는 주석을 읽고 실수를 종류별로 묶습니다. 두 번 일어난 종류부터 셉니다. 그리고 가장 잦은 종류부터, 통하는 것 가운데 가장 높은 단계로 하나씩 고칩니다.

| 단계 | 방법 | 왜 이 순서인가 |
|---|---|---|
| 1 | 구조나 자료 구조를 바꿔 실수를 아예 못 하게 | 가장 단단하다 |
| 2 | 타입, 또는 오류 메시지가 고칠 방법을 말하는 린트·CI 검사 | 어기면 바로 실패한다 |
| 3 | 테스트로 잡기 | 돌려야 잡힌다 |
| 4 | 문서나 에이전트 규칙으로 적기 | 어겨도 아무것도 실패하지 않아 마지막 |

사람의 리뷰는 목록에 없습니다. 매 PR마다 같은 실수를 사람이 잡아야 한다는 것 자체가 고칠 문제이기 때문입니다. 새 검사는 과거의 진짜 실수에서 실패하는 것까지 증명합니다. 답에는 종류마다 증거, 고른 단계, 더 높은 단계가 안 된 까닭이 붙습니다.

인자 없이 `/jstack:correct`만 돌리면 기록에서 스스로 종류를 찾습니다. 예약 작업으로 밤마다 돌리는 본보기는 [9장](./09-auto-review-and-start.md)과 `templates/scheduled/nightly-correct.md`에 있습니다.

## 한 세션에서 배운 것 → `/jstack:reflect`

배운 게 많았던 작업 직후에 돌립니다.

```text
/jstack:reflect 너무 오래 걸렸다. 다음엔 안 그러도록 배운 걸 남겨.
```

[`reflect`](../../skills/reflect/SKILL.md)는 대화 기록을 읽고, 다음 에이전트의 일을 실제로 바꿀 교훈만 골라 `Accepted`(채택), `Rejected`(버림), `Backlog`(나중에)로 나눕니다. 승인하기 전에는 아무 스킬도 고치지 않습니다. 플러그인 설치 폴더(`plugins/cache/`)는 건드리지 않고, 고칠 스킬을 `.claude/skills/<스킬>/`이나 `~/.claude/skills/<스킬>/`로 복사해 고칩니다. 이상했던 세션 한 번은 일화일 뿐 규칙이 아닙니다. 앞으로의 결정을 바꿀 제안만 승인하세요.

나눠 맡는 일: `reflect`는 한 세션으로 스킬을 고치고, `correct`는 저장소를 고쳐 실수 종류가 돌아오지 못하게 합니다.

## 쌓인 규칙 글 줄이기 → `/jstack:no-prose`

[`no-prose`](../../skills/no-prose/SKILL.md)는 `CLAUDE.md`, `.claude/rules/**`, `.claude/skills/**`, 설계 문서 같은 에이전트용 글을 훑어, 기계로 지킬 수 있는 말은 코드·타입·린트·테스트로 옮기고, 이미 코드가 지키는 말은 지웁니다. 남은 글은 눈가림 시험으로 쓸모를 재고 기준에 못 미치면 지웁니다.

## 나만의 모드 → `/jstack:automate-me`

[`automate-me`](../../skills/automate-me/SKILL.md)는 내 대화 기록에서 일하는 습관을 캐내고 몇 가지를 객관식으로 물은 뒤, `<이름>-mode` 스킬 초안을 만듭니다. `/jstack:jstack-mode`와 함께 쓰는 나만의 규칙 묶음입니다. 기본 자리는 프로젝트의 `.claude/skills/<이름>-mode/SKILL.md`, 원하면 `~/.claude/skills/`입니다.

## 스킬 만들기와 시험

```text
/jstack:jstack-mode <일> 하는 스킬을 써 줘.
```

Authoring a skill 플레이북이 Claude Code 스킬 형식(폴더 안 `SKILL.md`, `name`과 `description`)으로 쓰고, 참조한 파일이 있는지, 링크가 맞는지 검사한 뒤 PR을 엽니다. 스킬 변경의 효과는 Eval 플레이북이 눈가림 시험으로 잽니다. 오작동하는 스킬은 기능 작업 안에서 고치지 말고 따로 PR로 고칩니다.

jstack 자체를 고칠 때는 이 저장소의 `CLAUDE.md`를 따르고 `node scripts/check.mjs`로 점검합니다.

다음: [밤사이 맡기기](./08-overnight.md)
