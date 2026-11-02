#!/usr/bin/env bash
# Monta a pasta limpa de publicação do vao-site (para a Vercel).
# Só lê vao-site; escreve apenas em vao-site-dist. Não faz deploy.
#
# Uso (Git Bash):  bash site-vendas/publicar.sh
# Deploy depois:   cd ~/Documents/vao-site-dist && vercel deploy        (prévia)
#                  cd ~/Documents/vao-site-dist && vercel deploy --prod (no ar)
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
DST="$HOME/Documents/vao-site-dist"

PAGES="index.html demo.html orcamento.html"
# Pastas de quadros que entram sempre que existirem (o JS monta os nomes dos arquivos)
FRAME_DIRS="img/walk img/walk-cel"
# Nunca publicar (vence qualquer referência)
EXCLUDE_RE='(^|/)(walk-antigo|walk-hd)(/|$)|\.backup-|(^|/)_logos\.html$|(^|/)\.vite(/|$)'

[ -d "$SRC" ] || { echo "ERRO: $SRC não existe"; exit 1; }
for p in $PAGES; do [ -f "$SRC/$p" ] || { echo "ERRO: falta $SRC/$p"; exit 1; }; done

# Recria a dist, mas guarda o vínculo com o projeto da Vercel (.vercel) entre execuções
KEEP=""
if [ -d "$DST/.vercel" ]; then KEEP="$(mktemp -d)"; cp -r "$DST/.vercel" "$KEEP/"; fi
rm -rf "$DST"
mkdir -p "$DST"
[ -n "$KEEP" ] && { cp -r "$KEEP/.vercel" "$DST/"; rm -rf "$KEEP"; }

WARN=0
copy_path() {  # $1 = caminho relativo dentro de vao-site
  local rel="${1%/}"
  if echo "$rel" | grep -qE "$EXCLUDE_RE"; then
    echo "AVISO: referência a item excluído ignorada: $rel"; WARN=1; return
  fi
  if [ -d "$SRC/$rel" ]; then
    mkdir -p "$DST/$rel"
    # só arquivos do próprio nível (sem subpastas de backup)
    find "$SRC/$rel" -maxdepth 1 -type f ! -name '.*' -exec cp {} "$DST/$rel/" \;
  elif [ -f "$SRC/$rel" ]; then
    mkdir -p "$DST/$(dirname "$rel")"
    cp "$SRC/$rel" "$DST/$rel"
  else
    echo "AVISO: referenciado mas não encontrado: $rel"; WARN=1
  fi
}

for p in $PAGES; do cp "$SRC/$p" "$DST/$p"; done

# Referências locais nas páginas: img/..., e src/href/url() relativos (css, js, fontes, svg...)
REFS="$(
  cd "$SRC"
  {
    grep -ohE "img/[A-Za-z0-9_./-]+" $PAGES
    grep -ohE "(src|href)=[\"'][^\"'#?]+" $PAGES | sed -E "s/^(src|href)=[\"']//"
    grep -ohE "url\(['\"]?[^)'\"]+" $PAGES | sed -E "s/^url\(['\"]?//"
  } | grep -vE '^(https?:|data:|mailto:|tel:|//|#|javascript:)' \
    | grep -vE '^(index|demo)\.html$' \
    | grep -E '^[A-Za-z0-9_./-]+$' \
    | sort -u
)"

for r in $REFS; do copy_path "$r"; done
for d in $FRAME_DIRS; do [ -d "$SRC/$d" ] && copy_path "$d/"; done

cat > "$DST/vercel.json" <<'JSON'
{
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    {
      "source": "/img/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=2592000" }]
    },
    {
      "source": "/((?!img/).*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" },
        { "key": "X-Content-Type-Options", "value": "nosniff" }
      ]
    }
  ]
}
JSON

# Conferência final: nada proibido pode ter entrado
BAD="$(cd "$DST" && find . -type f | grep -E "$EXCLUDE_RE" || true)"
[ -n "$BAD" ] && { echo "ERRO: itens proibidos na dist:"; echo "$BAD"; exit 1; }

echo "Dist pronta: $DST"
echo "Arquivos: $(find "$DST" -type f ! -path '*/.vercel/*' | wc -l)"
echo "Tamanho:  $(du -sh --exclude=.vercel "$DST" | cut -f1)"
echo "Pastas:"; (cd "$DST" && find . -type d ! -path './.vercel*' | sort | while read -r d; do echo "  $d  ($(find "$d" -maxdepth 1 -type f | wc -l) arquivos)"; done)
[ "$WARN" = 1 ] && echo "Há AVISOS acima, confira antes do deploy."
exit 0
