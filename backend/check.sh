#!/bin/bash
set -euo pipefail

echo "--- Formatting (backend) ---"
yarn prettier --check .
echo "--- Linting (backend) ---"
yarn lint
echo "--- Testing (backend) ---"
yarn test
