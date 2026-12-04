#!/usr/bin/env bash
set -euo pipefail
project_dir=$(cd -- "$(dirname -- "$0")" && pwd)
: "${UNITY_EDITOR:?Indica la ruta ejecutable al Editor de Unity con el módulo Web Build Support instalado.}"
export H2O_UNITY_WEB_OUTPUT="${H2O_UNITY_WEB_OUTPUT:-$project_dir/BuildWeb}"
"$UNITY_EDITOR" -batchmode -nographics -quit -projectPath "$project_dir" -buildTarget WebGL \
  -executeMethod H2O.Runner.Editor.RunnerBuild.Web -logFile -
test -s "$H2O_UNITY_WEB_OUTPUT/index.html"
