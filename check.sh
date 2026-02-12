#!/bin/bash
set -euo pipefail

echo "--- Formatting ---"
yarn prettier --check backend dto frontend

echo "--- Linting (frontend) ---"
yarn workspace game lint
echo "--- Linting (backend) ---"
yarn workspace game-backend lint

echo "--- Testing (frontend) ---"
yarn workspace game test
echo "--- Testing (backend) ---"
yarn workspace game-backend test

echo "--- Type checking (frontend) ---"
yarn workspace game build
echo "--- Type checking (dto) ---"
yarn workspace @guessthesong/dto build
echo "--- Type checking (backend) ---"
yarn workspace game-backend build

echo "✅ All checks passed!"
