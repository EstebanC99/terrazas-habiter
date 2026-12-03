#!/bin/bash

INPUT=$(cat)

# Se usa node en vez de jq (jq no viene en Windows). Si no se puede leer el
# comando, se bloquea: es preferible a dejar pasar todo sin avisar.
if ! COMMAND=$(printf '%s' "$INPUT" | node -e 'const c = JSON.parse(require("fs").readFileSync(0, "utf8")).tool_input.command; if (typeof c !== "string") process.exit(1); process.stdout.write(c)'); then
  echo "BLOCKED: the git guardrail hook could not read the command (is node installed?)." >&2
  exit 2
fi

DANGEROUS_PATTERNS=(
  "git push"
  "git reset --hard"
  "git clean -fd"
  "git clean -f"
  "git branch -D"
  "git checkout \."
  "git restore \."
  "push --force"
  "reset --hard"
)

for pattern in "${DANGEROUS_PATTERNS[@]}"; do
  if printf '%s\n' "$COMMAND" | grep -qE -- "$pattern"; then
    echo "BLOCKED: '$COMMAND' matches dangerous pattern '$pattern'. The user has prevented you from doing this." >&2
    exit 2
  fi
done

exit 0
