#!/bin/bash
set -euo pipefail

echo "--- Formatting (frontend) ---"
yarn prettier --check .
echo "--- Linting (frontend) ---"
yarn lint
echo "--- Testing (frontend) ---"
yarn test
