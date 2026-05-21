# QA Journal — items-card-view

#### [17:26] Validation started

**Service:** frontend (react-vite)
**Branch:** feature/frontend-items-card-view (HEAD: 672ce0a)
**Static checks:** PASS
**Integration checks:** N/A (frontend-only, no API changes)

#### [17:28] Static verification completed

- Biome lint: PASS (0 errors, 51 files checked in 45ms)
- tsc -p tsconfig.build.json: PASS (0 type errors)
- vite build: PASS (2242 modules, chunk size warning is pre-existing)

#### [17:30] Environment investigation

Running environment (port 5173) is Docker container serving a production build.
Build in container corresponds to commit e789412 (first feature commit), NOT HEAD (672ce0a).
Fix commits 0f1de14 and 672ce0a are present in source but NOT in the Docker image.
Confirmed by: absence of `flex items-center gap-2` wrapper in DOM, `aria-label="View mode"` missing
from ButtonGroup in the served JS bundle.

Local `vite build` output (dist/) reflects HEAD correctly — it is the Docker image that is stale.

#### [17:32] Functional verification (browser, Docker build)

Tested against running Docker app at http://localhost:5173/items.

#### [17:45] Acceptance criteria walkthrough completed

See qa_report.md for full results.
