# AVENLEAF — Development Status

**Phase**: Environment & Autonomous Agent Setup Complete (Pre-Implementation)
**Website Build Gate**: **HOLD** — awaiting AVENLEAF master website requirements and approval for private GitHub remote setup.

## 1. Environment Snapshot (Observed)

- **OS**: Windows 11 Home Single Language 64-bit (`10.0.26200.0`)
- **Runtime**: Node.js `v24.15.0`, npm `11.12.1`, Python `3.12`, Git `2.53.0.windows.2`
- **Antigravity**: Antigravity App `2.34.0` (parallel subagents `invoke_subagent`, `/swarm`, `run_workflow`, isolated `branch`/`share` Git worktrees)
- **CLI Tools Installed**: `gh 2.106.0`, `gitleaks 8.30.1`, `supabase 3.4.0`, `github-mcp-server 2.3.0` (all SHA256/winget verified)
- **Local Supabase Scaffold**: `supabase/config.jsonc` initialized (`project_id: "Avenleaf"`)

## 2. MCP Verification Summary (6/6 Verified Live)

- **Verified Live**:
  - `context7` (`resolve-library-id`)
  - `shadcn` (`view_items_in_registries`)
  - `playwright` (`browser_tabs`)
  - `chrome-devtools` (`list_pages`)
  - `supabase_mcp` (`get_project("qvyjgockwrcaizjxzfar")` -> **`avenleaf.store`**, `ACTIVE_HEALTHY`, Postgres `17.12.0.002`, `ap-southeast-1`, `0` tables, `0` migrations, `0` security lints)
  - `github` (`github-mcp-server` `2.3.0` authenticated as **`yashsonawane25`**; verified existing empty repo `yashsonawane25/Avenleaf`, currently `private: false`)

## 3. Editor Extensions Summary

- **VS Code `1.120.0`**: All 7 required extensions verified installed (`dbaeumer.vscode-eslint@3.0.34`, `esbenp.prettier-vscode@12.4.0`, `bradlc.vscode-tailwindcss@0.16.0`, `sonarsource.sonarlint-vscode@6.4.0`, `usernamehw.errorlens@3.30.0`, `ms-playwright.playwright@1.1.19`, `deque-systems.vscode-axe-linter@4.14.1`); workspace recommendations saved in `.vscode/extensions.json`.
- **Antigravity IDE (`2.5.5` / `1.23.2`)**: Local CLI launcher (`antigravity-ide.cmd`) fails because `resources\app\out\cli.js` is absent; `.antigravity\extensions` does not include those 7 extensions.

## 4. Remaining Approvals & Inputs Needed

1. **GitHub Remote Policy**: `yashsonawane25/Avenleaf` currently exists on GitHub as an **empty public** repo (`private: false`). Confirm converting it to **private** (or creating a new private repo), linking `origin`, pushing `main`, and enabling `main` branch protection + CI checks (plus optional `gh auth login` in terminal).
2. **AVENLEAF Master Requirements**: Provide the AVENLEAF master website requirements (or explicitly approve starting with a Next.js + Supabase Auth scaffold) before installing app packages or building routes.
