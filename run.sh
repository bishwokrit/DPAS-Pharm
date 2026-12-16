#!/usr/bin/env bash
# One command to run the pipeline. Examples:  ./run.sh status   ./run.sh new L01   ./run.sh site   ./run.sh site all
# Builds the current semester (semesters.json). For another one: ./run.sh --sem pharm1 site
cd "$(dirname "$0")"
if [ "$1" = "--sem" ]; then export DPAS_SEM="$2"; shift 2; fi
if [ "$1" = "site" ] && [ "$2" = "all" ]; then  # every semester: archive first, then the current one (which owns the root)
  for s in $(python3 -c "import json;c=json.load(open('semesters.json'));print(' '.join([x['id'] for x in c['semesters'] if x['id']!=c['current']]+[c['current']]))"); do
    echo "== $s"; DPAS_SEM=$s python3 pipeline/run.py site || exit 1
  done
  exit 0
fi
python3 pipeline/run.py "$@"
