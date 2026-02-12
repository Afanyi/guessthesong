#!/bin/bash
set -euo pipefail

echo "--- Formatting (dto) ---"
yarn run format:check
echo "--- Linting (dto) ---"
yarn run lint
echo "--- Typing (dto) ---"
yarn run typecheck
echo "--- Testing (dto) ---"
yarn run test
