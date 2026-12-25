#!/bin/bash
# obrero.sh <parte>: graba sin parar lo que falte, sueco, inglés y español, y vuelve a mirar si hay contenido nuevo
cd /home/claude/puente; p=$1; vacio=0
while [ $vacio -lt 240 ]; do
  a=$(ls tomas/sv tomas/en tomas/es | wc -l)
  /home/claude/voz/v312/bin/python voz_sv.py $p 2 >> obrero_$p.log 2>&1
  /home/claude/voz/v312/bin/python voz_en.py $p 2 >> obrero_$p.log 2>&1
  /home/claude/voz/v312/bin/python voz_es.py $p 2 >> obrero_$p.log 2>&1
  b=$(ls tomas/sv tomas/en tomas/es | wc -l); if [ $a = $b ]; then vacio=$((vacio+1)); sleep 15; else vacio=0; fi
done
