#!/bin/bash -l
#SBATCH --partition=free
#SBATCH --cpus-per-task=1
#SBATCH --mem=8G
#SBATCH --requeue
#SBATCH --output=logs/%x_%A_%a.out
#SBATCH --error=logs/%x_%A_%a.err

set -euo pipefail
cd "$SLURM_SUBMIT_DIR"
module load MATLAB/R2020b
export OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
scratch=$(mktemp -d "${SLURM_TMPDIR:-/tmp}/synts.XXXXXXXX")
export TMPDIR="$scratch"
trap 'rm -rf -- "$scratch"' EXIT

if [[ $1 == build ]]; then
    export MATLAB_PREFDIR="$TMPDIR/prefs"
    mkdir -p "$MATLAB_PREFDIR"
    matlab -nodisplay -nosplash -singleCompThread -batch "addpath('batch'); mcc('-m','batch/run_batch.m','-R','-singleCompThread','-R','-nodisplay','-o','windows','-d','bin')"
else
    matlabroot=$(dirname "$(dirname "$(readlink -f "$(command -v matlab)")")")
    export MCR_CACHE_ROOT="$TMPDIR/mcr"
    mkdir -p "$MCR_CACHE_ROOT"
    case "$1" in
        grid)    bin/run_windows.sh "$matlabroot" "$SLURM_ARRAY_TASK_ID" "$2" ;;
        collect) bin/run_windows.sh "$matlabroot" 0 "$2" ;;
        *) exit 2 ;;
    esac
fi
