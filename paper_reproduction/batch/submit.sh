#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p logs results bin
exec 9>logs/submit.lock
flock -n 9 || exit 1

for file in inputs/{ssts,lim_obs,modal}.mat batch/maskl.mat; do
    [[ -r $file ]] || { echo "Missing $file" >&2; exit 1; }
done

queue=$(squeue -u "$USER" -r -h -o '%j')
if grep -q '^synts_win_' <<< "$queue"; then
    echo "A SynTS window job is still active." >&2
    exit 1
fi
active=$(awk 'NF {n++} END {print n+0}' <<< "$queue")
njobs=960
if (( active + njobs + 2 > 1000 )); then
    echo "Not enough slots for the array and two dependent jobs." >&2
    exit 1
fi

build=$(sbatch --parsable -J synts_win_build --time=01:00:00 --mem=14G batch/job.sh build)
echo "Build $build"
array=$(sbatch --parsable -J synts_win_grid --time=48:00:00 \
    --dependency="afterok:${build%%;*}" --kill-on-invalid-dep=yes \
    --array="1-$njobs" batch/job.sh grid "$njobs")
echo "Array $array"
collect=$(sbatch --parsable -J synts_win_collect --time=02:00:00 \
    --dependency="afterok:${array%%;*}" --kill-on-invalid-dep=yes batch/job.sh collect "$njobs")
echo "Collect $collect"
