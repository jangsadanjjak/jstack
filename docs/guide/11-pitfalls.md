# 11. 자주 걸리는 곳

> 원본: pstack 안내서 10장 `10-recipes-and-pitfalls.md` (Recipes and pitfalls).

## 바로 쓸 요청

| 상황 | 요청 |
|---|---|
| 낯선 부분 이해하기 | `/jstack:teach 정산 모듈이 어떻게 돌아가는지 설명해 줘.` |
| 말 많은 보고, 코드 전에 다시 말하기 | `/jstack:jstack-mode 이 스레드 읽고 진짜 문제를 쉬운 말로 다시 말해. 코드는 아직 고치지 마.` |
| 보내기 전에 요청 다듬기 | `/jstack:sharpen <요청>` |
| 고르기 전에 시안 | `/jstack:jstack-mode 두 방식으로 시안을 만들어 비교하고 추천해.` |
| 정한 설계를 계획으로 | `/jstack:jstack-mode 이 설계로 여러 단계 계획만 세워. 구현은 하지 마.` |
| 설계에 다른 의견 | `/jstack:interrogate 이 설계를 깨 봐.` |
| 독립된 조각 동시에 점검 | `/jstack:swarm 기능 지도 항목마다 하나씩 검증해.` |
| 브랜치를 의심하며 검토 | `/jstack:interrogate 이 브랜치 리뷰.` |
| 실패하는 테스트로 버그 고치기 | `/jstack:tdd <버그 설명>` |
| 숫자를 올리기 전에 점검 | `/jstack:benchmark-checklist <숫자와 잰 방법>` |
| 같은 실수 그만 | `/jstack:correct <되풀이되는 실수>` |
| 일은 시키지 않고 방법만 묻기 | `/jstack:jstack-help <질문>` |
| 자리 비운 사이 정직하게 | `/jstack:jstack-mode ... 결정 기록 남겨.` 그리고 돌아와서 `/jstack:show-me-your-work` |
| 엇나가는 작업 바로잡기 | `<원칙 이름>을 적용해.` (예: `fix root causes를 적용해. 증상 말고 원인.`) |
| 쉬운 말로 다시 | `/jstack:bro` |
| 켜 둔 대화 따라잡기 | `/jstack:ketchup` |

## 흔한 실수

- **요청에 스킬 순서를 적는다.** "architect 다음 arena 다음 interrogate"는 플레이북이 이미 정한 순서를 흐트러뜨립니다. 목표와 제약만 쓰세요.
- **흐릿한 끝 조건.** "더 좋게"는 확인할 것이 없습니다. 통과/실패가 갈리는 명령이나 결과물을 주세요.
- **짐작부터 말한다.** 에이전트가 내가 가리킨 곳만 뒤집니다. 다시 말하게 한 다음 짐작을 말하세요.
- **첫 설계를 그냥 받는다.** 시안이나 `/jstack:architect`로 증거를 보고 고르세요.
- **추상적인 계획을 다듬는다.** 코드 없는 계획을 적대 검토하면 일어나지도 않을 위험만 나옵니다. 시안으로 열린 질문을 먼저 닫으세요.
- **여러 에이전트를 한 폴더에서.** 서로 덮어씁니다. "시도마다 worktree 따로"라고 하세요.
- **믿기 전에 반복을 돌린다.** 스스로 확인 못 하는 반복은 확인 안 된 일만 빨리 만듭니다. 검증 스킬부터.
- **점검 안 한 숫자를 믿는다.** 데워진 캐시가 가짜 속도를 만듭니다. `/jstack:benchmark-checklist` 먼저.
- **같은 실수를 손으로 고친다.** 채팅 지적은 한 번만 낫습니다. `/jstack:correct`가 저장소를 고칩니다.
- **조사를 arena로 한다.** `arena`는 같은 일을 여러 번 시켜 가장 좋은 것을 고르고, `swarm`은 일을 나눠 보고 하나로 모읍니다.
- **리뷰 댓글을 다 받아들인다.** 봇이든 사람이든 진짜와 잡음이 섞여 있습니다. `interrogate`는 실행으로 증명된 것만 남기고, Babysit은 댓글마다 따집니다.
- **`auto`를 모델 이름으로 안다.** `auto`와 `inherit-parent`는 "모델 칸을 비워 지금 세션 모델을 쓰라"는 뜻입니다.
- **빌드 초록불을 성공으로 본다.** 빌드는 컴파일만 증명합니다. 진짜 명령, 흐름, 저장된 값을 요구하세요.
- **SKILL.md를 맨손으로 쓴다.** Authoring a skill 플레이북을 거쳐야 검사와 리뷰가 붙습니다.

## Claude Code에서만 걸리는 곳

- **명령 앞에 `jstack:`을 빼먹는다.** `/jstack-mode`가 아니라 `/jstack:jstack-mode`입니다.
- **Claude가 jstack 스킬을 스스로 못 부른다.** 일부러 그렇게 해 두었습니다(설명이 매 세션 실리지 않게). 내가 `/jstack:이름`으로 부르거나, jstack-mode 안에서 스킬 파일을 읽어 따르게 합니다.
- **모델 설정이 안 바뀐다.** `~/.claude/rules/jstack-models.md`는 새 세션부터 읽힙니다.
- **비공개 저장소라 설치가 안 된다.** 내 컴퓨터에서는 `gh auth login`처럼 git 인증이 되어 있어야 `/plugin marketplace add jangsadanjjak/jstack`이 됩니다.
- **`gh pr create`가 막힌다.** REST 길 `gh api repos/<owner>/<repo>/pulls`로 엽니다([5장](./05-verification.md#pr-열기)).
- **`/loop`로 jstack 명령을 반복시킨다.** 반복 실행 때는 글로만 전달됩니다. 평범한 문장으로 반복시키거나 예약 작업을 쓰세요([9장](./09-auto-review-and-start.md)).
- **밤샘 요청에 "합쳐"를 넣거나, `gh pr merge`를 `ask`에만 둔다.** 화면 없는 `--permission-mode auto`에서는 확인 창에 답할 사람이 없습니다. 기본은 Autopilot-stack으로 merge-ready에서 멈추고, `Bash(gh pr merge *)`는 `.claude/settings.json`의 `deny`에 둡니다([8장](./08-overnight.md), [13장](./13-wsl-api-overnight.md)).

이 장 다음은 [12장](./12-claude-code-tips.md)과 [13장](./13-wsl-api-overnight.md)입니다. 건너뛰었다면 [설치](./01-setup.md)로 돌아가 진짜 일을 하나 돌려 보세요. 습관은 읽어서가 아니라 써서 붙습니다.

다음: [Claude Code라는 도구를 다루는 요령](./12-claude-code-tips.md)
