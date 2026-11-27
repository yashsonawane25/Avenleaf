# AVENLEAF — Development Status

**Phase**: Environment & Autonomous Agent Setup (Pre-Implementation)
**Website Build Gate**: **HOLD** — awaiting AVENLEAF master website requirements and owner OAuth approvals for Supabase & GitHub.

## 1. Environment Snapshot (Observed)

- **OS**: Windows 11 Home Single Language 64-bit (`10.0.26200.0`)
- **Runtime**: Node.js `v24.15.0`, npm `11.12.1`, Python 3.12, Git `2.53.0.windows.2`
- **Antigravity**: Antigravity App `2.34.0` (parallel subagents `invoke_subagent`, `/swarm`, `run_workflow`, isolated `branch`/`share` Git worktrees)
- **CLI Tools Installed**: `gh 2.106.0`, `gitleaks 8.30.1`, `supabase 3.4.0`, `github-mcp-server 2.3.0` (all SHA256/winget verified)
- **Local Supabase Scaffold**: `supabase/config.jsonc` initialized (`project_id: "Avenleaf"`)

## 2. MCP Verification Summary

- **Verified Live**: `context7`, `shadcn`, `playwright`, `chrome-devtools`
- **Configured (Awaiting Restart/Reload & OAuth)**:
  - `supabase` (`https://mcp.supabase.com/mcp?project_ref=qvyjgockwrcaizjxzfar&...`) in `C:\Users\yashs\.gemini\config\mcp_config.json` (Antigravity 2.34 migrated global MCP config replacing `~/.gemini/antigravity/mcp_config.json`)
  - `github` (`github-mcp-server.exe stdio` local handshake verified) in `C:\Users\yashs\.gemini\config\mcp_config.json`
- **Already Installed Plugin (Awaiting OAuth Sign-In)**: `supabase_mcp` (`antigravity-plugins-partners/plugin/supabase` v0.1.17, bundling `supabase` v0.1.2 & `supabase-postgres-best-practices` v1.1.1 skills matching `supabase/agent-skills`)

## 3. Editor Extensions Summary

- **VS Code `1.120.0`**: All 7 required extensions verified installed (`dbaeumer.vscode-eslint@3.0.34`, `esbenp.prettier-vscode@12.4.0`, `bradlc.vscode-tailwindcss@0.16.0`, `sonarsource.sonarlint-vscode@6.4.0`, `usernamehw.errorlens@3.30.0`, `ms-playwright.playwright@1.1.19`, `deque-systems.vscode-axe-linter@4.14.1`); workspace recommendations saved in `.vscode/extensions.json`.
- **Antigravity IDE (`2.5.5` / `1.23.2`)**: Local CLI launcher (`antigravity-ide.cmd`) fails because `resources\app\out\cli.js` is absent; `.antigravity\extensions` does not include those 7 extensions.

## 4. Remaining Manual Authorizations

1. Restart/refresh Antigravity and authenticate `supabase` (project-scoped `qvyjgockwrcaizjxzfar`) in **Customizations > Installed > MCP Servers** (or sign in via `<plugin-card>`).
2. Authenticate **GitHub** (`gh auth login` / GitHub MCP OAuth on reload) and approve creating the private `AVENLEAF` repository and pushing initial setup commits.
