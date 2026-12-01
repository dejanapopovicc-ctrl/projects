#!/bin/sh
# usage: ./ship.sh <folder>   (server on :8765). Runs every gate, makes screenshot slices to LOOK at.
set -e
python3 check-site.py "$1"
python3 layout-check.py "$1" --shots
echo "Now open /tmp/shots/$1-390-*.png and /tmp/shots/$1-1366-*.png with Read and look at every slice."
