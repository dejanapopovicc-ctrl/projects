#!/bin/sh
# usage: ./ship.sh <folder>   (server on :8765). Runs the process gate, the page gate and the layout gate.
# Fails (exit 1) on any problem. On success writes a stamp of the folder contents that the pre-push hook checks.
d="${1%/}"
curl -sf -o /dev/null localhost:8765/ || { echo "PROBLEM: server on :8765 is down"; exit 1; }
out=$( { python3 gate-process.py "$d"; python3 check-site.py "$d"; python3 layout-check.py "$d" --shots; } 2>&1 )
echo "$out"
curl -sf -o /dev/null localhost:8765/ || { echo "PROBLEM: server on :8765 is down"; }
echo "$out" | grep -q "PROCESS OK" || out="$out
PROBLEM: no PROCESS OK line"
echo "$out" | grep -q "LAYOUT OK" || out="$out
PROBLEM: no LAYOUT OK line (checker crashed or server down)"
echo "$out" | grep -q "$d OK" || out="$out
PROBLEM: no page-check OK line"
echo "$out" | grep -q "Traceback" && out="$out
PROBLEM: a checker crashed"
if echo "$out" | grep -q "PROBLEM"; then echo "SHIP FAILED: fix every line above."; exit 1; fi
mkdir -p .ship-ok
( cd "$d" && cat index.html style.css app.js robots.txt 2>/dev/null; cat ../_briefs/$d.md ) | sha1sum | cut -d' ' -f1 > ".ship-ok/$d"
echo "SHIP OK: now open /tmp/shots/$d-390-*.png and /tmp/shots/$d-1366-*.png with Read and look at every slice."
