# jstack 저장소에서 일하는 법

jstack은 로렌 탄의 pstack을 Claude Code용으로 옮긴 플러그인입니다. 원본과 바꾼 것은 `UPSTREAM.md`, 옮기지 않은 것은 `docs/not-ported.md`에 있습니다.

- 스킬·원칙·플레이북 본문(`skills/`, `agents/`)은 원본의 뜻을 바꾸지 않는다. 영어 그대로 둔다. 새 원칙이나 새 플레이북을 더하지 않는다. 특정 서비스에 맞춘 내용을 넣지 않는다.
- Cursor 이름(`Task`, `generalPurpose`, `AskQuestion`, `.cursor/`, `.mdc`, Bugbot, Gemini 모델 이름 등)을 되살리지 않는다. Claude Code 이름을 쓴다.
- 비밀 값(API 키, 토큰)을 어디에도 적지 않는다. 워크플로는 `secrets.<이름>`만 참조한다.
- 무엇이든 바꾸면 `node scripts/check.mjs`를 돌려 실패 0을 확인한다. 플러그인 형식은 `claude plugin validate .`로도 확인한다. `skills/jstack-mode/scripts/`를 바꾸면 그 폴더에서 `bun test watch-pr`를 돌린다.
- 배포하는 변경이면 `.claude-plugin/plugin.json`의 `version`을 올린다. 올리지 않으면 이미 설치한 사람에게 새 판이 가지 않는다.
- 원본을 따라갈 때는 `UPSTREAM.md`의 순서를 따른다.
