# AVENLEAF — MCP Setup & Verification

Global Antigravity MCP configuration lives at `C:\Users\yashs\.gemini\config\mcp_config.json`, alongside enabled Antigravity marketplace plugins under `C:\Users\yashs\.gemini\config\plugins\`.

## 1. MCP Servers Inventory

| Server              | Source / Transport                                                               | Config Location                    | Status                                                                 | Notes                                                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Context7**        | `npx -y @upstash/context7-mcp@latest` (stdio)                                    | Global `mcp_config.json`           | **Verified**                                                           | Tested `resolve-library-id("Next.js")` live                                                                                                                   |
| **shadcn/ui**       | `npx -y shadcn@latest mcp` (stdio)                                               | Global `mcp_config.json`           | **Verified**                                                           | Tested `view_items_in_registries(["@shadcn/button"])` live                                                                                                    |
| **Playwright**      | `npx -y @playwright/mcp@latest` (stdio)                                          | Global `mcp_config.json`           | **Verified**                                                           | Tested `browser_tabs(action="list")` live                                                                                                                     |
| **Chrome DevTools** | `npx -y chrome-devtools-mcp@latest` (stdio)                                      | Global `mcp_config.json`           | **Verified**                                                           | Tested `list_pages()` live                                                                                                                                    |
| **Supabase**        | `https://mcp.supabase.com/mcp` via official `supabase` plugin v0.1.17            | `plugins/supabase/mcp_config.json` | **Installed; Awaiting OAuth Sign-In**                                  | `list_plugin_accounts` requires user sign-in via `<plugin-card>` before live DB/project calls                                                                 |
| **GitHub**          | `C:\Users\yashs\.local\bin\github-mcp-server.exe stdio` v2.3.0 (SHA256 verified) | Global `mcp_config.json`           | **Configured; Handshake Verified; Awaiting Antigravity Reload & Auth** | Configured with `--toolsets=repos,issues,pull_requests,git,actions,users,code_security`; supports browser PKCE OAuth or scoped `GITHUB_PERSONAL_ACCESS_TOKEN` |

## 2. Authorization Steps Needed From Owner

### A. Supabase Account & Dev Project

1. Sign in to the official **Supabase** plugin via the plugin card prompt in Antigravity chat (OAuth 2.1).
2. After sign-in, the agent will call `list_projects` to identify the dedicated **AVENLEAF** development project (or prepare its spec and ask for confirmation before creating a new dev project).
3. Restrict access strictly to the dedicated AVENLEAF development project and require explicit approval before destructive DDL/data operations.

### B. GitHub Account & Private AVENLEAF Repository

1. Authenticate GitHub CLI (`gh auth login` in terminal using browser OAuth) and/or reload the Antigravity session to connect the `github` MCP server and complete its OAuth browser prompt (or set a repository-scoped Fine-Grained PAT if repository-only access is preferred).
2. Once authenticated, approve creating a **private** `AVENLEAF` GitHub repository (if none exists yet), pushing initial workspace baseline commits, and enabling `main` branch protection + CI checks.
