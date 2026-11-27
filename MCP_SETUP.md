# AVENLEAF — MCP Setup & Verification

Global Antigravity MCP configuration lives at `C:\Users\yashs\.gemini\config\mcp_config.json`, alongside enabled Antigravity marketplace plugins under `C:\Users\yashs\.gemini\config\plugins\`.

## 1. MCP Servers Inventory (6/6 Verified Live)

| Server                               | Source / Transport                                                                                                                                                          | Config Location                                        | Status                                    | Verification Evidence                                                                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Context7**                         | `npx -y @upstash/context7-mcp@latest` (stdio)                                                                                                                               | Global `mcp_config.json`                               | **Verified Live**                         | `resolve-library-id("Next.js")` succeeded                                                                                                                                      |
| **shadcn/ui**                        | `npx -y shadcn@latest mcp` (stdio)                                                                                                                                          | Global `mcp_config.json`                               | **Verified Live**                         | `view_items_in_registries(["@shadcn/button"])` succeeded                                                                                                                       |
| **Playwright**                       | `npx -y @playwright/mcp@latest` (stdio)                                                                                                                                     | Global `mcp_config.json`                               | **Verified Live**                         | `browser_tabs(action="list")` succeeded                                                                                                                                        |
| **Chrome DevTools**                  | `npx -y chrome-devtools-mcp@latest` (stdio)                                                                                                                                 | Global `mcp_config.json`                               | **Verified Live**                         | `list_pages()` succeeded                                                                                                                                                       |
| **Supabase (`supabase_mcp`)**        | `https://mcp.supabase.com/mcp` via official `supabase` plugin v0.1.17                                                                                                       | `plugins/supabase/mcp_config.json`                     | **Connected & Verified Live**             | OAuth signed in; `get_project("qvyjgockwrcaizjxzfar")` (`avenleaf.store`, `ACTIVE_HEALTHY`, Postgres `17.12.0.002`), `list_tables`, `list_migrations`, `get_advisors` verified |
| **GitHub (`github`)**                | `C:\Users\yashs\.local\bin\github-mcp-server.exe stdio` v2.3.0 (SHA256 verified)                                                                                            | Global `mcp_config.json`                               | **Connected & Verified Live**             | OAuth authenticated as `yashsonawane25`; `search_repositories`, `list_branches`, `list_commits` verified against `yashsonawane25/Avenleaf`                                     |
| **Supabase (Project-Scoped Config)** | `https://mcp.supabase.com/mcp?project_ref=qvyjgockwrcaizjxzfar&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks` | Global `C:\Users\yashs\.gemini\config\mcp_config.json` | **Configured (Optional Secondary Entry)** | Project-scoped URL retained per owner snippet; active sessions already use authenticated `supabase_mcp` pinned by workspace rules to `qvyjgockwrcaizjxzfar`                    |

## 2. Authorized Project & Remaining Remote Approvals

### A. Supabase Project (`avenleaf.store` / `qvyjgockwrcaizjxzfar`)

- **Connected & Verified**: `status: ACTIVE_HEALTHY`, region `ap-southeast-1`, Postgres `17`, `0` public tables, `0` migrations, `0` security advisor lints.
- **Guardrail**: All agents MUST restrict `supabase_mcp` operations strictly to `project_id: "qvyjgockwrcaizjxzfar"` and obtain owner approval before destructive DDL/data operations.
- **Skills**: `supabase` (`v0.1.2`) and `supabase-postgres-best-practices` (`v1.1.1`) are active via the official `supabase` plugin (matching `supabase/agent-skills`).

### B. GitHub Repository (`yashsonawane25/Avenleaf`)

- **Connected & Verified**: `github` MCP authenticated as `yashsonawane25`; remote repository `yashsonawane25/Avenleaf` exists and is currently **empty** (`409 Git Repository is empty`) and **public (`private: false`)**.
- **Pending Owner Approval**:
  1. Confirm making `yashsonawane25/Avenleaf` **private** (or specify a different private repo name).
  2. Approve linking `origin` in `d:\Avenleaf`, pushing `main`, and enabling `main` branch protection + CI checks.
  3. (Optional) Run `gh auth login` locally if you want terminal `gh` CLI authenticated in addition to `github` MCP.
