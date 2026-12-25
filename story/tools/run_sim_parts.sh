#!/bin/bash
# 用法: run_sim_parts.sh FROM TO N  （在 剧本/ 下跑 simulate.js --part k/N，两段并行）
cd "$(dirname "$0")/../剧本"
for ((k=$1;k<=$2;k+=2)); do
  node simulate.js --part $k/$3 2500 2500 & 
  if (( k+1 <= $2 )); then node simulate.js --part $((k+1))/$3 2500 2500 & fi
  wait
done
