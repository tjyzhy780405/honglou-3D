#!/bin/sh
# 用法：hark/drv.sh <命令文件.mjs> [超时秒]  —— 把命令交给常驻浏览器并等结果
n=c$(date +%s%N); cp "$1" /tmp/drv/$n.mjs; t=${2:-110}; i=0
while [ ! -f /tmp/drv/$n.out ] && [ $i -lt $t ]; do sleep 1; i=$((i+1)); done
if [ -f /tmp/drv/$n.out ]; then cat /tmp/drv/$n.out; rm /tmp/drv/$n.out; else echo "TIMEOUT (结果稍后在 /tmp/drv/$n.out)"; fi
