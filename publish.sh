#!/usr/bin/env bash
# One-command publish: creates the GitHub repo (if needed), pushes this folder, and turns on GitHub Pages.
# Usage:  bash publish.sh            (asks for your GitHub username and a token; the token is never saved)
#         REPO=other-name bash publish.sh
# Token: github.com/settings/tokens → "Generate new token (classic)" → tick the "repo" and "workflow" scopes.
set -euo pipefail
cd "$(dirname "$0")"

REPO="${REPO:-quantumsim}"
read -rp "GitHub username [malayshah28008]: " GH_USER
GH_USER="${GH_USER:-malayshah28008}"
read -rsp "GitHub token (typing is hidden): " GH_TOKEN; echo

api() {
  curl -sS -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" \
       -H "X-GitHub-Api-Version: 2022-11-28" "$@"
}
json() { python3 -c "import sys, json; d = json.load(sys.stdin); print(d.get('$1') or '')"; }

# 1. Check the token works and belongs to that account
LOGIN=$(api https://api.github.com/user | json login)
if [ -z "$LOGIN" ]; then echo "✘ GitHub rejected that token. Make a new classic token with the 'repo' and 'workflow' scopes."; exit 1; fi
lower() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }
if [ "$(lower "$LOGIN")" != "$(lower "$GH_USER")" ]; then echo "✘ That token belongs to '$LOGIN', not '$GH_USER'."; exit 1; fi
GH_USER="$LOGIN"
SITE="https://$(lower "$GH_USER").github.io/$REPO/"
echo "✔ Signed in as $GH_USER. Site will be: $SITE"

# 2. Search-engine files that need the final address
cat > robots.txt <<EOF
User-agent: *
Allow: /
Disallow: /tests/
Sitemap: ${SITE}sitemap.xml
EOF
{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  for p in index guide learn lab projects pricing facility signin legal; do
    echo "  <url><loc>${SITE}$([ "$p" = index ] || echo "$p.html")</loc></url>"
  done
  echo '</urlset>'
} > sitemap.xml

# 3. Create the repository if it doesn't exist yet (public: free GitHub Pages needs a public repo)
STATUS=$(api -o /dev/null -w "%{http_code}" "https://api.github.com/repos/$GH_USER/$REPO")
if [ "$STATUS" = "404" ]; then
  api -X POST https://api.github.com/user/repos \
      -d "{\"name\":\"$REPO\",\"description\":\"QubitVerse: the friendliest virtual quantum lab\",\"homepage\":\"$SITE\",\"private\":false}" > /dev/null
  echo "✔ Created github.com/$GH_USER/$REPO"
else
  echo "✔ Repository github.com/$GH_USER/$REPO already exists, updating it"
fi

# 4. Commit and push (the token is used for this push only and not stored in git config)
[ -d .git ] || git init -q -b main
git config user.name  >/dev/null || git config user.name  "$GH_USER"
git config user.email >/dev/null || git config user.email "$GH_USER@users.noreply.github.com"
git add -A
git diff --cached --quiet || git commit -q -m "Publish QubitVerse site"
git branch -M main
git remote add origin "https://github.com/$GH_USER/$REPO.git" 2>/dev/null || git remote set-url origin "https://github.com/$GH_USER/$REPO.git"
git push -q "https://$GH_USER:$GH_TOKEN@github.com/$GH_USER/$REPO.git" main:main
echo "✔ Code pushed"

# 5. Turn on GitHub Pages (main branch, root folder)
PAGES=$(api -o /dev/null -w "%{http_code}" -X POST "https://api.github.com/repos/$GH_USER/$REPO/pages" \
        -d '{"source":{"branch":"main","path":"/"}}')
case "$PAGES" in
  201) echo "✔ GitHub Pages turned on" ;;
  409) echo "✔ GitHub Pages was already on" ;;
  *)   echo "⚠ Couldn't turn on Pages automatically (HTTP $PAGES). Open github.com/$GH_USER/$REPO/settings/pages, choose 'Deploy from a branch' → main → / (root) → Save." ;;
esac

echo
echo "🎉 Done. Your site goes live in 1–2 minutes at:"
echo "   $SITE"
echo "   Code: https://github.com/$GH_USER/$REPO"
echo "   Next time you change something, just run: bash publish.sh"
