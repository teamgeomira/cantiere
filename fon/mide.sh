#!/bin/bash
# mide.sh <nombre> <lista.json> : alinea, mide (2 procesos), puntúa sonidos y acento
cd /home/claude/fon; n=$1
python3 alinea_ok.py $n $2 || exit 1
(NT=2 PT=0 ./py rasgos.py $n mfa_ok_$n ok_$n.json >/dev/null 2>&1 & NT=2 PT=1 ./py rasgos.py $n mfa_ok_$n ok_$n.json >/dev/null 2>&1 & wait)
./py une.py $n && ./py puntua.py x_$n.npz pt_$n.json 2>&1 | grep -v -i warn; ./py acento.py mira ok_$n.json mfa_ok_$n ac_$n.json 2>&1 | grep -v -i warn
