#!/bin/sh
# 用法：hark/run_shots.sh out|in|aerial [id,...]   —— 生成清单并交给常驻浏览器（结果在 /tmp/drv/<名>.out）
cd "$(dirname "$0")"
n=s$(date +%s); python3 hark_shotlist.py "$@" > /tmp/$n.json && node hark_snap.mjs /tmp/$n.json > /tmp/$n.mjs && mv /tmp/$n.mjs /tmp/drv/$n.mjs && echo /tmp/drv/$n.out
