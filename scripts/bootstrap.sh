#!/usr/bin/env bash
# 새 컴퓨터(Ubuntu 22.04 / 24.04, WSL2 또는 서버의 VM)에 Claude Code + jstack 작업 환경을 한 번에 만든다.
#
# 쓰는 법:
#   curl -fsSLO https://raw.githubusercontent.com/jangsadanjjak/jstack/main/scripts/bootstrap.sh
#   bash bootstrap.sh <GitHub 계정/저장소>        예: bash bootstrap.sh jangsadanjjak/dnajjak
#
# 여러 번 돌려도 된다. 이미 깔린 것은 건너뛴다.
# 비밀 값은 다루지 않는다. 로그인 두 가지(GitHub, Claude)는 사람이 브라우저로 직접 한다.
set -euo pipefail

REPO="${1:-}"
NODE_MAJOR="${NODE_MAJOR:-22}"
WORK_DIR="${WORK_DIR:-$HOME/work}"
NVM_VERSION="${NVM_VERSION:-v0.40.1}"

say()  { printf '\n\033[1m== %s\033[0m\n' "$*"; }
note() { printf '   %s\n' "$*"; }
have() { command -v "$1" >/dev/null 2>&1; }

[ "$(id -u)" -ne 0 ] || { echo "root가 아닌 보통 사용자로 돌려 주세요(sudo는 스크립트가 필요할 때 부릅니다)."; exit 1; }
[ -t 0 ] || { echo "파일로 받아서 돌려 주세요: bash bootstrap.sh <계정/저장소>  (curl … | bash 로는 로그인 질문에 답할 수 없습니다)"; exit 1; }
. /etc/os-release
[ "${ID:-}" = ubuntu ] || { echo "Ubuntu에서만 확인한 스크립트입니다(지금: ${PRETTY_NAME:-모름})."; exit 1; }

IS_WSL=0; grep -qi microsoft /proc/version 2>/dev/null && IS_WSL=1
case "$PWD" in /mnt/*) echo "윈도우 폴더($PWD)에서는 매우 느립니다. 'cd ~' 뒤에 다시 돌려 주세요."; exit 1;; esac

say "1/8 기본 도구"
sudo apt-get update -qq
sudo apt-get install -y -qq git curl wget unzip build-essential ca-certificates fonts-noto-cjk tmux >/dev/null
note "git, curl, 빌드 도구, 한글 글꼴(화면 검증용), tmux"

say "2/8 GitHub 도구(gh)"
if have gh; then note "이미 있음: $(gh --version | head -1)"; else
  sudo mkdir -p -m 755 /etc/apt/keyrings
  tmp="$(mktemp)"; wget -nv -O "$tmp" https://cli.github.com/packages/githubcli-archive-keyring.gpg
  sudo install -m 644 "$tmp" /etc/apt/keyrings/githubcli-archive-keyring.gpg; rm -f "$tmp"
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
    | sudo tee /etc/apt/sources.list.d/github-cli.list >/dev/null
  sudo apt-get update -qq && sudo apt-get install -y -qq gh >/dev/null
  note "깔았음: $(gh --version | head -1)"
fi

say "3/8 Docker"
if have docker && docker info >/dev/null 2>&1; then note "이미 됨: $(docker --version)"
elif [ "$IS_WSL" = 1 ]; then
  note "WSL에서는 윈도우의 Docker Desktop을 씁니다."
  note "Docker Desktop을 켜고 Settings → Resources → WSL integration에서 이 Ubuntu를 켠 뒤 다시 돌려 주세요."
  exit 1
else
  sudo apt-get install -y -qq docker.io docker-compose-v2 >/dev/null
  sudo usermod -aG docker "$USER"
  NEED_RELOGIN=1
  note "깔았음. docker 그룹은 다시 로그인해야 적용됩니다(끝에서 다시 알려 드립니다)."
fi

say "4/8 Node $NODE_MAJOR (nvm)"
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] || curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/$NVM_VERSION/install.sh" | bash >/dev/null
# nvm은 엄격한 셸 설정(set -eu)에서 멈출 수 있어 잠깐 풀었다가 되돌린다.
set +eu
# shellcheck disable=SC1091
. "$NVM_DIR/nvm.sh"
nvm install "$NODE_MAJOR" >/dev/null && nvm alias default "$NODE_MAJOR" >/dev/null
nvm_ok=$?
set -eu
[ "$nvm_ok" -eq 0 ] || { echo "Node 설치에 실패했습니다."; exit 1; }
note "node $(node -v), npm $(npm -v)"

say "5/8 bun (jstack의 딸린 프로그램이 씀)"
if [ -x "$HOME/.bun/bin/bun" ]; then note "이미 있음"; else curl -fsSL https://bun.sh/install | bash >/dev/null 2>&1; fi
export PATH="$HOME/.bun/bin:$PATH"
note "bun $(bun -v)"

say "6/8 Claude Code와 jstack"
have claude || npm install -g @anthropic-ai/claude-code >/dev/null
note "$(claude --version)"
claude plugin marketplace add jangsadanjjak/jstack >/dev/null 2>&1 || true
if claude plugin install jstack@jstack >/dev/null 2>&1; then note "jstack 플러그인을 깔았습니다."
else note "jstack 플러그인은 Claude에 로그인한 뒤 깔아 주세요(아래 '남은 일' 참고)."; PLUGIN_LATER=1; fi

say "7/8 GitHub 로그인"
if gh auth status >/dev/null 2>&1; then note "이미 로그인됨: $(gh api user --jq .login 2>/dev/null || echo 확인 못 함)"
else
  note "브라우저가 열리면 저장소 주인 계정으로 승인해 주세요. 묻는 것에는 GitHub.com → HTTPS → 브라우저 로그인을 고릅니다."
  gh auth login -h github.com -p https -w
fi
gh auth setup-git

say "8/8 저장소"
if [ -z "$REPO" ]; then note "저장소를 주지 않아 건너뜁니다. 나중에: bash bootstrap.sh <계정/저장소>"
else
  dir="$WORK_DIR/${REPO##*/}"
  mkdir -p "$WORK_DIR"
  [ -d "$dir/.git" ] || gh repo clone "$REPO" "$dir"
  cd "$dir"
  note "폴더: $dir"
  if [ -f package-lock.json ]; then npm ci >/dev/null && note "꾸러미를 깔았습니다(npm ci)."; fi
  if grep -rqs '"playwright"' package.json apps/*/package.json 2>/dev/null; then
    npx --yes playwright install --with-deps chromium >/dev/null 2>&1 && note "화면 검증용 브라우저(chromium)를 깔았습니다." \
      || note "화면 검증용 브라우저를 못 깔았습니다. 저장소 폴더에서 'npx playwright install --with-deps chromium'을 돌려 주세요."
  fi
fi

say "끝. 남은 일 (사람이 직접)"
n=1
if [ "${NEED_RELOGIN:-0}" = 1 ]; then note "$n. 터미널을 닫았다가 다시 엽니다(docker 그룹 적용). 그 뒤 'docker run hello-world'로 확인."; n=$((n+1)); fi
note "$n. 새 터미널을 엽니다(node, bun 경로 적용)."; n=$((n+1))
[ -z "$REPO" ] || { note "$n. cd $WORK_DIR/${REPO##*/} && npm run gate   ← 통과하면 실행 환경은 다 된 것"; n=$((n+1)); }
note "$n. claude 를 켜고 구독 계정으로 로그인합니다."; n=$((n+1))
if [ "${PLUGIN_LATER:-0}" = 1 ]; then note "$n. Claude Code 안에서: /plugin marketplace add jangsadanjjak/jstack  그리고  /plugin install jstack@jstack"; n=$((n+1)); fi
note "$n. Claude Code 안에서: /jstack:setup-jstack  (예산은 medium 권함). 끝나면 /exit 뒤 다시 켭니다."
