#!/bin/bash
set -euo pipefail

./backend/check.sh
./frontend/check.sh

echo "✅ All checks passed!"
