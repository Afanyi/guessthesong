#!/bin/bash
set -euo pipefail

echo "--- Formatting ---"
yarn prettier --check backend dto frontend

echo "--- Linting (frontend) ---"
yarn workspace @guessthesong/frontend lint
echo "--- Linting (backend) ---"
yarn workspace @guessthesong/backend lint

echo "--- Testing (frontend) ---"
yarn workspace @guessthesong/frontend test
echo "--- Testing (backend) ---"
yarn workspace @guessthesong/backend test

echo "--- Type checking (frontend) ---"
yarn workspace @guessthesong/frontend build
echo "--- Type checking (dto) ---"
yarn workspace @guessthesong/dto build
echo "--- Type checking (backend) ---"
yarn workspace @guessthesong/backend build

echo "✅ All checks passed!"
