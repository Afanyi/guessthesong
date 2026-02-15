#!/bin/bash
set -euo pipefail

(cd dto && ./check.sh)
(cd backend && ./check.sh)
(cd frontend && ./check.sh)

echo "✅ All checks passed!"
