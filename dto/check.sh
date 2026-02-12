#!/bin/bash
set -euo pipefail

echo "--- Formatting (dto) ---"
yarn prettier --check .
echo "--- Linting (dto) ---"
yarn lint
echo "--- Testing (dto) ---"
yarn test
