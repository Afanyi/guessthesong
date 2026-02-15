#!/bin/bash
set -euo pipefail

echo "--- Formatting (frontend) ---"
yarn run format:check
echo "--- Linting (frontend) ---"
yarn run lint
echo "--- Typing (frontend) ---"
yarn run typecheck
echo "--- Testing (frontend) ---"
yarn run test
