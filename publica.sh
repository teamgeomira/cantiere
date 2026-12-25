#!/bin/bash
# publica.sh <puente|cantiere> "<mensaje>" : copia dist/ al repositorio y lo sube a la rama gh-pages
set -e
R=$1; M=$2; D=/home/claude/puente/dist
if [ "$R" = puente ]; then T=/home/claude/puente-repo; S=$T; else T=/home/claude/cantiere-repo; S=$T/puente; mkdir -p $S; fi
cd $T; git fetch -q origin gh-pages 2>/dev/null && git reset -q --hard origin/gh-pages || true
mkdir -p $S; find $S -mindepth 1 -maxdepth 1 ! -name .git ! -name .nojekyll -exec rm -rf {} +; cp -r $D/. $S/; cp /home/claude/puente/README_web.md $S/README.md; touch $T/.nojekyll
git add -A; git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "$M"; git log --oneline | head -2; du -sh .git | cut -f1
for i in 1 2 3; do git -c push.negotiate=true push -q -u origin HEAD:gh-pages && break; sleep 4; done
git rev-parse HEAD
