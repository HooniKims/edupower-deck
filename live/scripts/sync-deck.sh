#!/usr/bin/env bash
set -euo pipefail
LIVE="$(cd "$(dirname "$0")/.." && pwd)"
SOURCE="$LIVE/../deck"
[ -f "$SOURCE/index.html" ] || { echo 'deck/index.html이 아직 없습니다.' >&2; exit 1; }
# Stage runtime files only; never write to the source deck.
STAGE="$(mktemp -d "$LIVE/.deck-sync.XXXXXX")"
trap 'rm -rf "$STAGE"' EXIT
rsync -a --exclude='.DS_Store' --exclude='build/' --exclude='start.command' "$SOURCE/" "$STAGE/"
python3 - "$STAGE" <<'PY'
import pathlib,sys
root=pathlib.Path(sys.argv[1])
large=[str(p.relative_to(root)) for p in root.rglob('*') if p.is_file() and p.stat().st_size>25*1024*1024]
if large: raise SystemExit('25 MiB 초과. live 복사본 압축 후 재검사 필요: '+', '.join(large))
if any(p.is_symlink() for p in root.rglob('*')): raise SystemExit('심볼릭 링크는 배포하지 않습니다.')
print('덱 복사본 크기 검사 통과')
PY
mkdir -p "$LIVE/public/deck"
rsync -a --delete "$STAGE/" "$LIVE/public/deck/"
echo 'live/public/deck 동기화 완료 (원본 변경 없음)'
