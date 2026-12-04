#!/usr/bin/env bash
set -euo pipefail
project_dir=$(cd -- "$(dirname -- "$0")" && pwd)
: "${UNITY_EDITOR:?Indica la ruta ejecutable al Editor de Unity con el módulo Web Build Support instalado.}"
mode=${1:-}
if [[ "$mode" == "--local" ]]; then
  method=LocalWeb
  default_output=BuildWebLocal
elif [[ -z "$mode" ]]; then
  method=Web
  default_output=BuildWeb
else
  printf 'Uso: %s [--local]\n' "$0" >&2
  exit 1
fi
export H2O_UNITY_WEB_OUTPUT="${H2O_UNITY_WEB_OUTPUT:-$project_dir/$default_output}"
"$UNITY_EDITOR" -batchmode -nographics -quit -projectPath "$project_dir" -buildTarget WebGL \
  -executeMethod "H2O.Runner.Editor.RunnerBuild.$method" -logFile -
test -s "$H2O_UNITY_WEB_OUTPUT/index.html"
test -s "$H2O_UNITY_WEB_OUTPUT/runner-release.json"
