#!/bin/bash
# 补跑缺的分段：sim_fill.sh N（2026-12-20：传第4参数 420 = 结局向局数；种子 20261218） —— 只跑还没有 simulate_part_k.json 的段，两段并行，开跑超过 FILL_SECS（默认 40）秒就不再开新的一对；跑齐了就 merge。
cd "$(dirname "$0")/../剧本"
N=$1; start=$(date +%s)
# 分段文件目录：SIM_DIR（默认 剧本/）。2026-12-20：工作区是 JuiceFS，刚删的文件偶尔仍“存在”，分段改放本地 /tmp 更稳：SIM_DIR=/tmp/simparts bash sim_fill.sh 24，合并后把 simulate_result.json 拷回 剧本/
D=${SIM_DIR:-.}
miss=(); for ((k=0;k<N;k++)); do [ -f $D/simulate_part_$k.json ] || miss+=($k); done
i=0
while (( i < ${#miss[@]} )); do
  (( $(date +%s) - start > ${FILL_SECS:-40} )) && break
  node simulate.js --part ${miss[$i]}/$N 2500 2500 20261218 420 > /dev/null &
  if (( i+1 < ${#miss[@]} )); then node simulate.js --part ${miss[$((i+1))]}/$N 2500 2500 20261218 420 > /dev/null & fi
  wait; i=$((i+2))
done
left=0; for ((k=0;k<N;k++)); do [ -f $D/simulate_part_$k.json ] || left=$((left+1)); done
echo "缺 $left 段，用时 $(( $(date +%s) - start )) 秒"
if (( left == 0 )); then node simulate.js --merge $N 2500 2500 20261218 420 > $D/simulate_merge_log.txt && echo merged; fi
