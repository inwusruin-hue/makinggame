#!/bin/bash
# Balance regression: every class must reach wave 10 (the act-1 boss) with no card choices and no steering.
# Usage: bash tools/sim_regress.sh   (takes about 3 minutes; runs the 6 classes in parallel)
GODOT=${GODOT:-/root/tools/Godot_v4.3-stable_linux.x86_64}
cd "$(dirname "$0")/../game" || exit 1
for j in monk knight ranger cleric wizard bowman; do
  SIMJOB=$j stdbuf -oL "$GODOT" --headless --path . -s tests/sim3.gd > /tmp/regress_$j.txt 2>&1 &
done
wait
fail=0
for j in monk knight ranger cleric wizard bowman; do
  w=$(grep -E "wave [0-9]+ " /tmp/regress_$j.txt | tail -1 | sed -E 's/.* wave ([0-9]+) .*/\1/')
  e=$(grep -E "END" /tmp/regress_$j.txt | head -1 | sed -E 's/.* wave ([0-9]+) .*/\1/')
  best=${e:-$w}
  if [ "${best:-0}" -ge 10 ]; then echo "PASS $j reached wave $best"; else echo "FAIL $j stopped at wave $best"; fail=1; fi
done
rm -f ~/.local/share/godot/app_userdata/*/chars.cfg
exit $fail
