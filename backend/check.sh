#!/bin/bash
set -euo pipefail

echo "--- Formatting (backend) ---"
yarn run format:check
echo "--- Linting (backend) ---"
yarn run lint
echo "--- Typing (backend) ---"
yarn run typecheck
echo "--- Testing (backend) ---"
yarn run test
